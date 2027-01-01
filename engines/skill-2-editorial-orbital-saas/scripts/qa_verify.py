#!/usr/bin/env python3
"""QA verifier for skill-2-editorial-orbital-saas (static asset mode & final video mode)."""

import argparse
import json
import os
import re
import subprocess
import sys
import wave


REQUIRED_FILES = [
    "SKILL.md",
    "design-tokens.json",
    "storyboard-schema.json",
    "README.md",
    "templates/index.html",
    "templates/styles.css",
    "templates/motion-engine.js",
    "templates/components/OrbitalRingCanvas.js",
    "templates/components/FloatingAppBadge.js",
    "templates/components/RedConnectorPath.js",
    "templates/components/StepCarouselCard.js",
    "templates/components/PillCTABanner.js",
    "templates/components/MonogramOutro.js",
    "assets/prompts/paper-grain.md",
    "assets/prompts/device-mockups.md",
    "assets/prompts/flat-vector-icons.md",
    "assets/fonts/fonts.css",
    "assets/sfx/soft_pop.wav",
    "assets/sfx/step_slide.wav",
    "assets/sfx/tick.wav",
    "assets/sfx/connector_whoosh.wav",
    "assets/sfx/pulse_hit.wav",
    "scripts/render.sh",
    "scripts/master_audio.sh",
    "scripts/qa_verify.py",
    "sample-project/storyboard.json",
]

REQUIRED_SFX = ["soft_pop.wav", "step_slide.wav", "tick.wav", "connector_whoosh.wav", "pulse_hit.wav"]


def check(results, name, ok, detail=""):
    results.append((name, ok, detail))
    status = "PASS" if ok else "FAIL"
    print(f"[{status}] {name}" + (f" — {detail}" if detail else ""))


