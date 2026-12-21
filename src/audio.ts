// Every effect is synthesised here. The one audio file is the theme, which music/theme.py writes.
let ac: AudioContext | null = null; let master: GainNode; let noise: AudioBuffer; let on = localStorage.getItem("cc.sound") !== "off";
export function wake() {
  if (ac) { void ac.resume(); return; }
  ac = new AudioContext(); ac.onstatechange = tell; master = ac.createGain(); master.gain.value = on ? .8 : 0; master.connect(ac.destination);
  noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const loop = (type: BiquadFilterType, f: number, q: number, g: number) => { const s = ac!.createBufferSource(); s.buffer = noise; s.loop = true; const b = ac!.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const v = ac!.createGain(); v.gain.value = g; s.connect(b).connect(v).connect(master); s.start(); return v; };
  loop("lowpass", 420, .4, .055); loop("bandpass", 2600, .5, .012); // rain on the window, rain on the sill
  const swell = loop("lowpass", 160, .6, .05); const lfo = ac.createOscillator(); lfo.frequency.value = .07; const lg = ac.createGain(); lg.gain.value = .035; lfo.connect(lg).connect(swell.gain); lfo.start();
}
/** The theme. It begins by itself where the browser allows sound on arrival, and otherwise at the visitor's first click, tap or key. */
let bus: GainNode | null = null, asked = false, hushed = false; const ears = new Set<() => void>(); const tell = () => ears.forEach((f) => f());
export const hear = (f: () => void) => { ears.add(f); return () => { ears.delete(f); }; };
/** Whether anything can be heard right now, which is not the same as whether it is wanted. */
export const audible = () => on && ac?.state === "running";
const level = (t = 1.2) => { if (bus && ac) bus.gain.setTargetAtTime(document.hidden || hushed ? 0 : .42, ac.currentTime, t / 3); };
/** The film has its own score, so the theme gives way to it. */
export function hush(quiet: boolean) { hushed = quiet; level(quiet ? .35 : 2); }
async function theme() {
  if (asked || !ac || !on) return; asked = true;
  try { const r = await fetch("/music/theme.mp3"); if (!r.ok) throw new Error(String(r.status)); const tape = await ac.decodeAudioData(await r.arrayBuffer());
    // The file repeats a little of itself at each end, so the loop closes inside it whatever the encoder padded.
    bus = ac.createGain(); bus.gain.value = 0; bus.connect(master); const s = ac.createBufferSource(); s.buffer = tape; s.loop = true; s.loopStart = .25; s.loopEnd = 72.25; s.connect(bus); s.start(0, .5); level(4);
  } catch { asked = false; } // no music is not worth an error; the next gesture tries again
}
export function overture() {
  const start = (e?: Event) => { if (!on || (e?.target as Element | null)?.closest?.("[data-sound]")) return; wake(); void theme(); };
  const hide = () => level(.4); start(); const kinds = ["pointerup", "keydown", "click"]; for (const k of kinds) addEventListener(k, start, true); document.addEventListener("visibilitychange", hide);
  return () => { for (const k of kinds) removeEventListener(k, start, true); document.removeEventListener("visibilitychange", hide); };
}
/** The switch on screen: it shows what can be heard, so if the browser is still holding the sound back, the first press lets it in. */
export function switchSound() { if (on && !audible()) { wake(); void theme(); return; } toggleSound(); }
export function toggleSound() { on = !on; localStorage.setItem("cc.sound", on ? "on" : "off"); wake(); void theme(); tell(); master.gain.linearRampToValueAtTime(on ? .8 : 0, ac!.currentTime + .2); return on; }
function burst(f: number, dur: number, g: number, type: BiquadFilterType = "bandpass", q = 1, at = 0) { if (!ac || !on) return; const t = ac.currentTime + at; const s = ac.createBufferSource(); s.buffer = noise; const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const v = ac.createGain(); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(b).connect(v).connect(master); s.start(t, Math.random() * 2, dur + .05); }
function tone(f: number, dur: number, g: number, at = 0, type: OscillatorType = "sine") { if (!ac || !on) return; const t = ac.currentTime + at; const o = ac.createOscillator(); o.type = type; o.frequency.value = f; const v = ac.createGain(); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(v).connect(master); o.start(t); o.stop(t + dur); }
export const sfx = {
  paper: () => { burst(3200, .12, .16, "bandpass", .7); burst(1800, .2, .09, "bandpass", .6, .05); },
  pin: () => { burst(900, .05, .35, "lowpass"); tone(170, .08, .2); },
  lamp: () => { burst(2500, .03, .4); burst(1400, .04, .3, "bandpass", 1, .07); tone(100, .5, .05, .1, "sawtooth"); },
  key: () => burst(1500 + Math.random() * 900, .035, .13, "bandpass", 2),
  tape: () => { burst(700, .06, .4, "lowpass"); burst(1600, .04, .2, "bandpass", 1, .05); },
  stamp: () => { burst(240, .16, .9, "lowpass"); tone(70, .2, .5); },
  ring: () => { for (const at of [0, .55]) for (let i = 0; i < 9; i++) { tone(1320, .07, .07, at + i * .045, "triangle"); tone(1660, .07, .05, at + i * .045 + .02, "triangle"); } },
  clock: () => { burst(2800, .02, .2, "bandpass", 4); },
};
