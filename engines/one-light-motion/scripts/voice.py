#!/usr/bin/env python3
"""One Light Motion · © 2026 majdhkeem · see LICENSE.txt
The voice, from raw recording to the clock of the film. Everything runs on this computer.

  python voice.py clean  raw.m4a  --out assets/voice/vo.wav [--lang ar] [--pause .10] [--drop 4,9] [--keep 7] [--no-text]
        cuts retakes and silence, removes hum and hiss, brings every sentence to one level. Read the report it writes.
  python voice.py words  vo.wav   --script plan/script.txt [--out plan/words.json] [--lang ar] [--set "Opus=3.09"]
        when each word is heard. Spelling comes from the script, time from the sound.
  python voice.py pauses vo.wav   [--max .10] [--out vo2.wav --words plan/words.json --warp plan/warp.json]
        lists every pause; with --out it shortens them and writes the map that keeps a finished picture in time.
  python voice.py match  vo.wav   --like 3.0-14.8 --fix 0-3.0,14.8-17.8 --out vo2.wav
        two recordings in one voice-over: gives the --fix parts the tone and level of the --like part.
"""
import argparse, difflib, json, os, re, subprocess, sys
from pathlib import Path
import numpy as np
SR = 48000; FF = os.environ.get("FFMPEG", "ffmpeg")
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")

