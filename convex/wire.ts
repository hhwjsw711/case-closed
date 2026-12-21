"use node";
import { Spectrum } from "spectrum-ts";
import { imessage } from "spectrum-ts/providers/imessage";
import { v } from "convex/values";
import { internalAction } from "./_generated/server";
import { internal } from "./_generated/api";

// Photon (Spectrum, stable 1.0). We only ever write into a conversation the player started.
export const deliver = internalAction({ args: { spaceId: v.string(), text: v.string(), callId: v.optional(v.id("calls")) }, handler: async (ctx, a): Promise<void> => {
  let ok = false;
  try {
    if (!process.env.SPECTRUM_PROJECT_ID || !process.env.SPECTRUM_PROJECT_SECRET) throw new Error("no credentials");
    const app = await Spectrum({ projectId: process.env.SPECTRUM_PROJECT_ID, projectSecret: process.env.SPECTRUM_PROJECT_SECRET, providers: [imessage.config()] });
    try { const space = await imessage(app).space.get(a.spaceId); await space.send(a.text); ok = true; } finally { await app.stop(); }
  } catch (e) { console.warn("photon:", e instanceof Error ? e.message.slice(0, 160) : "unknown"); }
  if (a.callId) await ctx.runMutation(internal.wireData.relayed, { id: a.callId, ok });
} });
