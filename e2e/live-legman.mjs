// Live check of the Anchor Browser errand: node e2e/live-legman.mjs (uses .env.local's deployment; spends a little credit)
import { ConvexHttpClient } from "convex/browser"; import { anyApi as api } from "convex/server"; import { readFileSync } from "node:fs";
const url = process.env.VITE_CONVEX_URL ?? readFileSync(".env.local", "utf8").match(/^VITE_CONVEX_URL=(.+)$/m)[1].trim(); const c = new ConvexHttpClient(url); const token = crypto.randomUUID() + crypto.randomUUID();
const { roomId } = await c.mutation(api.rooms.open, { token, name: "Probe" }); const s = { roomId, token }; const t = Date.now();
await c.mutation(api.legman.send, { ...s, brief: process.argv[2] ?? "Find out what the tide was doing that night, and when the clocks changed" }); let e;
do { await new Promise((r) => setTimeout(r, 2000)); e = (await c.query(api.legman.list, s))[0]; } while (e.status === "out" && Date.now() - t < 165000);
console.log(e.status, `${Math.round((Date.now() - t) / 1000)}s`, "\n" + e.report, "\nbrought:", e.brought, "\non board:", (await c.query(api.rooms.board, s)).evidence.filter((x) => !x.start).map((x) => `${x.id} (${x.foundBy})`));
