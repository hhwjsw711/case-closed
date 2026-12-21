import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { why, type Session } from "./session";
import { Stage, type Focus } from "./Stage";
import { Corkboard } from "./Board";
import { Held } from "./Held";
import { Interview, Notebook, Phone, Terminal } from "./Desk";
import { CaseFile, Finale } from "./CaseFile";
import { sfx, soundOn, toggleSound, wake } from "./audio";
type Place = "room" | "board" | "terminal" | "recorder" | "phone";
const SPOTS: { to: Place | "notebook" | "file"; label: string; box: [number, number, number, number] }[] = [
  { to: "terminal", label: "The terminal", box: [.056, .645, .175, .275] }, { to: "phone", label: "The telephone", box: [.254, .733, .134, .163] }, { to: "notebook", label: "Notebook", box: [.325, .905, .09, .085] },
  { to: "file", label: "Close the case", box: [.43, .84, .185, .08] }, { to: "recorder", label: "Interviews", box: [.69, .715, .08, .195] } ];
export function Room({ session, onLeave }: { session: Session; me: string; onLeave: () => void }) {
  const b = useQuery(api.rooms.board, session); const people = useQuery(api.rooms.people, session); const calls = useQuery(api.wireData.calls, session); const beat = useMutation(api.rooms.beat); const first = useMutation(api.wireData.firstCall);
  const [place, setPlace] = useState<Place>("room"); const [held, setHeld] = useState<string | null>(null); const [over, setOver] = useState<"notebook" | "file" | null>(null); const [seat, setSeat] = useState<{ suspect: string; ev: string }>(); const [slip, setSlip] = useState(""); const [sound, setSound] = useState(soundOn());
  const say = useCallback((m: string) => { setSlip(m); }, []); const oops = useCallback((e: unknown) => say(why(e)), [say]);
  useEffect(() => { if (!slip) return; const t = setTimeout(() => setSlip(""), 4500); return () => clearTimeout(t); }, [slip]);
  const looking = held ?? over ?? place; useEffect(() => { const f = () => { if (!document.hidden) beat({ ...session, looking }).catch(() => {}); }; f(); const t = setInterval(f, 15_000); return () => clearInterval(t); }, [looking, beat, session.roomId]); // eslint-disable-line
  useEffect(() => { first(session).catch(() => {}); const w = () => wake(); addEventListener("pointerdown", w, { once: true }); }, []); // eslint-disable-line
  const known = useRef<Set<string> | null>(null); useEffect(() => { if (!b) return; if (known.current) for (const e of b.evidence) if (!known.current.has(e.id)) { sfx.pin(); say(`New on the board: ${e.title}`); } known.current = new Set(b.evidence.map((e) => e.id)); }, [b, say]);
  const ringing = calls?.calls.some((c) => !c.heard) && place !== "phone"; useEffect(() => { if (!ringing) return; sfx.ring(); const t = setInterval(sfx.ring, 5000); return () => clearInterval(t); }, [ringing]);
  const home = useCallback(() => { setSeat(undefined); setPlace("room"); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape" && place === "board" && !held) setPlace("room"); }; addEventListener("keydown", k); return () => removeEventListener("keydown", k); }, [place, held]);
  const shut = b?.status === "closed"; useEffect(() => { if (shut) { setOver(null); setHeld(null); setPlace("room"); } }, [shut]);
  if (b === undefined) return <Stage lit={false} focus="room"><p className="line">Finding the light...</p></Stage>;
  if (b.status === "closed" && b.verdict) return <Stage lit={false} focus="room"><Finale b={b} session={session} onLeave={onLeave} /></Stage>;
  const here = people?.filter((p) => Date.now() - p.lastSeen < 45_000) ?? []; const ev = b.evidence.find((e) => e.id === held); const go = (to: Place | "notebook" | "file") => { wake(); sfx.paper(); if (to === "notebook" || to === "file") setOver(to); else setPlace(to); };
  return <Stage lit focus={place as Focus} onBackdrop={home} inside={<>
      <Corkboard b={b} session={session} active={place === "board"} onPick={setHeld} oops={oops} />
      {place === "room" && <button className="spot boardspot" onClick={() => go("board")}><span>The board</span></button>}
      {place === "room" && SPOTS.map((s) => <button key={s.to} className={`spot s-${s.to} ${s.to === "phone" && ringing ? "ringing" : ""}`} style={{ left: `${s.box[0] * 100}%`, top: `${s.box[1] * 100}%`, width: `${s.box[2] * 100}%`, height: `${s.box[3] * 100}%` }} onClick={() => go(s.to)}><span>{s.to === "phone" && ringing ? "It is ringing" : s.label}</span></button>)}</>}>
    {(place === "room" || place === "board") && <div className="frame-top"><button className="casetag" title="Copy an invitation" onClick={() => { navigator.clipboard.writeText(`${location.origin}${location.pathname}?case=${b.code}`).then(() => say("Invitation copied. Send it to a colleague."), () => say(`Case number ${b.code}`)); }}>Case {b.code}<small>copy invitation</small></button><ul className="people" aria-label="On this case">{here.map((p) => <li key={p.id} style={{ color: p.ink }}><b>{p.name}</b><small>{p.role}{!p.me && p.looking ? `, at ${b.evidence.find((e) => e.id === p.looking)?.title ?? ({ room: "the desk", board: "the board", file: "the case file" } as Record<string, string>)[p.looking] ?? "the " + p.looking}` : ""}</small></li>)}</ul></div>}
    {place === "room" && <nav className="shelf" aria-label="On the desk">{SPOTS.map((s) => <button key={s.to} className={s.to === "phone" && ringing ? "ringing" : ""} onClick={() => go(s.to)}>{s.to === "phone" && ringing ? "It is ringing" : s.label}</button>)}</nav>}
    {place === "board" && <button className="back" onClick={home}>Step back</button>}{place === "room" && <div className="corner"><button className="plain" onClick={() => { setSound(toggleSound()); }}>{sound ? "Sound on" : "Sound off"}</button><button className="plain" onClick={onLeave}>Leave</button></div>}
    {place === "terminal" && <Terminal session={session} b={b} onBack={home} oops={oops} />}{place === "recorder" && <Interview session={session} b={b} onBack={home} oops={oops} first={seat} />}{place === "phone" && <Phone session={session} b={b} onBack={home} oops={oops} />}
    {ev && <Held key={ev.id} e={ev} b={b} session={session} onClose={() => setHeld(null)} onOpen={(id) => setHeld(id)} onAsk={(suspect, x) => { setHeld(null); setSeat({ suspect, ev: x }); setPlace("recorder"); }} />}
    {over === "notebook" && <Notebook session={session} onClose={() => setOver(null)} oops={oops} />}{over === "file" && <CaseFile b={b} session={session} onClose={() => setOver(null)} />}
    <div className={`slipnote ${slip ? "up" : ""}`} role="status">{slip}</div></Stage>;
}
