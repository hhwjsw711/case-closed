import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import type { Board, Session } from "./session";
import { Icon } from "./Icons";
/** The second detective is not a picture. It is this same app, in its own session, joined to this case. */
export function Twin({ code }: { code: string }) {
  const [big, setBig] = useState(false); return <aside className={`twin ${big ? "big" : ""}`} aria-label="A second detective's screen"><img src="/room/machine.jpg" alt="" /><div className="tube"><iframe src={`/?case=${code}&chair=2`} title="The same case, open in a second session" /></div><button onClick={() => setBig(!big)} aria-label={big ? "Make the second screen smaller" : "Make the second screen larger"}><Icon n="full" /></button><p>Second detective, live</p></aside>;
}
/** What really ran during the demo, read back from the case itself. */
export function Record({ b, session, onOpen, onStay, onLeave }: { b: Board; session: Session; onOpen: () => void; onStay: () => void; onLeave: () => void }) {
  const log = useQuery(api.terminal.screen, session), tape = useQuery(api.interrogate.tape, { ...session, suspect: "crewe" }), legs = useQuery(api.legman.list, session), people = useQuery(api.rooms.people, session); const h = useRef<HTMLHeadingElement>(null); useEffect(() => h.current?.focus(), []);
  const ran = log?.filter((l) => l.engine !== "desk" && l.status === "done").at(-1), said = tape?.filter((t) => t.from === "crewe" && !t.pending).at(-1), leg = legs?.[0]; const sec = (ms?: number) => (ms ? `${(ms / 1000).toFixed(1)} s` : "");
  const rows: [string, string, string, string][] = [
    ["Board", "Convex", people && people.length > 1 ? `${people.length} sessions, ${b.evidence.length} papers and ${b.threads.length} ${b.threads.length === 1 ? "thread" : "threads"} in step` : "This session only. The second screen did not join.", "live"],
    ["Python", ran?.engine === "daytona" ? "Daytona sandbox" : ran ? "Reader, no code run" : "Daytona sandbox", ran ? (ran.engine === "daytona" ? "Your command ran with the network blocked" : "The sandbox did not answer, so nothing was executed") : "You skipped this", ran ? sec(ran.ms) : ""],
    ["Ansel Crewe", said?.source === "model" ? "Language model" : said ? "Written script" : "Language model", said ? (said.source === "model" ? "He answered in new words. The admission was released by server rules" : "The model did not answer, so he spoke from the file") : "You skipped this", said ? sec(said.ms) : ""],
    ["The legman", "Anchor Browser", !leg ? "Not sent" : leg.status === "out" ? "Out now, in a real browser" : leg.status === "back" ? `Back, with ${leg.brought.length} ${leg.brought.length === 1 ? "paper" : "papers"}` : "Came back with nothing", ""] ];
  return <div className="hand-scrim"><section className="record" role="dialog" aria-modal="true" aria-label="What just ran"><h2 ref={h} tabIndex={-1}>That was not a recording.</h2><p>The case is fiction, and one paper was pinned ahead of time for the demo. These things really ran:</p>
    <table><tbody>{rows.map(([a, w, d, t]) => <tr key={a}><th scope="row">{a}<small>{w}</small></th><td>{d}</td><td className="ms">{t}</td></tr>)}</tbody></table>
    {!leg && <Send session={session} />}
    <footer><button className="stampbtn" onClick={onOpen}>Open the full case</button><button className="plain" onClick={onStay}>Stay at this desk</button><button className="plain" onClick={onLeave}>Leave</button></footer></section></div>;
}
function Send({ session }: { session: Session }) {
  const send = useMutation(api.legman.send); const [err, setErr] = useState("");
  return <p className="sendleg">One more, if you have a minute. <button className="plain" onClick={() => send({ ...session, brief: "Find out what the tide was doing that night" }).catch((e) => setErr(String(e?.data ?? "He could not be reached.")))}>Send the legman to read about the tide</button> <span role="alert">{err}</span></p>;
}
