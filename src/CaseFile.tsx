import { useEffect, useRef, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { why, type Board, type Session } from "./session";
import { sfx } from "./audio";
export function CaseFile({ b, session, onClose }: { b: Board; session: Session; onClose: () => void }) {
  const close = useMutation(api.accuse.close); const store = `cc.draft.${session.roomId}`; const [a, setA] = useState<Record<string, { choice: string; support?: string }>>(() => JSON.parse(localStorage.getItem(store) ?? "{}")); const [theory, setTheory] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  useEffect(() => localStorage.setItem(store, JSON.stringify(a)), [a, store]); useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  const left = b.questions.filter((q) => !a[q.id]?.choice).length;
  return <div className="hand-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}><section className="casefile" role="dialog" aria-label="结案卷宗"><header><h2>奥蒂莉·马什究竟遭遇了什么？</h2><p>请回答全部六个问题，并为每一项附上能够证明结论的证据。没有证据支撑的猜测得分会更低。</p></header>
    {b.questions.map((q) => <fieldset key={q.id}><legend>{q.ask}</legend>{q.options.map((o) => <label key={o.id} className={a[q.id]?.choice === o.id ? "on" : ""}><input type="radio" name={q.id} checked={a[q.id]?.choice === o.id} onChange={() => { sfx.key(); setA({ ...a, [q.id]: { ...a[q.id], choice: o.id } }); }} />{o.label}</label>)}<label className="clip">证据 <select value={a[q.id]?.support ?? ""} onChange={(e) => setA({ ...a, [q.id]: { choice: a[q.id]?.choice ?? "", support: e.target.value || undefined } })}><option value="">未附证据</option>{b.evidence.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select></label></fieldset>)}
    <label className="theory">用你自己的话简述案情<textarea rows={4} maxLength={1200} value={theory} onChange={(e) => setTheory(e.target.value)} placeholder="会随结案报告一同印出，不计入评分。" /></label>
    <p role="alert" className="err">{err}</p><footer><button className="plain" onClick={onClose}>再等等</button><button className="stampbtn" disabled={busy || left > 0} onClick={async () => { setBusy(true); sfx.stamp(); try { await close({ ...session, answers: a, theory }); } catch (e) { setErr(why(e)); setBusy(false); } }}>{left ? `还有 ${left} 题未作答` : "签字并结案"}</button></footer></section></div>;
}
export function Finale({ b, session, onLeave }: { b: Board; session: Session; onLeave: () => void }) {
  const v = b.verdict!; const reel: [string, string][] = v.reel ?? []; const [i, setI] = useState(-1); const [end, setEnd] = useState(matchMedia("(prefers-reduced-motion: reduce)").matches); const reopen = useMutation(api.accuse.reopen); const h = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (end) { sfx.stamp(); h.current?.focus(); return; } const t = setTimeout(() => { if (i >= reel.length - 1) setEnd(true); else { sfx.clock(); setI(i + 1); } }, i < 0 ? 1600 : 3900); return () => clearTimeout(t); }, [i, end]);
  if (!end) return <div className="reel"><div className="clockface" data-turned={i === 5}>{i < 0 ? "01:17" : reel[i][0]}</div><p key={i} aria-live="polite">{i < 0 ? "1998 年 10 月 25 日，星期日" : reel[i][1]}</p><small>{i < 5 ? "夏令时" : "冬令时"}</small><button className="plain" onClick={() => setEnd(true)}>跳过，直接看结案报告</button></div>;
  return <div className="verdict"><section><span className={`bigstamp ${v.solved ? "" : "bad"}`}>{v.rank}</span><h1 ref={h} tabIndex={-1}>重演的一小时</h1><p className="typed">由 {v.by} 结案，用时 {v.minutes} 分钟。案情还原准确度 {v.score}%。</p>
    <ol>{v.lines.map((l: { id: string; ask: string; correct: boolean; proven: boolean; text: string; chosen: string }) => <li key={l.id} className={l.correct ? "ok" : "no"}><b>{l.ask}</b><span className="said">你的作答：{l.chosen}。<em>{l.correct ? (l.proven ? "判断正确，且有实证。" : "判断正确，但缺少实证。") : "判断有误。"}</em></span><p>{l.text}</p></li>)}</ol>
    {v.missed.length > 0 && <><h2>你错过的证据</h2><p>{v.missed.join("、")}。</p></>}{v.theory && <><h2>你的案情陈述</h2><p className="hand">{v.theory}</p></>}
    <p className="coda">{v.coda}</p>
    <footer>{!v.solved || v.score < 95 ? <button className="stampbtn" onClick={() => reopen(session)}>重新开启卷宗</button> : null}<button className="plain" onClick={onLeave}>离开事务所</button></footer></section></div>;
}
