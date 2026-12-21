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
  if (token.length < 32 || token.length > 128) fail("Bad session.");
  const tokenHash = await hash(token); const n = clean(name, 24) || "Detective";
  const old = await ctx.db.query("members").withIndex("by_token", (q) => q.eq("tokenHash", tokenHash).eq("roomId", roomId)).unique();
  if (old) { await ctx.db.patch(old._id, { name: n, lastSeen: Date.now() }); return; }
  const all = await ctx.db.query("members").withIndex("by_room", (q) => q.eq("roomId", roomId)).take(7);
  if (all.length >= 6) fail("Six detectives are already on this case.");
  await ctx.db.insert("members", { roomId, tokenHash, name: n, role: ROLES[all.length % 3], ink: INKS[all.length], lastSeen: Date.now() });
}
/** Papers the demonstration starts with, beyond the ordinary ones, so nobody has to earn a lead before seeing it used. */
const DEMO_PAPERS = ["lamp_log"];
export const open = mutation({
  args: { token: v.string(), name: v.string(), demo: v.optional(v.boolean()) },
  handler: async (ctx, a) => {
    if (!(await limits.limit(ctx, "openRoom")).ok) fail("The records office is busy. Try again shortly.");
    let c = code(); while (await ctx.db.query("rooms").withIndex("by_code", (q) => q.eq("code", c)).unique()) c = code();
    const roomId = await ctx.db.insert("rooms", { code: c, createdAt: Date.now(), status: "open", staffMail: false, told: [], revision: 0, ...(a.demo && { demo: true }) });
    await seat(ctx, roomId, a.token, a.name);
    for (const e of EVIDENCE) if (e.start) await discover(ctx, roomId, e.id, "Constabulary");
    if (a.demo) for (const id of DEMO_PAPERS) await discover(ctx, roomId, id, "Pinned for the demonstration");
    return { roomId, code: c };
  },
});
export const join = mutation({
  args: { token: v.string(), name: v.string(), code: v.string() },
  handler: async (ctx, a) => {
    if (!(await limits.limit(ctx, "joinRoom")).ok) fail("Too many people at the door. Try again shortly.");
    const c = a.code.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
    const room = await ctx.db.query("rooms").withIndex("by_code", (q) => q.eq("code", c)).unique();
    if (!room) return { error: "No case has that number." };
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
      [h.has("till_roll"), "There is a torn envelope on the board. Somebody went to the trouble of tearing it."],
      [h.has("homepage"), "Her card says it is all on her page. The terminal can reach the Web."],
      [h.has("clock_notice"), "The Harbour Authority posts notices. One of them concerns the clocks."],
      [h.has("shoes"), "The telephone is worth answering."],
      [h.has("gauge_log") && h.has("door_log"), "The Gauge House machine kept its own records. Read them in UTC."],
      [h.has("lamp_log") && h.has("exchange_log"), "Two more logs on that disk: the lamp, and the telephone exchange."],
      [h.has("cipher"), "Halcyon's staff mail wants a password: the thing the sisters were pulled off. The Gazette keeps an archive."],
      [h.has("speech"), "The attachment is enciphered. Her page tells you the fishermen's word."],
      [h.has("guest_board"), "Where would the tide carry a swimmer? See who runs a kitchen above those steps."],
      [t.has("crewe_bribe"), "Put the lamp's current record in front of the man who keeps the lamp."],
      [t.has("wren_sold"), "Ask Wren about the call from his flat."],
      [t.has("pell_lamp"), "Talk to Pell about the breakwater that night. Listen to what he should not know."],
      [t.has("rennie_alive"), "Show Judith Rennie the kitchen board. Be gentle."],
    ];
    return steps.find(([done]) => !done)?.[1] ?? "You have what you need. Open the case file and say what happened."; },
});
