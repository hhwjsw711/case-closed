import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { why, type Board, type Session } from "./session";
import { CloseUp } from "./Stage";
import { sfx } from "./audio";
type Props = { session: Session; b: Board; onBack: () => void; oops: (e: unknown) => void };
const useBottom = (dep: unknown) => { const r = useRef<HTMLDivElement>(null); useEffect(() => { r.current?.scrollTo({ top: 1e9 }); }, [dep]); return r; };
// Always the same deployment as the client; .env.local's site address is for `vite dev` only.
const WEB = `${(import.meta.env.VITE_CONVEX_SITE_URL && import.meta.env.DEV) ? import.meta.env.VITE_CONVEX_SITE_URL : import.meta.env.VITE_CONVEX_URL.replace(/\.convex\.cloud$/, ".convex.site")}/api/web/`;

export function Terminal({ session, b, onBack }: Props) {
  const [tab, setTab] = useState<"disk" | "web" | "legman">("disk");
  return <CloseUp plate="terminal" label="The terminal" onBack={onBack} onPlate={<div className="crt"><nav aria-label="Terminal programs">{([["disk", "Gauge House disk"], ["web", "WorldGate"], ["legman", "Send the legman"]] as const).map(([id, l], i) => <button key={id} aria-pressed={tab === id} onClick={() => { sfx.key(); setTab(id); }}>F{i + 1} {l}</button>)}</nav>
    {tab === "disk" ? <Shell session={session} /> : tab === "web" ? <Web session={session} b={b} /> : <Legman session={session} b={b} />}<div className="scan" aria-hidden /></div>} />;
}
function Shell({ session }: { session: Session }) {
  const log = useQuery(api.terminal.screen, session); const run = useMutation(api.terminal.run); const [cmd, setCmd] = useState(""); const [err, setErr] = useState(""); const hist = useRef<string[]>([]); const hi = useRef(0); const box = useBottom(log);
  const last = log?.at(-1); const engine = log?.filter((l) => l.engine && l.engine !== "desk").at(-1)?.engine;
  return <div className="shell" ref={box} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.querySelector("textarea")?.focus(); }}>
    <pre>{"GAUGE HOUSE MACHINE  recovered disk, all times UTC\nTry:  cat README.txt     Shell and python3 both work.\nPin a line to the board:  pin <file> <hh:mm>\n"}</pre>
    {engine === "reader" && <p className="warn">The sandbox did not answer. Reader mode: ls, cat, head, tail, grep, jumps. No code will run.</p>}
    {log?.map((l) => <div key={l._id}><pre className="cmd">{l.by.toLowerCase()}$ {l.command}</pre><pre>{l.status === "running" ? "working..." : l.output}</pre></div>)}
    <form onSubmit={async (e) => { e.preventDefault(); const c = cmd.trim(); if (!c || last?.status === "running") return; hist.current.push(c); hi.current = hist.current.length; setCmd(""); setErr(""); try { await run({ ...session, command: c }); } catch (x) { setErr(why(x)); setCmd(c); } }}><span>$</span><textarea value={cmd} rows={Math.min(6, cmd.split("\n").length)} autoFocus spellCheck={false} autoCapitalize="off" aria-label="Command" maxLength={1500} onChange={(e) => { sfx.key(); setCmd(e.target.value); }} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } if (e.key === "ArrowUp" && !cmd.includes("\n")) { e.preventDefault(); setCmd(hist.current[hi.current = Math.max(0, hi.current - 1)] ?? ""); } }} /></form>{err && <p className="warn" role="alert">{err}</p>}</div>;
}
function Web({ session, b }: { session: Session; b: Board }) {
  const print = useMutation(api.board.printPage); const [path, setPath] = useState(""); const [loaded, setLoaded] = useState(false); const [msg, setMsg] = useState(""); const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => { const f = (e: MessageEvent) => { if (e.source === frame.current?.contentWindow && e.data?.caseclosed === "nav" && typeof e.data.path === "string") { setPath(e.data.path.slice(0, 80)); setLoaded(true); setMsg(""); } }; addEventListener("message", f); return () => removeEventListener("message", f); }, []);
  void b; return <div className="web"><div className="bar"><button onClick={() => { if (frame.current) { setLoaded(false); frame.current.src = WEB; } }}>Directory</button><span className="url">http://www.worldgate.example/{path}</span><button disabled={!loaded} onClick={async () => { try { const r = await print({ ...session, path }); sfx.tape(); setMsg(r.status === "new" ? "Printed and pinned." : r.status === "had" ? "Already on the board." : "Nothing here worth the paper."); } catch (e) { setMsg(why(e)); } }}>Print page</button><b role="status">{msg}</b></div><iframe ref={frame} src={WEB} title="WorldGate, the 1998 Web" sandbox="allow-scripts allow-forms" /></div>;
}
function Legman({ session, b }: { session: Session; b: Board }) {
  const list = useQuery(api.legman.list, session); const send = useMutation(api.legman.send); const [brief, setBrief] = useState(""); const [err, setErr] = useState(""); const out = list?.[0]?.status === "out";
  return <div className="shell legman"><pre>{"THE LEGMAN\nHe reads the Web for you and brings back what bears on it.\nHe cannot open anything with a password.\n"}</pre><form onSubmit={async (e) => { e.preventDefault(); try { setErr(""); await send({ ...session, brief }); setBrief(""); } catch (x) { setErr(why(x)); } }}><span>&gt;</span><textarea value={brief} rows={2} maxLength={300} disabled={out} aria-label="What should he look for?" placeholder="Find out what the tide was doing that night" onChange={(e) => setBrief(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); e.currentTarget.form!.requestSubmit(); } }} /><button disabled={out || brief.length < 4}>{out ? "He is out" : "Send him"}</button></form>{err && <p className="warn" role="alert">{err}</p>}
    {list?.map((l) => <div key={l._id}><pre className="cmd">{l.by}: {l.brief}</pre><pre>{l.status === "out" ? "Out in a real browser now. A minute or two." : l.report}{l.brought.length ? `\nPinned: ${l.brought.map((x) => b.evidence.find((e) => e.id === x)?.title ?? x).join("; ")}` : ""}</pre></div>)}</div>;
}

