#!/usr/bin/env bash
set -euo pipefail

# master_audio.sh — Mixes VO + scheduled SFX events from storyboard JSON,
# then runs two-pass FFmpeg loudnorm to -14.0 LUFS / -1.5 dBTP (48kHz stereo).

if [[ $# -lt 3 ]]; then
  echo "Usage: $0 <storyboard.json> <voiceover.wav|none> <output_master.wav>" >&2
  exit 1
fi

STORYBOARD="$1"
VO_FILE="$2"
OUT_WAV="$3"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
TMP_MIX="$(mktemp /tmp/uamd_mix_XXXXXX.wav)"
trap 'rm -f "$TMP_MIX"' EXIT

python3 - "$STORYBOARD" "$VO_FILE" "$SKILL_DIR/assets/sfx" "$TMP_MIX" << 'EOF'
import json, os, subprocess, sys
import numpy as np
import wave

sb_path, vo_path, sfx_dir, out_mix = sys.argv[1:5]
with open(sb_path, "r", encoding="utf-8") as f:
    sb = json.load(f)

SR = 48000
dur = float(sb.get("duration", 10.0))
total_samples = int(round(dur * SR))
mix = np.zeros((total_samples, 2), dtype=np.float32)

def load_stereo_48k(path):
    tmp = out_mix + ".tmp.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-i", path, "-ar", str(SR), "-ac", "2", "-f", "wav", tmp],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL
    )
    with wave.open(tmp, "rb") as w:
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    os.remove(tmp)
    return data.reshape(-1, 2)

if vo_path != "none" and os.path.isfile(vo_path):
    vo = load_stereo_48k(vo_path)
    n = min(len(vo), total_samples)
    mix[:n] += vo[:n] * 0.95

for ev in sb.get("audio", {}).get("sfxEvents", []):
    f_path = os.path.join(sfx_dir, ev["file"])
    if not os.path.isfile(f_path):
        print(f"WARN: missing SFX {ev['file']}, skipping", file=sys.stderr)
        continue
    sfx = load_stereo_48k(f_path)
    gain = 10 ** (float(ev.get("gainDb", -6.0)) / 20.0)
    start = int(round(float(ev.get("at", 0.0)) * SR))
    if start >= total_samples:
        continue
    end = min(total_samples, start + len(sfx))
    mix[start:end] += sfx[:end - start] * gain

# Gentle soft-clip limiter before two-pass loudnorm
peak = float(np.max(np.abs(mix))) + 1e-9
if peak > 0.98:
    mix = mix / peak * 0.95

pcm = np.clip(mix * 32767.0, -32768, 32767).astype(np.int16)
with wave.open(out_mix, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
EOF

# Pass 1: Measure loudness
PASS1_JSON=$(ffmpeg -hide_banner -i "$TMP_MIX" \
  -af "loudnorm=I=-14.0:TP=-1.5:LRA=11.0:print_format=json" \
  -f null - 2>&1 | awk '/\{/{flag=1} flag{print} /\}/{flag=0}')

MEAS_I=$(echo "$PASS1_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['input_i'])")
MEAS_TP=$(echo "$PASS1_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['input_tp'])")
MEAS_LRA=$(echo "$PASS1_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['input_lra'])")
MEAS_THRESH=$(echo "$PASS1_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['input_thresh'])")
OFFSET=$(echo "$PASS1_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['target_offset'])")

# Pass 2: Linear loudnorm to -14.0 LUFS / -1.5 dBTP
ffmpeg -y -hide_banner -i "$TMP_MIX" \
  -af "loudnorm=I=-14.0:TP=-1.5:LRA=11.0:measured_I=${MEAS_I}:measured_TP=${MEAS_TP}:measured_LRA=${MEAS_LRA}:measured_thresh=${MEAS_THRESH}:offset=${OFFSET}:linear=true:print_format=summary" \
  -ar 48000 -ac 2 "$OUT_WAV" 2>&1 | tail -n 12

echo "Mastered audio saved: $OUT_WAV"
