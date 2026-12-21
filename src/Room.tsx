import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { why, type Session, useNoLine } from "./session";
import { Stage, type Focus } from "./Stage";
import { Corkboard } from "./Board";
import { Held } from "./Held";
import { Interview, Notebook, Phone, Terminal } from "./Desk";
import { CaseFile, Finale } from "./CaseFile";
import { audible, hear, sfx, switchSound, toggleSound, wake } from "./audio";
import { Icon } from "./Icons";
import { Guide, type Place } from "./Guide";
import { Manual } from "./Manual";
import { Record, Twin } from "./Demo";
import { demo, TOUR } from "./tours";
type To = Place | "notebook" | "file";
/** Where each object stands in the plate, printed by film/plates.py. */
const SPOTS: { to: To; label: string; icon: string; box: [number, number, number, number] }[] = [
  { to: "terminal", label: "The terminal", icon: "terminal", box: [.104, .6, .155, .334] }, { to: "phone", label: "The telephone", icon: "phone", box: [.316, .706, .135, .197] }, { to: "notebook", label: "Notebook", icon: "notebook", box: [.366, .9, .084, .065] },
  { to: "file", label: "The case file", icon: "file", box: [.484, .858, .165, .075] }, { to: "recorder", label: "Interviews", icon: "recorder", box: [.72, .782, .1, .122] } ];
