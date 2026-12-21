import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export const role = v.union(v.literal("archivist"), v.literal("interviewer"), v.literal("technician"));
export default defineSchema({
  rooms: defineTable({
    code: v.string(), createdAt: v.number(), status: v.union(v.literal("open"), v.literal("closed")),
    staffMail: v.boolean(), told: v.array(v.string()), sandboxId: v.optional(v.string()),
    verdict: v.optional(v.string()), revision: v.number(), demo: v.optional(v.boolean()),
  }).index("by_code", ["code"]),
  members: defineTable({ roomId: v.id("rooms"), tokenHash: v.string(), name: v.string(), role, ink: v.string(), lastSeen: v.number(), looking: v.optional(v.string()) })
    .index("by_room", ["roomId"]).index("by_token", ["tokenHash", "roomId"]),
  pins: defineTable({ roomId: v.id("rooms"), evidenceId: v.string(), x: v.number(), y: v.number(), rot: v.number(), z: v.number(), foundBy: v.string(), foundAt: v.number() })
    .index("by_room", ["roomId", "evidenceId"]),
  threads: defineTable({ roomId: v.id("rooms"), a: v.string(), b: v.string(), label: v.string(), by: v.string() }).index("by_room", ["roomId"]),
  notes: defineTable({ roomId: v.id("rooms"), text: v.string(), x: v.number(), y: v.number(), rot: v.number(), by: v.string(), ink: v.string() }).index("by_room", ["roomId"]),
  talk: defineTable({ roomId: v.id("rooms"), by: v.string(), ink: v.string(), text: v.string() }).index("by_room", ["roomId"]),
  tape: defineTable({ roomId: v.id("rooms"), suspect: v.string(), from: v.string(), text: v.string(), presented: v.optional(v.string()), pending: v.optional(v.boolean()), source: v.optional(v.union(v.literal("model"), v.literal("script"))), ms: v.optional(v.number()) })
    .index("by_room_suspect", ["roomId", "suspect"]),
  terminal: defineTable({ roomId: v.id("rooms"), by: v.string(), command: v.string(), output: v.string(), status: v.union(v.literal("running"), v.literal("done"), v.literal("failed")), engine: v.optional(v.union(v.literal("daytona"), v.literal("reader"), v.literal("desk"))), ms: v.optional(v.number()) })
    .index("by_room", ["roomId"]),
  errands: defineTable({ roomId: v.id("rooms"), by: v.string(), brief: v.string(), status: v.union(v.literal("out"), v.literal("back"), v.literal("failed")), report: v.optional(v.string()), brought: v.array(v.string()), sessionId: v.optional(v.string()), workflowId: v.optional(v.string()), polls: v.number() })
    .index("by_room", ["roomId"]),
  calls: defineTable({ roomId: v.id("rooms"), key: v.string(), from: v.string(), text: v.string(), heard: v.boolean(), grants: v.optional(v.string()), relayed: v.optional(v.union(v.literal("sent"), v.literal("failed"))) })
    .index("by_room", ["roomId", "key"]),
  // Opt-in only: a row exists because the player texted our line first. The address never reaches a client.
  wires: defineTable({ roomId: v.id("rooms"), spaceId: v.string(), linkedAt: v.number() }).index("by_room", ["roomId"]).index("by_space", ["spaceId"]),
  wireSeen: defineTable({ messageId: v.string() }).index("by_message", ["messageId"]),
});
