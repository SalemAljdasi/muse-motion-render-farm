#!/usr/bin/env python3
"""Mix Charon VO (offset 1.0s) + original @crimson3d skill SFX cues.
Zero music. Final loudnorm to Salem lock -15.0 LUFS / TP <= -1.2."""
import subprocess, sys
SFX = "engines/skill-1-crimson-glow-3d-ui/assets/sfx"
VO = "engines/skill-1-crimson-glow-3d-ui/films/salem-cv-crimson3d-01/assets/vo.wav"
# (file, at_seconds, gain_db)
CUES = [
    ("whoosh.wav", 0.05, -14), ("pop.wav", 1.44, -12), ("pop.wav", 3.92, -14),
    ("whoosh.wav", 5.85, -16), ("pop.wav", 11.5, -13), ("whoosh.wav", 13.9, -16),
    ("pop.wav", 15.9, -15), ("pop.wav", 17.7, -15), ("pop.wav", 20.6, -14),
    ("ribbon_wipe.wav", 22.8, -11), ("ui_click.wav", 26.2, -15),
    ("ui_click.wav", 26.9, -15), ("ui_click.wav", 27.9, -15),
    ("ui_click.wav", 29.0, -13), ("ui_click.wav", 30.3, -12),
    ("chime_outro.wav", 31.2, -13), ("pop.wav", 35.6, -12),
]
cmd = ["ffmpeg", "-y", "-v", "error", "-i", VO]
for f, _, _ in CUES:
    cmd += ["-i", f"{SFX}/{f}"]
parts = ["[0:a]adelay=1000|1000,apad=whole_dur=38[vo]"]
labels = ["[vo]"]
for i, (_, at, g) in enumerate(CUES, 1):
    ms = int(at * 1000)
    parts.append(f"[{i}:a]volume={g}dB,adelay={ms}|{ms}[s{i}]")
    labels.append(f"[s{i}]")
parts.append("".join(labels) + f"amix=inputs={len(labels)}:normalize=0,"
             "loudnorm=I=-14.4:TP=-1.2:LRA=11[a]")
cmd += ["-filter_complex", ";".join(parts), "-map", "[a]",
        "-t", "38", "-ar", "48000", "-ac", "2", sys.argv[1]]
subprocess.run(cmd, check=True)
print("MIX_OK cues=", len(CUES))
