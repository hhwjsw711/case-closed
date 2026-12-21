import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Board } from "./session";
import { listen, type Sign } from "./bus";
export type Place = "room" | "board" | "terminal" | "recorder" | "phone";
export type Scene = { b: Board; place: Place; held: string | null; over: string | null; signs: Set<Sign>; from: { threads: number; papers: number; moves: string } };
export type Step = { id: string; title: string; text: string; place?: Place; at?: string | ((s: Scene) => string); done?: (s: Scene) => boolean; next?: string; /** The whole surface is in play: ring the subject, dim nothing, keep the card in a corner. */ /** What to say and offer instead when the step cannot go as planned. */ alt?: (s: Scene) => Partial<Step> | null; open?: boolean; /** The subject has controls top and bottom: when it fills the screen, sit in its middle. */ float?: boolean; also?: string; does?: { label: string; run: () => void } };
export const layout = (b: Board) => b.evidence.map((e) => `${e.id}${e.x.toFixed(3)}${e.y.toFixed(3)}`).join();
/** One guide for the tutorial and the demo: it points at the real thing, and moves on when the visitor has really done it. */
export function Guide({ steps, scene, go, onEnd, onSkip, name }: { steps: Step[]; scene: Omit<Scene, "signs" | "from">; go: (p: Place) => void; onEnd: () => void; onSkip: () => void; name: string }) {
  const [i, setI] = useState(0), [ok, setOk] = useState(false), [r, setR] = useState<DOMRect | null>(null), [down, setDown] = useState(false); const signs = useRef(new Set<Sign>()); const [, bump] = useState(0); const plan = steps[i]; const step: Step = { ...plan, ...plan.alt?.({ ...scene, signs: signs.current, from: { threads: 0, papers: 0, moves: "" } }) };
  const start = () => ({ threads: scene.b.threads.length, papers: scene.b.evidence.length, moves: layout(scene.b) }); const from = useRef(start()); const card = useRef<HTMLDivElement>(null);
  const s: Scene = { ...scene, signs: signs.current, from: from.current }; const lost = !!step.place && step.place !== scene.place && !scene.held && !scene.over; const done = !!step.done?.(s);
  useEffect(() => listen((x) => { signs.current.add(x); bump((n) => n + 1); }), []);
  const next = () => { setOk(false); if (i >= steps.length - 1) return onEnd(); signs.current = new Set(); from.current = start(); setI(i + 1); };
  useEffect(() => { if (!done || ok) return; setOk(true); const t = setTimeout(next, step.does || step.next ? 1500 : 900); return () => clearTimeout(t); }, [done, i]); // eslint-disable-line
  const want = lost ? ({ board: scene.place === "room" ? ".boardspot" : ".back", terminal: scene.place === "room" ? ".s-terminal, .sh-terminal" : ".back", recorder: scene.place === "room" ? ".s-recorder, .sh-recorder" : ".back", phone: scene.place === "room" ? ".s-phone, .sh-phone" : ".back", room: ".back" })[step.place!] : typeof step.at === "function" ? step.at(s) : step.at;
  useLayoutEffect(() => { const f = () => { const e = want ? [...document.querySelectorAll<HTMLElement>(want)].find((x) => x.offsetParent !== null) : null; const q = e?.getBoundingClientRect() ?? null; setR((o) => (o && q && Math.abs(o.x - q.x) + Math.abs(o.y - q.y) + Math.abs(o.width - q.width) + Math.abs(o.height - q.height) < 1) || (!o && !q) ? o : q); }; f(); const t = setInterval(f, 120); return () => clearInterval(t); }, [want]);
  // On a phone the subject may be off the edge of the board: ask the camera to look at it.
  const seen = useRef(""); useEffect(() => { if (!r || innerWidth >= 760 || seen.current === step.id + want) return; const cx = r.x + r.width / 2; const t = setTimeout(() => { seen.current = step.id + want; if (cx < 40 || cx > innerWidth - 40) dispatchEvent(new CustomEvent("cc-look", { detail: innerWidth / 2 - cx })); }, 1300); return () => clearTimeout(t); }, [r, want]); // eslint-disable-line
  // A held paper fills a phone: get out of its way, but leave the tab.
  const tucked = down || (innerWidth < 760 && !!scene.held && !step.does);
  // The card sits on whichever side of the subject has the most room, and never on top of it.
  const free = !!step.open && !lost; const W = innerWidth, H = innerHeight, slim = W < 760, cw = slim ? W - 20 : 330, ch = card.current?.offsetHeight ?? 210; let x = W - cw - 26, y = H - ch - 26;
  if (slim) { x = 10; y = r && r.y + r.height / 2 > H * .64 ? 66 : H - ch - 74; }
  else if (free) { x = 26; y = H - ch - 74; }
  else if (r) { const mid = Math.min(H - ch - 20, Math.max(74, r.y + r.height / 2 - ch / 2)); if (W - r.right > cw + 50) { x = r.right + 28; y = mid; } else if (r.x > cw + 50) { x = r.x - cw - 28; y = mid; } else if (H - r.bottom > ch + 40) { x = Math.min(W - cw - 20, Math.max(20, r.x + r.width / 2 - cw / 2)); y = r.bottom + 22; } else if (r.y > ch + 60) { x = Math.min(W - cw - 20, Math.max(20, r.x + r.width / 2 - cw / 2)); y = r.y - ch - 22; } }
  if (step.float && !lost && r && r.width > W * .6 && r.height > H * .7) { x = (W - cw) / 2; y = H * .42; }
  return <>{r && <div className={`beam ${free ? "bare" : ""}`} aria-hidden style={{ left: r.x - 10, top: r.y - 10, width: r.width + 20, height: r.height + 20 }} />}{free && step.also && <Ring at={step.also} />}
    <div ref={card} className={`guide ${ok ? "ok" : ""} ${tucked ? "folded" : ""}`} role="region" aria-label={name} style={{ width: cw, transform: `translate(${x}px,${y}px)` }}>
      <div className="stitches" role="progressbar" aria-label={name} aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={i + (ok ? 1 : 0)} aria-valuetext={`Step ${i + 1} of ${steps.length}`}>{steps.map((q, k) => <i key={q.id} className={k < i || (k === i && ok) ? "in" : k === i ? "at" : ""} />)}</div>
      <div key={step.id} className="card" aria-live="polite"><h3>{step.title}</h3><p>{step.text}</p></div>
      <div className="moves">{lost ? <button className="stampit small" onClick={() => go(step.place!)}>{({ board: "To the board", terminal: "To the terminal", recorder: "To the tape recorder", phone: "To the telephone", room: "To the desk" })[step.place!]}</button> : ok ? <em>Done.</em> : <>{step.does && <button className="stampit small" onClick={step.does.run}>{step.does.label}</button>}{step.next && <button className={step.does ? "ask" : "stampit small"} onClick={next}>{step.next}</button>}</>}
        <span>{i < steps.length - 1 && !ok && !step.next && <button className="ask" onClick={next}>Skip this</button>}{i < steps.length - 1 && <button className="ask" onClick={onSkip}>End {name.toLowerCase().includes("demo") ? "the demo" : "the tour"}</button>}</span></div>
      {slim && <button className="fold" onClick={() => setDown(!down)} aria-expanded={!tucked} aria-label={tucked ? "Show the instructions" : "Fold the instructions away"}>{tucked ? step.title : "Fold away"}</button>}
    </div></>;
}
function Ring({ at }: { at: string }) { const [r, setR] = useState<DOMRect | null>(null); useEffect(() => { const f = () => setR(document.querySelector(at)?.getBoundingClientRect() ?? null); f(); const t = setInterval(f, 200); return () => clearInterval(t); }, [at]); return r && <div className="beam bare" aria-hidden style={{ left: r.x - 10, top: r.y - 10, width: r.width + 20, height: r.height + 20 }} />; }