export function Interview({ session, b, onBack, first, oops }: Props & { first?: { suspect: string; ev: string } }) {
  const [who, setWho] = useState(first?.suspect ?? ""); const [ev, setEv] = useState(first?.ev ?? ""); const [text, setText] = useState(""); const s = b.suspects.find((x) => x.id === who);
  const tape = useQuery(api.interrogate.tape, who ? { ...session, suspect: who } : "skip"); const ask = useMutation(api.interrogate.ask); const box = useBottom(tape); const waiting = tape?.at(-1)?.pending; const shown = b.evidence.find((e) => e.id === ev);
  return <CloseUp plate="recorder" label="Interviews" onBack={who && !first ? () => setWho("") : onBack} onPlate={<><span className="tapelabel" aria-hidden>98-1025 Marsh</span>{waiting && <i className="reclight" aria-hidden />}</>}>
    {!s ? <div className="lineup"><h2>Who do you want in the chair?</h2><div>{b.suspects.map((p, i) => <button key={p.id} className="polaroid" style={{ rotate: `${[-3, 2, -1.5, 3, -2][i]}deg` }} onClick={() => { sfx.tape(); setWho(p.id); }}><img src={`/photos/${p.id}.jpg`} alt="" /><b>{p.name}</b><span>{p.role}</span></button>)}</div></div>
      : <div className="chair"><figure className="polaroid still"><img src={`/photos/${s.id}.jpg`} alt={`${s.name}, in silhouette`} /><b>{s.name}</b><span>{s.blurb}</span></figure>
        <div className="transcript"><header>TAPE: {s.name.toUpperCase()}</header><div className="lines" ref={box} aria-live="polite">{tape?.length === 0 && <p className="typed dim">The tape is running. They are waiting for you to speak.</p>}{tape?.map((t) => <p key={t._id} className={t.from === s.id ? "them" : "us"}><b>{t.from === s.id ? s.name.split(" ")[1] : t.from}</b> {t.presented && <em>[shows: {b.evidence.find((e) => e.id === t.presented)?.title}] </em>}{t.pending ? <span className="hiss">...</span> : t.text}{t.source === "script" && <small title="No language model answered, so this is a line from the written script.">from the file</small>}</p>)}</div>
          <form onSubmit={async (e) => { e.preventDefault(); if (waiting || (!text.trim() && !ev)) return; const q = text; setText(""); sfx.tape(); try { await ask({ ...session, suspect: who, text: q, presented: ev || undefined }); setEv(""); } catch (x) { setText(q); oops(x); } }}>
            <select value={ev} onChange={(e) => setEv(e.target.value)} aria-label="Put something on the table"><option value="">Put something on the table</option>{b.evidence.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}</select>
            <div><input value={text} autoFocus maxLength={400} placeholder={shown ? "What can you tell me about this?" : "Ask anything"} aria-label="Your question" onChange={(e) => setText(e.target.value)} /><button disabled={waiting}>Ask</button></div></form></div></div>}</CloseUp>;
}
export function Phone({ session, b, onBack, oops }: Props) {
  const d = useQuery(api.wireData.calls, session); const pick = useMutation(api.wireData.pickUp), unlink = useMutation(api.wireData.unlink); const [cur, setCur] = useState<string | null>(null); const next = d?.calls.find((c) => !c.heard); const now = d?.calls.find((c) => c._id === cur);
  return <CloseUp plate="phone" label="The telephone" onBack={onBack}><div className="phonepaper"><h2>Telephone</h2>
    {next && !now && <button className="stampbtn" onClick={() => { sfx.tape(); setCur(next._id); pick({ ...session, id: next._id }).catch(oops); }}>Pick up</button>}
    {now && <blockquote><b>{now.from}</b><p>{now.text}</p></blockquote>}{!next && !now && <p className="typed dim">The line is quiet.</p>}
    {!!d?.calls.filter((c) => c.heard && c._id !== cur).length && <details><summary>Earlier calls</summary>{d.calls.filter((c) => c.heard && c._id !== cur).map((c) => <p key={c._id}><b>{c.from}.</b> {c.text}</p>)}</details>}
    <hr /><h3>Have witnesses ring your own phone</h3>{d?.linked ? <><p>A phone is listening on this case.</p><button className="plain" onClick={() => unlink(session).catch(oops)}>Disconnect it</button></> : d?.line ? <p>Text <b>CASE {b.code}</b> to <a href={`sms:${d.line}&body=${encodeURIComponent(`CASE ${b.code}`)}`}>{d.line}</a>. You start the conversation, and STOP ends it. The case can be solved without this.</p> : <p>The outside line is not connected tonight. Calls will come to this telephone instead.</p>}</div></CloseUp>;
}
export function Notebook({ session, onClose, oops }: { session: Session; onClose: () => void; oops: (e: unknown) => void }) {
  const talk = useQuery(api.board.talk, session); const hint = useQuery(api.rooms.hint, session); const say = useMutation(api.board.say); const [t, setT] = useState(""); const [show, setShow] = useState(false); const box = useBottom(talk);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [onClose]);
  return <div className="hand-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}><section className="notebook" role="dialog" aria-label="Notebook"><h2>Notebook</h2><div className="lines" ref={box}>{talk?.length === 0 && <p className="dim">Nobody has written anything yet. Everyone on the case can read this page.</p>}{talk?.map((m) => <p key={m._id} style={{ color: m.ink }}><b>{m.by}:</b> {m.text}</p>)}</div>
    <form onSubmit={async (e) => { e.preventDefault(); const q = t; if (!q.trim()) return; setT(""); try { await say({ ...session, text: q }); } catch (x) { setT(q); oops(x); } }}><input value={t} autoFocus maxLength={400} onChange={(e) => setT(e.target.value)} aria-label="Write to your colleagues" placeholder="Write to your colleagues" /><button>Write</button></form><p className="hint">{show ? hint : <button className="plain" onClick={() => setShow(true)}>I am stuck. Give me a nudge.</button>}</p><button className="put" onClick={onClose}>Close the notebook</button></section></div>;
}
