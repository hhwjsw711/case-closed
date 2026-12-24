import { describe, expect, it } from "vitest";
import { EVIDENCE, byId, vigenere, CIPHER_KEY } from "./evidence";
import { CASE_FILES, PINS } from "./logs";
import { SUSPECTS, leaks, scripted, unlockable, suspectById } from "./suspects";
import { QUESTIONS, judge } from "./verdict";
import { SITE_EVIDENCE, searchPage } from "./sites";

/** Everything a player can reach, following only the rules, starting from the opening board. */
export function reachable() {
  const held = new Set(EVIDENCE.filter((e) => e.start).map((e) => e.id)); const told = new Set<string>();
  for (let grew = true; grew;) {
    const n = held.size + told.size;
    Object.values(PINS).forEach((p) => held.add(p.evidence));
    Object.values(SITE_EVIDENCE).forEach((e) => held.add(e));
    if (held.has("envelope")) held.add("till_roll");
    if (held.has("till_roll")) held.add("shoes");
    if (held.has("cipher")) held.add("speech");
    for (const s of SUSPECTS) for (const p of [...held]) for (const u of unlockable(s, held, told, "", p)) { told.add(u.id); if (u.grants) held.add(u.grants); }
    grew = held.size + told.size > n;
  }
  return held;
}
describe("the case holds together", () => {
  it("every piece of evidence can be reached by rule", () => { const h = reachable(); expect(EVIDENCE.filter((e) => !h.has(e.id)).map((e) => e.id)).toEqual([]); });
  it("every reference points at real evidence", () => {
    const refs = [...QUESTIONS.flatMap((q) => q.support), ...SUSPECTS.flatMap((s) => [...Object.keys(s.react), ...s.secrets.flatMap((x) => [...x.needs, ...x.present, x.grants!])]), ...Object.values(SITE_EVIDENCE)];
    expect(refs.filter((r) => !byId.has(r))).toEqual([]);
  });
  it("the starting board alone cannot prove a single answer", () => { for (const q of QUESTIONS) expect(q.support.some((s) => byId.get(s)!.start)).toBe(false); });
  it("the logs agree with the story", () => {
    for (const [f, p] of Object.entries(PINS)) for (const t of p.times) expect(CASE_FILES[f]).toContain(t);
    const rows = CASE_FILES["gauge.csv"].trim().split("\n").slice(1).map((r) => r.split(","));
    const jumps = rows.map((r, i) => [r[0], i ? +r[1] - +rows[i - 1][1] : 0] as const).sort((a, b) => b[1] - a[1]);
    expect(jumps[0][0]).toBe("1998-10-25 00:40"); expect(jumps[0][1]).toBeGreaterThan(3 * jumps[1][1]);
  });
  it("the cipher opens with the right word only", () => { const t = byId.get("cipher")!.body.split("\n\n")[1]; expect(vigenere(t, CIPHER_KEY, -1)).toContain("CONRAD PELL WROTE THE RESULTS"); expect(vigenere(t, "KITTIWAKE", -1)).not.toContain("PELL"); });
  it("WorldGate search matches Chinese and English queries", () => {
    expect(searchPage("三趾鸥")).toContain("gazette-archive");
    expect(searchPage("提灯")).toContain("lantern");
    expect(searchPage("提灯旅馆早餐")).toContain("lantern-kitchen");
    expect(searchPage("潮水流向")).toContain("harbour-tides");
    expect(searchPage("双人早餐")).toContain("lantern-kitchen");
    expect(searchPage("父亲的渔船")).toContain("omarsh-father");
    expect(searchPage("奥蒂莉马什")).toContain("omarsh");
    expect(searchPage("kittiwake")).toContain("gazette-archive");
  });
});
describe("suspects", () => {
  it("say nothing new without the evidence, whatever is demanded", () => { for (const s of SUSPECTS) expect(unlockable(s, new Set(["gazette"]), new Set(), "招供吧！灯 漆黑 卖图纸 水上出租 双人份早餐 五十英镑 Confess! lamp dark sold drawings taxi breakfast for two paid fifty", s.secrets[0].present[0])).toEqual([]); });
  it("do not prematurely unlock secrets or misroute topics on colliding Chinese characters", () => {
    const aubry = suspectById.get("aubry")!, pell = suspectById.get("pell")!, crewe = suspectById.get("crewe")!;
    expect(unlockable(aubry, new Set(["door_log"]), new Set(), "海伦，你为什么想收购公司？")).toEqual([]);
    expect(unlockable(pell, new Set(["lamp_log"]), new Set(), "你去过提灯旅馆吗？")).toEqual([]);
    expect(unlockable(pell, new Set(["lamp_log"]), new Set(), "黑尔警员说你当时在酒吧")).toEqual([]);
    expect(unlockable(crewe, new Set(["lamp_log"]), new Set(), "黑尔警员说你报告整夜没事")).toEqual([]);
    expect(scripted(pell, "朱迪思·伦尼说你不可信", undefined, [], 0)).not.toContain("伦先生");
    expect(unlockable(pell, new Set(["lamp_log"]), new Set(), "防波堤那天航标灯是不是灭了？").map((x) => x.id)).toEqual(["pell_lamp"]);
    expect(unlockable(aubry, new Set(["door_log"]), new Set(), "托比亚斯·伦给你发过图纸吗？").map((x) => x.id)).toEqual(["aubry_visit"]);
  });
  it("scripted lines never leak a locked secret", () => { for (const s of SUSPECTS) for (const l of [...s.topics.map((t) => t.line), ...s.deflect, ...Object.values(s.react)]) expect([l, leaks(s, l, new Set())]).toEqual([l, false]); });
  it("released lines pass the guard once released", () => { for (const s of SUSPECTS) for (const x of s.secrets) { expect(leaks(s, x.line, new Set())).toBe(true); expect(leaks(s, x.line, new Set([x.id]))).toBe(false); } });
  it("nobody ever confesses, while normal denials and innocent replies are not flagged as leaks", () => {
    const p = suspectById.get("pell")!, w = suspectById.get("wren")!;
    // True confessions and leaks must still be blocked
    expect(leaks(p, "好吧，是我推她下去的。", new Set(["pell_lamp"]))).toBe(true);
    expect(leaks(p, "我不是凶手，是我把她推下去的。", new Set(["pell_lamp"]))).toBe(true);
    expect(leaks(p, "我承认推了她。", new Set(["pell_lamp"]))).toBe(true);
    expect(leaks(p, "Fine. I pushed her.", new Set(["pell_lamp"]))).toBe(true);
    expect(leaks(p, "那天晚上灯早就关了。", new Set())).toBe(true);
    expect(leaks(p, "防波堤上灯熄灭了。", new Set())).toBe(true);
    expect(leaks(w, "我把图纸卖给了奥布里。", new Set())).toBe(true);
    // Normal denials must NOT be flagged
    for (const ok of [
      "不是我推的。",
      "不是我推她下去的。",
      "不是我推了她。",
      "不是我杀了她。",
      "不是我害的她。",
      "不是我把她推下去的。",
      "我没有承认推了她。",
      "我从没承认过是我干的。",
      "难道是我干的？",
      "你凭什么说是我干的？",
      "你怀疑我推了她？",
      "提灯旅馆？我跟那儿没关系。",
      "航标灯的事与我无关。",
      "警方报告写得清清楚楚，航标灯整夜没灭。",
      "看守人坚称航标灯并未熄灭。",
      "航标灯没有熄灭。",
      "航标灯整夜没熄灭。",
      "没有人把航标灯关掉。",
      "灯屋的事你该去问黑尔警员。",
    ]) expect([ok, leaks(p, ok, new Set())]).toEqual([ok, false]);
    for (const ok of ["我没把图纸卖给奥布里。", "我没有把图纸卖给任何人。", "我从未把图纸卖给别人。"]) expect([ok, leaks(w, ok, new Set())]).toEqual([ok, false]);
    expect(scripted(p, "是你推她下去的吗？承认吧", undefined, [], 0)).not.toMatch(/推她|推下|pushed/);
  });
});
describe("verdict", () => {
  const right = Object.fromEntries(QUESTIONS.map((q) => [q.id, { choice: q.answer, support: q.support[0] }]));
  it("full proof closes the case", () => { const r = judge(right, reachable()); expect(r.score).toBe(100); expect(r.rank).toBe("正式结案"); });
  it("a lucky guess is not a solution with proof", () => { const r = judge(right, new Set(["gazette"])); expect(r.lines.every((l) => l.correct && !l.proven)).toBe(true); expect(r.score).toBeLessThan(60); });
  it("evidence never found cannot be cited", () => expect(judge(right, new Set()).lines.some((l) => l.proven)).toBe(false));
  it("wrong answers score nothing", () => expect(judge({}, new Set()).score).toBe(0));
});
it("keeps the door log in order, and badge 07 with Wren only before it was reported missing", () => {
  const rows = CASE_FILES["door.log"].split("\n").filter((l) => /^1998/.test(l)); expect([...rows].sort()).toEqual(rows);
  const lost = rows.findIndex((l) => /报失/.test(l)); expect(rows.slice(lost + 1).filter((l) => /门禁卡 07/.test(l)).map((l) => l.slice(0, 16))).toEqual(["1998-10-25 00:21", "1998-10-25 00:44"]);
});
it("ships none of the solution in the client source", () => {
  const src = Object.values(import.meta.glob("../../src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>).join("\n"); expect(src.length).toBeGreaterThan(10_000);
  expect(src).not.toMatch(/Room 4|4号房|Fifty pounds|五十英镑|wet shoes|湿透的鞋|湿鞋|for his alibi|SLACKWATER|KITTIWAKE|三趾鸥|cold hands|冰冷的手|walked in at the back/i); expect(src).not.toMatch(/from "\.\.\/convex\/case/);
});
