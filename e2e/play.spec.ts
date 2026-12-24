import { expect, test, type Page } from "@playwright/test";
const watch = (p: Page) => { const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/401|404/.test(m.text())) errs.push(m.text()); }); return errs; };
const seasoned = (p: Page) => p.addInitScript(() => { try { localStorage.setItem("cc.tour", "done"); } catch { /* the in-game Web runs in a sandboxed frame */ } });
async function open(p: Page, name: string, url = "/") { await seasoned(p); await p.goto(url); if (url === "/") await p.click(".hero .stampit"); await p.fill("#signature", name); if (url === "/") await p.click(".folder .stampbtn"); else await p.click(".slip button"); await expect(p.locator(".pinned").first()).toBeVisible(); return (await p.locator(".casetag").innerText()).match(/案件 (\w{6})/)![1]; }
const back = (p: Page) => p.locator(".back").click();
const hold = async (p: Page, id: string) => { const e = p.locator(`[data-ev="${id}"]`); await e.focus(); await p.keyboard.press("Enter"); await expect(p.getByRole("dialog")).toBeVisible(); };
const onBoard = (p: Page, id: string) => expect(p.locator(`[data-ev="${id}"]`)).toHaveCount(1, { timeout: 15_000 });

test("one detective solves the whole case", async ({ page: p }) => {
  test.setTimeout(150_000); const errs = watch(p); await open(p, "伊莫金·哈特");
  await test.step("torn till roll", async () => {
    await p.click(".boardspot"); await hold(p, "envelope"); await p.click("text=用胶带粘好"); await expect(p.locator(".torn")).toContainText("撕口还没对上");
    await p.evaluate(() => document.fonts.ready.then(() => 0)); const first = p.locator(".torn li").first(), lastBox = (await p.locator(".torn li").nth(5).boundingBox())!, box = (await first.boundingBox())!; const moved = await first.innerText();
    await p.mouse.move(box.x + 90, box.y + 25); await p.mouse.down(); await p.mouse.move(box.x + 90, lastBox.y + 25, { steps: 12 }); await p.mouse.up(); await expect(p.locator(".torn li").nth(5)).toHaveText(moved);
    for (let want = 0; want < 6; want++) for (let i = 0; i < 6; i++) { const all = await p.locator(".torn li").allInnerTexts(); const at = all.findIndex((x) => x.startsWith(String(4416 + want))); if (at === want) break; await p.locator(".torn li").nth(at).focus(); await p.keyboard.press("ArrowUp"); }
    await p.click("text=用胶带粘好"); await onBoard(p, "till_roll"); await expect(p.getByRole("dialog")).toContainText("4421"); await p.keyboard.press("Escape"); await back(p);
  });
  await test.step("telephone", async () => {
    await expect(p.locator(".s-phone")).toContainText("响铃", { timeout: 12_000 }); await p.waitForTimeout(5000); await p.click(".s-phone");
    for (let i = 0; i < 2; i++) { const b = p.locator("text=接听"); if (!(await b.isVisible().catch(() => false))) { await back(p); await p.click(".s-phone"); } await b.click(); await expect(p.locator("blockquote p")).not.toBeEmpty(); }
    await back(p); await onBoard(p, "shoes");
  });
  await test.step("terminal", async () => {
    await p.click(".s-terminal"); const run = async (c: string, says: RegExp) => { await p.fill(".shell textarea", c); await p.keyboard.press("Enter"); await expect(p.locator(".shell div").last()).toContainText(says, { timeout: 30_000 }); };
    await run("cat lamp.log", /灯屋手动关闭/); await run("pin lamp.log 02:00", /很稳定/); await run("pin lamp.log 00:18", /已打印并钉上证据板/); await run("pin door.log 00:21", /已打印并钉上证据板/); await run("pin gauge.csv 00:40", /已打印并钉上证据板/); await run("pin exchange.log 00:12", /已打印并钉上证据板/);
  });
  await test.step("the 1998 web", async () => {
    await p.click("text=万维门户"); const f = p.frameLocator("iframe"); const go = async (t: string | RegExp) => f.getByRole("link", { name: t }).first().click(); const print = async (id: string) => { await p.click("text=打印页面"); await expect(p.locator(".bar b")).toContainText("已打印"); await expect.poll(() => p.locator(`[data-ev="${id}"]`).count()).toBe(1); }; const dir = () => p.click("text=目录");
    await p.click("text=打印页面"); await expect(p.locator(".bar b")).toContainText("没什么值得打印");
    await go("~omarsh"); await expect(p.locator(".url")).toContainText("omarsh"); await print("homepage"); await dir();
    await go(/梅罗港务局/); await go(/时钟回拨/); await expect(p.locator(".url")).toContainText("harbour-clocks"); await print("clock_notice"); await dir(); await go(/梅罗港务局/); await go(/涨潮流向/); await expect(p.locator(".url")).toContainText("harbour-tides"); await print("tide_table"); await dir();
    await go(/提灯旅馆/); await go(/厨房留言板/); await expect(p.locator(".url")).toContainText("lantern-kitchen"); await print("guest_board"); await dir();
    await f.locator("input").first().fill("kittiwake"); await f.getByRole("button", { name: "搜索" }).click(); await expect(f.locator("body")).toContainText("相关的页面"); await dir();
    await go(/翠鸟潮汐/); await go(/员工邮箱/); await f.locator("input[name=user]").fill("omarsh"); await f.locator("input[name=pass]").fill("wrong"); await f.locator("form button").click(); await expect(f.locator("body")).toContainText("不正确");
    await f.locator("input[name=user]").fill("omarsh"); await f.locator("input[name=pass]").fill("Kittiwake"); await f.locator("form button").click(); await expect(f.locator("h1")).toContainText("omarsh 的收件箱");
    const inbox = await f.locator("a").evaluateAll((a) => a.map((x) => x.textContent)); expect(inbox.length).toBeGreaterThan(2);
    for (const [t, id] of [[/门禁卡/, "badge_mail"], [/账目/, "ledger"], [/周一/, "cipher"]] as const) { await go(t); await expect(p.locator(".url")).toContainText(/badge|ledger|monday/); await print(id); await f.getByRole("link", { name: "返回收件箱" }).click(); await expect(f.locator("h1")).toContainText("omarsh 的收件箱"); }
    await back(p);
  });
  await test.step("cipher", async () => { await p.click(".boardspot"); await hold(p, "cipher"); await p.fill(".cipher input", "HIGHWATER"); await p.click("text=抄录下来"); await expect(p.locator(".cipher")).toContainText("毫无意义"); await p.fill(".cipher input", "slackwater"); await p.click("text=抄录下来"); await onBoard(p, "speech"); await p.keyboard.press("Escape"); });
  await test.step("a reload loses nothing", async () => { const n = await p.locator(".pinned").count(); await p.reload(); await expect(p.locator(".pinned")).toHaveCount(n); });
  await test.step("interviews", async () => {
    await p.click(".s-recorder");
    for (const [who, ev, says] of [["安塞尔·克鲁", "lamp_log", "st_crewe"], ["托比亚斯·伦", "exchange_log", "st_wren"], ["海伦·奥布里", "door_log", "st_aubry"], ["康拉德·佩尔", "lamp_log", "st_pell"], ["朱迪思·伦尼", "guest_board", "st_rennie"]]) {
      await p.locator(".lineup button", { hasText: who }).click(); await p.locator(".transcript select").selectOption(ev); await p.click(".transcript form button"); await expect(p.locator(".them").last()).toBeVisible(); await expect(p.locator(".hiss")).toHaveCount(0, { timeout: 30_000 }); await expect.poll(() => p.locator(`[data-ev="${says}"]`).count(), { timeout: 15_000 }).toBe(1); await back(p); await p.waitForTimeout(2500); }
    await back(p);
  });
  await test.step("wrong accusation, then the right one", async () => {
    const file = async (a: [string, string][]) => { await p.click(".s-file"); for (const [i, [label, ev]] of a.entries()) { const q = p.locator("fieldset").nth(i); await q.getByLabel(label, { exact: true }).check(); await q.locator("select").selectOption(ev); } await p.fill(".theory textarea", "那一夜有一个小时发生了两次。"); await p.click("text=签字并结案"); await expect(p.locator(".verdict")).toBeVisible(); };
    await file([["托比亚斯·伦", "door_log"], ["凌晨 1:40，时钟回拨之后", "watch"], ["没有问题，它是真的，能证明他清白", "chit"], ["她发现了图纸被盗卖的事", "st_wren"], ["航标灯发生故障", "lamp_log"], ["沉在港口海底", "ladder"]]);
    await expect(p.locator(".bigstamp")).toHaveText("推理失实"); await expect(p.locator(".verdict")).toContainText("是康拉德·佩尔"); await p.screenshot({ path: "test-results/verdict-wrong.png" }); await p.click("text=重新开启卷宗");
    await file([["康拉德·佩尔", "shoes"], ["凌晨 1:40，时钟回拨之前", "gauge_log"], ["它是在一小时后的第二个 1:46 打印的", "till_roll"], ["她准备揭穿伪造海试数据的真相", "speech"], ["看守人收了钱，故意把航标灯关掉了", "st_crewe"], ["还活着，藏在提灯旅馆", "st_rennie"]]);
    await expect(p.locator(".bigstamp")).toHaveText("正式结案"); await expect(p.locator(".verdict")).toContainText("100%"); await p.screenshot({ path: "test-results/verdict-right.png" });
  });
  await p.click("text=离开事务所"); await p.click(".hero .resume"); await expect(p.locator(".bigstamp")).toHaveText("正式结案"); expect(errs).toEqual([]);
});