const KEYS: Record<string, To> = { b: "board", t: "terminal", i: "recorder", p: "phone", n: "notebook", c: "file" };
export function Room({ session, onLeave, onOpen, chair }: { session: Session; me: string; onLeave: () => void; onOpen: () => void; chair?: boolean }) {
  const b = useQuery(api.rooms.board, session); const people = useQuery(api.rooms.people, session); const calls = useQuery(api.wireData.calls, session); const beat = useMutation(api.rooms.beat), first = useMutation(api.wireData.firstCall), run = useMutation(api.terminal.run), ask = useMutation(api.interrogate.ask);
  const [place, setPlace] = useState<Place>(chair ? "board" : "room"); const [held, setHeld] = useState<string | null>(null); const [over, setOver] = useState<"notebook" | "file" | null>(null); const [seat, setSeat] = useState<{ suspect: string; ev: string }>(); const [slip, setSlip] = useState(""); const sound = useSyncExternalStore(hear, audible); const [manual, setManual] = useState(false); const [record, setRecord] = useState(false);
  const [guide, setGuide] = useState<"" | "tour" | "demo">(""); const greeted = useRef(false);
  useEffect(() => { if (!b || greeted.current || chair) return; greeted.current = true; if (b.demo) { if (sessionStorage.getItem("cc.demo") !== session.roomId) { setPlace("board"); setGuide("demo"); } } else if (localStorage.getItem("cc.tour") !== "done") setGuide("tour"); }, [b, chair, session.roomId]);
  const say = useCallback((m: string) => { setSlip(m); }, []); const oops = useCallback((e: unknown) => say(why(e)), [say]);
  useEffect(() => { if (!slip) return; const t = setTimeout(() => setSlip(""), 4500); return () => clearTimeout(t); }, [slip]);
  const looking = held ?? over ?? place; useEffect(() => { const f = () => { if (!document.hidden) beat({ ...session, looking }).catch(() => {}); }; f(); const t = setInterval(f, 15_000); return () => clearInterval(t); }, [looking, beat, session.roomId]); // eslint-disable-line
  useEffect(() => { if (chair) return; first(session).catch(() => {}); const w = () => wake(); addEventListener("pointerdown", w, { once: true }); }, []); // eslint-disable-line
  const known = useRef<Set<string> | null>(null); useEffect(() => { if (!b) return; if (known.current && !chair) for (const e of b.evidence) if (!known.current.has(e.id)) { sfx.pin(); say(`New on the board: ${e.title}`); } known.current = new Set(b.evidence.map((e) => e.id)); }, [b, say, chair]);
  const ringing = calls?.calls.some((c) => !c.heard) && place !== "phone"; useEffect(() => { if (!ringing) return; sfx.ring(); const t = setInterval(sfx.ring, 5000); return () => clearInterval(t); }, [ringing]);
  const home = useCallback(() => { setSeat(undefined); setPlace("room"); }, []);
  const go = useCallback((to: To) => { wake(); sfx.paper(); setManual(false); setHeld(null); if (to === "notebook" || to === "file") setOver(to); else { setOver(null); setSeat(undefined); setPlace(to); } }, []);
  useEffect(() => { if (chair) return; const k = (e: KeyboardEvent) => { if (e.metaKey || e.ctrlKey || e.altKey || manual || record || (e.target as HTMLElement).closest("input,textarea,select")) return; if (e.key === "Escape" && place === "board" && !held && !over) return setPlace("room"); if (over === "file" || over === "notebook") return; const to = KEYS[e.key.toLowerCase()]; if (to) { e.preventDefault(); go(to); } else if (e.key === "?") setManual(true); else if (e.key.toLowerCase() === "m") toggleSound(); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [place, held, over, manual, record, chair, go]);
  const noLine = useNoLine(false);
  const shut = b?.status === "closed"; useEffect(() => { if (shut) { setOver(null); setHeld(null); setGuide(""); setPlace("room"); } }, [shut]);
  const steps = useMemo(() => demo({ run: (command) => { run({ ...session, command }).catch(oops); }, ask: () => { ask({ ...session, suspect: "crewe", text: "Your book says the lamp burned all night. Explain this.", presented: "lamp_log" }).catch(oops); } }), [session.roomId]); // eslint-disable-line
  if (b === undefined) return <Stage lit={false} focus={chair ? "board" : "room"}><p className="line">{noLine || "Finding the light"}</p></Stage>;
  if (b.status === "closed" && b.verdict) return <Stage lit={false} focus="room"><Finale b={b} session={session} onLeave={onLeave} /></Stage>;
  const endGuide = (finished: boolean) => { if (guide === "demo") { sessionStorage.setItem("cc.demo", session.roomId); if (finished) setRecord(true); } else localStorage.setItem("cc.tour", "done"); setGuide(""); };
  const here = people?.filter((p) => Date.now() - p.lastSeen < 45_000) ?? []; const ev = b.evidence.find((e) => e.id === held); const busy = !!ev || !!over || manual || record;
  const copy = () => navigator.clipboard.writeText(`${location.origin}${location.pathname}?case=${b.code}`).then(() => say("Invitation copied. Send it to a colleague."), () => say(`Case number ${b.code}`));
  return <Stage lit focus={place as Focus} className={guide ? "guided" : ""} onBackdrop={chair ? undefined : home} inside={<>
      <Corkboard b={b} session={session} active={place === "board"} onPick={chair ? () => {} : setHeld} oops={oops} />
      {place === "room" && <button className="spot boardspot" onClick={() => go("board")}><span>The board</span></button>}
      {place === "room" && SPOTS.map((s) => <button key={s.to} className={`spot s-${s.to} ${s.to === "phone" && ringing ? "ringing" : ""}`} style={{ left: `${s.box[0] * 100}%`, top: `${s.box[1] * 100}%`, width: `${s.box[2] * 100}%`, height: `${s.box[3] * 100}%` }} onClick={() => go(s.to)}><span>{s.to === "phone" && ringing ? "It is ringing" : s.label}</span></button>)}</>}>
    {(place === "room" || place === "board") && !chair && <div className="frame-top"><button className="casetag" title="Copy an invitation" onClick={copy}>{b.demo ? "Demo case" : "Case"} {b.code}<small>copy invitation</small></button><ul className="people" aria-label="On this case">{here.map((p) => <li key={p.id} style={{ color: p.ink }}><b>{p.name}</b><small>{p.role}{!p.me && p.looking ? `, at ${b.evidence.find((e) => e.id === p.looking)?.title ?? ({ room: "the desk", board: "the board", file: "the case file" } as Record<string, string>)[p.looking] ?? "the " + p.looking}` : ""}</small></li>)}</ul></div>}
    {place === "room" && <nav className="shelf" aria-label="On the desk"><button onClick={() => go("board")}><Icon n="board" />Board</button>{SPOTS.map((s) => <button key={s.to} className={`sh-${s.to} ${s.to === "phone" && ringing ? "ringing" : ""}`} onClick={() => go(s.to)}><Icon n={s.icon} />{s.to === "phone" && ringing ? "Ringing" : s.label.replace("The ", "").replace(/^./, (c) => c.toUpperCase())}</button>)}</nav>}
    {place === "terminal" && <Terminal session={session} b={b} onBack={home} oops={oops} />}{place === "recorder" && <Interview key={seat?.suspect ?? ""} session={session} b={b} onBack={home} oops={oops} first={seat} />}{place === "phone" && <Phone session={session} b={b} onBack={home} oops={oops} />}
    {place === "board" && !chair && <button className="back" onClick={home}>Step back</button>}
    {!chair && <div className="corner"><button onClick={() => setManual(true)} title="Field manual (?)" aria-label="Field manual"><Icon n="manual" /><span>Manual</span></button><button data-sound onClick={switchSound} title="Sound (M)" aria-label={sound ? "Turn sound off" : "Turn sound on"}><Icon n={sound ? "sound" : "mute"} /></button>{place === "room" && <button onClick={onLeave} title="Leave the office" aria-label="Leave"><Icon n="leave" /></button>}</div>}
    {b.demo && !chair && <div className={place === "board" && !busy ? "" : "away"}><Twin code={b.code} /></div>}
    {ev && <Held key={ev.id} e={ev} b={b} session={session} onClose={() => setHeld(null)} onOpen={(id) => setHeld(id)} onAsk={(suspect, x) => { setHeld(null); setSeat({ suspect, ev: x }); setPlace("recorder"); }} />}
    {over === "notebook" && <Notebook session={session} onClose={() => setOver(null)} oops={oops} />}{over === "file" && <CaseFile b={b} session={session} onClose={() => setOver(null)} />}
    {guide && !manual && <Guide key={guide} name={guide === "demo" ? "The demo" : "First day on the job"} steps={guide === "demo" ? steps : TOUR} scene={{ b, place, held, over }} go={(p) => { go(p); if (guide === "demo" && p === "recorder") setSeat({ suspect: "crewe", ev: "" }); }} onEnd={() => endGuide(true)} onSkip={() => endGuide(guide === "demo")} />}
    {manual && <Manual open={over ?? place} onClose={() => setManual(false)} go={go} tour={b.demo ? "Run the demo again" : "Show me round again"} onTour={() => { setManual(false); setHeld(null); setOver(null); setGuide(""); setPlace(b.demo ? "board" : "room"); setTimeout(() => setGuide(b.demo ? "demo" : "tour"), 60); }} />}
    {record && <Record b={b} session={session} onOpen={onOpen} onStay={() => setRecord(false)} onLeave={onLeave} />}
    {noLine && <p className="deadline" role="alert">{noLine}</p>}<div className={`slipnote ${slip ? "up" : ""}`} role="status">{slip}</div></Stage>;
}
