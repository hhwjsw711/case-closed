import { useEffect, useState } from "react";
import { useConvexConnectionState } from "convex/react";
import { ConvexError } from "convex/values";
import type { FunctionReturnType } from "convex/server";
import type { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
export type Session = { roomId: Id<"rooms">; token: string };
export type Board = FunctionReturnType<typeof api.rooms.board>;
export type Ev = Board["evidence"][number];
export function token(slot = "cc.token") { let t = localStorage.getItem(slot); if (!t) { t = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join(""); localStorage.setItem(slot, t); } return t; }
export type Past = { roomId: Id<"rooms">; code: string; name: string; at: number; demo?: boolean };
export const past = (): Past[] => { try { return JSON.parse(localStorage.getItem("cc.cases") ?? "[]"); } catch { return []; } };
export const remember = (p: Past) => localStorage.setItem("cc.cases", JSON.stringify([p, ...past().filter((x) => x.roomId !== p.roomId)].slice(0, 5)));
export const why = (e: unknown) => (e instanceof ConvexError ? String(e.data) : "The line dropped. Try that again.");
export const forget = (id: string) => localStorage.setItem("cc.cases", JSON.stringify(past().filter((x) => x.roomId !== id)));
/** Says so when the line to the backend is down, or when a request has gone unanswered. Convex retries by itself, so the words promise only that. */
export function useNoLine(waiting: boolean): string { const up = useConvexConnectionState().isWebSocketConnected; const bad = waiting || !up; const [late, setLate] = useState(false); useEffect(() => { if (!bad) return setLate(false); const t = setTimeout(() => setLate(true), up ? 6000 : 3500); return () => clearTimeout(t); }, [bad, up]); return late && bad ? "No line to the office. Check your connection. This will carry on by itself when the line is back." : ""; }
