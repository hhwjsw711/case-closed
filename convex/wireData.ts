import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { discover, limit, limits, session, whoIs } from "./lib";

const CALLS: Record<string, { from: string; text: string; grants?: string }> = {
  constable: { from: "黑尔警员", text: "我是黑尔。那份备忘录是我凌晨四点写的，我倒宁愿自己判断错了。海港俱乐部清扫垃圾桶时，把里面的东西装进一个信封交给了我。我一直没拆开，也许你该看看。" },
  steward: { from: "海港俱乐部管家", text: "看来你已经拿到收银纸卷了。这话我只说一遍：我把挂钟往回拨之后，那位先生来衣帽间存了双鞋，整双鞋都湿透了——沾的是海水盐渍，不是雨水。我留着寄存牌，这就叫学徒给你送过去。", grants: "shoes" },
};
export const calls = query({ args: session, handler: async (ctx, a) => { await whoIs(ctx, a);
  const [calls, wire] = await Promise.all([ctx.db.query("calls").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(20), ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).first()]);
  // Until somebody lifts the receiver, a client learns only that it is ringing.
  return { calls: calls.map((c) => ({ _id: c._id, heard: c.heard, from: c.heard ? c.from : "", text: c.heard ? c.text : "" })), linked: !!wire, line: process.env.PHOTON_LINE_NUMBER ?? null }; } });
export const ring = internalMutation({ args: { roomId: v.id("rooms"), key: v.string() }, handler: async (ctx, a) => {
  const c = CALLS[a.key]; if (!c || (await ctx.db.query("calls").withIndex("by_room", (q) => q.eq("roomId", a.roomId).eq("key", a.key)).unique())) return;
  const id = await ctx.db.insert("calls", { roomId: a.roomId, key: a.key, from: c.from, text: c.text, grants: c.grants, heard: false });
  for (const w of await ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(6)) await ctx.scheduler.runAfter(0, internal.wire.deliver, { spaceId: w.spaceId, text: `${c.from}：${c.text}`, callId: id }); } });
export const pickUp = mutation({ args: { ...session, id: v.id("calls") }, handler: async (ctx, a) => { const { me } = await whoIs(ctx, a); await limit(ctx, "board", me._id); const c = await ctx.db.get(a.id); if (c?.roomId !== a.roomId) return; await ctx.db.patch(c._id, { heard: true }); if (c.grants) await discover(ctx, a.roomId, c.grants, c.from); } });
export const firstCall = mutation({ args: session, handler: async (ctx, a) => { const { room } = await whoIs(ctx, a); if (!room.demo) await ctx.scheduler.runAfter(6000, internal.wireData.ring, { roomId: a.roomId, key: "constable" }); } });
export const unlink = mutation({ args: session, handler: async (ctx, a) => { await whoIs(ctx, a); for (const w of await ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(6)) await ctx.db.delete(w._id); } });
export const relayed = internalMutation({ args: { id: v.id("calls"), ok: v.boolean() }, handler: (ctx, a) => ctx.db.patch(a.id, { relayed: a.ok ? "sent" : "failed" }) });

/** A verified text from a player. "CASE ABC234" opts in; "STOP" opts out; anything else is a question for the desk. */
export const inbound = internalMutation({ args: { messageId: v.string(), spaceId: v.string(), text: v.string() }, handler: async (ctx, a): Promise<string | null> => {
  if (await ctx.db.query("wireSeen").withIndex("by_message", (q) => q.eq("messageId", a.messageId)).unique()) return null; await ctx.db.insert("wireSeen", { messageId: a.messageId });
  if (!(await limits.limit(ctx, "wire", { key: a.spaceId })).ok) return null;
  const mine = await ctx.db.query("wires").withIndex("by_space", (q) => q.eq("spaceId", a.spaceId)).take(10); const t = a.text.trim();
  if (/^(stop\b|停止|挂断|退订)/i.test(t)) { for (const w of mine) await ctx.db.delete(w._id); return "线路已断开。梅罗港将不再向你发送消息。"; }
  const code = t.toUpperCase().match(/(?:\bCASE|案件)[\s:：-]*([A-Z2-9]{6})\b/)?.[1];
  if (code) { const room = await ctx.db.query("rooms").withIndex("by_code", (q) => q.eq("code", code)).unique(); if (!room) return "找不到该编号对应的案件。";
    if (!mine.some((w) => w.roomId === room._id)) { if ((await ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", room._id)).take(6)).length >= 6) return "该案件的外线接入数已达上限。"; await ctx.db.insert("wires", { roomId: room._id, spaceId: a.spaceId, linkedAt: Date.now() }); }
    return "梅罗港交换台。已为你接通本案，证人来电将同步发至此处。卡壳时回复「提示」（或 HINT），回复「停止」（或 STOP）即可挂断。本案纯属虚构游戏。"; }
  if (!mine.length) return "梅罗港交换台。请发送「案件」或 CASE 加六位案件编号（如 案件 ABC234 或 CASE ABC234）接通案件。";
  return /^(hint|help|stuck|提示|帮助|卡关)/i.test(t) ? "HINT:" + mine[0].roomId : "已收到。需要提示请回复「提示」（或 HINT），挂断请回复「停止」（或 STOP）。"; } });
export const nudge = internalQuery({ args: { roomId: v.id("rooms") }, handler: async (ctx, a) => { const n = (await ctx.db.query("pins").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(100)).length;
  return n < 14 ? "验潮站里的机器从未听说过夏令时，但镇上的每个人都知道。" : n < 22 ? "人会在行踪上撒谎，电话交换局的记录不会。" : "你已经掌握了大部分拼图。问问自己：究竟是哪一个凌晨 1:40？"; } });
