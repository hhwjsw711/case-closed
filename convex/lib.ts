import { ConvexError, v } from "convex/values";
import { MINUTE, HOUR, RateLimiter } from "@convex-dev/rate-limiter";
import { components } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { byId } from "./case/evidence";

export const limits = new RateLimiter(components.rateLimiter, {
  openRoom: { kind: "token bucket", rate: 600, period: HOUR, capacity: 120 },
  joinRoom: { kind: "token bucket", rate: 60, period: MINUTE, capacity: 60 },
  board: { kind: "token bucket", rate: 240, period: MINUTE, capacity: 60 },
  words: { kind: "token bucket", rate: 20, period: MINUTE, capacity: 8 },
  ask: { kind: "token bucket", rate: 12, period: MINUTE, capacity: 5 },
  askRoom: { kind: "fixed window", rate: 150, period: HOUR },
  modelAll: { kind: "fixed window", rate: 3000, period: 24 * HOUR },
  terminal: { kind: "token bucket", rate: 12, period: MINUTE, capacity: 6 },
  sandboxAll: { kind: "fixed window", rate: 400, period: 24 * HOUR },
  errand: { kind: "fixed window", rate: 5, period: HOUR },
  errandAll: { kind: "fixed window", rate: 60, period: 24 * HOUR },
  wire: { kind: "token bucket", rate: 10, period: MINUTE, capacity: 5 },
});
export const session = { roomId: v.id("rooms"), token: v.string() };
export async function hash(token: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export const fail = (message: string): never => { throw new ConvexError(message); };
export async function whoIs(ctx: QueryCtx, a: { roomId: Id<"rooms">; token: string }): Promise<{ me: Doc<"members">; room: Doc<"rooms"> }> {
  const tokenHash = await hash(a.token);
  const me = await ctx.db.query("members").withIndex("by_token", (q) => q.eq("tokenHash", tokenHash).eq("roomId", a.roomId)).unique();
  const room = me && (await ctx.db.get(a.roomId));
  if (!me || !room) return fail("You are not on this case.");
  return { me, room };
}
export async function limit(ctx: MutationCtx, name: Parameters<typeof limits.limit>[1], key: string, message = "Slow down a moment.") {
  const r = await limits.limit(ctx, name as "board", { key }); if (!r.ok) fail(message);
}
export async function heldIds(ctx: QueryCtx, roomId: Id<"rooms">) {
  return new Set((await ctx.db.query("pins").withIndex("by_room", (q) => q.eq("roomId", roomId)).take(100)).map((p) => p.evidenceId));
}
/** The only way evidence enters a room. Returns true if it was new. */
export async function discover(ctx: MutationCtx, roomId: Id<"rooms">, evidenceId: string, by: string) {
  const e = byId.get(evidenceId); if (!e) return false;
  const had = await ctx.db.query("pins").withIndex("by_room", (q) => q.eq("roomId", roomId).eq("evidenceId", evidenceId)).unique();
  if (had) return false;
  await ctx.db.insert("pins", { roomId, evidenceId, x: e.x, y: e.y, rot: e.rot, z: Date.now(), foundBy: by, foundAt: Date.now() });
  return true;
}
export const clean = (s: string, max: number) => s.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max);