def verify_static(root):
    results = []

    for rel in REQUIRED_FILES:
        p = os.path.join(root, rel)
        exists = os.path.isfile(p) and os.path.getsize(p) > 0
        check(results, f"file:{rel}", exists, f"{os.path.getsize(p) if os.path.isfile(p) else 0} bytes")

    # JSON checks
    tokens = {}
    for jf in ["design-tokens.json", "storyboard-schema.json", "sample-project/storyboard.json"]:
        p = os.path.join(root, jf)
        try:
            with open(p, encoding="utf-8") as fh:
                data = json.load(fh)
            check(results, f"json:{jf}", True, "valid JSON")
            if jf == "design-tokens.json":
                tokens = data
            elif jf == "sample-project/storyboard.json":
                meta = data.get("meta", {})
                check(results, "storyboard:resolution", meta.get("width") == 1080 and meta.get("height") == 1920,
                      f"{meta.get('width')}x{meta.get('height')}")
                check(results, "storyboard:fps", meta.get("fps") == 60, str(meta.get("fps")))
                check(results, "storyboard:rtl", meta.get("direction") == "rtl", str(meta.get("direction")))
                check(results, "storyboard:lufs", meta.get("loudnessTargetLufs") == -14.0, str(meta.get("loudnessTargetLufs")))
                check(results, "storyboard:scenes", len(data.get("scenes", [])) >= 5, f"{len(data.get('scenes', []))} scenes")
        except Exception as exc:
            check(results, f"json:{jf}", False, str(exc))

    # Token contract checks
    colors = tokens.get("colors", {})
    check(results, "tokens:canvas", colors.get("canvas") == "#F6F3EC", str(colors.get("canvas")))
    check(results, "tokens:crimson", colors.get("crimson") == "#D82E2F", str(colors.get("crimson")))
    check(results, "tokens:obsidian", colors.get("obsidian") == "#141414", str(colors.get("obsidian")))
    check(results, "tokens:lufs", tokens.get("audio", {}).get("targetLufs") == -14.0,
          str(tokens.get("audio", {}).get("targetLufs")))

    # HTML RTL check
    html_path = os.path.join(root, "templates/index.html")
    if os.path.isfile(html_path):
        html = open(html_path, encoding="utf-8").read()
        check(results, "html:rtl_flag", 'dir="rtl"' in html, "dir=\"rtl\" present")
        check(results, "html:1080x1920", 'data-width="1080"' in html and 'data-height="1920"' in html, "stage attributes present")

    # Fonts check
    fonts_path = os.path.join(root, "assets/fonts/fonts.css")
    if os.path.isfile(fonts_path):
        fc = open(fonts_path, encoding="utf-8").read()
        check(results, "fonts:ibm_plex_arabic", "IBM Plex Sans Arabic" in fc, "IBM Plex Sans Arabic configured")

    # SFX WAV validation
    for fn in REQUIRED_SFX:
        p = os.path.join(root, "assets/sfx", fn)
        try:
            with wave.open(p, "rb") as wf:
                sr = wf.getframerate()
                ch = wf.getnchannels()
                nf = wf.getnframes()
                dur = nf / float(sr) if sr else 0
                ok = sr == 48000 and ch == 2 and nf > 500
                check(results, f"wav:{fn}", ok, f"{sr}Hz {ch}ch {dur*1000:.0f}ms")
        except Exception as exc:
            check(results, f"wav:{fn}", False, str(exc))

    # Executable scripts check
    for sc in ["scripts/render.sh", "scripts/master_audio.sh", "scripts/qa_verify.py"]:
        p = os.path.join(root, sc)
        check(results, f"exec:{sc}", os.access(p, os.X_OK), "executable bit set")

    # Zero placeholder check in code/config files
    placeholder_re = re.compile(r"\b(TODO|FIXME|PLACEHOLDER|Lorem ipsum|INSERT_TEXT)\b")
    hits = []
    for dirpath, _, filenames in os.walk(root):
        for fn in filenames:
            if fn.endswith((".wav", ".png", ".mp4", ".zip")):
                continue
            if fn == "qa_verify.py":
                continue
            fp = os.path.join(dirpath, fn)
            txt = open(fp, encoding="utf-8", errors="ignore").read()
            if fn == "SKILL.md":
                # Allow documented negative rule lines citing banned words
                txt = "\n".join(line for line in txt.splitlines() if "NO unverified placeholder strings" not in line)
            m = placeholder_re.search(txt)
            if m:
                hits.append(f"{os.path.relpath(fp, root)}:{m.group(0)}")
    check(results, "quality:zero_placeholders", len(hits) == 0, ", ".join(hits) if hits else "clean")

    return results


def verify_video(video_path):
    results = []
    try:
        out = subprocess.check_output(
            ["ffprobe", "-v", "quiet", "-print_format", "json", "-show_streams", "-show_format", video_path],
            text=True,
        )
        info = json.loads(out)
        v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), None)
        check(results, "video:stream", v is not None, "video stream found")
        if v:
            check(results, "video:resolution", v.get("width") == 1080 and v.get("height") == 1920,
                  f"{v.get('width')}x{v.get('height')}")
            fps_str = v.get("r_frame_rate", "0/1")
            num, den = fps_str.split("/")
            fps_val = float(num) / float(den) if float(den) else 0
            check(results, "video:fps", abs(fps_val - 60.0) < 0.2, f"{fps_val:.2f} fps")
    except Exception as exc:
        check(results, "video:ffprobe", False, str(exc))
    return results


def main():
    parser = argparse.ArgumentParser(description="Verify skill-2-editorial-orbital-saas integrity.")
    parser.add_argument("--project", default=".", help="Path to skill-2-editorial-orbital-saas root directory")
    parser.add_argument("--video", default=None, help="Optional rendered MP4 to verify via ffprobe")
    args = parser.parse_args()

    root = os.path.abspath(args.project)
    print(f"=== QA VERIFY: {root} ===")
    all_results = verify_static(root)
    if args.video:
        print(f"=== VIDEO CHECK: {args.video} ===")
        all_results.extend(verify_video(args.video))

    passed = sum(1 for _, ok, _ in all_results if ok)
    total = len(all_results)
    print(f"\nSummary: {passed}/{total} checks PASSED")
    sys.exit(0 if passed == total else 1)


if __name__ == "__main__":
    main()
