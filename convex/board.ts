import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { internal } from "./_generated/api";
import { clean, discover, fail, heldIds, limit, session, whoIs } from "./lib";
import { CIPHER_KEY } from "./case/evidence";
import { SITE_EVIDENCE, STAFF_KEY } from "./case/sites";

const unit = (n: number) => (Number.isFinite(n) ? Math.min(.97, Math.max(.03, n)) : .5);
export const move = mutation({ args: { ...session, evidenceId: v.string(), x: v.number(), y: v.number() }, handler: async (ctx, a) => {
  const { me } = await whoIs(ctx, a); await limit(ctx, "board", me._id);
  const p = await ctx.db.query("pins").withIndex("by_room", (q) => q.eq("roomId", a.roomId).eq("evidenceId", a.evidenceId)).unique();
  if (p) await ctx.db.patch(p._id, { x: unit(a.x), y: unit(a.y), z: Date.now() }); } });
export const tie = mutation({ args: { ...session, a: v.string(), b: v.string(), label: v.string() }, handler: async (ctx, x) => {
  const { me } = await whoIs(ctx, x); await limit(ctx, "board", me._id); const h = await heldIds(ctx, x.roomId);
  if (x.a === x.b || !h.has(x.a) || !h.has(x.b)) fail("Thread needs two pinned pieces of evidence.");
  const all = await ctx.db.query("threads").withIndex("by_room", (q) => q.eq("roomId", x.roomId)).take(61);
  const same = all.find((t) => (t.a === x.a && t.b === x.b) || (t.a === x.b && t.b === x.a)); const label = clean(x.label, 60);
  if (same) return void (await ctx.db.patch(same._id, { label }));
  if (all.length >= 60) fail("That is a lot of string. Cut some first.");
  await ctx.db.insert("threads", { roomId: x.roomId, a: x.a, b: x.b, label, by: me.name }); } });
export const cut = mutation({ args: { ...session, id: v.id("threads") }, handler: async (ctx, a) => { const { me } = await whoIs(ctx, a); await limit(ctx, "board", me._id); const t = await ctx.db.get(a.id); if (t?.roomId === a.roomId) await ctx.db.delete(a.id); } });
export const note = mutation({ args: { ...session, id: v.optional(v.id("notes")), text: v.string(), x: v.optional(v.number()), y: v.optional(v.number()) }, handler: async (ctx, a) => {
  const { me } = await whoIs(ctx, a); await limit(ctx, "board", me._id); const text = clean(a.text, 220);
  if (a.id) { const n = await ctx.db.get(a.id); if (n?.roomId !== a.roomId) return; if (!text) return void (await ctx.db.delete(a.id)); return void (await ctx.db.patch(a.id, { text, ...(a.x !== undefined && { x: unit(a.x) }), ...(a.y !== undefined && { y: unit(a.y) }) })); }
  if (!text) return; if ((await ctx.db.query("notes").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).take(40)).length >= 40) fail("The board is out of room for notes.");
  await ctx.db.insert("notes", { roomId: a.roomId, text, x: unit(a.x ?? .5), y: unit(a.y ?? .5), rot: Math.random() * 8 - 4, by: me.name, ink: me.ink }); } });
export const say = mutation({ args: { ...session, text: v.string() }, handler: async (ctx, a) => { const { me } = await whoIs(ctx, a); await limit(ctx, "words", me._id); const text = clean(a.text, 400); if (text) await ctx.db.insert("talk", { roomId: a.roomId, by: me.name, ink: me.ink, text }); } });
export const talk = query({ args: session, handler: async (ctx, a) => { await whoIs(ctx, a); return (await ctx.db.query("talk").withIndex("by_room", (q) => q.eq("roomId", a.roomId)).order("desc").take(60)).reverse(); } });

// ---- puzzles. The server checks the answer; the client never holds it.
export const mendRoll = mutation({ args: { ...session, order: v.array(v.number()) }, handler: async (ctx, a) => {
  const { me } = await whoIs(ctx, a); await limit(ctx, "board", me._id);
  if (a.order.join() !== "0,1,2,3,4,5") return false;
  await discover(ctx, a.roomId, "till_roll", me.name);
  if (!(await ctx.db.query("calls").withIndex("by_room", (q) => q.eq("roomId", a.roomId).eq("key", "steward")).unique())) await ctx.scheduler.runAfter(4000, internal.wireData.ring, { roomId: a.roomId, key: "steward" });
  return true; } });
export const decipher = mutation({ args: { ...session, key: v.string() }, handler: async (ctx, a) => {
  const { me } = await whoIs(ctx, a); await limit(ctx, "words", me._id); if (!(await heldIds(ctx, a.roomId)).has("cipher")) fail("You have nothing to decipher.");
  if (a.key.toUpperCase().replace(/[^A-Z]/g, "") !== CIPHER_KEY) return false; await discover(ctx, a.roomId, "speech", me.name); return true; } });
export const printPage = mutation({ args: { ...session, path: v.string() }, handler: async (ctx, a) => {
  const { me, room } = await whoIs(ctx, a); await limit(ctx, "board", me._id);
  if (a.path.startsWith(`mail-${STAFF_KEY}`) && !room.staffMail) await ctx.db.patch(room._id, { staffMail: true });
  const id = SITE_EVIDENCE[a.path]; if (!id) return { status: "nothing" as const };
  return { status: (await discover(ctx, a.roomId, id, me.name)) ? "new" as const : "had" as const, id }; } });
