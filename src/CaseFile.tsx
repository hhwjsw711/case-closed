import { useEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { why, type Board, type Session } from "./session";
import { sfx } from "./audio";
export function CaseFile({ b, session, onClose }: { b: Board; session: Session; onClose: () => void }) {
  const close = useMutation(api.accuse.close); const store = `cc.draft.${session.roomId}`; const [a, setA] = useState<Record<string, { choice: string; support?: string }>>(() => JSON.parse(localStorage.getItem(store) ?? "{}")); const [theory, setTheory] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => localStorage.setItem(store, JSON.stringify(a)), [a, store]); useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  const left = b.questions.filter((q) => !a[q.id]?.choice).length;
  return <div className="hand-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}><section className="casefile" role="dialog" aria-label="Case file"><header><h2>What happened to Ottilie Marsh?</h2><p>Answer all six. Attach the evidence that proves each answer. A guess without proof is worth less.</p></header>
    {b.questions.map((q) => <fieldset key={q.id}><legend>{q.ask}</legend>{q.options.map((o) => <label key={o.id} className={a[q.id]?.choice === o.id ? "on" : ""}><input type="radio" name={q.id} checked={a[q.id]?.choice === o.id} onChange={() => { sfx.key(); setA({ ...a, [q.id]: { ...a[q.id], choice: o.id } }); }} />{o.label}</label>)}<label className="clip">Proof <select value={a[q.id]?.support ?? ""} onChange={(e) => setA({ ...a, [q.id]: { choice: a[q.id]?.choice ?? "", support: e.target.value || undefined } })}><option value="">none attached</option>{b.evidence.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></label></fieldset>)}
    <label className="theory">In your own words<textarea rows={4} maxLength={1200} value={theory} onChange={(e) => setTheory(e.target.value)} placeholder="It is printed with the verdict. It is not marked." /></label>
    <p role="alert" className="err">{err}</p><footer><button className="plain" onClick={onClose}>Not yet</button><button className="stampbtn" disabled={busy || left > 0} onClick={async () => { setBusy(true); sfx.stamp(); try { await close({ ...session, answers: a, theory }); } catch (e) { setErr(why(e)); setBusy(false); } }}>{left ? `${left} left to answer` : "Sign and close the case"}</button></footer></section></div>;
}
export function Finale({ b, session, onLeave }: { b: Board; session: Session; onLeave: () => void }) {
  const v = b.verdict!; const reel: [string, string][] = v.reel ?? []; const [i, setI] = useState(-1); const [end, setEnd] = useState(matchMedia("(prefers-reduced-motion: reduce)").matches); const reopen = useMutation(api.accuse.reopen); const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (end) { sfx.stamp(); h.current?.focus(); return; } const t = setTimeout(() => { if (i >= reel.length - 1) setEnd(true); else { sfx.clock(); setI(i + 1); } }, i < 0 ? 1600 : 3900); return () => clearTimeout(t); }, [i, end]);
  if (!end) return <div className="reel"><div className="clockface" data-turned={i === 5}>{i < 0 ? "01:17" : reel[i][0]}</div><p key={i} aria-live="polite">{i < 0 ? "Sunday, 25 October 1998" : reel[i][1]}</p><small>{i < 5 ? "summer time" : "winter time"}</small><button className="plain" onClick={() => setEnd(true)}>Skip to the verdict</button></div>;
  return <div className="verdict"><section><span className={`bigstamp ${v.solved ? "" : "bad"}`}>{v.rank}</span><h1 ref={h} tabIndex={-1}>The Hour That Happened Twice</h1><p className="typed">Closed by {v.by} after {v.minutes} minutes. Reconstruction {v.score} per cent accurate.</p>
    <ol>{v.lines.map((l: { id: string; ask: string; correct: boolean; proven: boolean; text: string; chosen: string }) => <li key={l.id} className={l.correct ? "ok" : "no"}><b>{l.ask}</b><span className="said">You said: {l.chosen}. <em>{l.correct ? (l.proven ? "Right, and proved." : "Right, but not proved.") : "Wrong."}</em></span><p>{l.text}</p></li>)}</ol>
    {v.missed.length > 0 && <><h2>What you never found</h2><p>{v.missed.join(", ")}.</p></>}{v.theory && <><h2>In your words</h2><p className="hand">{v.theory}</p></>}
    <p className="coda">{v.coda}</p>
    <footer>{!v.solved || v.score < 95 ? <button className="stampbtn" onClick={() => reopen(session)}>Reopen the file</button> : null}<button className="plain" onClick={onLeave}>Leave the office</button></footer></section></div>;
}
