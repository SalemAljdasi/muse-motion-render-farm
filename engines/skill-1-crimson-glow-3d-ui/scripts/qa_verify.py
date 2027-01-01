#!/usr/bin/env python3
"""
qa_verify.py — Automated QA verifier for skill-1-crimson-glow-3d-ui.
Supports both --static mode (asset/schema/SFX/HTML/RTL checks) and full post-render
--video / --audio inspection using ffprobe & ffmpeg ebur128.
"""
import argparse
import json
import pathlib
import re
import subprocess
import sys
import wave


REQUIRED_COLORS = {
    'obsidianBg': '#0B0506',
    'crimsonGlow': '#E02418',
    'accentVermilion': '#FF3B1F',
    'lightCanvas': '#F4F6FA',
    'pureCardWhite': '#FFFFFF',
    'inkDark': '#121212',
    'secondaryGray': '#666B75',
}

REQUIRED_FILES = [
    'SKILL.md',
    'design-tokens.json',
    'storyboard-schema.json',
    'README.md',
    'templates/index.html',
    'templates/styles.css',
    'templates/motion-engine.js',
    'templates/components/ExtrudedTitle3D.js',
    'templates/components/FloatingGlassCard.js',
    'templates/components/CrimsonRibbonWipe.js',
    'templates/components/InteractiveCursorCTA.js',
    'templates/components/ProfileEndCard.js',
    'assets/fonts/fonts.css',
    'assets/prompts/embers-texture.md',
    'assets/prompts/glossy-ribbons.md',
    'assets/prompts/subtle-grain.md',
    'assets/prompts/icon-badges.md',
    'assets/sfx/whoosh.wav',
    'assets/sfx/pop.wav',
    'assets/sfx/ui_click.wav',
    'assets/sfx/ribbon_wipe.wav',
    'assets/sfx/chime_outro.wav',
    'scripts/render.sh',
    'scripts/master_audio.sh',
    'scripts/qa_verify.py',
    'sample-project/storyboard.json',
]


def fail(errors, msg):
    errors.append(msg)
    print(f'[FAIL] {msg}')


def ok(msg):
    print(f'[PASS] {msg}')


def check_static(skill_root: pathlib.Path, storyboard_path: pathlib.Path) -> list:
    errors = []

    # 1. File existence
    missing = [rel for rel in REQUIRED_FILES if not (skill_root / rel).is_file()]
    if missing:
        for m in missing:
            fail(errors, f'Missing required file: {m}')
    else:
        ok(f'All {len(REQUIRED_FILES)} mandatory files exist')

    # 2. JSON validity & design tokens
    for jrel in ('design-tokens.json', 'storyboard-schema.json'):
        jp = skill_root / jrel
        try:
            data = json.loads(jp.read_text(encoding='utf-8'))
            ok(f'Valid JSON: {jrel}')
        except Exception as exc:
            fail(errors, f'Invalid JSON {jrel}: {exc}')
            data = None

        if jrel == 'design-tokens.json' and data:
            colors = data.get('colors', {})
            for k, expected in REQUIRED_COLORS.items():
                actual = colors.get(k, '').upper()
                if actual != expected.upper():
                    fail(errors, f'Color token mismatch for {k}: expected {expected}, got {actual}')
            if data.get('canvas', {}).get('width') != 1080 or data.get('canvas', {}).get('height') != 1920:
                fail(errors, 'design-tokens canvas must be 1080x1920')
            if data.get('canvas', {}).get('fps') != 60:
                fail(errors, 'design-tokens fps must be 60')
            if data.get('audio', {}).get('targetLufs') != -14.0:
                fail(errors, 'design-tokens audio.targetLufs must be -14.0')
            sp = data.get('motion', {}).get('spring', {})
            if (sp.get('stiffness'), sp.get('damping'), sp.get('mass')) != (320, 22, 0.9):
                fail(errors, f'Spring physics mismatch: {sp}')
            else:
                ok('Design tokens verified (colors, 1080x1920@60fps, -14.0 LUFS, spring physics)')

    # 3. Storyboard validation
    try:
        sb = json.loads(storyboard_path.read_text(encoding='utf-8'))
    except Exception as exc:
        fail(errors, f'Invalid storyboard JSON ({storyboard_path}): {exc}')
        sb = None

    if sb:
        meta = sb.get('meta', {})
        if meta.get('width') != 1080 or meta.get('height') != 1920:
            fail(errors, 'Storyboard resolution must be 1080x1920')
        if meta.get('fps') not in (30, 60):
            fail(errors, f'Storyboard fps must be 30 or 60, got {meta.get("fps")}')
        if meta.get('direction') != 'rtl' or meta.get('lang') != 'ar':
            fail(errors, 'Storyboard must enforce direction="rtl" and lang="ar"')
        if meta.get('targetLufs') != -14.0:
            fail(errors, 'Storyboard targetLufs must be -14.0')
        scenes = sb.get('scenes', [])
        if len(scenes) != 4:
            fail(errors, f'Storyboard must contain exactly 4 scenes, got {len(scenes)}')
        else:
            ok('Storyboard structure verified (4 beats, RTL Arabic, 1080x1920, -14.0 LUFS)')

        # Check all referenced SFX exist
        tokens = json.loads((skill_root / 'design-tokens.json').read_text(encoding='utf-8'))
        sfx_map = tokens['audio']['sfxMap']
        for cue in sb.get('audioCues', []):
            key = cue.get('sfx')
            if key not in sfx_map or not (skill_root / sfx_map[key]).is_file():
                fail(errors, f'Audio cue references missing SFX: {key}')
        ok(f'All {len(sb.get("audioCues", []))} storyboard audio cues resolve to WAV files')

    # 4. Validate WAV SFX headers
    for wav_name in ('whoosh.wav', 'pop.wav', 'ui_click.wav', 'ribbon_wipe.wav', 'chime_outro.wav'):
        wp = skill_root / 'assets' / 'sfx' / wav_name
        if wp.is_file():
            try:
                with wave.open(str(wp), 'rb') as wf:
                    ch, sw, sr, nf = wf.getnchannels(), wf.getsampwidth(), wf.getframerate(), wf.getnframes()
                    dur = nf / float(sr)
                    if ch < 1 or sw < 2 or sr < 44100 or dur <= 0.05:
                        fail(errors, f'Invalid WAV parameters in {wav_name}: ch={ch} sw={sw} sr={sr} dur={dur:.2f}s')
                    else:
                        ok(f'SFX valid: {wav_name} ({ch}ch, {sr}Hz, {dur:.2f}s)')
            except Exception as exc:
                fail(errors, f'Unreadable WAV {wav_name}: {exc}')

    # 5. HTML RTL check
    html_text = (skill_root / 'templates' / 'index.html').read_text(encoding='utf-8')
    if 'dir="rtl"' not in html_text or 'lang="ar"' not in html_text:
        fail(errors, 'templates/index.html missing dir="rtl" or lang="ar"')
    else:
        ok('HTML template enforces lang="ar" dir="rtl"')

    # 6. Zero placeholder scan across text assets
    placeholder_re = re.compile(r'\b(TODO|FIXME|TBD|PLACEHOLDER)\b', re.IGNORECASE)
    scan_exts = {'.md', '.json', '.js', '.css', '.html', '.sh'}
    flagged = []
    for p in skill_root.rglob('*'):
        if p.is_file() and p.suffix in scan_exts and p.name != 'qa_verify.py':
            txt = p.read_text(encoding='utf-8', errors='ignore')
            # Skip intentional policy mention of "ZERO placeholders"
            for line in txt.splitlines():
                if 'ZERO placeholder' in line or 'zero placeholder' in line.lower():
                    continue
                if placeholder_re.search(line):
                    flagged.append(f'{p.relative_to(skill_root)}: {line.strip()[:80]}')
    if flagged:
        for item in flagged:
            fail(errors, f'Placeholder token found -> {item}')
    else:
        ok('Zero TODO/FIXME/PLACEHOLDER tokens found')

    return errors


