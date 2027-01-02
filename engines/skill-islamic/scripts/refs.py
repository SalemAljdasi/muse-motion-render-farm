#!/usr/bin/env python3
"""Study up to 3 reference videos (any link yt-dlp knows, or local files) so the next reel can be made in a close style.

  python refs.py LINK1 LINK2 LINK3 --project projects/<name>

For each reference it writes into projects/<name>/refs/:
  refN.mp4          the downloaded video (kept local, never published)
  refN_sheet.jpg    one frame every 2 s (at most 24), tiled 4 across (look at it)
and prints for each: duration, cuts per 10 s, mean brightness, and the 6 main colours as hex.
Instagram may need a login: add --cookies-from-browser chrome (or edge / firefox).
"""
import argparse
import json
import os
import sys

import numpy as np

from common import ffprobe, run


def frames(video, every, w=270):
    """Decode one small frame every `every` seconds (RGB arrays)."""
    dur = float(ffprobe(video).get("format", {}).get("duration") or 0)
    every = max(every, dur / 24)          # at most ~24 frames per sheet
    h = int(w * 16 / 9)
    import subprocess
    data = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps=1/{every},scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2",
                           "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE, check=True).stdout
    n = len(data) // (w * h * 3)
    return dur, np.frombuffer(data[: n * w * h * 3], np.uint8).reshape(n, h, w, 3)


def main_colours(fr, k=6):
    px = fr[:, ::6, ::6].reshape(-1, 3).astype(np.float32)
    rng = np.random.default_rng(1)
    c = px[rng.choice(len(px), k, replace=False)]
    for _ in range(12):
        lab = ((px[:, None] - c[None]) ** 2).sum(-1).argmin(1)
        c = np.array([px[lab == i].mean(0) if (lab == i).any() else c[i] for i in range(k)])
    share = np.bincount(lab, minlength=k) / len(lab)
    return [("#%02X%02X%02X" % tuple(int(v) for v in c[i]), round(float(share[i]), 2)) for i in np.argsort(-share)]


def cuts_per_10s(video):
    r = run(["ffmpeg", "-v", "info", "-i", video, "-vf", "select='gt(scene,0.32)',showinfo", "-f", "null", "-"], check=False)
    n = (r.stderr or "").count("pts_time:")
    dur = float(ffprobe(video).get("format", {}).get("duration") or 1)
    return round(n / dur * 10, 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("refs", nargs="+")
    ap.add_argument("--project", required=True)
    ap.add_argument("--cookies-from-browser", default=None)
    ap.add_argument("--every", type=float, default=2.0)
    a = ap.parse_args()
    sys.stdout.reconfigure(encoding="utf-8")
    d = os.path.join(a.project, "refs")
    os.makedirs(d, exist_ok=True)
    out = []
    for i, src in enumerate(a.refs[:3], 1):
        v = os.path.join(d, f"ref{i}.mp4")
        if src.startswith(("http://", "https://")):
            cmd = ["yt-dlp", "-q", "--no-warnings", "--no-playlist", "-f", "bv*[height<=1280]+ba/b", "--merge-output-format", "mp4", "-o", v, src]
            if a.cookies_from_browser:
                cmd[1:1] = ["--cookies-from-browser", a.cookies_from_browser]
            r = run(cmd, check=False)
            if r.returncode or not os.path.exists(v):
                print(f"ref{i}: could not download {src} (try --cookies-from-browser chrome, or download it and pass the file)")
                continue
        else:
            run(["ffmpeg", "-y", "-v", "error", "-i", src, "-c", "copy", v])
        dur, fr = frames(v, a.every)
        cols = 4
        rows = int(np.ceil(len(fr) / cols)) or 1
        sheet = np.zeros((rows * fr.shape[1], cols * fr.shape[2], 3), np.uint8)
        for j, f in enumerate(fr):
            y, x = divmod(j, cols)
            sheet[y * f.shape[0]:(y + 1) * f.shape[0], x * f.shape[1]:(x + 1) * f.shape[1]] = f
        sp = os.path.join(d, f"ref{i}_sheet.jpg")
        _write(sheet, sp)
        info = {"ref": f"ref{i}", "src": src, "duration": round(dur, 1), "hard_cuts_per_10s": cuts_per_10s(v),
                "brightness": round(float(fr.mean()) / 255, 2), "colours": main_colours(fr), "sheet": os.path.abspath(sp)}
        out.append(info)
        print(f"ref{i}: {info['duration']} s | hard cuts/10s {info['hard_cuts_per_10s']} | brightness {info['brightness']} | "
              + " ".join(f"{c}({s})" for c, s in info["colours"]) + f"\n   sheet: {info['sheet']}")
    with open(os.path.join(d, "refs.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)


def _write(img, path):
    import subprocess
    h, w = img.shape[:2]
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}", "-i", "-", "-q:v", "3", path],
                   input=img.tobytes(), check=True)


if __name__ == "__main__":
    main()
