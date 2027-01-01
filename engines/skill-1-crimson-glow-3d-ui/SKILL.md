---
name: skill-1-crimson-glow-3d-ui
description: "Produce 8-second, 1080x1920 @ 60fps Arabic RTL Crimson Glow 3D Dark-to-Light Contrast UI Reels with extruded bevel typography, 3D floating glassmorphic cards, glossy diagonal ribbon wipes, interactive cursor CTA ripples, and -14.0 LUFS mastered SFX."
version: "1.0.0"
---

# Skill 1: Crimson Glow 3D Dark-to-Light Contrast UI Reel

This skill defines a strict, repeatable production system for creating high-retention, 8-second vertical motion graphics reels (`1080x1920`, `9:16`, `60fps`) in native Arabic RTL (`dir="rtl"`). It is reverse-engineered from a dark-to-light contrast UI showcase reel combining 3D extruded bevel typography, orbital floating glassmorphic cards, diagonal crimson ribbon wipes, an elastic cursor-triggered CTA, and a clean emblem outro.

## Usage Triggers

Activate this skill whenever the user asks to:
- Build a short Arabic RTL product/feature/preset reveal reel (`6s`–`12s`, `9:16`).
- Create a dark-to-light contrast UI promo with red/crimson accents and glossy ribbons.
- Showcase 1–3 UI capabilities, presets, templates, or motion packs using 3D tilted floating cards.
- Drive comment-to-DM conversions using an animated cursor clicking a pill CTA with radial ripples.
- Generate a reusable `storyboard.json` driven HTML/CSS/JS motion reel rendered at `1080x1920 @ 60fps`.

## Mandatory Technical Specification

- **Canvas**: `1080x1920` (`9:16` vertical), `60fps`, `8.0s` default duration (`480` frames).
- **Direction & Language**: Native `dir="rtl"`, `lang="ar"`. Fonts: `Cairo` (weights `700`–`900`) primary, `IBM Plex Sans Arabic` (weights `600`–`700`) secondary.
- **Color System** (authoritative source: `design-tokens.json`):
  - Obsidian background: `#0B0506`
  - Crimson glow: `#E02418`
  - Accent vermilion: `#FF3B1F`
  - Light canvas: `#F4F6FA`
  - Pure card white: `#FFFFFF`
  - Ink dark: `#121212`
  - Secondary gray: `#666B75`
- **Motion Physics**: Snappy spring (`stiffness: 320, damping: 22, mass: 0.9`). Zero linear pops on hero UI elements.
- **Audio Target**: `-14.0 LUFS` integrated loudness, `-1.5 dBTP` true peak ceiling, `48000 Hz` stereo.
- **Safe Zones**:
  - Top margin: `140px` (platform status bar + handle clearance)
  - Bottom margin: `260px` (caption / engagement bar clearance)
  - Horizontal margins: `84px` left/right

## 4-Beat Narrative Structure (8.0s Blueprint)

1. **Beat 1 — Hook (`0.00s` – `1.05s`)**: Obsidian canvas `#0B0506` with radial crimson glow, subtle rising ember bokeh, diagonal edge ribbons, and a 3D extruded bevel Arabic hero word scaling in with a snappy spring. SFX: `whoosh.wav` (`0.00s`) + `pop.wav` (`0.12s`).
2. **Beat 2 — Feature Cards (`1.05s` – `3.05s`)**: Orbital concentric arc lines sweep in behind three fanned 3D tilted crimson glassmorphic cards with specular corner glints. Below the cards, crisp white headline text sits above a glowing vermilion pill badge. SFX: `whoosh.wav` (`1.05s`) + `pop.wav` (`1.38s`).
3. **Beat 3 — Ribbon Wipe & Interactive CTA (`3.05s` – `5.25s`)**: Dual twisting glossy crimson ribbons wipe the canvas from Obsidian `#0B0506` to Light Canvas `#F4F6FA`. Elevated white pill CTA enters with dark ink / red highlight copy. An animated cursor enters from bottom-right, depresses the circular vermilion arrow button, and emits expanding radial ripple rings. SFX: `ribbon_wipe.wav` (`3.00s`) + `ui_click.wav` (`4.28s`).
4. **Beat 4 — Emblem & Profile Outro (`5.25s` – `8.00s`)**: Clean light canvas `#F4F6FA` framed by persistent diagonal crimson ribbons. Sub-beat A (`5.25s`–`6.65s`) reveals the glowing bordered creator avatar square, bold Arabic display name, and vermilion Latin handle/name. Sub-beat B (`6.65s`–`8.00s`) swaps cleanly to the centered monogram emblem mark plus social icon and handle. SFX: `chime_outro.wav` (`5.32s`) + `pop.wav` (`6.72s`).

## Execution Workflow

1. **Author Storyboard**: Copy `sample-project/storyboard.json` and populate all 4 beats conforming strictly to `storyboard-schema.json`. Keep Arabic copy concise (1–4 words per line).
2. **Verify Static Assets & Config**: Run `python3 scripts/qa_verify.py --static sample-project/storyboard.json` to validate schema conformance, color tokens, SFX WAV headers, RTL flags, and file paths.
3. **Prepare Audio Master**: Run `bash scripts/master_audio.sh sample-project/storyboard.json outputs/master_audio.wav` (optionally passing a voiceover file via `--vo`). Confirms `-14.0 LUFS` / `-1.5 dBTP` via FFmpeg `loudnorm`.
4. **Render Video**: Run `bash scripts/render.sh sample-project/storyboard.json outputs/reel.mp4` using headless Chromium / Playwright frame capture piped to FFmpeg H.264 (`yuv420p`, `60fps`, `crf 17`).
5. **Final QA Gate**: Run `python3 scripts/qa_verify.py --video outputs/reel.mp4 --audio outputs/master_audio.wav sample-project/storyboard.json` to verify resolution, frame rate, duration, codec, and loudness target.

## Anti-AI-Slop Negative Rules

- **NO unmotivated gradients**: Never introduce purple, cyan, teal, neon pink, or rainbow gradients. Only Obsidian `#0B0506`, Crimson `#E02418`, Vermilion `#FF3B1F`, and Cool White `#F4F6FA`.
- **NO flat lifeless cards**: Glassmorphic cards in Beat 2 MUST carry directional specular highlights, `1px` crisp bright inner border, layered crimson box-shadows, and 3D `rotateY`/`rotateZ` depth.
- **NO broken Arabic shaping**: Never animate individual disconnected Arabic letters with `split('')`. Animate by word, phrase, or whole-glyph SVG/masked sweep to preserve ligatures.
- **NO cluttered copy**: Never exceed 2 lines of subtitle text per beat or place body paragraphs anywhere in the frame.
- **NO safe-zone violations**: Keep critical typography, CTA buttons, and handles inside `[84px..996px]` horizontally and `[140px..1660px]` vertically.
- **NO linear easing on hero entrances**: Use the spring integrator (`stiffness: 320, damping: 22, mass: 0.9`) or matched cubic-bezier curves defined in `design-tokens.json`.
- **NO silent dead air**: Every visual beat transition and button press MUST pair with its designated WAV SFX cue.
