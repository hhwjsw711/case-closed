import { launch, page, glide, spot, press, type, roll } from "./rec.mjs"; import { enter } from "./enter.mjs";
const b = await launch(false); const [p, q] = [await page(b, 960, 1080), await page(b, 960, 1080)]; const code = await enter(p, "Hart"); await enter(q, "Okoro", code); await p.click(".boardspot"); await q.click(".boardspot"); await p.waitForTimeout(1500); await p.screenshot({ path: `${process.env.TRAILER_TMP}/b.jpg`, type: "jpeg" });
const ev = (g, id, s = "") => g.locator(`[data-ev="${id}"] ${s}`);
const [s1, s2] = await Promise.all([roll(p, "left"), roll(q, "right")]); const m = (k) => { s1.mark(k); s2.mark(k); };
m("thread"); await glide(p, await spot(ev(p, "chit", ".pin")), 600); await p.mouse.down(); await glide(p, await spot(ev(p, "watch"), .5, .5), 1000); await p.mouse.up(); await p.waitForTimeout(500);
m("move"); await glide(q, await spot(ev(q, "envelope"), .5, .6), 500); await q.mouse.down(); const e = await spot(ev(q, "envelope"), .5, .6); await glide(q, { x: e.x - 60, y: e.y + 190 }, 1100); await q.mouse.up(); await q.waitForTimeout(300);
m("label"); const mid = await q.evaluate(() => { const l = document.querySelector(".t-hit"), c = l.getScreenCTM(), a = l.getPointAtLength(l.getTotalLength() * .5); return { x: a.x * c.a + c.e, y: a.y * c.d + c.f }; }); await glide(q, mid, 500); await q.mouse.down(); await q.mouse.up(); await q.locator(".tag input").waitFor(); await type(q, "six minutes apart", 60); await q.keyboard.press("Enter"); await q.waitForTimeout(1800);
await s1(); await s2(); await b.close();
