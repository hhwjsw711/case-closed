import { expect, test, type Page } from "@playwright/test";
const watch = (p: Page) => { const errs: string[] = []; p.on("pageerror", (e) => errs.push(String(e))); p.on("console", (m) => { if (m.type() === "error" && !/401|404/.test(m.text())) errs.push(m.text()); }); return errs; };
const seasoned = (p: Page) => p.addInitScript(() => { try { localStorage.setItem("cc.tour", "done"); } catch { /* the in-game Web runs in a sandboxed frame */ } });
async function open(p: Page, name: string, url = "/") { await seasoned(p); await p.goto(url); if (url === "/") await p.click(".hero .stampit"); await p.fill("#signature", name); if (url === "/") await p.click(".folder .stampbtn"); else await p.click(".slip button"); await expect(p.locator(".pinned").first()).toBeVisible(); return (await p.locator(".casetag").innerText()).match(/Case (\w{6})/)![1]; }
const back = (p: Page) => p.locator(".back").click();
const hold = async (p: Page, id: string) => { const e = p.locator(`[data-ev="${id}"]`); await e.focus(); await p.keyboard.press("Enter"); await expect(p.getByRole("dialog")).toBeVisible(); };
const onBoard = (p: Page, id: string) => expect(p.locator(`[data-ev="${id}"]`)).toHaveCount(1, { timeout: 15_000 });

