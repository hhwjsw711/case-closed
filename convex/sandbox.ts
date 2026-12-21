"use node";
import { Daytona } from "@daytona/sdk";
import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

// One short-lived, network-blocked Daytona sandbox per room. It holds four fictional log files and no secrets.
export const exec = internalAction({
  args: { id: v.id("terminal"), roomId: v.id("rooms"), command: v.string(), sandboxId: v.optional(v.string()) },
  handler: async (ctx, a): Promise<void> => {
    const finish = (output: string, engine: "daytona" | "reader", sandboxId?: string) => ctx.runMutation(internal.terminal.done, { id: a.id, roomId: a.roomId, command: a.command, output, engine, sandboxId });
    if (!process.env.DAYTONA_API_KEY) return void (await finish("", "reader"));
    try {
      const daytona = new Daytona({ apiKey: process.env.DAYTONA_API_KEY });
      let box = a.sandboxId ? await daytona.v0.get(a.sandboxId).then((b) => (b.state === "started" ? b : undefined), () => undefined) : undefined;
      if (!box) {
        // The account runs ten at once. Each is let go after a quiet minute; when all are out, take back the one idle longest and try again.
        const until = Date.now() + 40_000;
        while (!box) try { box = await daytona.v0.create({ language: "python", ephemeral: true, autoStopInterval: 1, networkBlockAll: true, labels: { app: "case-closed" } }, { timeout: 40 }); }
          catch (e) {
            if (Date.now() > until || !/limit exceeded/i.test(e instanceof Error ? e.message : "")) throw e;
            for (let id, took = false; !took && (id = await ctx.runMutation(internal.terminal.spare, {})); ) took = await daytona.v0.get(id).then(async (b) => { if (b.state !== "started") return false; await b.delete(); return true; }).catch(() => false); // an id may be long gone
            await new Promise((r) => setTimeout(r, 2500 + Math.random() * 1500));
          }
        const files = await ctx.runQuery(internal.terminal.files, {});
        const script = Object.entries(files).map(([n, body]) => `echo ${Buffer.from(body).toString("base64")} | base64 -d > /tmp/case/${n}`).join(" && ");
        await box.process.executeCommand(`mkdir -p /tmp/case && ${script}`, undefined, undefined, 15);
      }
      // The command is passed as base64 so quoting is never interpreted outside the sandbox shell.
      const b64 = Buffer.from(a.command).toString("base64");
      const r = await box.process.executeCommand(`cd /tmp/case && echo ${b64} | base64 -d > /tmp/cmd.sh && (ulimit -t 8 -u 128 -f 20480; timeout 10 bash /tmp/cmd.sh) 2>&1 | head -c 7000`, undefined, undefined, 15);
      await finish(r.result || "(no output)", "daytona", box.id);
    } catch (e) { console.warn("daytona unavailable:", e instanceof Error ? e.message.slice(0, 200) : "unknown"); await finish("", "reader"); }
  },
});