test("two detectives share one board, live", async ({ browser }) => {
  const mk = async () => { const c = await browser.newContext({ viewport: { width: 1440, height: 810 }, reducedMotion: "reduce" }); return c.newPage(); }; const [a, b] = await Promise.all([mk(), mk()]); const errs = [...watch(a), ...watch(b)];
  const code = await open(a, "哈特"); await open(b, "奥科罗", `/?case=${code}`); await expect(a.locator(".people li")).toHaveCount(2); await expect(b.locator(".people")).toContainText("哈特");
  await a.click(".boardspot"); await b.click(".boardspot"); await expect(a.locator(".people")).toContainText("证据板"); await a.waitForTimeout(300);
  const chit = a.locator('[data-ev="chit"]'), other = b.locator('[data-ev="chit"]'); const from = (await chit.boundingBox())!, was = (await other.boundingBox())!;
  await a.mouse.move(from.x + 60, from.y + 50); await a.mouse.down(); await a.mouse.move(from.x + 60, from.y + 190, { steps: 10 }); await a.mouse.up(); await expect.poll(async () => (await other.boundingBox())!.y - was.y).toBeGreaterThan(110);
  const pin = (await a.locator('[data-ev="chit"] .pin').boundingBox())!, w = (await a.locator('[data-ev="watch"]').boundingBox())!; await a.mouse.move(pin.x + 7, pin.y + 7); await a.mouse.down(); await a.mouse.move(w.x + 70, w.y + 90, { steps: 10 }); await a.mouse.up(); await expect(b.locator(".threads g")).toHaveCount(1);
  const mid = await a.evaluate(() => { const q = document.querySelector<SVGPathElement>(".t-hit")!, m = q.getScreenCTM()!, at = q.getPointAtLength(q.getTotalLength() * .5); return { x: at.x * m.a + m.e, y: at.y * m.d + m.f }; }); await a.mouse.click(mid.x, mid.y);
  await expect(a.locator(".tag input")).toBeFocused(); await a.keyboard.type("相隔六分钟"); await a.keyboard.press("Enter"); await expect(b.locator(".tag")).toContainText("相隔六分钟");
  await b.click(".pad"); await b.locator(".sticky").click(); await b.fill(".sticky textarea", "哪一个 1:40？"); await b.keyboard.press("Enter"); await expect(a.locator(".sticky")).toContainText("哪一个 1:40？");
  await a.screenshot({ path: "test-results/board-shared.png" });
  await b.locator(".tag button").click(); await b.click(".tag >> text=剪断"); await expect(a.locator(".threads g")).toHaveCount(0);
  await a.locator(".back").click(); await a.click(".s-notebook"); await a.fill(".notebook input", "俱乐部见"); await a.keyboard.press("Enter"); await b.locator(".back").click(); await b.click(".s-notebook"); await expect(b.locator(".notebook .lines")).toContainText("俱乐部见");
  await b.context().setOffline(true); await b.waitForTimeout(500); await a.fill(".notebook input", "还在吗？"); await a.keyboard.press("Enter"); await b.context().setOffline(false); await expect(b.locator(".notebook .lines")).toContainText("还在吗？", { timeout: 20_000 }); expect(errs).toEqual([]);
});

