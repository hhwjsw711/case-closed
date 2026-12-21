import { Component, useEffect, useState, type ReactNode } from "react";
import { useMutation } from "convex/react";
import { api } from "../convex/_generated/api";
import { Room } from "./Room";
import { Stage } from "./Stage";
import { forget, past, remember, token, why, type Past } from "./session";
import { sfx, wake } from "./audio";

export function App() {
  const wanted = new URLSearchParams(location.search).get("case")?.toUpperCase() ?? "";
  const [here, setHere] = useState<Past | null>(() => past().find((p) => p.code === wanted) ?? null);
  const enter = (p: Past) => { remember(p); history.replaceState(null, "", `?case=${p.code}`); setHere(p); };
  const leave = () => { history.replaceState(null, "", location.pathname); setHere(null); };
  return here ? <Lost onLeave={() => { forget(here.roomId); leave(); }}><Room key={here.roomId} session={{ roomId: here.roomId, token: token() }} me={here.name} onLeave={leave} /></Lost> : <Office wanted={wanted} onEnter={enter} />;
}
/** A case that cannot be opened (deleted, or this browser was never on it) sends you back to the office instead of a blank page. */
class Lost extends Component<{ children: ReactNode; onLeave: () => void }, { gone: boolean }> {
  state = { gone: false }; static getDerivedStateFromError() { return { gone: true }; }
  render() { return this.state.gone ? <Stage lit={false} focus="room"><div className="opening lost"><p className="line">That file is not in the cabinet.</p><button className="cord ready" onClick={this.props.onLeave}><i /><span>Back to the office</span></button></div></Stage> : this.props.children; }
}
const LINES = ["Port Merrow. Sunday, 25 October 1998.", "Last night the clocks went back.", "One hour happened twice.", "Somebody used it."];
function Office({ wanted, onEnter }: { wanted: string; onEnter: (p: Past) => void }) {
  const seen = sessionStorage.getItem("cc.seen") === "1";
  const [step, setStep] = useState(seen ? 9 : -1); const [lit, setLit] = useState(seen);
  const pull = () => { wake(); sfx.lamp(); setLit(true); setStep(9); sessionStorage.setItem("cc.seen", "1"); };
  useEffect(() => { if (step >= 0 && step < LINES.length - 1) { const t = setTimeout(() => setStep(step + 1), 2600); return () => clearTimeout(t); } }, [step]);
  return <Stage lit={lit} focus={lit ? "desk" : "room"} className={lit ? "" : "waiting"}>
    {!lit && <div className="opening">
      {step < 0 ? <button className="begin" autoFocus onClick={() => { wake(); setStep(0); }}><span className="wordmark">Case Closed</span><span className="typed">Come in out of the rain</span></button>
        : <><p className="line" key={step} aria-live="polite">{LINES[step]}</p><button className={`cord ${step >= LINES.length - 1 ? "ready" : ""}`} onClick={pull} aria-label="Pull the lamp cord"><i /><span>{step >= LINES.length - 1 ? "Pull the lamp cord" : "Skip"}</span></button></>}
    </div>}
    {lit && <Records wanted={wanted} onEnter={onEnter} />}
  </Stage>;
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
  const mine = past();
  return <div className="records"><section className="folder" aria-label="Case folder">
    <div className="tab">98-1025 <b>MARSH, O.</b></div>
    <div className="cover">
      <h1>The Hour That Happened Twice</h1>
      <p className="typed">An inventor vanishes the night before she shows the world her machine. Five people say where they were at 1:40 in the morning. The constable believed them.</p>
      <dl><dt>Difficulty</dt><dd>Moderate</dd><dt>Time</dt><dd>45 to 75 minutes</dd><dt>Detectives</dt><dd>1 to 6</dd></dl>
      <label className="sign">Detective <input id="signature" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} placeholder="sign here" autoComplete="nickname" /></label>
      {!wanted && <button className="stampbtn" disabled={busy} onClick={() => go("open")}>Open the case</button>}
      <form className="slip" onSubmit={(e) => { e.preventDefault(); void go("join"); }}><label>{wanted ? "You are expected on case" : "Joining a colleague? Case number"} <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={6} size={7} aria-label="Case number" spellCheck={false} /></label><button disabled={busy || code.length < 6}>Join</button></form>
      <p className="err" role="alert">{err}</p>
    </div>
  </section>
  {mine.length > 0 && !wanted && <section className="returns" aria-label="Cases you have open">{mine.map((p, i) => <button key={p.roomId} style={{ rotate: `${i * 1.7 - 2}deg` }} onClick={() => { sfx.paper(); onEnter(p); }}><b>No. {p.code}</b><span>{p.name}, {new Date(p.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>Return to the board</button>)}</section>}
  </div>;
}
