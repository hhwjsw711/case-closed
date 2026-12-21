import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { clean, fail, heldIds, limit, session, whoIs } from "./lib";
import { CODA, judge, QUESTIONS, REEL } from "./case/verdict";
import { byId } from "./case/evidence";
export const close = mutation({
  args: { ...session, answers: v.record(v.string(), v.object({ choice: v.string(), support: v.optional(v.string()) })), theory: v.string() },
  handler: async (ctx, a) => {
    const { me, room } = await whoIs(ctx, a); await limit(ctx, "words", me._id);
    if (room.status === "closed") return; if (QUESTIONS.some((q) => !a.answers[q.id]?.choice)) fail("The file has blanks in it.");
    const r = judge(a.answers, await heldIds(ctx, a.roomId));
    await ctx.db.patch(room._id, { status: "closed", verdict: JSON.stringify({ ...r, reel: REEL, coda: r.solved ? CODA.solved : CODA.unsolved, missed: r.missed.map((id) => byId.get(id)!.title), theory: clean(a.theory, 1200), by: me.name, minutes: Math.round((Date.now() - room.createdAt) / 60000) }) });
  },
});
/** Reopen for another attempt. Discoveries stay; the verdict does not. */
export const reopen = mutation({ args: session, handler: async (ctx, a) => { const { me, room } = await whoIs(ctx, a); await limit(ctx, "words", me._id); await ctx.db.patch(room._id, { status: "open", verdict: undefined }); } });
