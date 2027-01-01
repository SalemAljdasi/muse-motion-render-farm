# Skill 1: Crimson Glow 3D Dark-to-Light Contrast UI Reel

Production-grade Agent Skill package for rendering **8-second, 1080x1920 @ 60fps** Arabic RTL motion graphics reels with:

- Dark obsidian (`#0B0506`) opening with 3D extruded bevel typography and crimson ember glow (`#E02418` / `#FF3B1F`).
- Orbital arc backdrop + three 3D tilted floating glassmorphic feature cards.
- Glossy twisting diagonal crimson ribbon wipe transitioning into a clean light canvas (`#F4F6FA`).
- Interactive cursor-clicked pill CTA with expanding radial ripple rings.
- Dual-stage creator profile and monogram emblem outro card.
- Pre-generated real stereo `48 kHz` WAV SFX cues and FFmpeg `-14.0 LUFS` / `-1.5 dBTP` loudness mastering.

## Directory Layout

- `SKILL.md` — Constitution, usage triggers, 4-beat timing blueprint, and anti-AI-slop rules.
- `design-tokens.json` — Machine-readable colors, gradients, shadows, border radii, typography, safe zones, spring physics, and audio specs.
- `storyboard-schema.json` — Strict JSON Schema (Draft 2020-12) for validating storyboards.
- `templates/` — Renderable `1080x1920` RTL HTML/CSS/JS engine plus 5 reusable component modules in `templates/components/`.
- `assets/prompts/` — Nano Banana 3 generation prompts for embers, glossy ribbons, subtle grain, and icon badges.
- `assets/sfx/` — Real WAV sound effects (`whoosh.wav`, `pop.wav`, `ui_click.wav`, `ribbon_wipe.wav`, `chime_outro.wav`).
- `assets/fonts/fonts.css` — `Cairo` and `IBM Plex Sans Arabic` font loading and local fallbacks.
- `scripts/render.sh` — Playwright/headless Chromium + FFmpeg 60fps renderer.
- `scripts/master_audio.sh` — FFmpeg SFX timeline mixer and `-14.0 LUFS` loudnorm master.
- `scripts/qa_verify.py` — Automated static and post-render QA gate.
- `sample-project/storyboard.json` — Complete 4-beat Arabic reference storyboard.

## Quickstart

1. **Validate assets, schema, and SFX WAVs**
   ```bash
   python3 scripts/qa_verify.py --static sample-project/storyboard.json
   ```

2. **Preview interactively in a browser**
   Open `templates/index.html` locally (or serve the skill folder with `python3 -m http.server 8000`) to scrub the 8s 60fps timeline or toggle replay.

3. **Master audio to `-14.0 LUFS`**
   ```bash
   bash scripts/master_audio.sh sample-project/storyboard.json outputs/master_audio.wav
   ```
   Optional voiceover mixing:
   ```bash
   bash scripts/master_audio.sh sample-project/storyboard.json outputs/master_audio.wav --vo path/to/voiceover.wav
   ```

4. **Render 1080x1920 @ 60fps MP4**
   ```bash
   bash scripts/render.sh sample-project/storyboard.json outputs/reel.mp4
   ```

5. **Run full output QA check**
   ```bash
   python3 scripts/qa_verify.py --video outputs/reel.mp4 --audio outputs/master_audio.wav sample-project/storyboard.json
   ```
