#!/usr/bin/env python3
"""QA verification script for skill-3-archival-blueprint-doc.

Checks:
- Required directory structure and zero placeholder/TODO markers
- JSON validity for design-tokens.json, storyboard-schema.json, sample-project/storyboard.json
- Canvas resolution (1080x1920), fps (60), RTL flags, and -14.0 LUFS / -1.5 dBTP targets
- Real SFX WAV integrity (channels, sample rate, non-empty frames)
- HTML/CSS/JS presence and RTL attributes
- Optional video verification when --mode full --video <file.mp4> is passed
"""

import argparse
import json
import os
import re
import subprocess
import sys
import wave
from pathlib import Path

REQUIRED_FILES = [
    "SKILL.md",
    "design-tokens.json",
    "storyboard-schema.json",
    "README.md",
    "templates/index.html",
    "templates/styles.css",
    "templates/motion-engine.js",
    "templates/components/ConcreteStampTitle.js",
    "templates/components/TapedPolaroidCutout.js",
    "templates/components/CyanotypeBlueprintCard.js",
    "templates/components/FilmGrainOverlay.js",
    "templates/components/VintageHardwareShowcase.js",
    "assets/prompts/weathered_concrete_wall.md",
    "assets/prompts/cyanotype_blueprint_schematics.md",
    "assets/prompts/masking_tape_strips.md",
    "assets/prompts/vintage_archival_grain.md",
    "assets/sfx/sub_hit.wav",
    "assets/sfx/paper_slap.wav",
    "assets/sfx/paper_tear.wav",
    "assets/sfx/shutter_click.wav",
    "assets/sfx/tape_hiss.wav",
    "assets/fonts/fonts.css",
    "scripts/render.sh",
    "scripts/master_audio.sh",
    "scripts/qa_verify.py",
    "sample-project/storyboard.json",
]

REQUIRED_HEX_TOKENS = [
    "#6E7376",
    "#262A2E",
    "#1464B4",
    "#0E4D92",
    "#D92B2B",
    "#F2C94C",
    "#E8E1D3",
    "#F7F5F0",
]


def check_result(label: str, passed: bool, detail: str = "") -> bool:
    status = "PASS" if passed else "FAIL"
    suffix = f" — {detail}" if detail else ""
    print(f"[{status}] {label}{suffix}")
    return passed


