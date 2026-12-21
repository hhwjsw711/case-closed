import { useEffect, useMemo, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Board, Ev, Session } from "./session";
import { why } from "./session";
import { Paper } from "./Paper";
import { sfx } from "./audio";
const TRADE = { archivist: "Archivist", interviewer: "Interviewer", technician: "Technician" };
export function Held({ e, b, session, onClose, onAsk, onOpen }: { e: Ev; b: Board; session: Session; onClose: () => void; onAsk: (suspect: string, ev: string) => void; onOpen: (id: string) => void }) {
  const tie = useMutation(api.board.tie); const [msg, setMsg] = useState(""); const [zoom, setZoom] = useState(false); const shut = useRef<HTMLButtonElement>(null);
  useEffect(() => { sfx.paper(); const prev = document.activeElement as HTMLElement | null; const k = (x: KeyboardEvent) => x.key === "Escape" && onClose(); if (!document.activeElement?.closest(".sheetwrap")) shut.current?.focus({ preventScroll: true }); addEventListener("keydown", k); return () => { removeEventListener("keydown", k); prev?.focus?.({ preventScroll: true }); }; }, [e.id]); // eslint-disable-line
  const links = b.threads.filter((t) => t.a === e.id || t.b === e.id).map((t) => ({ t, o: b.evidence.find((q) => q.id === (t.a === e.id ? t.b : t.a)) }));
  const special = e.id === "envelope" && !b.evidence.some((q) => q.id === "till_roll") ? <TornRoll session={session} onDone={() => onOpen("till_roll")} /> : e.id === "cipher" && !b.evidence.some((q) => q.id === "speech") ? <Cipher e={e} session={session} onDone={() => onOpen("speech")} /> : null;
  return <div className="hand-scrim" onPointerDown={(x) => x.target === x.currentTarget && onClose()}><div className="inhand" role="dialog" aria-modal="true" aria-label={e.title}>
    <div className={`sheetwrap ${zoom ? "zoom" : ""}`} onClick={() => e.kind === "photo" && setZoom(!zoom)}>{special ?? <Paper e={e} held />}</div>
    <aside className="margin">
      {e.lens && <p className="pencil">{e.lens.note}<small>{TRADE[e.lens.role]}'s eye</small></p>}
      {e.lensElsewhere && <p className="pencil faint">There is something here for your {TRADE[e.lensElsewhere].toLowerCase()} to notice. Ask them.</p>}
      {links.length > 0 && <ul className="links">{links.map(({ t, o }) => o && <li key={t._id}><button onClick={() => onOpen(o.id)}>{o.title}</button>{t.label && <em>{t.label}</em>}</li>)}</ul>}
      <label className="pick">Run a thread to <select value="" onChange={(x) => { tie({ ...session, a: e.id, b: x.target.value, label: "" }).then(() => { sfx.pin(); setMsg("Tied."); }).catch((q) => setMsg(why(q))); }}><option value="" disabled>choose</option>{b.evidence.filter((q) => q.id !== e.id).map((q) => <option key={q.id} value={q.id}>{q.title}</option>)}</select></label>
      <label className="pick">Put it in front of <select value="" onChange={(x) => onAsk(x.target.value, e.id)}><option value="" disabled>choose</option>{b.suspects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
      <p role="status" className="hand">{msg}</p><small className="found">Found by {e.foundBy}</small>
      <button className="put" onClick={onClose} ref={shut}>Pin it back</button>
    </aside></div></div>;
}
const STRIPS = ["4416   01:41   2 stout", "4417   01:55   1 port", "4418   01:58   3 whisky", "4419   01:12   1 stout", "4420   01:31   2 port", "4421   01:46   1 brandy, large"];
function TornRoll({ session, onDone }: { session: Session; onDone: () => void }) {
  const mend = useMutation(api.board.mendRoll); const [order, setOrder] = useState([3, 0, 5, 1, 4, 2]); const [msg, setMsg] = useState(""); const [grab, setGrab] = useState<number | null>(null);
  const shift = (i: number, to: number) => { if (to < 0 || to > 5 || i === to) return; const n = [...order]; n.splice(to, 0, n.splice(i, 1)[0]); sfx.paper(); setOrder(n); return n; };
  const check = async () => { try { if (await mend({ ...session, order })) { sfx.stamp(); onDone(); } else setMsg("The tears do not meet yet."); } catch (e) { setMsg(why(e)); } };
  return <div className="torn"><p className="typed">Six scraps of till roll. Drag them until the torn edges meet.</p><ol>{order.map((s, i) => <li key={s} tabIndex={0} aria-label={`Scrap ${i + 1}: ${STRIPS[s]}. Use the arrow keys to move it.`} data-i={i} className={grab === s ? "grab" : ""} style={{ clipPath: tear(s), rotate: `${((s * 37) % 5 - 2) * (order.join() === "0,1,2,3,4,5" ? 0 : .5)}deg` }}
    onKeyDown={(k) => { if (k.key === "ArrowUp") { k.preventDefault(); shift(i, i - 1); } if (k.key === "ArrowDown") { k.preventDefault(); shift(i, i + 1); } }}
    onPointerDown={(p) => { p.preventDefault(); p.currentTarget.focus(); setGrab(s); let cur = order; const mv = (m: PointerEvent) => { const li = document.elementFromPoint(m.clientX, m.clientY)?.closest<HTMLElement>(".torn li"); if (!li) return; const to = Number(li.dataset.i), from = cur.indexOf(s); if (to !== from) { cur = [...cur]; cur.splice(to, 0, cur.splice(from, 1)[0]); setOrder(cur); } }; const up = (u: PointerEvent) => { if (u.type === "pointerup") mv(u); setGrab(null); sfx.paper(); removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); }; addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", up); }}>{STRIPS[s]}</li>)}</ol><button className="stampbtn small" onClick={check}>Tape it together</button><p role="status" className="hand">{msg}</p></div>;
}
const edge = (n: number) => Array.from({ length: 15 }, (_, i) => (n < 0 || n > 4 ? 0 : Math.abs(Math.sin((i + 1) * (n + 2) * 1.9)) * 11));
function tear(s: number) { const t = edge(s - 1), b = edge(s); return `polygon(${t.map((y, i) => `${(i / 14) * 100}% ${y}px`).join(",")},${b.map((y, i) => `${(i / 14) * 100}% calc(100% - ${11 - y}px)`).reverse().join(",")})`; }
function Cipher({ e, session, onDone }: { e: Ev; session: Session; onDone: () => void }) {
  const decipher = useMutation(api.board.decipher); const [key, setKey] = useState(""); const [msg, setMsg] = useState(""); const [clue, text] = e.body.split("\n\n"); const k = key.toUpperCase().replace(/[^A-Z]/g, "");
  const out = useMemo(() => { let i = 0; return [...text].map((c) => { if (!/[A-Z]/.test(c) || !k) return { c, p: c }; const s = k.charCodeAt(i++ % k.length) - 65; return { c, p: String.fromCharCode(((c.charCodeAt(0) - 65 - s + 26) % 26) + 65) }; }); }, [text, k]);
  const words = useMemo(() => { const w: typeof out[] = [[]]; for (const l of out) { w.at(-1)!.push(l); if (l.c === " ") w.push([]); } return w; }, [out]); const turn = k ? (k.charCodeAt(k.length - 1) - 65) * (360 / 26) : 0;
  return <div className="cipher"><p className="typed">{clue}</p><div className="wheelrow"><svg viewBox="-100 -100 200 200" className="wheel" aria-hidden><circle r="98" className="brass" /><circle r="70" className="brass in" />{[...Array(26)].map((_, i) => <text key={i} transform={`rotate(${i * 360 / 26}) translate(0,-80)`}>{String.fromCharCode(65 + i)}</text>)}<g style={{ rotate: `${-turn}deg`, transition: "rotate .5s" }}>{[...Array(26)].map((_, i) => <text key={i} className="inner" transform={`rotate(${i * 360 / 26}) translate(0,-54)`}>{String.fromCharCode(65 + i)}</text>)}</g><circle r="9" className="hub" /></svg>
    <form onSubmit={async (x) => { x.preventDefault(); try { if (await decipher({ ...session, key })) { sfx.stamp(); onDone(); } else setMsg("Nonsense. Another word."); } catch (q) { setMsg(why(q)); } }}><label>Key word<input value={key} autoFocus maxLength={20} spellCheck={false} onChange={(x) => { sfx.key(); setKey(x.target.value.toUpperCase()); setMsg(""); }} /></label><button className="stampbtn small">Copy it out</button><p role="status" className="hand">{msg}</p></form></div>
    <p className="letters">{words.map((w, i) => <span key={i}>{w.map((l, j) => <i key={j}><small>{l.c}</small>{l.p}</i>)}</span>)}</p></div>;
}
