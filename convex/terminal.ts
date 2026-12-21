import { v } from "convex/values";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { clean, discover, limit, limits, session, whoIs } from "./lib";
import { CASE_FILES, PINS } from "./case/logs";

export const screen = query({ args: session, handler: async (ctx, a) => { await whoIs(ctx, a); return (await ctx.db.query("terminal").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).order("desc").take(25)).reverse(); } });
export const run = mutation({ args: { ...session, command: v.string() }, handler: async (ctx, a) => {
  const { me, room } = await whoIs(ctx, a); await limit(ctx, "terminal", me._id, "The machine is still thinking."); const command = clean(a.command, 1500); if (!command) return;
  const pin = command.match(/^pin\s+(\S+)\s+(?:1998-10-25\s+)?(\d\d:\d\d)$/i);
  if (/^pin\b/i.test(command)) {
    const rule = pin && PINS[pin[1].toLowerCase()]; let output = "usage: pin <file> <hh:mm>     e.g. pin door.log 23:15";
    if (rule) output = rule.times.includes(pin[2]) ? ((await discover(ctx, a.roomId, rule.evidence, me.name)) ? "PRINTED. It is on the board." : "Already on the board.") : rule.miss;
    return void (await ctx.db.insert("terminal", { roomId: a.roomId, by: me.name, command, output, status: "done", engine: "desk" }));
  }
  const id = await ctx.db.insert("terminal", { roomId: a.roomId, by: me.name, command, output: "", status: "running" });
  if (!(await limits.limit(ctx, "sandboxAll")).ok) return void (await ctx.db.patch(id, { status: "done", engine: "reader", output: read(command) }));
  await ctx.scheduler.runAfter(0, internal.sandbox.exec, { id, roomId: a.roomId, command, sandboxId: room.sandboxId });
} });
export const done = internalMutation({ args: { id: v.id("terminal"), roomId: v.id("rooms"), output: v.string(), engine: v.union(v.literal("daytona"), v.literal("reader")), command: v.string(), sandboxId: v.optional(v.string()) }, handler: async (ctx, a) => {
  const row = await ctx.db.get(a.id); await ctx.db.patch(a.id, { status: "done", engine: a.engine, ms: row ? Math.round(Date.now() - row._creationTime) : undefined, output: (a.engine === "reader" ? read(a.command) : a.output).slice(0, 8000) });
  await ctx.db.patch(a.roomId, { sandboxId: a.sandboxId }); } });
/** Gives up the sandbox of whichever room has left its terminal alone the longest, at least 12 seconds. The room gets a fresh one with its next command. */
export const spare = internalMutation({ args: {}, returns: v.union(v.string(), v.null()), handler: async (ctx) => {
  const seen = new Map<string, { at: number; busy: boolean }>();
  for (const r of await ctx.db.query("terminal").order("desc").take(200)) { const k = r.roomId as string; const s = seen.get(k); if (!s) seen.set(k, { at: r._creationTime + (r.ms ?? 0), busy: r.status === "running" }); else if (r.status === "running" && Date.now() - r._creationTime < 60_000) s.busy = true; }
  for (const [k, s] of [...seen].sort((a, b) => a[1].at - b[1].at)) { if (s.busy || Date.now() - s.at < 12_000 || Date.now() - s.at > 180_000) continue; const room = await ctx.db.get(k as Id<"rooms">); if (!room?.sandboxId) continue; await ctx.db.patch(room._id, { sandboxId: undefined }); return room.sandboxId; }
  return null; } });
export const files = internalQuery({ args: {}, handler: async () => CASE_FILES });

/** Read-only stand-in for when the sandbox does not answer. It runs no code; it only reads the four files. */
export function read(command: string): string {
  const [cmd, ...args] = command.trim().split(/\s+/); const file = (n?: string) => (n && Object.hasOwn(CASE_FILES, n) ? CASE_FILES[n] : undefined); const last = args.at(-1);
  if (cmd === "ls") return Object.keys(CASE_FILES).join("   ");
  const body = file(last); const help = "Reader mode understands: ls, cat FILE, head FILE, tail FILE, grep WORD FILE, jumps gauge.csv";
  if (["cat", "head", "tail", "grep", "jumps"].includes(cmd) && body === undefined) return `${cmd}: ${last ?? "?"}: no such file\n${help}`;
  const lines = (body ?? "").trimEnd().split("\n");
  if (cmd === "cat") return lines.slice(0, 120).join("\n") + (lines.length > 120 ? `\n... ${lines.length - 120} more lines (use grep)` : "");
  if (cmd === "head") return lines.slice(0, 12).join("\n"); if (cmd === "tail") return lines.slice(-12).join("\n");
  if (cmd === "grep") { const w = args.slice(0, -1).filter((x) => !x.startsWith("-")).join(" ").replace(/['"]/g, "").toLowerCase(); return lines.filter((l) => l.toLowerCase().includes(w)).slice(0, 80).join("\n") || "(nothing)"; }
  if (cmd === "jumps" && last === "gauge.csv") { const r = lines.slice(1).map((l) => l.split(",")); return "largest rises in two minutes\n" + r.map((x, i) => ({ t: x[0], d: i ? +x[1] - +r[i - 1][1] : 0 })).sort((p, q) => q.d - p.d).slice(0, 5).map((x) => `${x.t}   +${x.d.toFixed(3)} m`).join("\n"); }
  return help;
}
