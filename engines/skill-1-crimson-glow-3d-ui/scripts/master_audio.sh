#!/usr/bin/env bash
set -euo pipefail

# master_audio.sh — Mix storyboard SFX timeline (+ optional voiceover) and normalize to -14.0 LUFS / -1.5 dBTP
# Usage: bash scripts/master_audio.sh <storyboard.json> <output.wav> [--vo <voiceover.wav>]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SKILL_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
STORYBOARD="${1:-${SKILL_ROOT}/sample-project/storyboard.json}"
OUTPUT="${2:-outputs/master_audio.wav}"
VO_FILE=""

if [[ "${3:-}" == "--vo" && -n "${4:-}" ]]; then
  VO_FILE="$4"
fi

if [[ ! -f "${STORYBOARD}" ]]; then
  echo "ERROR: Storyboard not found: ${STORYBOARD}" >&2
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "ERROR: ffmpeg is required but not installed." >&2
  exit 1
fi

mkdir -p "$(dirname "${OUTPUT}")"

python3 - "${SKILL_ROOT}" "${STORYBOARD}" "${OUTPUT}" "${VO_FILE}" << 'PY'
import json, pathlib, subprocess, sys

skill_root = pathlib.Path(sys.argv[1]).resolve()
sb_path = pathlib.Path(sys.argv[2]).resolve()
out_path = pathlib.Path(sys.argv[3]).resolve()
vo_arg = sys.argv[4].strip()

sb = json.loads(sb_path.read_text(encoding='utf-8'))
tokens = json.loads((skill_root / 'design-tokens.json').read_text(encoding='utf-8'))
sfx_map = tokens['audio']['sfxMap']
duration = float(sb['meta']['duration'])
target_lufs = float(tokens['audio']['targetLufs'])
true_peak = float(tokens['audio']['truePeakDbtp'])
lra = float(tokens['audio']['loudnessRange'])

inputs = ['-f', 'lavfi', '-t', f'{duration:.3f}', '-i', 'anullsrc=r=48000:cl=stereo']
filter_parts = []
mix_labels = ['[0:a]']
idx = 1

if vo_arg:
    vo_path = pathlib.Path(vo_arg).resolve()
    if not vo_path.exists():
        raise FileNotFoundError(f'Voiceover file not found: {vo_path}')
    inputs += ['-i', str(vo_path)]
    filter_parts.append(f'[{idx}:a]aresample=48000,aformat=channel_layouts=stereo[vo]')
    mix_labels.append('[vo]')
    idx += 1

for cue in sb.get('audioCues', []):
    sfx_name = cue['sfx']
    rel_sfx = sfx_map.get(sfx_name)
    if not rel_sfx:
        raise ValueError(f'Unknown SFX key: {sfx_name}')
    sfx_path = skill_root / rel_sfx
    if not sfx_path.exists():
        raise FileNotFoundError(f'Missing SFX WAV: {sfx_path}')
    delay_ms = max(0, int(round(float(cue['at']) * 1000)))
    gain_db = float(cue.get('gainDb', 0.0))
    inputs += ['-i', str(sfx_path)]
    lbl = f'[sfx{idx}]'
    filter_parts.append(
        f'[{idx}:a]aresample=48000,aformat=channel_layouts=stereo,'
        f'volume={gain_db:.2f}dB,adelay={delay_ms}|{delay_ms}{lbl}'
    )
    mix_labels.append(lbl)
    idx += 1

filter_parts.append(
    f'{"".join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0,'
    f'loudnorm=I={target_lufs:.1f}:TP={true_peak:.1f}:LRA={lra:.1f},'
    f'atrim=0:{duration:.3f}[out]'
)

cmd = [
    'ffmpeg', '-y', *inputs,
    '-filter_complex', ';'.join(filter_parts),
    '-map', '[out]',
    '-ar', '48000', '-ac', '2', '-c:a', 'pcm_s16le',
    str(out_path)
]

res = subprocess.run(cmd, capture_output=True, text=True)
if res.returncode != 0:
    print(res.stderr, file=sys.stderr)
    sys.exit(res.returncode)

print(f'Mastered audio written to: {out_path} (target {target_lufs:.1f} LUFS / {true_peak:.1f} dBTP)')
PY