test("one detective solves the whole case", async ({ page: p }) => {
  test.setTimeout(150_000); const errs = watch(p); await open(p, "Imogen Hart");
  await test.step("torn till roll", async () => {
    await p.click(".boardspot"); await hold(p, "envelope"); await p.click("text=Tape it together"); await expect(p.locator(".torn")).toContainText("do not meet");
    await p.evaluate(() => document.fonts.ready.then(() => 0)); const first = p.locator(".torn li").first(), lastBox = (await p.locator(".torn li").nth(5).boundingBox())!, box = (await first.boundingBox())!; const moved = await first.innerText();
    await p.mouse.move(box.x + 90, box.y + 25); await p.mouse.down(); await p.mouse.move(box.x + 90, lastBox.y + 25, { steps: 12 }); await p.mouse.up(); await expect(p.locator(".torn li").nth(5)).toHaveText(moved);
    for (let want = 0; want < 6; want++) for (let i = 0; i < 6; i++) { const all = await p.locator(".torn li").allInnerTexts(); const at = all.findIndex((x) => x.startsWith(String(4416 + want))); if (at === want) break; await p.locator(".torn li").nth(at).focus(); await p.keyboard.press("ArrowUp"); }
    await p.click("text=Tape it together"); await onBoard(p, "till_roll"); await expect(p.getByRole("dialog")).toContainText("4421"); await p.keyboard.press("Escape"); await back(p);
  });
  await test.step("telephone", async () => {
    await expect(p.locator(".s-phone")).toContainText("ringing", { timeout: 12_000 }); await p.waitForTimeout(5000); await p.click(".s-phone");
    for (let i = 0; i < 2; i++) { const b = p.locator("text=Pick up"); if (!(await b.isVisible().catch(() => false))) { await back(p); await p.click(".s-phone"); } await b.click(); await expect(p.locator("blockquote p")).not.toBeEmpty(); }
    await back(p); await onBoard(p, "shoes");
  });
  await test.step("terminal", async () => {
    await p.click(".s-terminal"); const run = async (c: string, says: RegExp) => { await p.fill(".shell textarea", c); await p.keyboard.press("Enter"); await expect(p.locator(".shell div").last()).toContainText(says, { timeout: 30_000 }); };
    await run("cat lamp.log", /SWITCHED OFF/); await run("pin lamp.log 02:00", /steady then/); await run("pin lamp.log 00:18", /PRINTED/); await run("pin door.log 00:21", /PRINTED/); await run("pin gauge.csv 00:40", /PRINTED/); await run("pin exchange.log 00:12", /PRINTED/);
  });
  await test.step("the 1998 web", async () => {
    await p.click("text=WorldGate"); const f = p.frameLocator("iframe"); const go = async (t: string | RegExp) => f.getByRole("link", { name: t }).first().click(); const print = async (id: string) => { await p.click("text=Print page"); await expect(p.locator(".bar b")).toContainText("Printed"); await expect.poll(() => p.locator(`[data-ev="${id}"]`).count()).toBe(1); }; const dir = () => p.click("text=Directory");
    await p.click("text=Print page"); await expect(p.locator(".bar b")).toContainText("Nothing here");
    await go("~omarsh"); await expect(p.locator(".url")).toContainText("omarsh"); await print("homepage"); await dir();
    await go(/Harbour Authority/); await go(/clock/i); await expect(p.locator(".url")).toContainText("harbour-clocks"); await print("clock_notice"); await dir(); await go(/Harbour Authority/); await go(/set of the flood/i); await expect(p.locator(".url")).toContainText("harbour-tides"); await print("tide_table"); await dir();
    await go(/Lantern/); await go(/kitchen/i); await expect(p.locator(".url")).toContainText("lantern-kitchen"); await print("guest_board"); await dir();
    await f.locator("input").first().fill("kittiwake"); await f.getByRole("button", { name: "Search" }).click(); await expect(f.locator("body")).toContainText("pages for"); await dir();
    await go(/Halcyon/); await go(/staff/i); await f.locator("input[name=user]").fill("omarsh"); await f.locator("input[name=pass]").fill("wrong"); await f.locator("form button").click(); await expect(f.locator("body")).toContainText("not known");
    await f.locator("input[name=user]").fill("omarsh"); await f.locator("input[name=pass]").fill("Kittiwake"); await f.locator("form button").click(); await expect(f.locator("h1")).toContainText("Mail for omarsh");
    const inbox = await f.locator("a").evaluateAll((a) => a.map((x) => x.textContent)); expect(inbox.length).toBeGreaterThan(2);
    for (const [t, id] of [[/badge/, "badge_mail"], [/trial|ledger|cost|figure/i, "ledger"], [/monday/i, "cipher"]] as const) { await go(t); await expect(p.locator(".url")).toContainText(/badge|ledger|monday/); await print(id); await f.getByRole("link", { name: "Inbox" }).click(); await expect(f.locator("h1")).toContainText("Mail for omarsh"); }
    await back(p);
  });
  await test.step("cipher", async () => { await p.click(".boardspot"); await hold(p, "cipher"); await p.fill(".cipher input", "HIGHWATER"); await p.click("text=Copy it out"); await expect(p.locator(".cipher")).toContainText("Nonsense"); await p.fill(".cipher input", "slackwater"); await p.click("text=Copy it out"); await onBoard(p, "speech"); await p.keyboard.press("Escape"); });
  await test.step("a reload loses nothing", async () => { const n = await p.locator(".pinned").count(); await p.reload(); await expect(p.locator(".pinned")).toHaveCount(n); });
  await test.step("interviews", async () => {
    await p.click(".s-recorder");
    for (const [who, ev, says] of [["Ansel Crewe", "lamp_log", "st_crewe"], ["Tobias Wren", "exchange_log", "st_wren"], ["Helene Aubry", "door_log", "st_aubry"], ["Conrad Pell", "lamp_log", "st_pell"], ["Judith Rennie", "guest_board", "st_rennie"]]) {
      await p.locator(".lineup button", { hasText: who }).click(); await p.locator(".transcript select").selectOption(ev); await p.click(".transcript form button"); await expect(p.locator(".them").last()).toBeVisible(); await expect(p.locator(".hiss")).toHaveCount(0, { timeout: 30_000 }); await expect.poll(() => p.locator(`[data-ev="${says}"]`).count(), { timeout: 15_000 }).toBe(1); await back(p); await p.waitForTimeout(2500); }
    await back(p);
  });
  await test.step("wrong accusation, then the right one", async () => {
    const file = async (a: [string, string][]) => { await p.click(".s-file"); for (const [i, [label, ev]] of a.entries()) { const q = p.locator("fieldset").nth(i); await q.getByLabel(label, { exact: true }).check(); await q.locator("select").selectOption(ev); } await p.fill(".theory textarea", "The hour happened twice."); await p.click("text=Sign and close the case"); await expect(p.locator(".verdict")).toBeVisible(); };
    await file([["Tobias Wren", "door_log"], ["1:40, after the clocks went back", "watch"], ["Nothing. It is genuine and it clears him", "chit"], ["She found out about the stolen drawings", "st_wren"], ["The lamp failed", "lamp_log"], ["At the bottom of the harbour", "ladder"]]);
    await expect(p.locator(".bigstamp")).toHaveText("The wrong story"); await expect(p.locator(".verdict")).toContainText("It was Conrad Pell"); await p.screenshot({ path: "test-results/verdict-wrong.png" }); await p.click("text=Reopen the file");
    await file([["Conrad Pell", "shoes"], ["1:40, before the clocks went back", "gauge_log"], ["It was stamped an hour later, in the second 1:46", "till_roll"], ["She was going to expose the forged sea trials", "speech"], ["The keeper was paid to put the lamp out", "st_crewe"], ["Alive, at the Lantern Guest House", "st_rennie"]]);
    await expect(p.locator(".bigstamp")).toHaveText("Case closed"); await expect(p.locator(".verdict")).toContainText("100 per cent"); await p.screenshot({ path: "test-results/verdict-right.png" });
  });
  await p.click("text=Leave the office"); await p.click(".hero .resume"); await expect(p.locator(".bigstamp")).toHaveText("Case closed"); expect(errs).toEqual([]);
});

