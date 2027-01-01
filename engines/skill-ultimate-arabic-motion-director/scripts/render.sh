#!/usr/bin/env bash
set -euo pipefail

# render.sh — One-command Arabic Motion renderer (CDP frames + mastered audio + MP4 mux).

if [[ $# -lt 2 ]]; then
  echo "Usage: $0 <storyboard.json> <output.mp4> [voiceover.wav|none] [fps]" >&2
  exit 1
fi

STORYBOARD="$1"
OUT_MP4="$2"
VO_FILE="${3:-none}"
FPS_ARG="${4:-}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
TMP_VID="$(mktemp /tmp/uamd_vid_XXXXXX.mp4)"
TMP_AUD="$(mktemp /tmp/uamd_aud_XXXXXX.wav)"
trap 'rm -f "$TMP_VID" "$TMP_AUD"' EXIT

python3 "$SCRIPT_DIR/cdp_render.py" \
  --skill-dir "$SKILL_DIR" \
  --storyboard "$STORYBOARD" \
  --out "$TMP_VID" \
  ${FPS_ARG:+--fps "$FPS_ARG"}

bash "$SCRIPT_DIR/master_audio.sh" "$STORYBOARD" "$VO_FILE" "$TMP_AUD"

mkdir -p "$(dirname "$OUT_MP4")"
ffmpeg -y -hide_banner -i "$TMP_VID" -i "$TMP_AUD" \
  -map 0:v:0 -map 1:a:0 \
  -c:v copy -c:a aac -b:a 192k -ar 48000 \
  -shortest -movflags +faststart \
  "$OUT_MP4"

echo "DONE: $OUT_MP4"
