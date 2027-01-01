#!/usr/bin/env bash
set -euo pipefail

# render.sh — Render a 1080x1920 @ 60fps H.264 MP4 from a storyboard JSON
# Usage: bash scripts/render.sh <storyboard.json> <output.mp4> [--audio <master_audio.wav>]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
STORYBOARD="${1:-${SKILL_ROOT}/sample-project/storyboard.json}"
OUTPUT="${2:-outputs/reel.mp4}"
AUDIO_FILE=""

if [[ "${3:-}" == "--audio" && -n "${4:-}" ]]; then
  AUDIO_FILE="$4"
fi

if [[ ! -f "${STORYBOARD}" ]]; then
  echo "ERROR: Storyboard not found: ${STORYBOARD}" >&2
  exit 1
fi

mkdir -p "$(dirname "${OUTPUT}")"

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ERROR: ffmpeg is required but not installed." >&2
  exit 1
fi

# Check Playwright availability in Python
if ! python3 -c "import playwright" >/dev/null 2>&1; then
  cat << 'EOF' >&2
Playwright (Python) is not installed in this environment.
To enable headless Chromium 60fps frame capture, install:
  pip install playwright
  playwright install chromium

Then re-run:
  bash scripts/render.sh <storyboard.json> <output.mp4> [--audio <master_audio.wav>]
EOF
  exit 2
fi

FRAMES_DIR="$(mktemp -d "${TMPDIR:-/tmp}/skill1_frames_XXXXXX")"
trap 'rm -rf "${FRAMES_DIR}"' EXIT

echo "Capturing 1080x1920 @ 60fps frames using Playwright..."
python3 - "${SKILL_ROOT}/templates/index.html" "${STORYBOARD}" "${FRAMES_DIR}" << 'PY'
import json, pathlib, sys
from playwright.sync_api import sync_playwright

html_path = pathlib.Path(sys.argv[1]).resolve()
sb_path = pathlib.Path(sys.argv[2]).resolve()
frames_dir = pathlib.Path(sys.argv[3]).resolve()

storyboard = json.loads(sb_path.read_text(encoding='utf-8'))
meta = storyboard['meta']
width = int(meta['width'])
height = int(meta['height'])
fps = int(meta['fps'])
duration = float(meta['duration'])
total_frames = int(round(duration * fps))

url = html_path.as_uri() + '?render=1'

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=1)
    page.goto(url, wait_until='networkidle')
    page.evaluate('(sb) => window.loadStoryboard(sb)', storyboard)
    page.wait_for_timeout(150)

    for i in range(total_frames):
        t = i / fps
        page.evaluate('(t) => window.renderFrame(t)', t)
        page.screenshot(path=str(frames_dir / f'frame_{i:05d}.png'), type='png')
    browser.close()
print(f"Captured {total_frames} frames to {frames_dir}")
PY

FPS="$(python3 -c "import json,sys; print(json.load(open(sys.argv[1]))['meta']['fps'])" "${STORYBOARD}")"

if [[ -n "${AUDIO_FILE}" && -f "${AUDIO_FILE}" ]]; then
  ffmpeg -y -framerate "${FPS}" -i "${FRAMES_DIR}/frame_%05d.png" -i "${AUDIO_FILE}" \
    -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium \
    -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart \
    "${OUTPUT}"
else
  ffmpeg -y -framerate "${FPS}" -i "${FRAMES_DIR}/frame_%05d.png" \
    -c:v libx264 -pix_fmt yuv420p -crf 17 -preset medium -movflags +faststart \
    "${OUTPUT}"
fi

echo "Rendered reel successfully: ${OUTPUT}"
