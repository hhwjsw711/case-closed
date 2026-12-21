import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import type { Place } from "./Guide";
type To = Place | "notebook" | "file";
const TOOLS: { to: To; icon: string; name: string; key: string; text: string; how: string }[] = [
  { to: "board", icon: "board", name: "The board", key: "B", text: "Everything anyone finds is pinned here. Open a paper to read it. Drag it to move it. Drag from a pin to run a thread, and label the thread with your reason.", how: "Every change goes through Convex and reaches every detective's screen." },
  { to: "terminal", icon: "terminal", name: "The terminal", key: "T", text: "Her machine's disk, the 1998 Web, and the legman, who reads the Web for you. When a line in a log matters, pin it: pin door.log 23:15.", how: "The disk is a real Linux shell in a sealed Daytona sandbox. If it does not answer, the screen says so and drops to a reader that runs no code. The legman is a live Anchor Browser agent and takes a minute or two." },
  { to: "recorder", icon: "recorder", name: "Interviews", key: "I", text: "Five people. Ask in your own words, or put a paper on the table and ask about that. A paper gets further than a clever sentence.", how: "A language model speaks the lines. Server rules decide what may be admitted. A line marked \"from the file\" is written script, used when the model does not answer." },
  { to: "phone", icon: "phone", name: "The telephone", key: "P", text: "It rings when somebody has something to tell you. Pick it up.", how: "Calls are written, not generated." },
  { to: "notebook", icon: "notebook", name: "The notebook", key: "N", text: "Notes to your colleagues. It also has a nudge toward the next open lead, for when you are stuck.", how: "A nudge never states a conclusion." },
  { to: "file", icon: "file", name: "The case file", key: "C", text: "Six questions. Answer each and attach the paper that proves it. You can reopen the case if you are wrong.", how: "Marked on the server. The answers never reach your browser until you sign." } ];
const TRAILS: [string, string[]][] = [
  ["Test an alibi", ["Find the paper it rests on, on the board", "Find a second record of the same minute", "Tie them together and say why", "Put the pair to the person who told you"]],
  ["Read the machine", ["cat README.txt, to see what is there", "Remember it keeps UTC. The town does not", "grep for the minute you care about", "pin the line that matters"]],
  ["Play as a team", ["Copy the invitation from the case tag", "Each of you notices different details in the same paper", "Split up: one on the Web, one on the tape", "Argue in the notebook, agree on the board"]] ];
/** The field manual on the desk. Short, and every entry can take you to the thing itself. */
export function Manual({ open, onClose, go, onTour, tour }: { open: string; onClose: () => void; go: (t: To) => void; onTour: () => void; tour: string }) {
  const [tab, setTab] = useState<"tools" | "trails" | "keys">("tools"); const [at, setAt] = useState(Math.max(0, TOOLS.findIndex((t) => t.to === open))); const shut = useRef<HTMLButtonElement>(null); const t = TOOLS[at];
  useEffect(() => { const prev = document.activeElement as HTMLElement | null; shut.current?.focus(); const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); addEventListener("keydown", k); return () => { removeEventListener("keydown", k); prev?.focus?.(); }; }, []); // eslint-disable-line
  return <div className="hand-scrim" onPointerDown={(e) => e.target === e.currentTarget && onClose()}><section className="manual" role="dialog" aria-modal="true" aria-label="Field manual">
    <header><h2>Field manual</h2><nav>{([["tools", "What is on the desk"], ["trails", "Ways to work"], ["keys", "Keys"]] as const).map(([id, l]) => <button key={id} aria-pressed={tab === id} onClick={() => setTab(id)}>{l}</button>)}</nav></header>
    {tab === "tools" && <div className="spread"><ul>{TOOLS.map((x, i) => <li key={x.to}><button aria-current={i === at} onClick={() => setAt(i)}><Icon n={x.icon} />{x.name}</button></li>)}</ul><article key={t.to}><h3>{t.name}</h3><p>{t.text}</p><p className="how">{t.how}</p><button className="stampbtn small" onClick={() => go(t.to)}>Show me</button></article></div>}
    {tab === "trails" && <div className="trails">{TRAILS.map(([n, l]) => <div key={n}><h3>{n}</h3><ol>{l.map((x) => <li key={x}>{x}</li>)}</ol></div>)}</div>}
    {tab === "keys" && <dl className="keys">{TOOLS.map((x) => <div key={x.key}><dt><kbd>{x.key}</kbd></dt><dd>{x.name}</dd></div>)}<div><dt><kbd>?</kbd></dt><dd>This manual</dd></div><div><dt><kbd>M</kbd></dt><dd>Sound on or off</dd></div><div><dt><kbd>Esc</kbd></dt><dd>Step back</dd></div><div><dt><kbd>Arrows</kbd></dt><dd>Move the selected paper</dd></div></dl>}
    <footer><button className="plain" onClick={onTour}>{tour}</button><button className="plain" ref={shut} onClick={onClose}>Close the manual</button></footer></section></div>;
}
