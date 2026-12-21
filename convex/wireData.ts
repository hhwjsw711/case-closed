import { v } from "convex/values";
import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { discover, limit, limits, session, whoIs } from "./lib";

const CALLS: Record<string, { from: string; text: string; grants?: string }> = {
  constable: { from: "Constable Hale", text: "Hale here. I wrote that memorandum at four in the morning and I would like to be wrong about it. The Harbour Club swept its bins into an envelope for me. I never opened it. You might." },
  steward: { from: "Steward, the Harbour Club", text: "You've had the till roll, then. I'll say this once. After I put the clocks back that gentleman came to the cloakroom with his shoes soaked through. Salt, not rain. I kept the ticket. I'll have a boy bring it round.", grants: "shoes" },
};
export const calls = query({ args: session, handler: async (ctx, a) => { await whoIs(ctx, a);
  const [calls, wire] = await Promise.all([ctx.db.query("calls").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(20), ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).first()]);
  // Until somebody lifts the receiver, a client learns only that it is ringing.
  return { calls: calls.map((c) => ({ _id: c._id, heard: c.heard, from: c.heard ? c.from : "", text: c.heard ? c.text : "" })), linked: !!wire, line: process.env.PHOTON_LINE_NUMBER ?? null }; } });
export const ring = internalMutation({ args: { roomId: v.id("rooms"), key: v.string() }, handler: async (ctx, a) => {
  const c = CALLS[a.key]; if (!c || (await ctx.db.query("calls").withIndex("by_room", (q) => q.eq("roomId", a.roomId).eq("key", a.key)).unique())) return;
  const id = await ctx.db.insert("calls", { roomId: a.roomId, key: a.key, from: c.from, text: c.text, grants: c.grants, heard: false });
  for (const w of await ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(6)) await ctx.scheduler.runAfter(0, internal.wire.deliver, { spaceId: w.spaceId, text: `${c.from}: ${c.text}`, callId: id }); } });
export const pickUp = mutation({ args: { ...session, id: v.id("calls") }, handler: async (ctx, a) => { const { me } = await whoIs(ctx, a); await limit(ctx, "board", me._id); const c = await ctx.db.get(a.id); if (c?.roomId !== a.roomId) return; await ctx.db.patch(c._id, { heard: true }); if (c.grants) await discover(ctx, a.roomId, c.grants, c.from); } });
export const firstCall = mutation({ args: session, handler: async (ctx, a) => { const { room } = await whoIs(ctx, a); if (!room.demo) await ctx.scheduler.runAfter(6000, internal.wireData.ring, { roomId: a.roomId, key: "constable" }); } });
export const unlink = mutation({ args: session, handler: async (ctx, a) => { await whoIs(ctx, a); for (const w of await ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(6)) await ctx.db.delete(w._id); } });
export const relayed = internalMutation({ args: { id: v.id("calls"), ok: v.boolean() }, handler: (ctx, a) => ctx.db.patch(a.id, { relayed: a.ok ? "sent" : "failed" }) });

/** A verified text from a player. "CASE ABC234" opts in; "STOP" opts out; anything else is a question for the desk. */
export const inbound = internalMutation({ args: { messageId: v.string(), spaceId: v.string(), text: v.string() }, handler: async (ctx, a): Promise<string | null> => {
  if (await ctx.db.query("wireSeen").withIndex("by_message", (q) => q.eq("messageId", a.messageId)).unique()) return null; await ctx.db.insert("wireSeen", { messageId: a.messageId });
  if (!(await limits.limit(ctx, "wire", { key: a.spaceId })).ok) return null;
  const mine = await ctx.db.query("wires").withIndex("by_space", (q) => q.eq("spaceId", a.spaceId)).take(10); const t = a.text.trim();
  if (/^stop\b/i.test(t)) { for (const w of mine) await ctx.db.delete(w._id); return "Line closed. You will hear nothing more from Port Merrow."; }
  const code = t.toUpperCase().match(/\bCASE[\s:-]*([A-Z2-9]{6})\b/)?.[1];
  if (code) { const room = await ctx.db.query("rooms").withIndex("by_code", (q) => q.eq("code", code)).unique(); if (!room) return "No case has that number.";
    if (!mine.some((w) => w.roomId === room._id)) { if ((await ctx.db.query("wires").withIndex("by_room", (q) => q.eq("roomId", room._id)).take(6)).length >= 6) return "That case has all the lines it can hold."; await ctx.db.insert("wires", { roomId: room._id, spaceId: a.spaceId, linkedAt: Date.now() }); }
    return "Port Merrow exchange. You are through to the case. Witnesses may ring you here. Text HINT if you are stuck, or STOP to hang up. This is a game; everyone in it is invented."; }
  if (!mine.length) return "Port Merrow exchange. Text CASE and your six-character case number to be put through.";
  return /^(hint|help|stuck)/i.test(t) ? "HINT:" + mine[0].roomId : "Noted. Text HINT if you want a nudge, or STOP to hang up."; } });
export const nudge = internalQuery({ args: { roomId: v.id("rooms") }, handler: async (ctx, a) => { const n = (await ctx.db.query("pins").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(100)).length;
  return n < 14 ? "The machine at the Gauge House never heard of summer time. Everybody else did." : n < 22 ? "People lie about where they were. Telephone exchanges do not." : "You have most of it. Ask yourself which 1:40 it was."; } });