test("two detectives share one board, live", async ({ browser }) => {
  const mk = async () => { const c = await browser.newContext({ viewport: { width: 1440, height: 810 }, reducedMotion: "reduce" }); return c.newPage(); }; const [a, b] = await Promise.all([mk(), mk()]); const errs = [...watch(a), ...watch(b)];
  const code = await open(a, "Hart"); await open(b, "Okoro", `/?case=${code}`); await expect(a.locator(".people li")).toHaveCount(2); await expect(b.locator(".people")).toContainText("Hart");
  await a.click(".boardspot"); await b.click(".boardspot"); await expect(a.locator(".people")).toContainText("the board"); await a.waitForTimeout(300);
  const chit = a.locator('[data-ev="chit"]'), other = b.locator('[data-ev="chit"]'); const from = (await chit.boundingBox())!, was = (await other.boundingBox())!;
  await a.mouse.move(from.x + 60, from.y + 50); await a.mouse.down(); await a.mouse.move(from.x + 60, from.y + 190, { steps: 10 }); await a.mouse.up(); await expect.poll(async () => (await other.boundingBox())!.y - was.y).toBeGreaterThan(110);
  const pin = (await a.locator('[data-ev="chit"] .pin').boundingBox())!, w = (await a.locator('[data-ev="watch"]').boundingBox())!; await a.mouse.move(pin.x + 7, pin.y + 7); await a.mouse.down(); await a.mouse.move(w.x + 70, w.y + 90, { steps: 10 }); await a.mouse.up(); await expect(b.locator(".threads g")).toHaveCount(1);
  const mid = await a.evaluate(() => { const q = document.querySelector<SVGPathElement>(".t-hit")!, m = q.getScreenCTM()!, at = q.getPointAtLength(q.getTotalLength() * .5); return { x: at.x * m.a + m.e, y: at.y * m.d + m.f }; }); await a.mouse.click(mid.x, mid.y);
  await expect(a.locator(".tag input")).toBeFocused(); await a.keyboard.type("six minutes apart"); await a.keyboard.press("Enter"); await expect(b.locator(".tag")).toContainText("six minutes apart");
  await b.click(".pad"); await b.locator(".sticky").click(); await b.fill(".sticky textarea", "Which 1:40?"); await b.keyboard.press("Enter"); await expect(a.locator(".sticky")).toContainText("Which 1:40?");
  await a.screenshot({ path: "test-results/board-shared.png" });
  await b.locator(".tag button").click(); await b.click(".tag >> text=Cut"); await expect(a.locator(".threads g")).toHaveCount(0);
  await a.locator(".back").click(); await a.click(".s-notebook"); await a.fill(".notebook input", "Meet me at the club"); await a.keyboard.press("Enter"); await b.locator(".back").click(); await b.click(".s-notebook"); await expect(b.locator(".notebook .lines")).toContainText("Meet me at the club");
  await b.context().setOffline(true); await b.waitForTimeout(500); await a.fill(".notebook input", "Still there?"); await a.keyboard.press("Enter"); await b.context().setOffline(false); await expect(b.locator(".notebook .lines")).toContainText("Still there?", { timeout: 20_000 }); expect(errs).toEqual([]);
});