test("bad case numbers, missing names and lost files are handled", async ({ page: p }) => {
  await seasoned(p); await p.goto("/"); await p.click(".hero .stampit"); await p.click(".folder .stampbtn"); await expect(p.locator(".err")).toContainText("请先签下你的名字"); await p.fill("#signature", "<b>Eve</b>"); await p.fill('[aria-label="案件编号"]', "ZZZZZZ"); await p.click(".slip button"); await expect(p.locator(".err")).toContainText("找不到该编号对应的案件");
  const code = await (async () => { await p.click(".folder .stampbtn"); await expect(p.locator(".pinned").first()).toBeVisible(); return (await p.locator(".casetag").innerText()).match(/案件 (\w{6})/)![1]; })(); await expect(p.locator(".people")).toContainText("<b>Eve</b>");
  await p.evaluate(() => localStorage.setItem("cc.token", "0".repeat(64))); await p.goto(`/?case=${code}`); await expect(p.locator(".lost")).toContainText("档案柜里找不到这份卷宗", { timeout: 15_000 }); await p.locator(".lost button").click(); await expect(p.locator(".folder, .hero").first()).toBeVisible();
});

const guide = (p: Page, title: string, timeout = 45_000) => expect(p.locator(".guide h3")).toHaveText(title, { timeout });
test("the demo runs for real, start to finish", async ({ page: p }) => {
  test.setTimeout(120_000); const errs = watch(p); await p.goto("/"); await p.click(".hero >> text=体验演示"); await guide(p, "两位侦探，一块证据板"); await expect(p.locator(".people li")).toHaveCount(2, { timeout: 20_000 });
  const twin = p.frameLocator(".twin iframe").locator('[data-ev="watch"]'); await expect(twin).toBeVisible(); await p.waitForTimeout(1500); const was = await twin.evaluate((e) => (e as HTMLElement).style.top); const w = (await p.locator('[data-ev="watch"]').boundingBox())!; await p.mouse.move(w.x + 60, w.y + 80); await p.mouse.down(); await p.mouse.move(w.x + 60, w.y + 200, { steps: 10 }); await p.mouse.up(); await expect.poll(() => twin.evaluate((e) => (e as HTMLElement).style.top)).not.toBe(was);
  await guide(p, "建立你的论点"); await hold(p, "chit"); await p.locator(".pick select").first().selectOption("watch"); await p.click(".put"); await expect(p.frameLocator(".twin iframe").locator(".threads g")).toHaveCount(1);
  await guide(p, "询问这台机器"); await p.click("text=前往电脑终端"); await p.click("text=运行脚本"); await guide(p, "00:40 UTC"); await expect(p.locator(".shell")).toContainText("1998-10-25 00:40"); await p.click("text=钉上这一行");
  await guide(p, "现在向证人施压"); await p.click("text=前往审讯录音机"); await p.click("text=向他出示日志"); await guide(p, "他开口了"); await p.click("text=查看运行记录"); await expect(p.locator(".record")).toContainText("2 个会话"); await expect(p.locator(".record")).toContainText("尚未派出");
  await p.click(".record >> text=留在这张桌前"); await expect(p.locator(".record")).toHaveCount(0); expect(errs).toEqual([]);
});
for (const [w, h] of [[1440, 810], [390, 844]]) test(`a first case teaches itself at ${w} wide, once`, async ({ browser }) => {
  test.setTimeout(120_000); const p = await (await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })).newPage(); const errs = watch(p); await p.goto("/"); await p.click(".hero .stampit"); await p.fill("#signature", "哈特"); await p.click(".folder .stampbtn");
  await guide(p, "从证据板开始"); await p.locator(".boardspot").focus(); await p.keyboard.press("Enter"); await guide(p, "拿起一份文件"); await hold(p, "chit"); await guide(p, "留意页边批注"); await p.click(".guide .stampit"); await guide(p, "拉一根红线"); await hold(p, "chit"); await p.locator(".pick select").first().selectOption("watch"); await p.click(".put");
  await guide(p, "电话响了"); await p.click(".guide .stampit"); await p.click("text=接听", { timeout: 15_000 }); await guide(p, "请人坐上审讯椅"); await p.click(".guide .stampit"); await p.locator(".lineup button").nth(1).click(); await p.fill(".transcript textarea, .transcript form input", "凌晨 1:40 时你在哪里？"); await p.click(".transcript form button");
  await guide(p, "唤醒那台电脑"); await p.click(".guide .stampit"); await p.locator(".chips button").first().click(); await guide(p, "现在案件交给你了"); await p.click("text=开始调查"); await expect(p.locator(".guide")).toHaveCount(0); await p.reload(); await expect(p.locator(".pinned").first()).toBeVisible(); await p.waitForTimeout(800); await expect(p.locator(".guide")).toHaveCount(0);
  await p.getByRole("button", { name: /手册/ }).first().click(); await p.click("text=重新带我熟悉一遍"); await guide(p, "从证据板开始"); await p.click("text=结束引导"); await expect(p.locator(".guide")).toHaveCount(0); expect(errs).toEqual([]);
});
test("the film loads whole, plays, seeks and hands over to the case", async ({ page: p }) => {
  const errs = watch(p); await p.goto("/"); await p.click(".hero >> text=观看短片"); const v = p.locator(".film video"); await expect(v).toBeVisible({ timeout: 20_000 }); await expect.poll(() => v.evaluate((e: HTMLVideoElement) => e.currentTime)).toBeGreaterThan(.5); await p.locator(".threadline input").focus(); await v.evaluate((e: HTMLVideoElement) => { e.currentTime = e.duration - .4; }); await expect(p.locator(".after")).toBeVisible(); await p.click(".after .stampit"); await expect(p.locator(".folder")).toBeVisible(); expect(errs).toEqual([]);
});
test("a dead line says so and recovers", async ({ page: p }) => {
  await p.goto("/"); await expect(p.locator(".hero")).toBeVisible(); await p.waitForTimeout(800); await p.context().setOffline(true); await p.click(".hero >> text=体验演示"); await expect(p.locator(".say .err")).toContainText("无法接通事务所线路", { timeout: 40_000 }); await p.context().setOffline(false); await expect(p.locator(".pinned").first()).toBeVisible({ timeout: 30_000 });
});
test("with no sandbox free, the demo says no code ran", async ({ page: p }) => {
  // Stand in for a full Daytona account: the backend's rows arrive marked as the reader's.
  await p.routeWebSocket(/convex/, (ws) => { const up = ws.connectToServer(); up.onMessage((m) => ws.send(typeof m === "string" ? m.replaceAll('"engine":"daytona"', '"engine":"reader"') : m)); });
  test.setTimeout(90_000); await p.goto("/"); await p.click(".hero >> text=体验演示"); await guide(p, "两位侦探，一块证据板"); await p.click("text=跳过此步"); await p.click("text=跳过此步"); await p.click("text=前往电脑终端"); await p.click("text=运行脚本"); await expect(p.locator(".guide")).toContainText("未运行 Python", { timeout: 40_000 }); await guide(p, "询问这台机器"); await p.click("text=查看跳变"); await guide(p, "00:40 UTC"); await p.click("text=跳过此步"); await p.click("text=跳过此步"); await p.click("text=查看运行记录"); await expect(p.locator(".record")).toContainText("未执行任何代码");
});
test("the theme starts by itself, yields to the film, and stays off once turned off", async ({ page: p }) => {
  // Listen where the sound leaves the page: every route to the speakers passes a meter.
  await p.addInitScript(() => { const link = AudioNode.prototype.connect as (...a: unknown[]) => unknown; AudioNode.prototype.connect = function (this: AudioNode, ...a: unknown[]) { if (a[0] instanceof AudioDestinationNode) { const m = this.context.createAnalyser(); m.fftSize = 4096; (window as never as { loud: () => number }).loud = () => { const d = new Float32Array(4096); m.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((x, y) => x + y * y, 0) / 4096); }; link.call(this, m); } return link.apply(this, a); } as never; });
  const loud = async () => { let top = 0; for (let i = 0; i < 6; i++) { top = Math.max(top, await p.evaluate(() => (window as never as { loud?: () => number }).loud?.() ?? 0)); await p.waitForTimeout(80); } return top; };
  const errs = watch(p); await p.goto("/"); await p.locator(".hero h1").click(); await expect(p.locator(".hero .sound")).toHaveAttribute("title", "声音已开启"); await expect.poll(loud, { timeout: 12_000 }).toBeGreaterThan(.02);
  await p.click(".hero >> text=观看短片"); await expect.poll(loud, { timeout: 8_000 }).toBeLessThan(.012); await p.keyboard.press("Escape"); await expect.poll(loud, { timeout: 12_000 }).toBeGreaterThan(.02);
  await p.click(".hero .sound"); await expect(p.locator(".hero .sound")).toHaveAttribute("title", "声音已关闭"); await expect.poll(loud).toBeLessThan(.001);
  await p.reload(); await p.locator(".hero h1").click(); await p.waitForTimeout(1500); expect(await loud()).toBeLessThan(.001); await p.click(".hero .sound"); await expect.poll(loud, { timeout: 12_000 }).toBeGreaterThan(.02); expect(errs).toEqual([]);
});
