import { useNoLine } from "./session";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Icon, Mark } from "./Icons";
import { Film } from "./Film";
import { past, type Past } from "./session";
import { audible, hear, hush, switchSound } from "./audio";
type Go = { onOpen: () => void; onDemo: () => void; onReturn: (p: Past) => void; busy: boolean; err: string };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The front door. It is the first shot of the film, and the lamp is already coming on. */
export function Opening({ onOpen, onDemo, onReturn, busy, err }: Go) {
  const noLine = useNoLine(busy);
  const [lit, setLit] = useState(calm()), [film, setFilm] = useState(false), [down, setDown] = useState(false); const mine = past()[0];
  useEffect(() => { const t = setTimeout(() => setLit(true), 1500); return () => clearTimeout(t); }, []);
  const roll = () => setFilm(true); useEffect(() => { if (!film) return; hush(true); return () => hush(false); }, [film]);
  const ways = <div className="ways"><button className="stampit" onClick={onOpen}>Open the case</button><button className="ask" disabled={busy} onClick={onDemo}><Icon n="glass" /><span>{busy ? "Setting the room" : "Try the demo"}<small>no sign-up</small></span></button><button className="ask" onClick={roll}><Icon n="play" /><span>Watch the film<small>1 min, sound on</small></span></button></div>;
  return <div className="opening" onScroll={(e) => setDown(e.currentTarget.scrollTop > innerHeight * .7)}>
    <header className={`topbar ${down ? "down" : ""}`} inert={!down}><Mark /><nav><button onClick={roll}>Film</button><button disabled={busy} onClick={onDemo}>Demo</button><Sound /><button className="stampit small" onClick={onOpen}>Open the case</button></nav></header>
    <section className={`hero ${lit ? "lit" : ""}`}><div className="shotbox" aria-hidden><img src="/room/office-dark.jpg" alt="" /><img className="on" src="/room/office-lamp.jpg" alt="" /><Rain /></div>
      <Sound /><div className="say"><Mark /><h1>One of them is lying about the time.</h1><p>A detective game for one to six people around one evidence board. The suspects talk back. The computer runs. You decide what happened.</p>{ways}<p className="err" role="alert">{err || noLine}</p>
        {mine && <button className="resume" onClick={() => onReturn(mine)}>Back to your desk, case {mine.code}</button>}</div></section>
    <TwoHours />
    <section className="works"><h2>Everything on the desk works.</h2>
      <Shot cls="s-a" img="/film/two-detectives.jpg" alt="Two old monitors side by side, both showing the same evidence board" title="One board, every detective" text="Move a photograph and it moves on your partner's screen. Run a thread and they see it drawn. Send a six-letter case number and they are in the room." how="Convex keeps every screen in step." />
      <Shot cls="s-b" img="/film/recorder-wide.jpg" alt="A tape recorder on a dark desk" title="Five people who answer in their own words" text="Ask anything. Put a paper on the table and hear the story change. Nobody confesses because you typed the right trick." how="A language model speaks. Server rules decide what it may admit, from the evidence you hold." />
      <div className="shotrow s-c"><div className="crtshot" role="img" aria-label="An old monitor showing a recovered disk"><img src="/room/machine.jpg" alt="" /><pre>{"$ cat README.txt\nGAUGE HOUSE MACHINE - RECOVERED DISK\nFour files. The machine keeps UTC\nall year round. The town does not.\n\n$ _"}</pre></div><Words title="A machine that kept its own time" text="Her computer survived the night. Search its records with grep, or write a few lines of Python." how="Commands run in a real, sealed Daytona sandbox." /></div>
      <Shot cls="s-d" img="/film/telephone-wide.jpg" alt="A black rotary telephone at night" title="A town with a telephone and a Web" text="Witnesses ring. Port Merrow's 1998 home pages are waiting to be read. Too busy? Send the legman out to read them for you." how="The legman is a real browser agent, run by Anchor Browser." /></section>
    <section className="lastcall"><img src="/film/file.jpg" alt="An open case folder under a lamp" loading="lazy" /><div><h2>The constable has closed the file.</h2><p>Forty-five minutes to an hour and a quarter. It can be solved by reasoning alone.</p>{ways}</div></section>
    <footer className="credits"><p>Port Merrow and everyone in it are invented.</p><p><a href="https://github.com/rdeepakpro/case-closed" target="_blank" rel="noreferrer">Source and how it was made</a></p></footer>
    {film && <Film onClose={() => setFilm(false)} onPlay={() => { setFilm(false); onOpen(); }} />}</div>;
}
/** Music on or off. */
function Sound() { const on = useSyncExternalStore(hear, audible); return <button className="sound" data-sound onClick={switchSound} aria-label={on ? "Turn sound off" : "Turn sound on"} title={on ? "Sound on" : "Sound off"}><Icon n={on ? "sound" : "mute"} /></button>; }
const Words = ({ title, text, how }: { title: string; text: string; how: string }) => <div className="words"><h3>{title}</h3><p>{text}</p><p className="how">{how}</p></div>;
const Shot = ({ cls, img, alt, ...w }: { cls: string; img: string; alt: string; title: string; text: string; how: string }) => <div className={`shotrow ${cls}`}><img src={img} alt={alt} loading="lazy" /><Words {...w} /></div>;
/** The premise, in the visitor's hands: drag through the night and pass 1:40 twice. */
function TwoHours() {
  const [m, setM] = useState(20), [touched, setTouched] = useState(false); const box = useRef<HTMLElement>(null);
  const second = m >= 120, wall = second ? m - 60 : m; const h = Math.floor(wall / 60) % 12, mm = wall % 60; const face = `${h || 12}:${String(mm).padStart(2, "0")}`;
  // It turns by itself once when first seen, then waits for a hand.
  useEffect(() => { if (calm()) return; let raf = 0; const o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); const t0 = performance.now(); const f = (t: number) => { const u = Math.min(1, (t - t0) / 3200); setM((x) => (box.current?.dataset.held ? x : Math.round(20 + 80 * (1 - (1 - u) ** 3)))); if (u < 1 && !box.current?.dataset.held) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }, { threshold: .55 }); o.observe(box.current!); return () => { o.disconnect(); cancelAnimationFrame(raf); }; }, []);
  const near = (x: number) => Math.abs(m - x) <= 3; const say = near(100) ? "Her watch stops." : near(160) ? "It is 1:40 again." : m < 97 ? "A machine is running in the Gauge House." : m < 120 ? "The lamp on the breakwater is dark." : m < 124 ? "The clocks go back. It is one o'clock again." : m < 157 ? "An hour the town has already had." : "By morning, five people have told the constable where they were at 1:40.";
  return <section className="twohours" ref={box} data-held={touched || undefined}><div className="dial" aria-hidden><img src="/film/dial.jpg" alt="" /><svg viewBox="-100 -100 200 200"><g style={{ rotate: `${(wall / 60) * 30}deg` }}><path d="M-3 13 3 13 4-30 0-46-4-30Z" /></g><g style={{ rotate: `${wall * 6}deg` }}><path d="M-2 18 2 18 3-46 0-74-3-46Z" /></g><circle r="4.500" /></svg></div>
    <div className="night"><h2>That night, one hour happened twice.</h2><p className="clockread"><b>{face}</b><span>{second ? "winter time" : "summer time"}</span></p><p className="event" aria-live="off">{say}</p>
      <div className="turner"><input type="range" min={0} max={180} value={m} aria-label="Turn the clock through the night" aria-valuetext={`${face} ${second ? "winter" : "summer"} time. ${say}`} onPointerDown={() => setTouched(true)} onKeyDown={() => setTouched(true)} onChange={(e) => { setTouched(true); setM(+e.target.value); }} /><i style={{ left: `${100 / 180 * 100}%` }}>1:40</i><i className="turn" style={{ left: `${120 / 180 * 100}%` }}>clocks go back</i><i style={{ left: `${160 / 180 * 100}%` }}>1:40</i></div>
      <p className="ask1">Nobody asked which one.</p></div></section>;
}
/** Rain on the office window. A handful of runners, drawn only while the hero is on screen. */
function Rain() {
  const c = useRef<HTMLCanvasElement>(null);
  useEffect(() => { if (calm()) return; const el = c.current!, g = el.getContext("2d")!; el.width = 420; el.height = 250; const R = Array.from({ length: 26 }, () => ({ x: Math.random() * 420, y: Math.random() * 250, v: .25 + Math.random() * 1.1, l: 8 + Math.random() * 26, w: .5 + Math.random() * .9 })); let raf = 0, on = true;
    const f = () => { g.clearRect(0, 0, 420, 250); for (const d of R) { d.y += d.v * (Math.random() < .08 ? 4 : 1); d.x += (Math.random() - .5) * .25; if (d.y - d.l > 250) { d.y = 0; d.x = Math.random() * 420; } const s = g.createLinearGradient(0, d.y - d.l, 0, d.y); s.addColorStop(0, "#cfe3ff00"); s.addColorStop(1, "#dcebff66"); g.strokeStyle = s; g.lineWidth = d.w; g.beginPath(); g.moveTo(d.x, d.y - d.l); g.lineTo(d.x, d.y); g.stroke(); g.fillStyle = "#eef5ff88"; g.beginPath(); g.arc(d.x, d.y, d.w * 1.1, 0, 7); g.fill(); } if (on) raf = requestAnimationFrame(f); };
    const o = new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(f); }); o.observe(el); return () => { on = false; o.disconnect(); cancelAnimationFrame(raf); }; }, []);
  return <canvas ref={c} />;
}
