import { useEffect, useState, type ReactNode } from "react";
export type Focus = "room" | "desk" | "board" | "terminal" | "recorder" | "phone";
/** Fractions of the plate, printed by film/plates.py when it renders. */
export const CORK = { x: .2989, y: .0636, w: .6687, h: .5364 };
const CAMERA: Record<Focus, [number, number, number]> = { room: [1, .5, .5], desk: [1.22, .5, .9], board: [1.2, .6333, .332], terminal: [2.6, .18, .74], recorder: [2.6, .77, .84], phone: [2.6, .383, .80] };
/** One continuous room: two path-traced plates, a camera, and whatever is pinned inside it. */
export function Stage({ lit, focus, children, inside, className = "", onBackdrop }: { lit: boolean; focus: Focus; children?: ReactNode; inside?: ReactNode; className?: string; onBackdrop?: () => void }) {
  const [v, setV] = useState({ w: innerWidth, h: innerHeight }); useEffect(() => { const f = () => setV({ w: innerWidth, h: innerHeight }); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  const narrow = v.w / v.h < 1.25; const base = Math.max(v.w, v.h * 16 / 9); const W = base, H = base * 9 / 16; let [s, cx, cy] = CAMERA[focus]; if (narrow && focus === "room") cx = .6333;
  if (focus === "board") { s = Math.min(v.w / (W * (CORK.w + .05)), v.h / (H * (CORK.h + .07))); if (narrow) s = Math.max(s, v.h * .62 / (H * CORK.h)); }
  const [pan, setPan] = useState(0); useEffect(() => setPan(0), [focus]);
  const spare = Math.max(0, (W * s * (focus === "board" ? .84 : 1) - v.w) / 2); const p = Math.max(-spare, Math.min(spare, pan));
  let tx = v.w / 2 - W * s * cx, ty = v.h / 2 - H * s * cy; tx = Math.min(0, Math.max(v.w - W * s, tx + p)); ty = Math.min(0, Math.max(v.h - H * s, ty));
  if (W * s < v.w) tx = (v.w - W * s) / 2; if (H * s < v.h) ty = (v.h - H * s) / 2;
  useEffect(() => { const f = (e: Event) => setPan(Math.max(-spare, Math.min(spare, p + (e as CustomEvent<number>).detail))); addEventListener("cc-look", f); return () => removeEventListener("cc-look", f); }, [p, spare]);
  const drag = (e: React.PointerEvent) => { if ((e.target !== e.currentTarget && !(e.target as HTMLElement).classList.contains("cork")) || !spare) return; const x0 = e.clientX, p0 = p; const mv = (m: PointerEvent) => setPan(p0 + m.clientX - x0); const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); };
  return <main className={`stage ${lit ? "lit" : "dark"} at-${focus} ${className}`}>
    <div className="world" style={{ width: W, height: H, transform: `translate(${tx}px,${ty}px) scale(${s})` }} onPointerDown={drag} onDoubleClick={(e) => e.target === e.currentTarget && onBackdrop?.()}>
      <img className="plate" src="/room/desk-dark.jpg" alt="" draggable={false} /><img className="plate on" src="/room/desk-lamp.jpg" alt="" draggable={false} />{inside}
    </div>{children}<div className="grain" aria-hidden /><div className="vignette" aria-hidden />
  </main>;
}
const PLATE: Record<string, string> = { terminal: "machine", recorder: "tape", phone: "telephone" };
/** A leaned-in view of one object, with content laid out in the plate's own coordinates. */
export function CloseUp({ plate, children, label, onBack, onPlate }: { plate: string; onPlate?: ReactNode; children?: ReactNode; label: string; onBack: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onBack(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onBack]);
  return <section className={`closeup cu-${plate}`} aria-label={label}><div className="cuplate" style={{ backgroundImage: `url(/room/${PLATE[plate] ?? plate}.jpg)` }}>{onPlate}</div>{children}<button className="back" onClick={onBack}>Step back</button></section>;
}
