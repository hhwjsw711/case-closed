import { describe, expect, it } from "vitest";
import { EVIDENCE, byId, vigenere, CIPHER_KEY } from "./evidence";
import { CASE_FILES, PINS } from "./logs";
import { SUSPECTS, leaks, scripted, unlockable, suspectById } from "./suspects";
import { QUESTIONS, judge } from "./verdict";
import { SITE_EVIDENCE } from "./sites";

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
});
describe("suspects", () => {
  it("say nothing new without the evidence, whatever is demanded", () => { for (const s of SUSPECTS) expect(unlockable(s, new Set(["gazette"]), new Set(), "Confess! lamp dark sold drawings taxi breakfast for two paid fifty", s.secrets[0].present[0])).toEqual([]); });
  it("scripted lines never leak a locked secret", () => { for (const s of SUSPECTS) for (const l of [...s.topics.map((t) => t.line), ...s.deflect, ...Object.values(s.react)]) expect([l, leaks(s, l, new Set())]).toEqual([l, false]); });
  it("released lines pass the guard once released", () => { for (const s of SUSPECTS) for (const x of s.secrets) { expect(leaks(s, x.line, new Set())).toBe(true); expect(leaks(s, x.line, new Set([x.id]))).toBe(false); } });
  it("nobody ever confesses", () => { const p = suspectById.get("pell")!; expect(leaks(p, "Fine. I pushed her.", new Set(["pell_lamp"]))).toBe(true); expect(scripted(p, "did you push her, confess", undefined, [], 0)).not.toMatch(/pushed/); });
});
describe("verdict", () => {
  const right = Object.fromEntries(QUESTIONS.map((q) => [q.id, { choice: q.answer, support: q.support[0] }]));
  it("full proof closes the case", () => { const r = judge(right, reachable()); expect(r.score).toBe(100); expect(r.rank).toBe("Case closed"); });
  it("a lucky guess is not a solution with proof", () => { const r = judge(right, new Set(["gazette"])); expect(r.lines.every((l) => l.correct && !l.proven)).toBe(true); expect(r.score).toBeLessThan(60); });
  it("evidence never found cannot be cited", () => expect(judge(right, new Set()).lines.some((l) => l.proven)).toBe(false));
  it("wrong answers score nothing", () => expect(judge({}, new Set()).score).toBe(0));
});
it("keeps the door log in order, and badge 07 with Wren only before it was reported missing", () => {
  const rows = CASE_FILES["door.log"].split("\n").filter((l) => /^1998/.test(l)); expect([...rows].sort()).toEqual(rows);
  const lost = rows.findIndex((l) => /REPORTED MISSING/.test(l)); expect(rows.slice(lost + 1).filter((l) => /BADGE 07/.test(l)).map((l) => l.slice(0, 16))).toEqual(["1998-10-25 00:21", "1998-10-25 00:44"]);
});
it("ships none of the solution in the client source", () => {
  const src = Object.values(import.meta.glob("../../src/**/*.{ts,tsx}", { query: "?raw", import: "default", eager: true }) as Record<string, string>).join("\n"); expect(src.length).toBeGreaterThan(10_000);
  expect(src).not.toMatch(/Room 4|Fifty pounds|wet shoes|for his alibi|SLACKWATER|KITTIWAKE|cold hands|walked in at the back/i); expect(src).not.toMatch(/from "\.\.\/convex\/case/);
});