def check_video(video_path: pathlib.Path, storyboard_path: pathlib.Path) -> list:
    errors = []
    if not video_path.is_file():
        fail(errors, f'Video file not found: {video_path}')
        return errors
    res = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', str(video_path)],
        capture_output=True, text=True
    )
    if res.returncode != 0:
        fail(errors, f'ffprobe failed on {video_path}: {res.stderr.strip()}')
        return errors
    info = json.loads(res.stdout)
    vstream = next((s for s in info.get('streams', []) if s.get('codec_type') == 'video'), None)
    if not vstream:
        fail(errors, 'No video stream found')
        return errors
    w, h = int(vstream.get('width', 0)), int(vstream.get('height', 0))
    if (w, h) != (1080, 1920):
        fail(errors, f'Video resolution must be 1080x1920, got {w}x{h}')
    num, den = map(int, vstream.get('r_frame_rate', '0/1').split('/'))
    fps = num / den if den else 0
    if round(fps) != 60:
        fail(errors, f'Video FPS expected 60, got {fps:.2f}')
    else:
        ok(f'Video stream verified: {w}x{h} @ {fps:.2f}fps')
    return errors


def check_audio_loudness(audio_path: pathlib.Path, target_lufs: float = -14.0) -> list:
    errors = []
    if not audio_path.is_file():
        fail(errors, f'Audio file not found: {audio_path}')
        return errors
    res = subprocess.run(
        ['ffmpeg', '-nostats', '-i', str(audio_path), '-filter_complex', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, text=True
    )
    m = re.findall(r'I:\s*(-?\d+(?:\.\d+)?)\s*LUFS', res.stderr)
    if not m:
        fail(errors, 'Could not measure integrated LUFS from audio')
        return errors
    measured = float(m[-1])
    if abs(measured - target_lufs) > 1.5:
        fail(errors, f'Loudness out of range: measured {measured:.1f} LUFS (target {target_lufs:.1f} ±1.5)')
    else:
        ok(f'Audio loudness verified: {measured:.1f} LUFS (target {target_lufs:.1f} LUFS)')
    return errors


def main():
    parser = argparse.ArgumentParser(description='QA verifier for skill-1-crimson-glow-3d-ui')
    parser.add_argument('storyboard', nargs='?', default='sample-project/storyboard.json')
    parser.add_argument('--static', action='store_true', help='Validate assets, JSON schemas, SFX WAVs, and HTML/RTL')
    parser.add_argument('--video', type=str, default=None, help='Rendered MP4 path to verify')
    parser.add_argument('--audio', type=str, default=None, help='Mastered WAV path to verify LUFS')
    args = parser.parse_args()

    skill_root = pathlib.Path(__file__).resolve().parent.parent
    sb_path = pathlib.Path(args.storyboard)
    if not sb_path.is_absolute():
        sb_path = skill_root / sb_path

    all_errors = check_static(skill_root, sb_path)
    if args.video:
        all_errors += check_video(pathlib.Path(args.video), sb_path)
    if args.audio:
        all_errors += check_audio_loudness(pathlib.Path(args.audio), -14.0)

    if all_errors:
        print(f'\nQA FAILED with {len(all_errors)} error(s).')
        sys.exit(1)
    print('\nQA PASSED: 0 errors.')


if __name__ == '__main__':
    main()
