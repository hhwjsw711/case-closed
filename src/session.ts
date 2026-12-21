import { ConvexError } from "convex/values";
import type { FunctionReturnType } from "convex/server";
import type { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
export type Session = { roomId: Id<"rooms">; token: string };
export type Board = FunctionReturnType<typeof api.rooms.board>;
export type Ev = Board["evidence"][number];
export function token() { let t = localStorage.getItem("cc.token"); if (!t) { t = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join(""); localStorage.setItem("cc.token", t); } return t; }
export type Past = { roomId: Id<"rooms">; code: string; name: string; at: number };
export const past = (): Past[] => { try { return JSON.parse(localStorage.getItem("cc.cases") ?? "[]"); } catch { return []; } };
export const remember = (p: Past) => localStorage.setItem("cc.cases", JSON.stringify([p, ...past().filter((x) => x.roomId !== p.roomId)].slice(0, 5)));
export const why = (e: unknown) => (e instanceof ConvexError ? String(e.data) : "The line dropped. Try that again.");
export const forget = (id: string) => localStorage.setItem("cc.cases", JSON.stringify(past().filter((x) => x.roomId !== id)));
