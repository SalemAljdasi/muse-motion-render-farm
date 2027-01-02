#!/usr/bin/env python3
"""Check an audio file for music/continuous background bed risk and basic broadcast metrics.

This is a heuristic pre-flight checker for Islamic audio (lectures, khutbahs, dhikr, recitations).
It inspects the noise floor / energy persistence across quiet frames and ffmpeg ebur128 loudness.
It NEVER claims 100% certainty; always prefer verified pure-voice sources when flagged.

Usage:
  python check_audio_purity.py path/to/audio.wav [--json report.json]
"""
import argparse
import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np


def extract_mono_16k(src: str, out_wav: Path):
    cmd = [
        "ffmpeg", "-y", "-v", "error", "-i", src,
        "-vn", "-ac", "1", "-ar", "16000", "-sample_fmt", "s16",
        str(out_wav),
    ]
    subprocess.run(cmd, check=True)


def measure_loudness(src: str) -> dict:
    cmd = [
        "ffmpeg", "-hide_banner", "-nostats", "-i", src,
        "-af", "ebur128=peak=true", "-f", "null", "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="ignore")
    stderr = proc.stderr
    out = {}
    for line in stderr.splitlines():
        s = line.strip()
        if s.startswith("I:") and "LUFS" in s:
            try:
                out["integrated_lufs"] = float(s.split()[1])
            except Exception:
                pass
        elif s.startswith("LRA:") and "LU" in s:
            try:
                out["lra_lu"] = float(s.split()[1])
            except Exception:
                pass
        elif s.startswith("Peak:") and "dBFS" in s:
            try:
                out["peak_dbfs"] = float(s.split()[1])
            except Exception:
                pass
    return out


def analyze_purity(wav_path: Path) -> dict:
    with wave.open(str(wav_path), "rb") as wf:
        sr = wf.getframerate()
        n = wf.getnframes()
        raw = wf.readframes(n)
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if len(x) < sr:
        return {"status": "TOO_SHORT", "duration_s": round(len(x) / max(sr, 1), 3)}

    frame = int(sr * 0.05)  # 50 ms
    m = len(x) // frame
    frames = x[: m * frame].reshape(m, frame)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    db = 20.0 * np.log10(rms)

    p10 = float(np.percentile(db, 10))
    p25 = float(np.percentile(db, 25))
    p50 = float(np.percentile(db, 50))
    p90 = float(np.percentile(db, 90))
    dynamic_spread = p90 - p10

    # Continuous bed indicator: loud floor during quietest 10% frames & narrow spread
    bed_ratio = float(np.mean(db > (p90 - 20.0)))
    if p10 > -32.0 and dynamic_spread < 24.0 and bed_ratio > 0.72:
        status = "WARN_POSSIBLE_MUSIC_OR_HEAVY_BED"
        note = "ضجيج أو خلفية مستمرة مرتفعة حتى في الوقفات؛ يُنصح بمراجعة المقطع أو اختيار مصدر أنقى."
    elif p10 > -38.0 and bed_ratio > 0.80:
        status = "CHECK_MANUALLY"
        note = "الخلفية الصوتية متوسطة الحضور بين الكلمات (قد تكون صدى أو مطر أو موسيقى خافتة)."
    else:
        status = "LIKELY_CLEAN_VOICE"
        note = "الفواصل الصامتة طبيعية والمدى الديناميكي يشير لصوت بشري نقي غالباً."

    return {
        "duration_s": round(len(x) / sr, 3),
        "p10_floor_db": round(p10, 2),
        "p25_db": round(p25, 2),
        "p50_db": round(p50, 2),
        "p90_speech_db": round(p90, 2),
        "dynamic_spread_db": round(dynamic_spread, 2),
        "active_bed_ratio": round(bed_ratio, 3),
        "status": status,
        "note_ar": note,
    }


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("audio", help="Input audio/video file")
    ap.add_argument("--json", help="Optional path to write JSON report")
    a = ap.parse_args()

    src = Path(a.audio).resolve()
    if not src.is_file():
        print(f"File not found: {src}", file=sys.stderr)
        sys.exit(1)

    tmp = src.parent / f".purity_tmp_{src.stem}.wav"
    try:
        extract_mono_16k(str(src), tmp)
        res = analyze_purity(tmp)
        res["file"] = src.name
        res["loudness"] = measure_loudness(str(src))
    finally:
        if tmp.exists():
            tmp.unlink()

    text = json.dumps(res, ensure_ascii=False, indent=2)
    if a.json:
        Path(a.json).write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
