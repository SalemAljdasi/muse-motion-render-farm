#!/usr/bin/env python3
"""
Salem Ultimate Motion Suite - Stage #05 Two-Pass EBU R128 Audio Masterer
Normalizes any WAV/audio track to broadcast/Reels standard: -14.0 LUFS / -1.5 dBTP / 48kHz Stereo.
Usage: python3 master_audio.py INPUT.wav OUTPUT.wav [--lufs -14.0] [--tp -1.5]
"""
import argparse, json, re, subprocess, sys

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("output")
    ap.add_argument("--lufs", type=float, default=-14.0)
    ap.add_argument("--tp", type=float, default=-1.5)
    ap.add_argument("--lra", type=float, default=9.0)
    args = ap.parse_args()

    r1 = subprocess.run([
        "ffmpeg", "-y", "-hide_banner", "-i", args.input,
        "-af", f"loudnorm=I={args.lufs}:TP={args.tp}:LRA={args.lra}:print_format=json",
        "-f", "null", "-"
    ], capture_output=True, text=True)
    m = re.search(r"\{[\s\S]*?\}", r1.stderr)
    if not m:
        print("ERROR: failed to measure loudness", r1.stderr, file=sys.stderr)
        sys.exit(1)
    s = json.loads(m.group(0))
    af2 = (f"loudnorm=I={args.lufs}:TP={args.tp}:LRA={args.lra}:"
           f"measured_I={s['input_i']}:measured_TP={s['input_tp']}:"
           f"measured_LRA={s['input_lra']}:measured_thresh={s['input_thresh']}:"
           f"offset={s['target_offset']}:linear=true")
    subprocess.run([
        "ffmpeg", "-y", "-v", "error", "-i", args.input,
        "-af", af2, "-ar", "48000", "-ac", "2", args.output
    ], check=True)
    print(f"MASTERED: {args.output} (target {args.lufs} LUFS / {args.tp} dBTP | input was {s['input_i']} LUFS)")

if __name__ == "__main__":
    main()
