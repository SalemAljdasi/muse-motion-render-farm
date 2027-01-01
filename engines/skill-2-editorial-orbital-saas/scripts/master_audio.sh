#!/usr/bin/env bash
set -euo pipefail

# Editorial Orbital SaaS — Audio Mastering Script (-14.0 LUFS, -1.5 dBTP, 48kHz stereo)
# Usage:
#   ./scripts/master_audio.sh --vo path/to/vo.wav --storyboard sample-project/storyboard.json --out out/master.wav

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
VO_PATH=""
STORYBOARD=""
OUT_PATH=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --vo) VO_PATH="$2"; shift 2 ;;
    --storyboard) STORYBOARD="$2"; shift 2 ;;
    --out) OUT_PATH="$2"; shift 2 ;;
    -h|--help)
      echo "Usage: $0 --vo <voiceover.wav> --storyboard <storyboard.json> --out <master.wav>"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ -z "${STORYBOARD}" || -z "${OUT_PATH}" ]]; then
  echo "Error: --storyboard and --out are required." >&2
  exit 1
fi

if [[ ! -f "${STORYBOARD}" ]]; then
  echo "Error: storyboard not found: ${STORYBOARD}" >&2
  exit 1
fi

mkdir -p "$(dirname "${OUT_PATH}")"

DURATION="$(python3 -c 'import json,sys; print(json.load(open(sys.argv[1]))["meta"]["durationSeconds"])' "${STORYBOARD}")"
TMP_MIX="$(mktemp --suffix=.wav)"
trap 'rm -f "${TMP_MIX}"' EXIT

python3 - << 'PY' "${STORYBOARD}" "${SKILL_ROOT}" "${VO_PATH}" "${TMP_MIX}" "${DURATION}"
import json, os, subprocess, sys

sb_path, root, vo_path, out_mix, duration = sys.argv[1:6]
sb = json.load(open(sb_path, encoding="utf-8"))
cues = sb.get("audioCues", [])

inputs = []
filter_parts = []
mix_labels = []
idx = 0

if vo_path and os.path.isfile(vo_path):
    inputs += ["-i", vo_path]
    filter_parts.append(f"[{idx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad=whole_dur={duration}[vo]")
    mix_labels.append("[vo]")
    idx += 1
else:
    filter_parts.append(f"anullsrc=r=48000:cl=stereo:d={duration}[vo]")
    mix_labels.append("[vo]")

for ci, cue in enumerate(cues):
    sfx_name = cue["sfx"]
    sfx_file = os.path.join(root, "assets", "sfx", f"{sfx_name}.wav")
    if not os.path.isfile(sfx_file):
        continue
    delay_ms = max(0, int(round(float(cue["time"]) * 1000)))
    gain_db = float(cue.get("gainDb", -12))
    inputs += ["-i", sfx_file]
    lbl = f"s{ci}"
    filter_parts.append(
        f"[{idx}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,"
        f"volume={gain_db}dB,adelay={delay_ms}|{delay_ms}[{lbl}]"
    )
    mix_labels.append(f"[{lbl}]")
    idx += 1

all_labels = "".join(mix_labels)
filter_parts.append(f"{all_labels}amix=inputs={len(mix_labels)}:duration=first:normalize=0,atrim=0:{duration}[mixout]")
fc = ";".join(filter_parts)

cmd = ["ffmpeg", "-y", *inputs, "-filter_complex", fc, "-map", "[mixout]", "-ar", "48000", "-ac", "2", out_mix]
subprocess.run(cmd, check=True)
PY

# Two-pass EBU R128 loudness normalization to -14.0 LUFS / -1.5 dBTP
PASS1="$(ffmpeg -i "${TMP_MIX}" -af loudnorm=I=-14.0:TP=-1.5:LRA=7.0:print_format=json -f null - 2>&1 || true)"
MEASURED="$(python3 - << 'PY' "${PASS1}"
import json, re, sys
txt = sys.argv[1]
m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", txt, re.S)
if not m:
    print("")
else:
    d = json.loads(m.group(0))
    print(f"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}")
PY
)"

if [[ -n "${MEASURED}" ]]; then
  ffmpeg -y -i "${TMP_MIX}" -af "loudnorm=I=-14.0:TP=-1.5:LRA=7.0:${MEASURED}:linear=true" -ar 48000 -ac 2 "${OUT_PATH}"
else
  ffmpeg -y -i "${TMP_MIX}" -af "loudnorm=I=-14.0:TP=-1.5:LRA=7.0" -ar 48000 -ac 2 "${OUT_PATH}"
fi

echo "Mastered audio (-14.0 LUFS / -1.5 dBTP) -> ${OUT_PATH}"
