import type { Scene, Step } from "./Guide";
import { layout } from "./Guide";
const paper = (id: string) => `[data-ev="${id}"]`;
const free = (s: Scene, id: string) => (s.held ? ".put" : paper(id));
/** First case: seven things, each done for real, on the visitor's own board. */
export const TOUR: Step[] = [
  { id: "board", title: "Start at the board", text: "An inventor is missing and the police want to close the file. Everything they have is pinned here. Step up to it.", at: ".boardspot", done: (s) => s.place === "board" },
  { id: "read", title: "Pick up a paper", text: "Try the bar chit. It is the alibi of the man who ran her accounts.", place: "board", at: (s) => free(s, "chit"), done: (s) => !!s.held },
  { id: "back", title: "Read the margin", text: "The pencil note is something a trained eye would notice. In a team, each of you notices different things. Pin it back when you are ready.", at: ".margin", does: { label: "Pin it back", run: () => document.querySelector<HTMLElement>(".put")?.click() }, done: (s) => !s.held },
  { id: "thread", title: "Run a thread", text: "Drag from the chit's pin to the watch, or open a paper and choose from the list. Threads are how you argue.", place: "board", open: true, also: `${paper("watch")} .pin`, at: (s) => (s.held ? ".pick" : `${paper("chit")} .pin`), done: (s) => s.b.threads.length > s.from.threads },
  { id: "phone", title: "Somebody is ringing", text: "Go back to the desk and answer the telephone.", place: "phone", at: ".phonepaper", done: (s) => s.signs.has("heard") },
  { id: "ask", title: "Put someone in the chair", text: "Choose a person and ask where they were at 1:40. Use your own words.", place: "recorder", at: ".lineup, .transcript", float: true, done: (s) => s.signs.has("answered") },
  { id: "run", title: "Wake the machine", text: "It kept its own records that night. Read what is on the disk. This is a real shell.", place: "terminal", at: ".crt", done: (s) => s.signs.has("ran") || s.signs.has("read") },
  { id: "end", title: "The case is yours", text: "When you can prove what happened, open the case file on the desk. If you get stuck, the notebook will give you a nudge. The manual is always in the corner.", next: "Get to work" },
];
export const PYTHON = "python3 -c \"import csv; r=[*csv.DictReader(open('gauge.csv'))]; print(max(zip(r,r[1:]), key=lambda p: float(p[1]['level_m'])-float(p[0]['level_m']))[1])\"";
export const demo = (o: { run: (c: string) => void; ask: () => void }): Step[] => [
  { id: "two", title: "Two detectives, one board", text: "The monitor is a second detective, signed in to this same case. Drag any paper and watch it move there. Or drag it over there and watch this one.", place: "board", open: true, at: paper("watch"), done: (s) => layout(s.b) !== s.from.moves },
  { id: "thread", title: "Make the argument", text: "Her watch stopped at 1:40. His bar chit says 1:46, a fifteen-minute walk away. Drag from one pin to the other, or tap the chit and choose the watch.", place: "board", open: true, also: `${paper("watch")} .pin`, at: (s) => (s.held ? ".pick" : `${paper("chit")} .pin`), done: (s) => s.b.threads.length > s.from.threads },
  { id: "python", title: "Ask the machine", text: "This is the disk from the platform where she vanished. Run a little Python on it: when did the sea jump?", place: "terminal", at: ".crt", does: { label: "Run it", run: () => o.run(PYTHON) }, done: (s) => s.signs.has("ran") || s.signs.has("jumped"),
    alt: (s) => (s.signs.has("read") ? { text: "Every sandbox is taken just now, so no Python ran. The machine can still read its own files. Ask it for the jumps instead.", does: { label: "Read the jumps", run: () => o.run("jumps gauge.csv") } } : null) },
  { id: "pin", title: "00:40 UTC", text: "The water jumped at twenty to one by the machine's clock. That line belongs on the board.", place: "terminal", at: ".crt", does: { label: "Pin the line", run: () => o.run("pin gauge.csv 00:40") }, done: (s) => s.b.evidence.some((e) => e.id === "gauge_log") },
  { id: "crewe", title: "Now lean on somebody", text: "The lamp keeper wrote \"burning all night\". You have the log of its current, and it says otherwise. Put it in front of him.", place: "recorder", open: true, float: true, at: ".transcript", does: { label: "Show him the log", run: o.ask }, done: (s) => s.b.evidence.some((e) => e.id === "st_crewe") },
  { id: "end", title: "He talked", text: "His words are now a paper on the board, for both detectives. See what just ran.", open: true, next: "Show me the record" },
];
