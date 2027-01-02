#!/usr/bin/env python3
"""Build the speaker's video track for a reel (for the "mix" and "podcast" styles).

  python speaker.py --project projects/x/reel01 [--video projects/x/source/video] [--url URL] [--tail 1.8]

Uses the same ranges and gaps as voice.wav (from words.json), so the picture is in sync with the voice.
- Video: a full video file, or a folder of sections named sec_<start>.mp4 (yt-dlp --download-sections),
  or --url to download just the sections this reel needs.
- Sync: every section is matched to the source audio by cross-correlation (sub-frame offset).
- Framing: one 9:16 crop per range, centred on the largest face (OpenCV), with a slow push-in that
  alternates direction from range to range. Gaps hold the last frame; the tail holds the last frame.
- Cameras: cuts inside a range are detected; a shot from another camera (the host) is cropped at
  --other-x instead, so the frame never lands on an empty corner.
- Duo: when the video has a second camera (the host), duo.mp4 is built too: host on top, guest below;
  the live camera plays and the other person holds a still from a quiet moment (the "duo" layout).
Writes <project>/speaker.mp4 (+ duo.mp4) (1080x1920, 30 fps, no audio) and speaker.json (offsets, crops, shots).
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np

from common import eprint, ffprobe, load_json, run, save_json


def pcm(path, start=0.0, dur=None, sr=8000):
    cmd = ["ffmpeg", "-v", "error", "-ss", f"{max(0.0, start):.3f}"] + (["-t", f"{dur:.3f}"] if dur else []) + \
          ["-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, dtype=np.float32)


def sync_offset(section, sec_start, source_audio, sr=8000):
    """Seconds to add to (source time - sec_start) to get the time inside the section file."""
    a = pcm(section, 2.0, 20.0, sr)                       # 20 s of the section, from 2 s in
    b = pcm(source_audio, sec_start - 3.0, 30.0, sr)      # the source around where it should be
    if len(a) < sr or len(b) < len(a):
        return 0.0
    a = (a - a.mean()) / (a.std() + 1e-9)
    b = (b - b.mean()) / (b.std() + 1e-9)
    n = 1 << int(np.ceil(np.log2(len(a) + len(b))))
    corr = np.fft.irfft(np.fft.rfft(b, n) * np.conj(np.fft.rfft(a, n)), n)[: len(b) - len(a) + 1]
    lag = int(np.argmax(corr)) / sr                       # where the section's 2 s mark sits in b
    # section t=2 corresponds to source (sec_start - 3 + lag) -> source s maps to section s - sec_start + off
    return round(2.0 - (lag - 3.0), 3)


def face_box(video, t0, t1, w, h):
    try:
        import cv2
    except ImportError:
        return None
    casc = cv2.CascadeClassifier(os.path.join(getattr(cv2, "data", None) and cv2.data.haarcascades or "", "haarcascade_frontalface_default.xml"))
    if casc.empty():   # some OpenCV builds ship without the cascade files: fall back to --crop-x
        return None
    cap = cv2.VideoCapture(video)
    found = []
    for t in np.linspace(t0 + 0.2, max(t0 + 0.3, t1 - 0.2), 10):
        cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
        ok, fr = cap.read()
        if not ok:
            continue
        g = cv2.cvtColor(cv2.resize(fr, (w // 2, h // 2)), cv2.COLOR_BGR2GRAY)
        faces = casc.detectMultiScale(g, 1.1, 5, minSize=(40, 40))
        if len(faces):
            x, y, fw, fh = max(faces, key=lambda f: f[2] * f[3])
            found.append(((x + fw / 2) * 2, (y + fh / 2) * 2, fh * 2))
    cap.release()
    if not found:
        return None
    arr = np.array(found)
    return tuple(float(v) for v in np.median(arr, axis=0))


def cuts(path, t0, dur):
    """Camera cuts (file time) inside [t0, t0 + dur]."""
    err = subprocess.run(["ffmpeg", "-v", "info", "-ss", f"{max(0.0, t0):.3f}", "-t", f"{dur:.3f}", "-i", path, "-an",
                          "-vf", "scale=160:-2,select='gt(scene,0.3)',showinfo", "-f", "null", "-"],
                         capture_output=True, text=True, encoding="utf-8", errors="ignore").stderr
    return [round(max(0.0, t0) + float(m), 3) for m in re.findall(r"pts_time:([0-9.]+)", err)]


def thumb(path, t):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1",
                          "-vf", "scale=64:36,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.uint8).astype(np.float32) if len(raw) == 64 * 36 else None


def quietest(path, t0, dur, win=0.4):
    """File time of the quietest moment inside [t0, t0 + dur] (the mouth is most likely closed)."""
    sr = 8000
    x = pcm(path, t0, dur, sr)
    n = int(win * sr)
    if len(x) < 2 * n:
        return t0 + dur / 2
    e = np.convolve(x ** 2, np.ones(n) / n, mode="valid")
    return t0 + (int(np.argmin(e)) + n / 2) / sr


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", required=True)
    ap.add_argument("--video", default=None, help="video file, or folder of sec_<start>.mp4 sections")
    ap.add_argument("--url", default=None, help="download only the needed sections from this link")
    ap.add_argument("--tail", type=float, default=1.8)
    ap.add_argument("--zoom", type=float, default=0.06, help="slow push-in per range (0 = static)")
    ap.add_argument("--crop-x", type=float, default=None, help="centre of the 9:16 crop as a fraction of the width (look at a frame); overrides face detection")
    ap.add_argument("--face-y", type=float, default=0.30, help="where the face sits vertically in the 9:16 frame")
    ap.add_argument("--other-x", type=float, default=None, help="crop centre for the other camera (the host), fraction of the width")
    ap.add_argument("--duo-face", type=float, default=0.30, help="face height in the source frame (fraction) for the duo halves")
    ap.add_argument("--no-duo", action="store_true", help="do not build duo.mp4")
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    wj = load_json(os.path.join(a.project, "words.json"))
    ranges, gap = [tuple(r) for r in wj["ranges"]], float(wj.get("gap", 0))
    src_audio = wj["source"]
    s16 = os.path.join(os.path.dirname(src_audio), "source16k.wav")
    if os.path.exists(s16):
        src_audio = s16

    sec_dir = a.video or os.path.join(os.path.dirname(os.path.abspath(wj["source"])), "video")
    if a.url:
        os.makedirs(sec_dir, exist_ok=True)
        lo, hi = min(r[0] for r in ranges) - 2, max(r[1] for r in ranges) + 2
        eprint(f"downloading video {lo:.0f}-{hi:.0f} s ...")
        run(["yt-dlp", "-q", "--no-warnings", "-f", "bestvideo[height<=1080][ext=mp4]+bestaudio[ext=m4a]/best[height<=1080]",
             "--merge-output-format", "mp4", "--download-sections", f"*{int(lo)}-{int(hi) + 1}", "--force-keyframes-at-cuts",
             "-o", os.path.join(sec_dir, "sec_%(section_start)d.%(ext)s"), a.url])
    if os.path.isfile(sec_dir):
        sections = [(0.0, sec_dir)]
    else:
        sections = sorted((float(re.search(r"sec_(\d+(?:\.\d+)?)", os.path.basename(p)).group(1)), p)
                          for p in glob.glob(os.path.join(sec_dir, "sec_*.mp4")))
    if not sections:
        sys.exit("no video found: pass --video or --url")

    info, offsets, pieces = {}, {}, []
    for k, (s0, s1) in enumerate(ranges):
        cand = [(st, p) for st, p in sections if st <= s0 and st + float(ffprobe(p)["format"]["duration"]) >= s1]
        if not cand:
            sys.exit(f"no video section covers {s0:.2f}-{s1:.2f}; download it first")
        st, p = cand[-1]
        if p not in offsets:
            offsets[p] = sync_offset(p, st, src_audio) if st > 0 else 0.0
            eprint(f"sync {os.path.basename(p)}: offset {offsets[p]:+.3f} s")
        v = next(s for s in ffprobe(p)["streams"] if s["codec_type"] == "video")
        W, H = int(v["width"]), int(v["height"])
        t0 = s0 - st + offsets[p]
        fb = None if a.crop_x is not None else face_box(p, t0, t0 + (s1 - s0), W, H)
        cw = int(round(H * 9 / 16 / 2) * 2)
        cx = fb[0] if fb else W * (a.crop_x if a.crop_x is not None else 0.5)
        x = int(min(max(0, cx - cw / 2), W - cw))
        pieces.append({"file": p, "t0": round(t0, 3), "dur": round(s1 - s0, 3), "crop_x": x, "crop_w": cw, "W": W, "H": H, "face": fb})

    # cameras: split every range at its cuts and tell the main camera from another one (the host)
    segs = []
    for k, pc in enumerate(pieces):
        cs = [c for c in cuts(pc["file"], pc["t0"], pc["dur"]) if pc["t0"] + 0.05 < c < pc["t0"] + pc["dur"] - 0.05]
        edges = [pc["t0"]] + cs + [pc["t0"] + pc["dur"]]
        for j in range(len(edges) - 1):
            segs.append({"piece": k, "t0": round(edges[j], 3), "dur": round(edges[j + 1] - edges[j], 3), "last": j == len(edges) - 2})
    for g in segs:
        g["th"] = thumb(pieces[g["piece"]]["file"], g["t0"] + g["dur"] / 2)
    ref = max(segs, key=lambda g: g["dur"])["th"]
    differs = lambda th: th is not None and ref is not None and float(np.abs(th - ref).mean()) >= 28
    for g in segs:
        g["cam"] = "other" if differs(g["th"]) else "main"
    others = [g for g in segs if g["cam"] == "other"]
    if others and a.other_x is None:
        eprint(f"NOTE: {len(others)} shot(s) from another camera (the host?): look at one and pass --other-x; using the centre")
    ox = a.other_x if a.other_x is not None else 0.5
    for g in segs:
        pc = pieces[g["piece"]]
        cx = pc["W"] * ox
        g["crop_x"] = int(min(max(0, cx - pc["crop_w"] / 2), pc["W"] - pc["crop_w"])) if g["cam"] == "other" else pc["crop_x"]

    # a flash of the other camera shorter than 0.4 s looks like a glitch: hold the frame before it instead
    for j in range(len(segs) - 1, 0, -1):
        g, pv = segs[j], segs[j - 1]
        if g["cam"] == "other" and g["dur"] < 0.4 and pv["piece"] == g["piece"]:
            pv["extra"] = pv.get("extra", 0.0) + g["dur"] + g.get("extra", 0.0)
            pv["last"] = pv["last"] or g["last"]
            del segs[j]
    others = [g for g in segs if g["cam"] == "other"]

    def hold_of(g):   # gaps between ranges and the tail hold the last frame
        return ((gap if g["piece"] < len(pieces) - 1 else a.tail) if g["last"] else 0.0) + g.get("extra", 0.0)
    rt = 0.0
    for g in segs:
        g["at"] = round(rt, 3)
        rt += g["dur"] + hold_of(g)

    files = sorted({pc["file"] for pc in pieces})
    inputs = []
    for f in files:
        inputs += ["-i", f]

    # speaker.mp4: trim -> crop 9:16 -> scale (slow push, alternating per range) -> fps 30 -> hold gaps -> concat
    fc, labels = [], []
    for n, g in enumerate(segs):
        pc = pieces[g["piece"]]
        i = files.index(pc["file"])
        z0, z1 = (1.0, 1.0 + a.zoom) if g["piece"] % 2 == 0 else (1.0 + a.zoom, 1.0)
        D, off, hold = pc["dur"], g["t0"] - pc["t0"], hold_of(g)
        fc.append(
            f"[{i}:v]trim=start={g['t0']}:duration={g['dur']},setpts=PTS-STARTPTS,"
            f"crop={pc['crop_w']}:{pc['H']}:{g['crop_x']}:0,"
            f"scale=w='trunc(1092*({z0}+({z1}-{z0})*(t+{off:.3f})/{D})/2)*2':h=-2:eval=frame:flags=bicubic,"
            f"crop=1080:1920:(iw-1080)/2:(ih-1920)*{a.face_y:.2f},setsar=1,fps=30,format=yuv420p"
            + (f",tpad=stop_mode=clone:stop_duration={hold:.3f}" if hold > 0 else "") + f"[v{n}]")
        labels.append(f"[v{n}]")
    fc.append(f"{''.join(labels)}concat=n={len(labels)}:v=1:a=0[out]")
    out = os.path.join(a.project, "speaker.mp4")
    eprint(f"building speaker.mp4 ({len(segs)} shots, {len(others)} from another camera) ...")
    run(["ffmpeg", "-y", "-v", "error", *inputs, "-filter_complex", ";".join(fc), "-map", "[out]",
         "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", "-an", out])
    dur = float(ffprobe(out)["format"]["duration"])

    # duo.mp4: host on top, guest below; the live camera plays, the other person holds a still from a quiet moment
    duo, host = os.path.join(a.project, "duo.mp4"), [dict(g, file=pieces[g["piece"]]["file"]) for g in others]
    if not host and not a.no_duo:   # no host shot inside the ranges: look for one elsewhere in the same sections
        for f in files:
            fd = float(ffprobe(f)["format"]["duration"])
            cs = [0.0] + cuts(f, 0.0, fd) + [fd]
            host += [{"file": f, "t0": c0, "dur": c1 - c0} for c0, c1 in zip(cs, cs[1:]) if c1 - c0 > 0.8 and differs(thumb(f, (c0 + c1) / 2))]
    if host and not a.no_duo:
        W, H = pieces[0]["W"], pieces[0]["H"]
        ch = int(H * 0.711) // 2 * 2
        cw = int(ch * 1.125) // 2 * 2                    # halves of 1080x960, about 1.25x the source

        def box(fx):
            x = int(min(max(0, W * fx - cw / 2), W - cw))
            y = int(min(max(0, H * a.duo_face - 0.42 * ch), H - ch))
            return f"crop={cw}:{ch}:{x}:{y},scale=1080:960:flags=bicubic,setsar=1"
        gx = (pieces[0]["crop_x"] + pieces[0]["crop_w"] / 2) / W
        hb = max(host, key=lambda g: g["dur"])
        mains = [g for g in segs if g["cam"] == "main"] or segs
        gm = max(mains, key=lambda g: g["dur"])
        gf = pieces[gm["piece"]]["file"]
        sd = os.path.join(a.project, "_duo")
        os.makedirs(sd, exist_ok=True)
        hp, gp = os.path.join(sd, "host.png"), os.path.join(sd, "guest.png")
        for f, g, fx, png in ((hb["file"], hb, ox, hp), (gf, gm, gx, gp)):
            t = quietest(f, g["t0"] + 0.2, max(0.3, g["dur"] - 0.4))
            run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", f, "-frames:v", "1", "-vf", box(fx), png])
        dinp, nin, fc, labels = list(inputs), len(files), [], []
        for n, g in enumerate(segs):
            pc = pieces[g["piece"]]
            i, hold = files.index(pc["file"]), hold_of(g)
            T = g["dur"] + hold
            live_host = g["cam"] == "other"
            fc.append(f"[{i}:v]trim=start={g['t0']}:duration={g['dur']},setpts=PTS-STARTPTS,{box(ox if live_host else gx)},fps=30,format=yuv420p"
                      + (f",tpad=stop_mode=clone:stop_duration={hold:.3f}" if hold > 0 else "") + f"[l{n}]")
            dinp += ["-loop", "1", "-framerate", "30", "-t", f"{T:.3f}", "-i", gp if live_host else hp]
            fc.append(f"[{nin}:v]setsar=1,fps=30,eq=brightness=-0.04:saturation=0.85,format=yuv420p,trim=duration={T:.3f}[s{n}]")
            nin += 1
            fc.append((f"[l{n}][s{n}]" if live_host else f"[s{n}][l{n}]") + f"vstack[d{n}]")
            labels.append(f"[d{n}]")
        fc.append(f"{''.join(labels)}concat=n={len(labels)}:v=1:a=0[out]")
        eprint("building duo.mp4 (host on top, guest below) ...")
        run(["ffmpeg", "-y", "-v", "error", *dinp, "-filter_complex", ";".join(fc), "-map", "[out]",
             "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p", "-an", duo])
    elif os.path.exists(duo):
        os.remove(duo)
    has_duo = os.path.exists(duo)

    shots = [{"at": g["at"], "dur": g["dur"], "cam": g["cam"]} for g in segs]
    save_json(os.path.join(a.project, "speaker.json"), {"pieces": pieces, "offsets": offsets, "shots": shots, "duo": has_duo, "duration": round(dur, 3)})
    print(f"speaker.mp4: {dur:.2f} s (voice {wj['duration']:.2f} s + tail {a.tail})")
    for g in others:
        print(f"  other camera at {g['at']:.2f}-{g['at'] + g['dur']:.2f} s (reel time)")
    print("duo.mp4: yes - the 'duo' layout is available" if has_duo else "duo.mp4: no second camera found - no 'duo' layout")


if __name__ == "__main__":
    main()
