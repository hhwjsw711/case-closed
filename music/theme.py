"""The site's theme, "Which 1:40": original, synthesised, 72 seconds, loops without a seam.  theme.py <out.wav>
D minor, a clock at 53 beats a minute, a felt piano, low strings and a far-off horn. The file has half a second of the loop
repeated at each end, so the player can loop inside it whatever padding the encoder adds."""
import sys, wave, numpy as np
R = 44100; BAR = 4.5; BARS = 16; L = int(BAR * BARS * R); rng = np.random.default_rng(140)
hz = lambda k: 440 * 2 ** ((k - 69) / 12); q = lambda d: np.arange(int(R * d)) / R
def filt(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R) + 1e-6; return np.fft.irfft(X / (1 + (lo / f) ** 3) / (1 + (f / hi) ** 3), len(x))
def put(b, x, t, g, pan=0.):  # wraps round the end, which is what makes the loop seamless
    i = (int(t * R) + np.arange(len(x))) % L; a = (pan + 1) * np.pi / 4; np.add.at(b[:, 0], i, x * g * np.cos(a)); np.add.at(b[:, 1], i, x * g * np.sin(a))
def piano(k, d=4.5):
    n = q(d); f = hz(k); s = sum(np.sin(2 * np.pi * f * h * np.sqrt(1 + .0004 * h * h) * (1 + c) * n) * np.exp(-n * (.55 + .5 * h)) / h ** 1.9 for h in range(1, 8) for c in (-.0004, .0005))
    return s * np.minimum(1, n / .009) * np.clip((d - n) / .5, 0, 1) + filt(rng.normal(0, 1, len(n)) * np.exp(-n / .02), 90, 700) * .10
def strings(k, d, bright=1.7):
    n = q(d); f = hz(k); vib = .0022 * np.sin(2 * np.pi * 4.7 * n + k) / 4.7
    return sum(np.sin(2 * np.pi * f * h * (1 + c) * (n + vib) + p + h) * np.exp(-h / bright) for h in range(1, 9) for c, p in ((-.0016, 0), (.0003, 2), (.0019, 4))) * np.sin(np.pi * np.clip(n / d, 0, 1)) ** .8 * .4
def horn(k, d):
    n = q(d); x = n / d; f = hz(k); return sum(np.sin(2 * np.pi * f * h * n + .3 * h) * np.exp(-h / (1.1 + 1.1 * np.sin(np.pi * x))) for h in range(1, 9)) * np.minimum(1, n / .35) * np.clip((d - n) / .9, 0, 1) * .5
def tick(h): n = q(.12); return filt(rng.normal(0, 1, len(n)) * np.exp(-n / .003), 1200, 6500) * .6 + np.sin(2 * np.pi * h * n) * np.exp(-n / .009) * .35
dry = np.zeros((L, 2)); wet = np.zeros((L, 2))
def both(x, t, g, pan=0., w=.6): put(dry, x, t, g, pan); put(wet, x, t, g * w, pan)
#        Dm              Bb              Gm              A
CH = [(38, 53, 57, 62), (34, 53, 58, 62), (31, 50, 55, 58), (33, 49, 52, 57), (38, 53, 57, 60), (34, 50, 53, 57), (43, 50, 55, 58), (33, 49, 55, 57)]
TUNE = {0: ((0, 69), (2.25, 65)), 1: ((0, 67), (1.125, 65), (3.375, 62)), 2: ((0, 58), (2.25, 62)), 3: ((0, 61), (3.375, 64)), 4: ((0, 69), (2.25, 72)), 5: ((0, 70), (1.125, 69), (3.375, 65)), 6: ((0, 67), (2.25, 62)), 7: ((0, 64), (2.25, 61))}
for b in range(BARS):
    t = b * BAR; root, *tri = CH[b % 8]; second = b >= 8
    both(strings(root, BAR + 2.6, 1.9), t - .9, .20, -.15); both(strings(root + 12, BAR + 2.6), t - .9, .10, .15)
    for k, p in zip(tri, (-.55, 0, .55)): both(strings(k, BAR + 2.6, 1.5), t - .9, .055 if not second else .08, p, .9)
    for j, k in enumerate((tri[0], tri[2], tri[1], tri[2])): both(piano(k), t + j * 1.125 + rng.uniform(-.012, .012), .085 * (1.15 if j == 0 else .85), -.25 + .12 * j)
    if 2 <= b: [both(piano(k, 5.5), t + x + .01, .17, .12, .8) for x, k in TUNE[b % 8]]
    if second and b % 2 == 0: both(horn(tri[0] + (0 if b % 4 else 12) - 12 * (b % 4 == 0), 4.2), t + 1.125, .075, .35, 1.2)
    if b not in (7, 15): [both(tick(1900 if j % 2 else 1500), t + j * 1.125, .05, .1, .5) for j in range(4)]  # the clock stops for a bar: the hour turns over
n = q(4.2); ir = np.stack([filt(rng.normal(0, 1, len(n)) * np.exp(-n * 6.9 / 4.2), 140, 3600) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0)); pad = np.zeros((L, 2)); pad[:len(ir)] = ir
mix = dry + np.stack([np.fft.irfft(np.fft.rfft(wet[:, c]) * np.fft.rfft(pad[:, c]), L) for c in (0, 1)], 1) * .75
f = np.fft.rfftfreq(L, 1 / R) + 1e-6; mix = np.stack([np.fft.irfft(np.fft.rfft(mix[:, c]) / (1 + (32 / f) ** 4) / (1 + (f / 7000) ** 2), L) for c in (0, 1)], 1)
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * .9) * .72; h = R // 2; out = np.concatenate([mix[-h:], mix, mix[:h]])
jump = np.abs(mix[0] - mix[-1]).max(); step = np.abs(np.diff(mix[:, 0])).max(); print("seconds", L / R, "seam jump", round(jump, 4), "largest normal step", round(step, 4), "peak", round(np.abs(mix).max(), 3)); [print(b, round(20 * np.log10(np.sqrt((mix[int(b * BAR * R):int((b + 1) * BAR * R)] ** 2).mean())), 1), end="  ") for b in range(BARS)]
w = wave.open(sys.argv[1], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((out * 32767).astype("<i2").tobytes()); w.close()
