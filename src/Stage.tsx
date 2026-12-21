import { useEffect, useState, type ReactNode } from "react";
export type Focus = "room" | "desk" | "board" | "terminal" | "recorder" | "phone";
/** Fractions of the plate, printed by art/room.py when it renders. */
export const CORK = { x: .1152, y: .0456, w: .7696, h: .617 };
const CAMERA: Record<Focus, [number, number, number]> = { room: [1, .5, .5], desk: [1.18, .5, .82], board: [1.2, .5, .335], terminal: [2.6, .145, .75], recorder: [2.3, .73, .82], phone: [2.3, .32, .82] };
/** One continuous room: two path-traced plates, a camera, and whatever is pinned inside it. */
export function Stage({ lit, focus, children, inside, className = "", onBackdrop }: { lit: boolean; focus: Focus; children?: ReactNode; inside?: ReactNode; className?: string; onBackdrop?: () => void }) {
  const [v, setV] = useState({ w: innerWidth, h: innerHeight }); useEffect(() => { const f = () => setV({ w: innerWidth, h: innerHeight }); addEventListener("resize", f); return () => removeEventListener("resize", f); }, []);
  const narrow = v.w / v.h < 1.25; const base = Math.max(v.w, v.h * 16 / 9); const W = base, H = base * 9 / 16; let [s, cx, cy] = CAMERA[focus];
  if (focus === "board") { s = Math.min(v.w / (W * (CORK.w + .05)), v.h / (H * (CORK.h + .07))); if (narrow) s = Math.max(s, v.h * .62 / (H * CORK.h)); }
  const [pan, setPan] = useState(0); useEffect(() => setPan(0), [focus]);
  const spare = Math.max(0, (W * s * (focus === "board" ? .84 : 1) - v.w) / 2); const p = Math.max(-spare, Math.min(spare, pan));
  let tx = v.w / 2 - W * s * cx, ty = v.h / 2 - H * s * cy; tx = Math.min(0, Math.max(v.w - W * s, tx + p)); ty = Math.min(0, Math.max(v.h - H * s, ty));
  if (W * s < v.w) tx = (v.w - W * s) / 2; if (H * s < v.h) ty = (v.h - H * s) / 2;
  const drag = (e: React.PointerEvent) => { if ((e.target !== e.currentTarget && !(e.target as HTMLElement).classList.contains("cork")) || !spare) return; const x0 = e.clientX, p0 = p; const mv = (m: PointerEvent) => setPan(p0 + m.clientX - x0); const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); };
  return <main className={`stage ${lit ? "lit" : "dark"} at-${focus} ${className}`}>
    <div className="world" style={{ width: W, height: H, transform: `translate(${tx}px,${ty}px) scale(${s})` }} onPointerDown={drag} onDoubleClick={(e) => e.target === e.currentTarget && onBackdrop?.()}>
      <img className="plate" src="/room/off.jpg" alt="" draggable={false} /><img className="plate on" src="/room/on.jpg" alt="" draggable={false} />{inside}
    </div>{children}<div className="grain" aria-hidden /><div className="vignette" aria-hidden />
  </main>;
}
/** A leaned-in view of one object, with content laid out in the plate's own coordinates. */
export function CloseUp({ plate, children, label, onBack, onPlate }: { plate: string; onPlate?: ReactNode; children?: ReactNode; label: string; onBack: () => void }) {
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onBack(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onBack]);
  return <section className={`closeup cu-${plate}`} aria-label={label}><div className="cuplate" style={{ backgroundImage: `url(/room/${plate}.jpg)` }}>{onPlate}</div>{children}<button className="back" onClick={onBack}>Step back</button></section>;
}
