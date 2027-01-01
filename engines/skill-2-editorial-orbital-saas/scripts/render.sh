#!/usr/bin/env bash
set -euo pipefail

# Editorial Orbital SaaS — Deterministic 1080x1920 @ 60fps Renderer
# Usage:
#   ./scripts/render.sh --storyboard sample-project/storyboard.json --out out/final.mp4 [--audio out/master.wav]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
STORYBOARD=""
OUTPUT=""
AUDIO=""
FPS=60
WIDTH=1080
HEIGHT=1920

while [[ $# -gt 0 ]]; do
  case "$1" in
    --storyboard) STORYBOARD="$2"; shift 2 ;;
    --out) OUTPUT="$2"; shift 2 ;;
    --audio) AUDIO="$2"; shift 2 ;;
    --fps) FPS="$2"; shift 2 ;;
    -h|--help)
      echo "Usage: $0 --storyboard <file.json> --out <output.mp4> [--audio <master.wav>] [--fps 60]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

if [[ -z "${STORYBOARD}" || -z "${OUTPUT}" ]]; then
  echo "Error: --storyboard and --out are required." >&2
  exit 1
fi

if [[ ! -f "${STORYBOARD}" ]]; then
  echo "Error: storyboard not found: ${STORYBOARD}" >&2
  exit 1
fi

mkdir -p "$(dirname "${OUTPUT}")"

CHROME_BIN=""
for candidate in chromium google-chrome chromium-browser; do
  if command -v "${candidate}" >/dev/null 2>&1; then
    CHROME_BIN="$(command -v "${candidate}")"
    break
  fi
done

if [[ -z "${CHROME_BIN}" ]]; then
  echo "Error: headless Chromium/Chrome not found in PATH." >&2
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Error: ffmpeg not found in PATH." >&2
  exit 1
fi

DURATION="$(python3 -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["meta"]["durationSeconds"])' "${STORYBOARD}")"
TOTAL_FRAMES="$(python3 -c 'import math,sys; print(int(math.ceil(float(sys.argv[1]) * int(sys.argv[2]))))' "${DURATION}" "${FPS}")"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

echo "Rendering ${TOTAL_FRAMES} frames (${WIDTH}x${HEIGHT} @ ${FPS}fps, ${DURATION}s)..."
echo "Template: ${SKILL_ROOT}/templates/index.html"
echo "Storyboard: ${STORYBOARD}"

# Start local static server so fetch() loads the storyboard JSON cleanly
python3 -m http.server 0 --directory "${SKILL_ROOT}" >/tmp/orbital_http.log 2>&1 &
SERVER_PID=$!
sleep 0.4
PORT="$(python3 -c 'import re,pathlib; t=pathlib.Path("/tmp/orbital_http.log").read_text(); m=re.search(r"port (\d+)", t); print(m.group(1) if m else "8765")')"
trap 'kill "${SERVER_PID}" >/dev/null 2>&1 || true; rm -rf "${TMP_DIR}" /tmp/orbital_http.log' EXIT

REL_SB="$(python3 -c 'import os,sys; print(os.path.relpath(os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])))' "${STORYBOARD}" "${SKILL_ROOT}")"
BASE_URL="http://127.0.0.1:${PORT}/templates/index.html?render=1&storyboard=../${REL_SB}"

for ((i=0; i<TOTAL_FRAMES; i++)); do
  T="$(python3 -c 'import sys; print(f"{int(sys.argv[1])/int(sys.argv[2]):.4f}")' "${i}" "${FPS}")"
  FRAME_PATH="${TMP_DIR}/frame_$(printf "%05d" "${i}").png"
  "${CHROME_BIN}" --headless --disable-gpu --no-sandbox \
    --window-size="${WIDTH},${HEIGHT}" \
    --screenshot="${FRAME_PATH}" \
    --run-all-compositor-stages-before-draw \
    "${BASE_URL}#t=${T}" >/dev/null 2>&1
done

FFMPEG_ARGS=(
  -y
  -framerate "${FPS}"
  -i "${TMP_DIR}/frame_%05d.png"
)

if [[ -n "${AUDIO}" && -f "${AUDIO}" ]]; then
  FFMPEG_ARGS+=(-i "${AUDIO}" -c:a aac -b:a 192k -ar 48000 -shortest)
fi

FFMPEG_ARGS+=(
  -c:v libx264
  -pix_fmt yuv420p
  -crf 18
  -preset medium
  -movflags +faststart
  "${OUTPUT}"
)

ffmpeg "${FFMPEG_ARGS[@]}"
echo "Rendered successfully -> ${OUTPUT}"