def run_static_checks(root: Path) -> bool:
    ok = True

    missing = [rel for rel in REQUIRED_FILES if not (root / rel).is_file()]
    ok &= check_result(
        "Required files exist",
        len(missing) == 0,
        f"{len(REQUIRED_FILES)}/{len(REQUIRED_FILES)} present" if not missing else f"missing={missing}",
    )

    # Validate JSON files
    tokens = {}
    storyboard = {}
    for rel in ["design-tokens.json", "storyboard-schema.json", "sample-project/storyboard.json"]:
        p = root / rel
        try:
            data = json.loads(p.read_text(encoding="utf-8"))
            ok &= check_result(f"JSON valid: {rel}", True)
            if rel == "design-tokens.json":
                tokens = data
            elif rel == "sample-project/storyboard.json":
                storyboard = data
        except Exception as exc:
            ok &= check_result(f"JSON valid: {rel}", False, str(exc))

    # Color token parity
    tokens_str = json.dumps(tokens).upper()
    missing_hex = [hx for hx in REQUIRED_HEX_TOKENS if hx.upper() not in tokens_str]
    ok &= check_result(
        "Color tokens complete",
        len(missing_hex) == 0,
        f"{len(REQUIRED_HEX_TOKENS)}/{len(REQUIRED_HEX_TOKENS)} hex tokens" if not missing_hex else f"missing={missing_hex}",
    )

    # Canvas, FPS, RTL, LUFS checks
    canvas = tokens.get("canvas", {})
    ok &= check_result("Tokens canvas 1080x1920", canvas.get("width") == 1080 and canvas.get("height") == 1920)
    ok &= check_result("Tokens fps 60", canvas.get("fps") == 60)
    ok &= check_result("Tokens RTL Arabic", canvas.get("direction") == "rtl" and canvas.get("language") == "ar")

    audio = tokens.get("audio", {})
    ok &= check_result("Tokens LUFS -14.0", audio.get("targetLufs") == -14.0)
    ok &= check_result("Tokens True Peak -1.5 dBTP", audio.get("maxTruePeakDbtp") == -1.5)

    # Sample storyboard checks
    ok &= check_result(
        "Sample storyboard 1080x1920 @ 60fps RTL",
        storyboard.get("direction") == "rtl"
        and storyboard.get("language") == "ar"
        and storyboard.get("fps") == 60
        and storyboard.get("resolution", {}).get("width") == 1080
        and storyboard.get("resolution", {}).get("height") == 1920,
    )
    ok &= check_result(
        "Sample storyboard scenes >= 5",
        len(storyboard.get("scenes", [])) >= 5,
        f"{len(storyboard.get('scenes', []))} scenes",
    )

    # HTML RTL check
    html_text = (root / "templates/index.html").read_text(encoding="utf-8")
    ok &= check_result(
        "HTML declares dir='rtl' lang='ar'",
        bool(re.search(r'<html[^>]*lang="ar"[^>]*dir="rtl"', html_text))
        or bool(re.search(r'<html[^>]*dir="rtl"[^>]*lang="ar"', html_text)),
    )

    # WAV SFX integrity
    for wav_name in ["sub_hit.wav", "paper_slap.wav", "paper_tear.wav", "shutter_click.wav", "tape_hiss.wav"]:
        wav_path = root / "assets/sfx" / wav_name
        try:
            with wave.open(str(wav_path), "rb") as wf:
                sr = wf.getframerate()
                ch = wf.getnchannels()
                nf = wf.getnframes()
                dur = nf / float(sr)
            ok &= check_result(
                f"SFX WAV valid: {wav_name}",
                sr == 48000 and ch == 2 and nf > 1000,
                f"{dur:.2f}s, {sr}Hz, {ch}ch",
            )
        except Exception as exc:
            ok &= check_result(f"SFX WAV valid: {wav_name}", False, str(exc))

    # Zero placeholder/TODO scan (excluding qa_verify.py and SKILL.md prohibition wording)
    todo_hits = []
    for rel in REQUIRED_FILES:
        if rel in ("scripts/qa_verify.py", "SKILL.md", "README.md") or rel.endswith(".wav"):
            continue
        txt = (root / rel).read_text(encoding="utf-8", errors="ignore")
        if re.search(r"\b(TODO|FIXME|PLACEHOLDER|LOREM IPSUM)\b", txt, re.IGNORECASE):
            todo_hits.append(rel)
    ok &= check_result("Zero TODO/PLACEHOLDER markers", len(todo_hits) == 0, f"hits={todo_hits}" if todo_hits else "clean")

    return ok


def run_video_checks(video_path: Path) -> bool:
    if not video_path.is_file():
        return check_result("Rendered video exists", False, str(video_path))
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-select_streams",
        "v:0",
        "-show_entries",
        "stream=width,height,r_frame_rate",
        "-of",
        "json",
        str(video_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=True)
    stream = json.loads(proc.stdout)["streams"][0]
    w, h = stream["width"], stream["height"]
    num, den = map(int, stream["r_frame_rate"].split("/"))
    fps = num / max(1, den)
    ok = check_result("Video resolution 1080x1920", w == 1080 and h == 1920, f"{w}x{h}")
    ok &= check_result("Video FPS == 60", abs(fps - 60.0) < 0.05, f"{fps:.2f}fps")
    return ok


def main() -> int:
    parser = argparse.ArgumentParser(description="QA verifier for skill-3-archival-blueprint-doc")
    parser.add_argument("--mode", choices=["static", "full"], default="static")
    parser.add_argument("--video", type=Path, default=None)
    args = parser.parse_args()

    root = Path(__file__).resolve().parent.parent
    print(f"Running QA verification ({args.mode}) on {root}")
    ok = run_static_checks(root)
    if args.mode == "full":
        if args.video is None:
            ok &= check_result("Video argument supplied for full mode", False, "missing --video")
        else:
            ok &= run_video_checks(args.video)

    print("QA SUMMARY:", "ALL CHECKS PASSED" if ok else "CHECKS FAILED")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
