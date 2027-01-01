#!/usr/bin/env bash
set -euo pipefail

# master_audio.sh — Mixes voiceover + analog tape hiss bed + storyboard SFX cues
# and normalizes to broadcast target: -14.0 LUFS, -1.5 dBTP true peak, 48kHz stereo.
# Usage: bash scripts/master_audio.sh <voiceover.wav|-> <storyboard.json> <output_master.wav>

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

VOICEOVER="${1:--}"
STORYBOARD="${2:-${SKILL_ROOT}/sample-project/storyboard.json}"
OUTPUT_WAV="${3:-${SKILL_ROOT}/out/master_audio.wav}"

TARGET_LUFS="-14.0"
TARGET_TP="-1.5"
TARGET_LRA="11.0"

if [[ ! -f "${STORYBOARD}" ]]; then
  echo "ERROR: Storyboard not found: ${STORYBOARD}" >&2
  exit 1
fi

mkdir -p "$(dirname "${OUTPUT_WAV}")"
TMP_MIX="$(mktemp --suffix=.wav)"
trap 'rm -f "${TMP_MIX}"' EXIT

python3 - "${SKILL_ROOT}" "${STORYBOARD}" "${VOICEOVER}" "${TMP_MIX}" <<'EOF'
import json
import os
import subprocess
import sys

skill_root, sb_path, vo_path, tmp_mix = sys.argv[1:5]
with open(sb_path, encoding="utf-8") as f:
    sb = json.load(f)

dur_sec = sb["durationMs"] / 1000.0
audio_cfg = sb.get("audio", {})
bed_rel = audio_cfg.get("bedTrack", "assets/sfx/tape_hiss.wav")
bed_path = os.path.join(skill_root, bed_rel)
bed_gain_db = float(audio_cfg.get("bedGainDb", -28.0))
sfx_cues = audio_cfg.get("sfxCues", [])

inputs = []
filters = []
mix_labels = []

# Input 0: looped analog tape hiss bed
if os.path.isfile(bed_path):
    idx = len(inputs) // 2
    inputs.extend(["-stream_loop", "-1", "-i", bed_path])
    filters.append(f"[{idx}:a]atrim=0:{dur_sec:.3f},asetpts=PTS-STARTPTS,volume={bed_gain_db}dB[bed]")
    mix_labels.append("[bed]")
else:
    idx = len(inputs) // 2
    inputs.extend(["-f", "lavfi", "-t", f"{dur_sec:.3f}", "-i", "anullsrc=r=48000:cl=stereo"])
    filters.append(f"[{idx}:a]anull[bed]")
    mix_labels.append("[bed]")

# Optional voiceover
if vo_path != "-" and os.path.isfile(vo_path):
    idx = len(inputs) // 2
    inputs.extend(["-i", vo_path])
    filters.append(f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=whole_dur={dur_sec:.3f}[vo]")
    mix_labels.append("[vo]")

# SFX cues
for c_i, cue in enumerate(sfx_cues):
    sfx_id = cue["sfxId"]
    sfx_path = os.path.join(skill_root, "assets", "sfx", f"{sfx_id}.wav")
    if not os.path.isfile(sfx_path):
        continue
    delay_ms = int(cue.get("timeMs", 0))
    gain_db = float(cue.get("gainDb", -3.0))
    idx = len(inputs) // 2
    inputs.extend(["-i", sfx_path])
    lbl = f"[sfx{c_i}]"
    filters.append(
        f"[{idx}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
        f"volume={gain_db}dB,adelay={delay_ms}|{delay_ms}{lbl}"
    )
    mix_labels.append(lbl)

amix_in = "".join(mix_labels)
filters.append(f"{amix_in}amix=inputs={len(mix_labels)}:duration=longest:dropout_transition=0:normalize=0,atrim=0:{dur_sec:.3f}[out]")

cmd = [
    "ffmpeg", "-y",
    *inputs,
    "-filter_complex", ";".join(filters),
    "-map", "[out]",
    "-ar", "48000", "-ac", "2", "-c:a", "pcm_s16le",
    tmp_mix,
]
subprocess.run(cmd, check=True)
EOF

echo "[master_audio.sh] Normalizing to ${TARGET_LUFS} LUFS / ${TARGET_TP} dBTP..."
ffmpeg -y -i "${TMP_MIX}" \
  -af "loudnorm=I=${TARGET_LUFS}:TP=${TARGET_TP}:LRA=${TARGET_LRA}:print_format=summary" \
  -ar 48000 -ac 2 -c:a pcm_s16le "${OUTPUT_WAV}"

echo "[master_audio.sh] Mastered audio ready: ${OUTPUT_WAV}"
