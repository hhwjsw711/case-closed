// Live check of the terminal's sandbox: node e2e/live-daytona.mjs (uses .env.local's deployment)
import { ConvexHttpClient } from "convex/browser"; import { anyApi as api } from "convex/server"; import { readFileSync } from "node:fs";
const url = process.env.VITE_CONVEX_URL ?? readFileSync(".env.local", "utf8").match(/^VITE_CONVEX_URL=(.+)$/m)[1].trim(); const c = new ConvexHttpClient(url); const token = crypto.randomUUID() + crypto.randomUUID();
const { roomId } = await c.mutation(api.rooms.open, { token, name: "Probe" }); const s = { roomId, token };
for (const command of ["ls && wc -l gauge.csv", `python3 -c "import csv;r=list(csv.DictReader(open('gauge.csv')));print(max(zip(r[1:],r),key=lambda p:float(p[0]['level_m'])-float(p[1]['level_m']))[0]['utc'])"`, "curl -sS -m 4 https://example.com | head -c 80; echo exit", "env | grep -ciE 'key|secret|token'", "sleep 30; echo late"]) {
  const t = Date.now(); await c.mutation(api.terminal.run, { ...s, command }); let l; do { await new Promise((r) => setTimeout(r, 400)); l = (await c.query(api.terminal.screen, s)).at(-1); } while (l.status === "running" && Date.now() - t < 60000);
  console.log(`[${l.engine ?? l.status}] ${Date.now() - t}ms  $ ${command.slice(0, 60)}\n${l.output}\n`);
}
