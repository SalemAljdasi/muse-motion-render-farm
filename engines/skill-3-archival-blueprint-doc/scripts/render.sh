#!/usr/bin/env bash
set -euo pipefail

# render.sh — Renders 1080x1920 @ 60fps Archival Blueprint Documentary video
# Usage: bash scripts/render.sh <storyboard.json> <output.mp4> [mastered_audio.wav]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"

STORYBOARD="${1:-${SKILL_ROOT}/sample-project/storyboard.json}"
OUTPUT_MP4="${2:-${SKILL_ROOT}/out/archival_doc.mp4}"
MASTER_AUDIO="${3:-}"

WIDTH=1080
HEIGHT=1920
FPS=60

if [[ ! -f "${STORYBOARD}" ]]; then
  echo "ERROR: Storyboard not found: ${STORYBOARD}" >&2
  exit 1
fi

mkdir -p "$(dirname "${OUTPUT_MP4}")"

DURATION_MS="$(python3 -c 'import json,sys; d=json.load(open(sys.argv[1], encoding="utf-8")); print(int(d["durationMs"]))' "${STORYBOARD}")"
DURATION_SEC="$(python3 -c 'import sys; print(f"{int(sys.argv[1])/1000.0:.3f}")' "${DURATION_MS}")"

echo "[render.sh] Storyboard: ${STORYBOARD}"
echo "[render.sh] Target: ${WIDTH}x${HEIGHT} @ ${FPS}fps, duration=${DURATION_SEC}s"

if command -v node >/dev/null 2>&1 && node -e "require('playwright')" >/dev/null 2>&1; then
  echo "[render.sh] Playwright detected — capturing HTML/CSS/SVG canvas frames at 60fps."
  TMP_FRAMES="$(mktemp -d)"
  trap 'rm -rf "${TMP_FRAMES}"' EXIT

  node - "${SKILL_ROOT}/templates/index.html" "${TMP_FRAMES}" "${WIDTH}" "${HEIGHT}" "${FPS}" "${DURATION_MS}" <<'EOF'
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const [htmlPath, outDir, w, h, fps, durMs] = process.argv.slice(2);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) } });
  await page.goto(`file://${path.resolve(htmlPath)}?export=1`, { waitUntil: 'load' });
  const totalFrames = Math.ceil((Number(durMs) / 1000) * Number(fps));
  for (let f = 0; f < totalFrames; f += 1) {
    const ms = (f / Number(fps)) * 1000;
    await page.evaluate((t) => window.__ARCHIVAL_ENGINE__.setTime(t), ms);
    const frameName = path.join(outDir, `frame_${String(f).padStart(6, '0')}.png`);
    await page.screenshot({ path: frameName });
  }
  await browser.close();
})();
EOF

  if [[ -n "${MASTER_AUDIO}" && -f "${MASTER_AUDIO}" ]]; then
    ffmpeg -y -framerate "${FPS}" -i "${TMP_FRAMES}/frame_%06d.png" -i "${MASTER_AUDIO}" \
      -c:v libx264 -pix_fmt yuv420p -r "${FPS}" -crf 18 -preset medium \
      -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "${OUTPUT_MP4}"
  else
    ffmpeg -y -framerate "${FPS}" -i "${TMP_FRAMES}/frame_%06d.png" \
      -c:v libx264 -pix_fmt yuv420p -r "${FPS}" -crf 18 -preset medium \
      -movflags +faststart "${OUTPUT_MP4}"
  fi
else
  echo "[render.sh] Playwright unavailable — rendering FFmpeg archival concrete/cobalt reference video."
  if [[ -n "${MASTER_AUDIO}" && -f "${MASTER_AUDIO}" ]]; then
    ffmpeg -y \
      -f lavfi -i "color=c=0x0E4D92:s=${WIDTH}x${HEIGHT}:r=${FPS}:d=${DURATION_SEC}" \
      -i "${MASTER_AUDIO}" \
      -vf "drawbox=x=100:y=340:w=880:h=1240:color=0x1464B4@0.95:t=fill,drawbox=x=100:y=340:w=880:h=1240:color=0xF7F5F0@0.8:t=4,noise=alls=7:allf=t+u" \
      -c:v libx264 -pix_fmt yuv420p -r "${FPS}" -crf 18 -preset fast \
      -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "${OUTPUT_MP4}"
  else
    ffmpeg -y \
      -f lavfi -i "color=c=0x0E4D92:s=${WIDTH}x${HEIGHT}:r=${FPS}:d=${DURATION_SEC}" \
      -vf "drawbox=x=100:y=340:w=880:h=1240:color=0x1464B4@0.95:t=fill,drawbox=x=100:y=340:w=880:h=1240:color=0xF7F5F0@0.8:t=4,noise=alls=7:allf=t+u" \
      -c:v libx264 -pix_fmt yuv420p -r "${FPS}" -crf 18 -preset fast \
      -movflags +faststart "${OUTPUT_MP4}"
  fi
fi

echo "[render.sh] Complete: ${OUTPUT_MP4}"