test("bad case numbers, missing names and lost files are handled", async ({ page: p }) => {
  await seasoned(p); await p.goto("/"); await p.click(".hero .stampit"); await p.click(".folder .stampbtn"); await expect(p.locator(".err")).toContainText("Sign your name"); await p.fill("#signature", "<b>Eve</b>"); await p.fill('[aria-label="Case number"]', "ZZZZZZ"); await p.click(".slip button"); await expect(p.locator(".err")).toContainText("No case has that number");
  const code = await (async () => { await p.click(".folder .stampbtn"); await expect(p.locator(".pinned").first()).toBeVisible(); return (await p.locator(".casetag").innerText()).match(/Case (\w{6})/)![1]; })(); await expect(p.locator(".people")).toContainText("<b>Eve</b>");
  await p.evaluate(() => localStorage.setItem("cc.token", "0".repeat(64))); await p.goto(`/?case=${code}`); await expect(p.locator(".lost")).toContainText("not in the cabinet", { timeout: 15_000 }); await p.locator(".lost button").click(); await expect(p.locator(".folder, .hero").first()).toBeVisible();
});

const guide = (p: Page, title: string, timeout = 45_000) => expect(p.locator(".guide h3")).toHaveText(title, { timeout });
test("the demo runs for real, start to finish", async ({ page: p }) => {
  test.setTimeout(120_000); const errs = watch(p); await p.goto("/"); await p.click(".hero >> text=Try the demo"); await guide(p, "Two detectives, one board"); await expect(p.locator(".people li")).toHaveCount(2, { timeout: 20_000 });
  const twin = p.frameLocator(".twin iframe").locator('[data-ev="watch"]'); await expect(twin).toBeVisible(); await p.waitForTimeout(1500); const was = await twin.evaluate((e) => (e as HTMLElement).style.top); const w = (await p.locator('[data-ev="watch"]').boundingBox())!; await p.mouse.move(w.x + 60, w.y + 80); await p.mouse.down(); await p.mouse.move(w.x + 60, w.y + 200, { steps: 10 }); await p.mouse.up(); await expect.poll(() => twin.evaluate((e) => (e as HTMLElement).style.top)).not.toBe(was);
  await guide(p, "Make the argument"); await hold(p, "chit"); await p.locator(".pick select").first().selectOption("watch"); await p.click(".put"); await expect(p.frameLocator(".twin iframe").locator(".threads g")).toHaveCount(1);
  await guide(p, "Ask the machine"); await p.click("text=To the terminal"); await p.click("text=Run it"); await guide(p, "00:40 UTC"); await expect(p.locator(".shell")).toContainText("1998-10-25 00:40"); await p.click("text=Pin the line");
  await guide(p, "Now lean on somebody"); await p.click("text=To the tape recorder"); await p.click("text=Show him the log"); await guide(p, "He talked"); await p.click("text=Show me the record"); await expect(p.locator(".record")).toContainText("2 sessions"); await expect(p.locator(".record")).toContainText("Not sent");
  await p.click(".record >> text=Stay at this desk"); await expect(p.locator(".record")).toHaveCount(0); expect(errs).toEqual([]);
});
for (const [w, h] of [[1440, 810], [390, 844]]) test(`a first case teaches itself at ${w} wide, once`, async ({ browser }) => {
  test.setTimeout(120_000); const p = await (await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })).newPage(); const errs = watch(p); await p.goto("/"); await p.click(".hero .stampit"); await p.fill("#signature", "Hart"); await p.click(".folder .stampbtn");
  await guide(p, "Start at the board"); await p.locator(".boardspot").focus(); await p.keyboard.press("Enter"); await guide(p, "Pick up a paper"); await hold(p, "chit"); await guide(p, "Read the margin"); await p.click(".guide .stampit"); await guide(p, "Run a thread"); await hold(p, "chit"); await p.locator(".pick select").first().selectOption("watch"); await p.click(".put");
  await guide(p, "Somebody is ringing"); await p.click(".guide .stampit"); await p.click("text=Pick up", { timeout: 15_000 }); await guide(p, "Put someone in the chair"); await p.click(".guide .stampit"); await p.locator(".lineup button").nth(1).click(); await p.fill(".transcript textarea, .transcript form input", "Where were you at 1:40?"); await p.click(".transcript form button");
  await guide(p, "Wake the machine"); await p.click(".guide .stampit"); await p.locator(".chips button").first().click(); await guide(p, "The case is yours"); await p.click("text=Get to work"); await expect(p.locator(".guide")).toHaveCount(0); await p.reload(); await expect(p.locator(".pinned").first()).toBeVisible(); await p.waitForTimeout(800); await expect(p.locator(".guide")).toHaveCount(0);
  await p.getByRole("button", { name: /manual/i }).first().click(); await p.click("text=Show me round again"); await guide(p, "Start at the board"); await p.click("text=End the tour"); await expect(p.locator(".guide")).toHaveCount(0); expect(errs).toEqual([]);
});
test("the film loads whole, plays, seeks and hands over to the case", async ({ page: p }) => {
  const errs = watch(p); await p.goto("/"); await p.click(".hero >> text=Watch the film"); const v = p.locator(".film video"); await expect(v).toBeVisible({ timeout: 20_000 }); await expect.poll(() => v.evaluate((e: HTMLVideoElement) => e.currentTime)).toBeGreaterThan(.5); await p.locator(".threadline input").focus(); await v.evaluate((e: HTMLVideoElement) => { e.currentTime = e.duration - .4; }); await expect(p.locator(".after")).toBeVisible(); await p.click(".after .stampit"); await expect(p.locator(".folder")).toBeVisible(); expect(errs).toEqual([]);
});
test("a dead line says so and recovers", async ({ page: p }) => {
  await p.goto("/"); await expect(p.locator(".hero")).toBeVisible(); await p.waitForTimeout(800); await p.context().setOffline(true); await p.click(".hero >> text=Try the demo"); await expect(p.locator(".say .err")).toContainText("No line to the office", { timeout: 40_000 }); await p.context().setOffline(false); await expect(p.locator(".pinned").first()).toBeVisible({ timeout: 30_000 });
});
test("with no sandbox free, the demo says no code ran", async ({ page: p }) => {
  // Stand in for a full Daytona account: the backend's rows arrive marked as the reader's.
  await p.routeWebSocket(/convex/, (ws) => { const up = ws.connectToServer(); up.onMessage((m) => ws.send(typeof m === "string" ? m.replaceAll('"engine":"daytona"', '"engine":"reader"') : m)); });
  test.setTimeout(90_000); await p.goto("/"); await p.click(".hero >> text=Try the demo"); await guide(p, "Two detectives, one board"); await p.click("text=Skip this"); await p.click("text=Skip this"); await p.click("text=To the terminal"); await p.click("text=Run it"); await expect(p.locator(".guide")).toContainText("no Python ran", { timeout: 40_000 }); await guide(p, "Ask the machine"); await p.click("text=Read the jumps"); await guide(p, "00:40 UTC"); await p.click("text=Skip this"); await p.click("text=Skip this"); await p.click("text=Show me the record"); await expect(p.locator(".record")).toContainText("nothing was executed");
});
test("the theme starts by itself, yields to the film, and stays off once turned off", async ({ page: p }) => {
  // Listen where the sound leaves the page: every route to the speakers passes a meter.
  await p.addInitScript(() => { const link = AudioNode.prototype.connect as (...a: unknown[]) => unknown; AudioNode.prototype.connect = function (this: AudioNode, ...a: unknown[]) { if (a[0] instanceof AudioDestinationNode) { const m = this.context.createAnalyser(); m.fftSize = 4096; (window as never as { loud: () => number }).loud = () => { const d = new Float32Array(4096); m.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((x, y) => x + y * y, 0) / 4096); }; link.call(this, m); } return link.apply(this, a); } as never; });
  const loud = async () => { let top = 0; for (let i = 0; i < 6; i++) { top = Math.max(top, await p.evaluate(() => (window as never as { loud?: () => number }).loud?.() ?? 0)); await p.waitForTimeout(80); } return top; };
  const errs = watch(p); await p.goto("/"); await p.locator(".hero h1").click(); await expect(p.locator(".hero .sound")).toHaveAttribute("title", "Sound on"); await expect.poll(loud, { timeout: 12_000 }).toBeGreaterThan(.02);
  await p.click(".hero >> text=Watch the film"); await expect.poll(loud, { timeout: 8_000 }).toBeLessThan(.012); await p.keyboard.press("Escape"); await expect.poll(loud, { timeout: 12_000 }).toBeGreaterThan(.02);
  await p.click(".hero .sound"); await expect(p.locator(".hero .sound")).toHaveAttribute("title", "Sound off"); await expect.poll(loud).toBeLessThan(.001);
  await p.reload(); await p.locator(".hero h1").click(); await p.waitForTimeout(1500); expect(await loud()).toBeLessThan(.001); await p.click(".hero .sound"); await expect.poll(loud, { timeout: 12_000 }).toBeGreaterThan(.02); expect(errs).toEqual([]);
});
