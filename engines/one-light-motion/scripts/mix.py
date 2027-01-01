#!/usr/bin/env python3
"""One Light Motion · © 2026 majdhkeem · see LICENSE.txt
Sound effects under the voice, from the user's own library.

  python mix.py plan/cues.json --voice vo.wav --length 19.4 --out assets/voice/mix.wav [--warp plan/warp.json] [--duck 7] [--lufs -14]

cues.json: [{"t": 2.61, "file": "D:/SFX/whoosh.wav", "db": -14, "at": "peak", "len": 0.9, "fade": 0.3, "rate": 1.0, "why": "the zip"}]
  at    hit   the first transient lands on t: clicks, taps, stamps
        peak  the loudest moment lands on t: whooshes, their loudest point on the fastest frame
        end   the sound is over at t: risers into a cut
        start the file begins at t
  db    after the file is brought to full scale. -12 is heard, -18 is a texture, -24 is felt
"""
import argparse, json, os, re, subprocess, sys
import numpy as np
SR = 48000; FF = os.environ.get("FFMPEG", "ffmpeg")
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")
def load(p, rate=1.0, ch=2):
    r = subprocess.run([FF, "-v", "error", "-i", p, *(["-af", f"asetrate={int(SR * rate)},aresample={SR}"] if rate != 1 else []), "-ac", str(ch), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True)
    if r.returncode: sys.exit("Cannot read " + p)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, ch).astype(np.float64)
def env(x, sec): n = int(sec * SR); m = np.abs(x).max(1); k = -(-len(m) // n); m = np.pad(m, (0, k * n - len(m))); return np.repeat(m.reshape(k, n).max(1), n)[:len(x)]
def loud(p):
    e = subprocess.run([FF, "-hide_banner", "-i", p, "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], capture_output=True, text=True, errors="ignore").stderr; return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1]), float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); a.add_argument("cues"); a.add_argument("--voice"); a.add_argument("--length", type=float, required=True); a.add_argument("--out", required=True); a.add_argument("--warp"); a.add_argument("--duck", type=float, default=7); a.add_argument("--lufs", type=float, default=-14); o = a.parse_args()
    C = json.load(open(o.cues, encoding="utf-8")); n = int(o.length * SR); v = np.zeros((n, 2))
    if o.voice: q = load(o.voice)[:n]; v[:len(q)] = q
    if o.warp: K = np.array(json.load(open(o.warp))["knots"]); [c.update(t=float(np.interp(c["t"], K[:, 1], K[:, 0]))) for c in C]
    bus = np.zeros((n, 2))
    for c in C:
        s = load(c["file"], c.get("rate", 1.0)); s /= max(1e-6, np.abs(s).max()); e = env(s, .005); w = c.get("at", "hit"); ref = {"start": 0, "end": len(s), "peak": int(np.argmax(e)), "hit": int(np.argmax(e > .25))}[w]
        if w == "hit": s = s[max(0, ref - 200):]; ref = min(ref, 200)
        if c.get("len"):
            L = int(c["len"] * SR)
            if w == "end": s = s[-L:]; ref = len(s)
            elif w == "peak" and ref > L * .6: k = ref - int(L * .6); s = s[k:k + L]; ref -= k
            else: s = s[:L]
        f = min(len(s), int(c.get("fade", .08) * SR)); s = s.copy(); s[-f:] *= np.linspace(1, 0, f)[:, None]; k = min(len(s), 96); s[:k] *= np.linspace(0, 1, k)[:, None]; i = int(c["t"] * SR) - ref; a0, b0 = max(0, i), min(n, i + len(s))
        if b0 > a0: bus[a0:b0] += s[a0 - i:b0 - i] * 10 ** (c.get("db", -16) / 20)
    on = (env(v, .02) > .03).astype(float); w = int(.25 * SR); cs = np.concatenate([[0], np.cumsum(on)]); i = np.arange(n); d = (cs[np.clip(i + w // 2, 0, n)] - cs[np.clip(i - w // 2, 0, n)]) / w; bus *= 10 ** (-o.duck * np.clip(d * 1.6, 0, 1) / 20)[:, None]
    tmp = o.out + ".tmp.wav"; os.makedirs(os.path.dirname(os.path.abspath(o.out)), exist_ok=True); write = lambda g, af, p: subprocess.run([FF, "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", *af, p], input=((v + bus) * g).tobytes(), check=True); write(1, [], tmp); I, _ = loud(tmp); g = 10 ** ((o.lufs - I) / 20) if o.voice else .5 / max(1e-6, np.abs(bus).max())   # effects alone are not pushed to speech loudness
    for _ in range(3 if o.voice else 1): write(g, ["-af", "alimiter=limit=0.82:attack=2:release=60:level=disabled"], o.out); I, pk = loud(o.out); g *= 10 ** ((o.lufs - I) / 20)
    os.remove(tmp); db = lambda x: 20 * np.log10(np.abs(x).max() + 1e-9); print(f"{len(C)} cues · loudness {I:.1f} LUFS, true peak {pk:.1f} dB · voice peak {db(v):.1f}, effects peak {db(bus):.1f} dB → {o.out}")
if __name__ == "__main__": main()
