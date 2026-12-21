import { Component, useEffect, useState, type ReactNode } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Room } from "./Room";
import { Stage } from "./Stage";
import { Opening } from "./Opening";
import { forget, past, remember, token, why, type Past, useNoLine } from "./session";
import { overture, sfx, wake } from "./audio";

const Q = new URLSearchParams(location.search);
export function App() { return Q.get("chair") === "2" && Q.get("case") ? <Chair code={Q.get("case")!} /> : <Main />; }
/** The demo's second screen: a separate session that joins the case like anybody else. */
function Chair({ code }: { code: string }) {
  const join = useMutation(api.rooms.join); const [id, setId] = useState<Past["roomId"] | null>(null), [bad, setBad] = useState(""); const me = token("cc.token2");
  useEffect(() => { join({ token: me, name: "Second detective", code }).then((r) => (r.roomId ? setId(r.roomId) : setBad("No case has that number.")), (e) => setBad(why(e))); }, []); // eslint-disable-line
  return id ? <Lost onLeave={() => location.reload()}><Room chair session={{ roomId: id, token: me }} me="Second detective" onLeave={() => {}} onOpen={() => {}} /></Lost> : <Stage lit={false} focus="board"><p className="line">{bad || "Signing in"}</p></Stage>;
}
function Main() {
  useEffect(overture, []);
  const wanted = new URLSearchParams(location.search).get("case")?.toUpperCase() ?? "";
  const [here, setHere] = useState<Past | null>(() => past().find((p) => p.code === wanted) ?? null);
  const [asked, setAsked] = useState(wanted), [door, setDoor] = useState(0); const enter = (p: Past) => { remember(p); history.replaceState(null, "", `?case=${p.code}`); setHere(p); };
  const leave = () => { history.replaceState(null, "", location.pathname); setAsked(""); setDoor(0); setHere(null); };
  const fresh = () => { leave(); setDoor(1); };
  return here ? <Lost onLeave={() => { forget(here.roomId); leave(); }}><Room key={here.roomId} session={{ roomId: here.roomId, token: token() }} me={here.name} onLeave={leave} onOpen={fresh} /></Lost> : <Office key={door} straight={!!door} wanted={asked} onEnter={enter} />;
}
/** A case that cannot be opened (deleted, or this browser was never on it) sends you back to the office instead of a blank page. */
class Lost extends Component<{ children: ReactNode; onLeave: () => void }, { gone: boolean }> {
  state = { gone: false }; static getDerivedStateFromError() { return { gone: true }; }
  render() { return this.state.gone ? <Stage lit={false} focus="room"><div className="lost"><p className="line">That file is not in the cabinet.</p><button className="stampit" onClick={this.props.onLeave}>Back to the office</button></div></Stage> : this.props.children; }
}
/** The office door: the opening shot, then the folder on the desk. An invitation goes straight to the folder. */
function Office({ wanted, straight, onEnter }: { wanted: string; straight: boolean; onEnter: (p: Past) => void }) {
  const [sign, setSign] = useState(!!wanted || straight), [busy, setBusy] = useState(false), [err, setErr] = useState(""); const open = useMutation(api.rooms.open);
  const demo = async () => { wake(); setBusy(true); setErr(""); try { const r = await open({ token: token(), name: "You", demo: true }); onEnter({ roomId: r.roomId, code: r.code, name: "You", at: Date.now(), demo: true }); } catch (e) { setErr(why(e)); setBusy(false); } };
  useEffect(() => { const t = setTimeout(() => { for (const f of ["desk-dark", "desk-lamp"]) new Image().src = `/room/${f}.jpg`; }, 2500); return () => clearTimeout(t); }, []);
  if (!sign) return <Opening busy={busy} err={err} onDemo={demo} onOpen={() => { wake(); sfx.lamp(); setSign(true); }} onReturn={(p) => { wake(); sfx.paper(); onEnter(p); }} />;
  return <Stage lit focus="desk"><Records wanted={wanted} onEnter={onEnter} /><button className="back" onClick={() => setSign(false)}>Outside</button></Stage>;
}
function Records({ wanted, onEnter }: { wanted: string; onEnter: (p: Past) => void }) {
  const open = useMutation(api.rooms.open), join = useMutation(api.rooms.join);
  const [name, setName] = useState(localStorage.getItem("cc.name") ?? ""); const [code, setCode] = useState(wanted); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const go = async (kind: "open" | "join") => {
    if (!name.trim()) { setErr("Sign your name first."); document.getElementById("signature")?.focus(); return; }
    wake(); setBusy(true); setErr(""); localStorage.setItem("cc.name", name.trim());
    try { const r = kind === "open" ? await open({ token: token(), name }) : await join({ token: token(), name, code }); if (r.roomId) { sfx.paper(); onEnter({ roomId: r.roomId, code: r.code, name: name.trim(), at: Date.now() }); } else setErr("error" in r ? r.error ?? "" : ""); }
    catch (e) { setErr(why(e)); } finally { setBusy(false); }
  };
  const mine = past().filter((p) => !p.demo).slice(0, 3), noLine = useNoLine(busy);
  return <div className="records"><section className="folder" aria-label="Case folder">
    <div className="tab">98-1025 <b>MARSH, O.</b></div>
    <div className="cover">
      <h1>The Hour That Happened Twice</h1>
      <p className="typed">An inventor vanishes the night before she shows the world her machine. Five people say where they were at 1:40 in the morning. The constable believed them.</p>
      <dl><dt>Difficulty</dt><dd>Moderate</dd><dt>Time</dt><dd>45 to 75 minutes</dd><dt>Detectives</dt><dd>1 to 6</dd></dl>
      <label className="sign">Detective <input id="signature" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="sign here" autoFocus onKeyDown={(e) => e.key === "Enter" && (wanted ? go("join") : go("open"))} autoComplete="nickname" /></label>
      {!wanted && <button className="stampbtn" disabled={busy} onClick={() => go("open")}>Open the case</button>}
      <form className="slip" onSubmit={(e) => { e.preventDefault(); void go("join"); }}><label>{wanted ? "You are expected on case" : "Joining a colleague? Case number"} <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} size={7} aria-label="Case number" spellCheck={false} /></label><button disabled={busy || code.length < 6}>Join</button></form>
      <p className="err" role="alert">{err || noLine}</p>
    </div>
  </section>
  {mine.length > 0 && !wanted && <section className="returns" aria-label="Cases you have open">{mine.map((p, i) => <button key={p.roomId} style={{ rotate: `${i * 1.7 - 2}deg` }} onClick={() => { sfx.paper(); onEnter(p); }}><b>No. {p.code}</b><span>{p.name}, {new Date(p.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>Return to the board</button>)}</section>}
  </div>;
}
