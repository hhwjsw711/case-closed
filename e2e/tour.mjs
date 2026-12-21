// Visual tour: node e2e/tour.mjs <outdir> [width] [height]
import { chromium } from "@playwright/test";
const [out, w = 1440, h = 810] = process.argv.slice(2); const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage({ viewport: { width: +w, height: +h }, reducedMotion: "reduce" }); const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text().slice(0, 300))); p.on("pageerror", (e) => errs.push(String(e).slice(0, 300)));
let n = 0; const shot = async (name, wait = 250) => { await p.waitForTimeout(wait); await p.screenshot({ path: `${out}/${String(n++).padStart(2, "0")}-${name}.jpg`, type: "jpeg", quality: 82 }); };
const home = async () => { for (let i = 0; i < 4 && !(await p.isVisible(".boardspot")); i++) { if (await p.isVisible(".hand-scrim")) await p.keyboard.press("Escape"); else if (await p.isVisible(".back")) await p.click(".back"); await p.waitForTimeout(150); } };
const step = async (name, f) => { try { if (name !== "open") await home(); await f(); } catch (e) { errs.push(`${name}: ${String(e).split("\n")[0]}`); } }; p.setDefaultTimeout(5000); const at = (k) => +w > 820 ? `.s-${k}` : `.shelf button >> nth=${["terminal", "phone", "notebook", "file", "recorder"].indexOf(k)}`;
await p.goto(process.env.BASE_URL ?? "http://localhost:5178"); await shot("title", 700);
await step("open", async () => { await p.click(".begin"); await shot("line"); await p.click(".cord"); await shot("records", 500); await p.fill("#signature", "Imogen Hart"); await p.click("text=Open the case"); await p.waitForSelector(".pinned"); await shot("room", 600); });
await step("board", async () => { await p.click(".boardspot"); await shot("board", 500); await p.focus('[data-ev="gazette"]'); await p.keyboard.press("Enter"); await shot("held-gazette"); await p.keyboard.press("Escape"); });
for (const id of ["watch", "memo", "map", "envelope"]) await step(id, async () => { await p.click(".boardspot"); await p.focus(`[data-ev="${id}"]`); await p.keyboard.press("Enter"); await shot(`held-${id}`); await p.keyboard.press("Escape"); });
await step("terminal", async () => { await p.click(at("terminal")); await p.fill(".shell textarea", "cat door.log"); await p.keyboard.press("Enter"); await shot("terminal", 1500); await p.click("text=WorldGate"); await shot("web", 1200); });
await step("interview", async () => { await p.click(at("recorder")); await shot("lineup"); await p.click(".lineup button >> nth=0", { force: false }); await p.fill(".transcript input", "Where were you at 1:40?"); await p.keyboard.press("Enter"); await shot("interview", 3000); await p.click("text=Step back"); });
await step("phone", async () => { await p.click(at("phone")); await p.waitForTimeout(300); if (await p.isVisible("text=Pick up")) await p.click("text=Pick up"); await shot("phone"); });
await step("notebook", async () => { await p.click(at("notebook")); await shot("notebook"); await p.keyboard.press("Escape"); });
await step("file", async () => { await p.click(at("file")); await shot("casefile"); });
console.log(errs.length ? "PROBLEMS\n" + [...new Set(errs)].join("\n") : "clean"); await b.close();
