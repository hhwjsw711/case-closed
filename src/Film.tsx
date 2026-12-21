import { useEffect, useRef, useState } from "react";
import { Icon, Mark } from "./Icons";
/** Scenes of the film, at the second they begin. */
const SCENES: [number, string][] = [[0, "The rain"], [9, "The lamp"], [14, "The file"], [19.6, "The board"], [27.3, "The telephone"], [29.3, "The machine"], [35.5, "The tape"], [43.8, "The clock"], [50, "Case closed"]];
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
/** The host has no byte ranges, so the reel is fetched whole, with honest progress, and played from memory. That also lets Safari play and seek it. */
export function Film({ onClose, onPlay }: { onClose: () => void; onPlay: () => void }) {
  const [src, setSrc] = useState(""), [got, setGot] = useState(0), [bad, setBad] = useState(false), [t, setT] = useState(0), [run, setRun] = useState(false), [quiet, setQuiet] = useState(false), [end, setEnd] = useState(false), [idle, setIdle] = useState(false), [go, setGo] = useState(0);
  const v = useRef<HTMLVideoElement>(null), box = useRef<HTMLDivElement>(null), rest = useRef(0); const D = 59.75;
  useEffect(() => { const stop = new AbortController(); let url = ""; setBad(false);
    (async () => { const r = await fetch("/film/case-closed.mp4", { signal: stop.signal }); if (!r.ok || !r.body) throw new Error(String(r.status)); const size = Number(r.headers.get("content-length")) || 7_452_271; const rd = r.body.getReader(); const parts: BlobPart[] = []; let n = 0;
      for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; setGot(Math.min(1, n / size)); } url = URL.createObjectURL(new Blob(parts, { type: "video/mp4" })); setSrc(url); })().catch(() => { if (!stop.signal.aborted) setBad(true); });
    return () => { stop.abort(); if (url) URL.revokeObjectURL(url); }; }, [go]);
  const toggle = () => { const m = v.current; if (!m) return; if (m.paused) { setEnd(false); void m.play(); } else m.pause(); };
  const stir = () => { setIdle(false); clearTimeout(rest.current); rest.current = window.setTimeout(() => setIdle(true), 2600); };
  const seek = (s: number) => { if (v.current && src) { v.current.currentTime = Math.max(0, Math.min(D - .1, s)); setEnd(false); } };
  useEffect(() => { const back = document.activeElement as HTMLElement | null; box.current?.focus(); stir(); const k = (e: KeyboardEvent) => { stir(); if (e.key === "Escape" && !document.fullscreenElement) onClose(); if (e.key === " " && !(e.target as HTMLElement).closest("button")) { e.preventDefault(); toggle(); } if ((e.target as HTMLElement).tagName !== "INPUT") { if (e.key === "ArrowRight") seek((v.current?.currentTime ?? 0) + 5); if (e.key === "ArrowLeft") seek((v.current?.currentTime ?? 0) - 5); } if (e.key === "Tab") { const f = [...box.current!.querySelectorAll<HTMLElement>("button:not(:disabled),input")]; const i = f.indexOf(document.activeElement as HTMLElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus(); } }; addEventListener("keydown", k); return () => { removeEventListener("keydown", k); clearTimeout(rest.current); back?.focus?.(); }; }, []); // eslint-disable-line
  const now = SCENES.filter(([s]) => s <= t + .05).at(-1)![1];
  return <div className={`film ${idle && run ? "idle" : ""}`} ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="The film" onPointerMove={stir}>
    <div className="gate">{src && <video ref={v} src={src} autoPlay playsInline muted={quiet} onClick={toggle} onPlay={() => { setRun(true); setEnd(false); }} onPause={() => setRun(false)} onEnded={() => setEnd(true)} onTimeUpdate={(e) => setT(e.currentTarget.currentTime)} />}
      {!src && <div className="threading"><Mark />{bad ? <><p>The reel did not arrive.</p><button className="ask" onClick={() => setGo(go + 1)}>Try again</button></> : <><p>Threading the film</p><i style={{ scale: `${got} 1` }} /></>}</div>}
      {end && <div className="after"><p>That is the room. The case is still open.</p><div><button className="stampit" onClick={onPlay}>Open the case</button><button className="ask" onClick={toggle}>Watch again</button></div></div>}</div>
    <div className="reelbar"><button onClick={toggle} disabled={!src} aria-label={run ? "Pause" : "Play"}><Icon n={run ? "pause" : "play"} /></button>
      <div className="threadline"><input type="range" min={0} max={D} step={.05} value={t} disabled={!src} aria-label="Position" aria-valuetext={`${mmss(t)}, ${now}`} onChange={(e) => seek(+e.target.value)} /><i className="string" style={{ width: `${t / D * 100}%` }} />{SCENES.map(([s, n]) => <button key={n} tabIndex={-1} className={`mark-pin ${s <= t ? "on" : ""}`} style={{ left: `${s / D * 100}%` }} onClick={() => seek(s)} aria-label={n}><span>{n}</span></button>)}</div>
      <output>{mmss(t)}</output><button onClick={() => setQuiet(!quiet)} aria-label={quiet ? "Sound on" : "Sound off"}><Icon n={quiet ? "mute" : "sound"} /></button><button onClick={() => (document.fullscreenElement ? document.exitFullscreen() : box.current?.requestFullscreen?.())} aria-label="Full screen"><Icon n="full" /></button></div>
    <button className="shutfilm" onClick={onClose} aria-label="Close the film"><Icon n="close" /></button></div>;
}
