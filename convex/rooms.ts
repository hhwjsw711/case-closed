import { v } from "convex/values";
import { mutation, query, type MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import { clean, discover, fail, hash, heldIds, limit, limits, session, whoIs } from "./lib";
import { EVIDENCE, byId, type Role } from "./case/evidence";
import { SUSPECTS } from "./case/suspects";
import { publicQuestions } from "./case/verdict";

const INKS = ["#9d1c1c", "#1f3f7a", "#23603a", "#5b2a6e", "#8a4b08", "#1d5c63"];
const ROLES: Role[] = ["archivist", "interviewer", "technician"];
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const code = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => ALPHABET[b % ALPHABET.length]).join("");

async function seat(ctx: MutationCtx, roomId: Id<"rooms">, token: string, name: string) {
  if (token.length < 32 || token.length > 128) fail("会话凭证无效。");
  const tokenHash = await hash(token); const n = clean(name, 24) || "侦探";
  const old = await ctx.db.query("members").withIndex("by_token", (q) => q.eq("tokenHash", tokenHash).eq("roomId", roomId)).unique();
  if (old) { await ctx.db.patch(old._id, { name: n, lastSeen: Date.now() }); return; }
  const all = await ctx.db.query("members").withIndex("by_room", (q) => q.eq("roomId", roomId)).take(7);
  if (all.length >= 6) fail("本案已有六位侦探在场，人数已满。");
  await ctx.db.insert("members", { roomId, tokenHash, name: n, role: ROLES[all.length % 3], ink: INKS[all.length], lastSeen: Date.now() });
}
/** Papers the demonstration starts with, beyond the ordinary ones, so nobody has to earn a lead before seeing it used. */
const DEMO_PAPERS = ["lamp_log"];
export const open = mutation({
  args: { token: v.string(), name: v.string(), demo: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    if (!(await limits.limit(ctx, "openRoom")).ok) fail("档案室正忙，请稍后再试。");
    let c = code(); while (await ctx.db.query("rooms").withIndex("by_code", (q) => q.eq("code", c)).unique()) c = code();
    const roomId = await ctx.db.insert("rooms", { code: c, createdAt: Date.now(), status: "open", staffMail: false, told: [], revision: 0, ...(a.demo && { demo: true }) });
    await seat(ctx, roomId, a.token, a.name);
    for (const e of EVIDENCE) if (e.start) await discover(ctx, roomId, e.id, "警署移交");
    if (a.demo) for (const id of DEMO_PAPERS) await discover(ctx, roomId, id, "演示预置证据");
    return { roomId, code: c };
  },
});
export const join = mutation({
  args: { token: v.string(), name: v.string(), code: v.string() },
  handler: async (ctx, a) => {
    if (!(await limits.limit(ctx, "joinRoom")).ok) fail("门口来人太多，请稍后再试。");
    const c = a.code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    const room = await ctx.db.query("rooms").withIndex("by_code", (q) => q.eq("code", c)).unique();
    if (!room) return { error: "找不到该编号对应的案件。" };
    await seat(ctx, room._id, a.token, a.name); return { roomId: room._id, code: c };
  },
});
export const beat = mutation({
  args: { ...session, looking: v.optional(v.string()) },
  handler: async (ctx, a) => { const { me } = await whoIs(ctx, a); await limit(ctx, "board", me._id); await ctx.db.patch(me._id, { lastSeen: Date.now(), looking: a.looking?.slice(0, 40) }); },
});
export const people = query({
  args: session,
  handler: async (ctx, a) => { const { me } = await whoIs(ctx, a);
    return (await ctx.db.query("members").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(6)).map((m) => ({ id: m._id, name: m.name, role: m.role, ink: m.ink, looking: m.looking, lastSeen: m.lastSeen, me: m._id === me._id })); },
});
/** Everything on the board. Contains only what this room has discovered. */
export const board = query({
  args: session,
  handler: async (ctx, a) => {
    const { me, room } = await whoIs(ctx, a); const by = <T extends "pins" | "threads" | "notes">(t: T) => ctx.db.query(t).withIndex("by_room" as never, (q: any) => q.eq("roomId", a.roomId)).take(120);
    const [pins, threads, notes, members] = await Promise.all([by("pins"), by("threads"), by("notes"), ctx.db.query("members").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(6)]);
    const covered = new Set(members.map((m) => m.role));
    return {
      code: room.code, demo: !!room.demo, status: room.status, staffMail: room.staffMail, verdict: room.verdict ? JSON.parse(room.verdict) : null,
      evidence: pins.map((p) => { const e = byId.get(p.evidenceId)!;
        // A specialism nobody holds is open to everyone, so solo players miss nothing.
        const lens = e.lens && (e.lens.role === me.role || !covered.has(e.lens.role)) ? e.lens : null;
        return { id: e.id, title: e.title, kind: e.kind, body: e.body, image: e.image, about: e.about ?? [], x: p.x, y: p.y, rot: p.rot, z: p.z, foundBy: p.foundBy, foundAt: p.foundAt, start: !!e.start, lens, lensElsewhere: e.lens && !lens ? e.lens.role : null }; }),
      threads, notes,
      suspects: SUSPECTS.map(({ id, name, role, blurb }) => ({ id, name, role, blurb })), questions: publicQuestions,
    };
  },
});
/** A nudge toward the next open lead. It never states a conclusion. */
export const hint = query({
  args: session,
  handler: async (ctx, a) => { const { room } = await whoIs(ctx, a); const h = await heldIds(ctx, a.roomId); const t = new Set(room.told);
    const steps: [boolean, string][] = [
      [h.has("till_roll"), "证据板上有一个信封。有人费了番功夫，把里面的东西撕碎了。"],
      [h.has("homepage"), "她的名片上写着一切都在她的主页上。桌面上的终端电脑可以访问互联网。"],
      [h.has("clock_notice"), "梅罗港务局发布了官方通告，其中有一则事关时钟。"],
      [h.has("shoes"), "桌上的电话值得接听一下。"],
      [h.has("gauge_log") && h.has("door_log"), "验潮站的机器保留着自己的运行日志。记得按 UTC 时间来读。"],
      [h.has("lamp_log") && h.has("exchange_log"), "那块磁盘里还有两份日志：防波堤航标灯，以及城镇电话交换局。"],
      [h.has("cipher"), "翠鸟潮汐的员工邮箱需要密码：当年把姐妹俩救下来的那条船。《公报》留有历史档案。"],
      [h.has("speech"), "附件经过了加密。她的个人主页里写着渔民所用的那个词。"],
      [h.has("guest_board"), "涨潮会把会游泳的人冲去哪里？去看看那道石阶上方是谁在打理厨房。"],
      [t.has("crewe_bribe"), "把航标灯的电流记录摆到看守人面前。"],
      [t.has("wren_sold"), "问问托比亚斯·伦，那天从他公寓打出的电话是怎么回事。"],
      [t.has("pell_lamp"), "跟佩尔聊聊那天夜里的防波堤。留意他说出了哪些他本不该知道的事。"],
      [t.has("rennie_alive"), "把厨房留言板拿给朱迪思·伦尼看。说话轻声一点。"],
    ];
    return steps.find(([done]) => !done)?.[1] ?? "你已经掌握了全部所需线索。打开桌上的结案卷宗，写下真相吧。"; },
});
