import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";
import type { Board as B, Ev, Session } from "./session";
import { Paper } from "./Paper";
import { CORK } from "./Stage";
import { sfx } from "./audio";
const VW = 2217, VH = 1000;
type P = { x: number; y: number };
export function Corkboard({ b, session, onPick, active, oops }: { b: B; session: Session; onPick: (id: string) => void; active: boolean; oops: (e: unknown) => void }) {
  const move = useMutation(api.board.move), tie = useMutation(api.board.tie), cut = useMutation(api.board.cut), note = useMutation(api.board.note);
  const ref = useRef<HTMLDivElement>(null); const [local, setLocal] = useState<Record<string, P>>({}); const [string, setString] = useState<{ from: string; x: number; y: number } | null>(null); const [thread, setThread] = useState<Id<"threads"> | null>(null); const [editing, setEditing] = useState<string | null>(null);
  const at = (e: { clientX: number; clientY: number }): P => { const r = ref.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  const pos = (id: string, p: P) => local[id] ?? p; const where = (id: string) => { const e = b.evidence.find((q) => q.id === id); if (!e) return; const p = pos(id, e), h = (tall[id] ?? 0) / 2, r = (e.rot * Math.PI) / 180; return { x: p.x + (Math.sin(r) * h * VH) / VW, y: p.y - Math.cos(r) * h }; };
  // String is tied to the pin, so each paper's height is needed to find its top edge.
  const [tall, setTall] = useState<Record<string, number>>({}); const ids = b.evidence.map((e) => e.id).join();
  useLayoutEffect(() => { const el = ref.current!; const f = () => setTall(Object.fromEntries([...el.querySelectorAll<HTMLElement>("[data-ev]")].map((n) => [n.dataset.ev!, n.offsetHeight / el.offsetHeight]))); const o = new ResizeObserver(f); o.observe(el); el.querySelectorAll("[data-ev]").forEach((n) => o.observe(n)); return () => o.disconnect(); }, [ids]);
  // Drop the local position once the server agrees, so two people dragging never fight.
  useEffect(() => setLocal((l) => { const n = { ...l }; let changed = false; for (const e of [...b.evidence, ...b.notes.map((q) => ({ ...q, id: q._id as string }))]) if (n[e.id] && Math.abs(n[e.id].x - e.x) < .002 && Math.abs(n[e.id].y - e.y) < .002) { delete n[e.id]; changed = true; } return changed ? n : l; }), [b.evidence, b.notes]);
  const lift = (id: string, start: P, done: (p: P) => Promise<unknown>, tap: () => void) => (ev: React.PointerEvent) => {
    if (ev.button || !active) return; ev.preventDefault(); (ev.currentTarget as HTMLElement).focus({ preventScroll: true }); const p0 = at(ev), s = pos(id, start); let moved = false, last = s, sent = 0;
    const mv = (m: PointerEvent) => { const p = at(m); if (!moved && Math.hypot(p.x - p0.x, (p.y - p0.y) * .45) < .006) return; if (!moved) sfx.paper(); moved = true; last = { x: Math.min(.97, Math.max(.03, s.x + p.x - p0.x)), y: Math.min(.97, Math.max(.03, s.y + p.y - p0.y)) }; setLocal((l) => ({ ...l, [id]: last })); if (Date.now() - sent > 350) { sent = Date.now(); done(last).catch(() => {}); } };
    const up = () => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); if (moved) { sfx.pin(); done(last).catch(oops); setTimeout(() => setLocal((l) => { const n = { ...l }; delete n[id]; return n; }), 3000); } else tap(); };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up);
  };
  const spool = (id: string) => (ev: React.PointerEvent) => {
    if (!active) return; ev.stopPropagation(); ev.preventDefault(); setString({ from: id, ...at(ev) }); const mv = (m: PointerEvent) => setString({ from: id, ...at(m) });
    const up = (m: PointerEvent) => { removeEventListener("pointermove", mv); removeEventListener("pointerup", up); setString(null); const t = document.elementsFromPoint(m.clientX, m.clientY).map((n) => n.closest<HTMLElement>("[data-ev]")?.dataset.ev).find((q) => q && q !== id); if (t) { sfx.pin(); tie({ ...session, a: id, b: t, label: "" }).catch(oops); } };
    addEventListener("pointermove", mv); addEventListener("pointerup", up);
  };
  const line = (a: P, c: P, sag = 1) => { const x1 = a.x * VW, y1 = a.y * VH, x2 = c.x * VW, y2 = c.y * VH; const s = Math.min(46, Math.hypot(x2 - x1, y2 - y1) * .06) * sag; return `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + s} ${x2} ${y2}`; };
  const shade = (p: P) => ({ "--sx": `${((p.x - .5) * 1.1).toFixed(2)}cqw`, "--sy": `${(.35 + p.y * .9).toFixed(2)}cqw`, "--dim": Math.min(.5, Math.max(0, Math.hypot((p.x - .5) * .85, (p.y - .2) * .62) - .06)).toFixed(2) }) as React.CSSProperties;
  return <div ref={ref} className={`cork ${active ? "" : "asleep"}`} style={{ left: `${CORK.x * 100}%`, top: `${CORK.y * 100}%`, width: `${CORK.w * 100}%`, height: `${CORK.h * 100}%` }}>
    {b.evidence.map((e: Ev) => { const p = pos(e.id, e); return <div key={e.id} data-ev={e.id} role="button" tabIndex={active ? 0 : -1} aria-label={`${e.title}，点击查看`} className={`pinned ${local[e.id] ? "lifted" : ""} ${Date.now() - e.foundAt < 9000 && !e.start ? "fresh" : ""}`} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, rotate: `${e.rot}deg`, zIndex: 10 + b.evidence.filter((q) => q.z < e.z).length, ...shade(p) }}
      onPointerDown={lift(e.id, e, (q) => move({ ...session, evidenceId: e.id, ...q }), () => onPick(e.id))}
      onKeyDown={(k) => { if (k.key === "Enter" || k.key === " ") { k.preventDefault(); onPick(e.id); } const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[k.key]; if (d) { k.preventDefault(); move({ ...session, evidenceId: e.id, x: p.x + d[0], y: p.y + d[1] }).catch(oops); } }}>
      <Paper e={e} /><span className="pin" title="拖拽图钉拉出红线" onPointerDown={spool(e.id)} /></div>; })}
    {b.notes.map((n) => { const p = pos(n._id, n); return <div key={n._id} className={`pinned sticky ${local[n._id] ? "lifted" : ""}`} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, rotate: `${n.rot}deg`, zIndex: 60, color: n.ink, ...shade(p) }} tabIndex={active ? 0 : -1} role="button" aria-label={`便签：${n.text}。点击编辑。`} onKeyDown={(k) => k.key === "Enter" && editing !== n._id && setEditing(n._id)}
      onPointerDown={editing === n._id ? undefined : lift(n._id, n, (q) => note({ ...session, id: n._id, text: n.text, ...q }), () => setEditing(n._id))}>
      {editing === n._id ? <textarea autoFocus defaultValue={n.text} maxLength={220} placeholder="清空内容即可扔掉" aria-label="编辑便签。清空内容即可扔掉。" onKeyDown={(k) => { k.stopPropagation(); if (k.nativeEvent.isComposing || k.keyCode === 229) return; if (k.key === "Escape" || (k.key === "Enter" && !k.shiftKey)) k.currentTarget.blur(); }} onBlur={(t) => { setEditing(null); if (t.target.value !== n.text) note({ ...session, id: n._id, text: t.target.value }).catch(oops); }} /> : n.text}</div>; })}
    <svg className="threads" viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden>
      {b.threads.map((t) => { const p = where(t.a), q = where(t.b); if (!p || !q) return null; const d = line(p, q); return <g key={t._id} className={thread === t._id ? "sel" : ""}><path d={d} className="t-shadow" /><path d={d} className="t-red" /><path d={d} className="t-twist" /><path d={d} className="t-hit" onMouseDown={(e) => e.preventDefault()} onPointerDown={(e) => { e.stopPropagation(); setThread(thread === t._id ? null : t._id); }} /></g>; })}
      {string && where(string.from) && <path d={line(where(string.from)!, string, .4)} className="t-red" />}
    </svg>
    {b.threads.map((t) => { const p = where(t.a), q = where(t.b); if (!p || !q || (!t.label && thread !== t._id)) return null; return <div key={t._id} className="tag" style={{ left: `${(p.x + q.x) * 50}%`, top: `${(p.y + q.y) * 50 + 2.5}%` }}>
      {thread === t._id ? <><input autoFocus defaultValue={t.label} maxLength={60} placeholder="为何关联？" aria-label="两者的关联" onKeyDown={(k) => { if (k.nativeEvent.isComposing || k.keyCode === 229) return; if (k.key === "Enter") { tie({ ...session, a: t.a, b: t.b, label: k.currentTarget.value }).catch(oops); setThread(null); } if (k.key === "Escape") setThread(null); }} /><button onClick={() => { cut({ ...session, id: t._id }).catch(oops); setThread(null); }}>剪断</button></> : <button className="plain" onClick={() => setThread(t._id)}>{t.label}</button>}</div>; })}
    {active && <button className="pad" onClick={() => note({ ...session, text: "如果……", x: .5 + Math.random() * .1, y: .45 + Math.random() * .1 }).then(() => sfx.pin()).catch(oops)}>写张便签</button>}
  </div>;
}