def load(p, af=None, sr=SR):
    r = subprocess.run([FF, "-v", "error", "-i", str(p), "-map", "0:a:0", *(["-af", af] if af else []), "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True)
    if r.returncode: sys.exit("Cannot read " + str(p) + ": " + r.stderr.decode(errors="ignore")[-300:])
    return np.frombuffer(r.stdout, np.float32).astype(np.float64)
def save(p, x, af=None):
    Path(p).parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run([FF, "-v", "error", "-y", "-f", "f64le", "-ar", str(SR), "-ac", "1", "-i", "-", *(["-af", af] if af else []), "-ar", str(SR), "-c:a", "pcm_s24le", str(p)], input=x.tobytes(), capture_output=True)
    if r.returncode: sys.exit(r.stderr.decode(errors="ignore")[-400:])
def level(x, hop=240):
    n = len(x) // hop; return 10 * np.log10((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
def spans(mask, dt=.005):
    d = np.diff(np.concatenate([[0], mask.astype(int), [0]])); return [(a * dt, b * dt) for a, b in zip(np.where(d == 1)[0], np.where(d == -1)[0])]
def smooth(a, n):
    c = np.cumsum(np.concatenate([[0.], a])); i = np.arange(len(a)); lo = np.clip(i - n // 2, 0, len(a)); hi = np.clip(i + n // 2 + 1, 0, len(a)); return (c[hi] - c[lo]) / np.maximum(1, hi - lo)
def fade(s, sec=.008):
    f = min(int(sec * SR), len(s) // 2)
    if f: s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    return s
def plain(s): return re.sub(r"[^\w]", "", re.sub(r"[\u064B-\u0652\u0640]", "", s).translate(str.maketrans("أإآىةؤئ", "اااي" + "هوي"))).lower()

_m = None
def whisper(x16, lang, words=False, prompt=None, name="large-v3"):
    global _m
    if _m is None:
        try:
            import importlib.util as u; t = u.find_spec("torch"); d = Path(t.origin).parent / "lib" if t else None
            if d and os.name == "nt" and d.exists(): os.add_dll_directory(str(d)); os.environ["PATH"] = str(d) + os.pathsep + os.environ["PATH"]
            from faster_whisper import WhisperModel
        except ImportError: return None
        for dev, ct in (("cuda", "float16"), ("cpu", "int8")):
            try: _m = WhisperModel(name, device=dev, compute_type=ct, local_files_only=True); list(_m.transcribe(np.zeros(8000, np.float32), language="en")[0]); break
            except Exception as e: _m, err = None, e
        if _m is None: print(f"Speech model {name} is not ready on this computer ({str(err)[:120]}). Downloading it is about 3 GB: ask the user first."); return None
    s, _ = _m.transcribe(x16.astype(np.float32), language=lang, beam_size=5, word_timestamps=words, condition_on_previous_text=False, initial_prompt=prompt); return list(s)

def hum(x):
    """steady tones that are louder than their neighbours in the quietest second"""
    n = SR * 2
    if len(x) < n: return []
    st = min(range(0, len(x) - n + 1, SR // 4), key=lambda i: (x[i:i + n] ** 2).sum()); P = np.abs(np.fft.rfft(x[st:st + n] * np.hanning(n))) ** 2; f = np.fft.rfftfreq(n, 1 / SR); r = 10 * np.log10((P + 1e-20) / (smooth(P, 401) + 1e-20)); out = []
    for i in np.argsort(-r):
        if r[i] < 14 or len(out) >= 5: break
        if 150 < f[i] < 9000 and all(abs(f[i] - q) > 30 for q in out): out.append(float(f[i]))
    return out

GHOST = re.compile(r"اشتركوا? في القناة|ترجمة|شكرا للمشاهدة|subscribe|thanks for watching|subtitles by", re.I)   # what speech models write into breath and room noise
def clean(o):
    raw = load(o.src); tones = hum(raw); x = load(o.src, ",".join(["highpass=f=80", *[f"bandreject=f={q:.1f}:width_type=h:w={max(18, q * .02):.0f}" for q in tones], "afftdn=nr=14:nf=-52:tn=1"]))
    lv = level(x); lv = np.convolve(lv, np.ones(5) / 5, "same"); top = np.percentile(lv, 95); on = lv > max(top - 30, np.percentile(lv, 8) + 9); P = []
    for a, b in spans(on):   # join what belongs together: gaps under .22 s are inside a phrase
        if P and a - P[-1][1] < .22: P[-1][1] = b
        else: P.append([a, b])
    P = [dict(a=a, b=b, text="", why="", check="") for a, b in P if b - a > .07]; x16 = load(o.src, "highpass=f=80,loudnorm=I=-18", 16000)
    for p in P:
        s = lv[int(p["a"] / .005):int(p["b"] / .005) + 1]; p["db"] = float(s.max())
        if p["b"] - p["a"] < .2 and p["db"] < top - 6: p["why"] = "breath or click"
        elif p["db"] < top - 17: p["why"] = "too quiet to be meant"
        elif not o.no_text:
            r = whisper(np.concatenate([np.zeros(4800), x16[int(max(0, p["a"] - .15) * 16000):int((p["b"] + .15) * 16000)], np.zeros(4800)]), o.lang)
            if r is None: o.no_text = True
            else:
                p["text"] = " ".join(q.text.strip() for q in r)
                if GHOST.search(p["text"]) and p["b"] - p["a"] < 1.3: p["why"], p["check"] = "noise that the model took for speech", "CHECK"
    live = [p for p in P if not p["why"]]     # a phrase that starts like a later one was a first try: the last complete try stays
    for i, p in enumerate(live):
        a = plain(p["text"])
        if len(a) < 4: continue
        for q in live[i + 1:i + 4]:            # nearly all of it is heard again, longer, right after: a broken first try
            b = plain(q["text"]); same = sum(m.size for m in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks() if m.size >= 3)
            if len(b) > len(a) and same > len(a) * .8 and not p["why"]: p["why"], p["check"] = "said again, complete: " + q["text"][:40], "CHECK"
        for j in range(min(len(live) - 1, i + 7), i, -1):
            b = plain(live[j]["text"]); n = min(len(a), 9)
            if len(b) >= n and difflib.SequenceMatcher(None, a[:n], b[:n]).ratio() > .8 and len(b) >= len(a) * .7:
                for q in live[i:j]:
                    if not q["why"]: q["why"] = "said again later: " + live[j]["text"][:40]; q["check"] = "CHECK"
                break
    num = lambda s: {int(k) for k in re.findall(r"\d+", s or "")}
    for i, p in enumerate(P, 1):
        if i in num(o.drop): p["why"] = "dropped by hand"
        if i in num(o.keep): p["why"] = ""
    kept = [p for p in P if not p["why"]]; out, t = [np.zeros(int(.05 * SR))], .05
    if not kept: sys.exit("Nothing left to keep. Look at the report.")
    for k, p in enumerate(kept):
        s = fade(x[int(max(0, p["a"] - .025) * SR):int((p["b"] + .05) * SR)].copy()); p["at"] = round(t, 3); g = o.pause if k < len(kept) - 1 else 0; out += [s, np.zeros(int(max(0, g - .06) * SR))]; t += (len(s) + len(out[-1])) / SR
    y = np.concatenate(out); w = int(.5 * SR); act = (np.abs(y) > 10 ** (-46 / 20)).astype(float); e = smooth(y ** 2, w) / np.maximum(smooth(act, w), .15); g = np.clip(-20 - 10 * np.log10(e + 1e-9), -8, 20); y *= 10 ** (smooth(g, int(.25 * SR)) / 20)
    save(o.out, y, "equalizer=f=140:t=q:w=1:g=1.2,equalizer=f=330:t=q:w=1.1:g=-2.2,equalizer=f=3400:t=q:w=1.1:g=2.3,treble=g=2:f=9500,acompressor=threshold=-22dB:ratio=3:attack=6:release=110:makeup=2,deesser=i=0.3,loudnorm=I=-15:TP=-2:LRA=6")
    rep = Path(o.out).with_suffix(".report.md"); L = [f"# Voice report\n\n{len(raw) / SR:.1f} s → {len(y) / SR:.1f} s · steady tones removed: {', '.join(f'{q:.0f} Hz' for q in tones) or 'none'}\n", "| # | from–to | heard (model spelling) | decision |", "|---|---|---|---|"] + [f"| {i} | {p['a']:.2f}–{p['b']:.2f} | {p['text'] or '–'} | {('CUT ' + p['check'] + ' ' + p['why']) if p['why'] else 'keep, now at ' + str(p['at'])} |" for i, p in enumerate(P, 1)]
    L += ["\nRead the kept lines to the user before building on them. Overrule with --drop / --keep and the numbers."]; rep.write_text("\n".join(L), encoding="utf-8"); print("\n".join(L)); print("→", o.out, "and", rep)

def words(o):
    script = Path(o.script).read_text(encoding="utf-8"); S = [w for w in script.split() if plain(w)]; x = load(o.src); lv = np.convolve(level(x), np.ones(3) / 3, "same"); quiet = lv < np.percentile(lv, 90) - 27; gaps = [(a, b) for a, b in spans(quiet) if b - a > .055]
    # phrase by phrase: a long file with the script as a hint makes the model skip or repeat
    C = []
    for a, b in spans(~quiet):
        if C and (a - C[-1][1] < .055 or C[-1][1] - C[-1][0] < 1.1 or b - a < .25) and b - C[-1][0] < 7: C[-1][1] = b
        else: C.append([a, b])
    x16 = load(o.src, None, 16000); H = []
    for a, b in C:
        r = whisper(np.concatenate([np.zeros(4800), x16[int(max(0, a - .06) * 16000):int((b + .1) * 16000)], np.zeros(4800)]), o.lang, True)
        if r is None: sys.exit("Word timing needs faster-whisper with a model on this computer. Without it, write plan/words.json by hand: [{\"w\": \"word\", \"t\": seconds}].")
        z = max(0, a - .06) - .3; H += [(plain(w.word), max(a, w.start + z), min(b, w.end + z), w.probability) for q in r for w in q.words if plain(w.word)]
    if not H: sys.exit("No speech was recognised.")
    T = [None] * len(S); q = [plain(w) for w in S]
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [h[0] for h in H], q, autojunk=False).get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1): T[j1 + k] = (*H[i1 + k][1:3], H[i1 + k][3])
        elif tag == "replace":      # other spelling: share the same stretch of SOUND (pauses do not count) by the length of the words
            sp = [(max(u, H[i1][1]), min(v, H[i2 - 1][2])) for u, v in spans(~quiet)]; sp = [(u, v) for u, v in sp if v - u > .02] or [(H[i1][1], H[i2 - 1][2])]; dur = sum(v - u for u, v in sp)
            n = [max(2, len(re.sub(r"\d", "", z)) + 4 * len(re.findall(r"\d", z))) for z in q[j1:j2]]; c = np.concatenate([[0], np.cumsum(n)]) / sum(n) * dur
            def when(d):
                for u, v in sp:
                    if d < v - u: return u + d
                    d -= v - u
                return sp[-1][1]
            for k in range(j2 - j1): T[j1 + k] = (when(c[k]), when(c[k + 1] - .01), .3)
    # the first word after a pause starts exactly where the sound starts
    A = [t[0] if t else None for t in T]; on = [a for a, _ in spans(~quiet) if any(abs(a - v) < .02 for _, v in gaps) or a < .3]
    for v in on:
        k = min((i for i in range(len(S)) if A[i] is not None), key=lambda i: abs(A[i] - v)); near = .30 if T[k][2] <= .45 else .15
        g0 = next((u for u, w in gaps if abs(w - v) < .02), v); late = A[k] < v and g0 - A[k] < .2 and (k + 1 == len(S) or A[k + 1] is None or A[k + 1] > v + .08)   # nobody says a word in the .2 s before a pause
        if (abs(A[k] - v) < near or late) and not (k and A[k - 1] is not None and A[k - 1] >= v): A[k] = v; T[k] = (v, max(T[k][1], v + .05), max(T[k][2], .5))
    out = []; last = -.02
    for w, t, a in zip(S, T, A):
        a = max(a if a is not None else last + .2, last + .02); b, c = (t[1], t[2]) if t else (a + .2, 0.); last = a; out.append(dict(w=w, t=round(float(a), 3), end=round(float(max(b, a + .05)), 3), sure=round(float(c), 2)))
    for k in o.set or []:
        w, t = k.rsplit("=", 1); hit = [e for e in out if plain(e["w"]) == plain(w)]; (hit[0].update(t=float(t), sure=1.) if hit else print("not in the script:", w))
    Path(o.out).parent.mkdir(parents=True, exist_ok=True); Path(o.out).write_text(json.dumps(out, ensure_ascii=False, indent=0), encoding="utf-8")
    print("  ".join(f"{e['w']} {e['t']:.2f}" for e in out)); low = [e for e in out if e["sure"] < .45]; print("→", o.out, "| check by ear or waveform:", ", ".join(f"{e['w']} ({e['t']:.2f})" for e in low) or "nothing")

def pauses(o):
    x = load(o.src); lv = np.convolve(level(x), np.ones(3) / 3, "same"); g = [(a, b) for a, b in spans(lv < np.percentile(lv, 90) - 27) if b - a > .06]; d = len(x) / SR
    print(f"{d:.2f} s, {len(g)} pauses, {sum(b - a for a, b in g):.2f} s quiet: " + " ".join(f"{a:.2f}({b - a:.2f})" for a, b in g))
    if not o.out: return
    cuts = [(0, b - .05) if a < .02 else (a + .03, d) if b > d - .02 else (a + o.max * .45, b - o.max * .55) for a, b in g if b - a > o.max + .01]; cuts = [c for c in cuts if c[1] - c[0] > .01]; out, pos = [], 0
    for a, b in cuts + [(d, d)]: out.append(fade(x[int(pos * SR):int(a * SR)].copy(), .006)); pos = b
    y = np.concatenate(out); save(o.out, y); print(f"→ {o.out}: {len(y) / SR:.2f} s")
    if o.warp:
        W = json.loads(Path(o.words).read_text(encoding="utf-8")); new = lambda t: t - sum(min(t, b) - a for a, b in cuts if t > a); K = [[0., 0.]]
        for w in W:
            if not any(a < w["t"] < b - .001 for a, b in cuts) and w["t"] - K[-1][1] > .06 and new(w["t"]) - K[-1][0] > .03: K.append([round(new(w["t"]), 4), w["t"]])
        end = o.film or d + 1.4; K.append([round(K[-1][0] + (end - K[-1][1]) / 1.1, 4), round(end, 4)]); Path(o.warp).write_text(json.dumps(dict(knots=K, duration=round(K[-1][0], 3)))); print(f"→ {o.warp}: the film is now {K[-1][0]:.2f} s. In film.js: warp: warp(map.knots), duration: map.duration. Sound cues move with it: mix.py --warp.")

def match(o):
    from scipy.signal import firwin2, fftconvolve
    x = load(o.src); part = lambda s: tuple(float(v) for v in s.split("-")); like = part(o.like); fix = [part(s) for s in o.fix.split(",")]; N = 4096; f = np.fft.rfftfreq(N, 1 / SR); C = np.geomspace(70, 15000, 40); cut = lambda p: x[int(p[0] * SR):int(p[1] * SR)]
    def loudest(y): w = np.lib.stride_tricks.sliding_window_view(y, N)[::N // 2]; r = 10 * np.log10((w ** 2).mean(1) + 1e-12); return w[r > np.percentile(r, 92) - 18]
    def tone(y): P = np.abs(np.fft.rfft(loudest(y) * np.hanning(N), axis=1)) ** 2; P = (P / P.sum(1, keepdims=True)).mean(0); return np.array([10 * np.log10(np.average(P, weights=np.exp(-.5 * (np.log2((f + 1e-3) / c) / .33) ** 2)) + 1e-14) for c in C])
    vol = lambda y: 10 * np.log10((loudest(y) ** 2).mean()); ref, target = tone(cut(like)), vol(cut(like)); lim = np.interp(np.log2(C), np.log2([70, 110, 200, 500, 6000, 15000]), [3, 10, 9, 5, 7, 6])
    for p in fix:
        y = cut(p).copy(); before = vol(y)
        for _ in range(2):
            d = ref - tone(y); d -= np.average(d, weights=np.exp(-.5 * (np.log2(C / 700) / 1.3) ** 2)); d = np.clip(d, -np.minimum(lim, 8), lim); h = firwin2(4097, np.concatenate([[0, 40], C, [18000, SR / 2]]), 10 ** (np.concatenate([[-20, -8], d, [d[-1] * .5, 0]]) / 20), fs=SR); y = fftconvolve(y, h, "same")
        e = np.sqrt(smooth(y ** 2, int(.012 * SR))); l = 20 * np.log10(e / np.percentile(e, 95) + 1e-9); y *= 10 ** (smooth(np.clip((l + 26) * .8, -14, 0), int(.02 * SR)) / 20); y *= 10 ** ((target - vol(y)) / 20); x[int(p[0] * SR):int(p[0] * SR) + len(y)] = fade(y, .004); print(f"{p[0]:.2f}-{p[1]:.2f}: level {before:.1f} → {vol(y):.1f} dB, tone moved to the {o.like} part")
    save(o.out, x, "acompressor=threshold=-24dB:ratio=2.6:attack=6:release=120:makeup=1.5,loudnorm=I=-15:TP=-2:LRA=6"); print("→", o.out)

if __name__ == "__main__":
    A = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); S = A.add_subparsers(dest="cmd", required=True)
    c = S.add_parser("clean"); c.add_argument("src"); c.add_argument("--out", required=True); c.add_argument("--lang", default="ar"); c.add_argument("--pause", type=float, default=.10); c.add_argument("--drop"); c.add_argument("--keep"); c.add_argument("--no-text", action="store_true")
    c = S.add_parser("words"); c.add_argument("src"); c.add_argument("--script", required=True); c.add_argument("--out", default="plan/words.json"); c.add_argument("--lang", default="ar"); c.add_argument("--set", action="append")
    c = S.add_parser("pauses"); c.add_argument("src"); c.add_argument("--max", type=float, default=.10); c.add_argument("--out"); c.add_argument("--words", default="plan/words.json"); c.add_argument("--warp"); c.add_argument("--film", type=float, help="length of the finished film in seconds")
    c = S.add_parser("match"); c.add_argument("src"); c.add_argument("--like", required=True); c.add_argument("--fix", required=True); c.add_argument("--out", required=True)
    o = A.parse_args(); {"clean": clean, "words": words, "pauses": pauses, "match": match}[o.cmd](o)
