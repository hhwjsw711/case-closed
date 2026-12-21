// The cut, on an 80 bpm grid (a bar is 3 s). Long takes, slow dissolves, one gentle drift per shot. cam = [centre x, centre y, width].
import { writeFileSync } from "node:fs";
const V = (d, clip, inn, rate, a, b) => ({ d, clip, in: inn, rate, a, b }), I = (d, still, a, b, o = {}) => ({ d, still, a, b, ...o });
export const shots = [
  I(4.5, "off", [.5, .5, 1], [.49, .51, .95], { fade: 1.5 }), I(4.5, "watch", [.367, .467, .295], [.367, .467, .275], { dim: .42 }),
  V(7.5, "open", 7.5, 1, [.5, .5, 1], [.5, .5, .96]), I(4.5, "gazette", [.367, .4, .37], [.367, .4, .352]), I(4.5, "board", [.47, .36, .95], [.5, .36, .9]), I(4.5, "lineup", [.5, .5, .95], [.5, .5, .91]),
  V(6, "crewe", .9, 1, [.68, .3, .64], [.68, .3, .615]), I(3, "phone", [.45, .5, .86], [.45, .5, .84]), V(3, "ring", 3.4, 1, [.66, .47, .76], [.66, .47, .74]),
  V(4.5, "terminal", .3, 1, [.44, .5, .78], [.44, .5, .75]), V(3, "web", 1.6, 1, [.47, .36, .74], [.47, .36, .72]), V(4.5, "legman2", 0, .75, [.47, .36, .74], [.47, .36, .71]),
  V(6, "split", .3, 1.1, [.5, .5, 1], [.5, .5, 1]), V(3, "strips", 0, .6, [.378, .43, .47], [.378, .43, .457]), I(3, "ladder", [.375, .4, .415], [.375, .4, .4]),
  V(6, "reel", .85, 1, [.5, .42, .84], [.5, .4, .76]), { d: .5, black: 1 }, { d: 10.5, title: 1 } ];
let t = 0; for (const s of shots) { s.t = +t.toFixed(4); t += s.d; } export const LEN = t, X = .8, TITLE = 73.2;
export const caps = [[.9, 4.2, "Port Merrow. Sunday, 25 October 1998.", 1], [4.8, 6.7, "Last night the clocks went back."], [6.9, 8.7, "One hour happened twice."], [17, 20.6, "An inventor has vanished."], [26, 29.6, "Five people. Five alibis."], [30.5, 35.6, "Ask them anything."], [36.6, 41.6, "When it rings, answer."], [42.5, 46.1, "Run real code on her machine."], [46.9, 49.2, "Read the Web of 1998."], [49.7, 53.6, "Or send an agent to read it for you."], [54.5, 59.6, "One board. Every detective. Live."], [60.4, 62.7, "Piece the night together."], [63.4, 65.6, "Somebody is lying."]].map(([a, b, text, typed]) => ({ a, b, text, typed }));
export const CPS = 18, typed = [[TITLE + 2.7, "One hour happened twice. Who used it?"], [TITLE + 5.4, "fine-crane-901.convex.site"]];
if (process.argv[1]?.endsWith("cues.mjs")) { writeFileSync(`${process.env.TRAILER_TMP}/cues.json`, JSON.stringify({ shots, caps, CPS, TITLE, typed, LEN })); console.log("length", LEN, "title", TITLE); }
