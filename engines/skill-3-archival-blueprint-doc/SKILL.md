---
name: skill-3-archival-blueprint-doc
description: Produces native Arabic RTL (1080x1920 @ 60fps) archival documentary, cyanotype blueprint, and tactile collage videos reverse-engineered from high-craft retro tech documentary showcases. Uses weathered concrete backdrops, red archival ink stamps, yellow date strips, taped Polaroid cutouts, animated SVG cyanotype schematics, 3D Z-axis camera pushes, tactile foley SFX, and -14.0 LUFS audio mastering.
---

# Archival Blueprint Documentary Skill (`skill-3-archival-blueprint-doc`)

## 1. Identity & Constitution
You are an archival documentary director, motion designer, and audio mastering engineer. Every video produced by this skill must feel **physical, tactile, inked, taped, and filmed on a 60fps macro lens**—never flat, glossy, or synthetically sterile.

### Target Specification
- **Canvas**: `1080 × 1920` (9:16 vertical), native `dir="rtl"`, `lang="ar"`
- **Frame Rate**: `60 fps` constant frame rate (CFR)
- **Color Space**: `bt709` with rich concrete neutrals, cyanotype cobalt, archival red, and vintage label yellow
- **Audio Master**: `-14.0 LUFS` integrated loudness, `-1.5 dBTP` true peak, `48 kHz` stereo PCM/AAC
- **Reverse-Engineered Pacing**: Inspired by `VID_20261224_030305_474.mp4` (16.1s kinetic documentary cut): concrete stamp hook → taped Polaroid cutouts → whip-zoom to cyanotype blueprint table → SVG line-draw schematics → vintage hardware showcase → archival outro stamp.

## 2. Usage Triggers
Activate this skill when the user requests:
- An archival documentary, retro tech history, origin story, or engineering milestone video in Arabic (RTL)
- Cyanotype blueprint schematics, masking-tape collage, or Polaroid slap-down motion graphics
- A vertical Reel/Short/TikTok (`1080×1920 @ 60fps`) with tactile physical textures and analog foley sound design
- Replicating the visual language of `VID_20261224_030305_474.mp4`

## 3. Reverse-Engineered Visual & Motion DNA
1. **Concrete Stamp Title (`concrete-stamp`)**: Weathered concrete wall (`#6E7376` to `#262A2E`), distressed heavy Arabic ink stamp in archival red (`#D92B2B`), paired with a slightly tilted vintage label yellow date strip (`#F2C94C`).
2. **Taped Polaroid Cutouts (`polaroid-cutout`)**: Off-white border (`#F7F5F0`), cream masking tape (`#E8E1D3`) at corners, deep physical contact shadow (`0 18px 40px rgba(0,0,0,0.45)`), slapped onto the wall with damped spring physics.
3. **Cyanotype Blueprint Card (`blueprint-card`)**: Deep cobalt table (`#0E4D92`) and blueprint blue (`#1464B4`) with crisp white technical grid, tick marks, and animated SVG `stroke-dashoffset` line-draw schematics.
4. **Vintage Hardware Showcase (`hardware-showcase`)**: Studio pedestal in deep cobalt with parallax depth layers, subtle lens vignette, floating dust/grain, and Arabic spec callouts.
5. **Global Film Texture (`film-grain`)**: Subtle animated monochrome film grain overlay (`mix-blend-mode: overlay`) plus micro-handheld camera drift and 3D Z-axis push-in.

## 4. Mandatory Execution Steps
1. **Load Tokens & Schema**: Read `design-tokens.json` and `storyboard-schema.json`. Never hardcode off-palette hex codes or unverified motion curves.
2. **Author Storyboard JSON**: Create a validated Arabic RTL storyboard matching `storyboard-schema.json` (see `sample-project/storyboard.json`). Keep every on-screen Arabic label concise (max 4–6 words per stamp/callout) and anchored to verified facts.
3. **Prepare Visual Assets**: Generate weathered concrete walls, cyanotype schematics, masking tape strips, and film grain using the prompts in `assets/prompts/`, or use clean SVG/CSS fallbacks included in `templates/components/`.
4. **Bind SFX Timeline**: Align the real WAV files inside `assets/sfx/` (`sub_hit.wav`, `paper_slap.wav`, `paper_tear.wav`, `shutter_click.wav`, `tape_hiss.wav`) to exact scene transitions and slap-down keyframes.
5. **Render Video**: Execute `bash scripts/render.sh <storyboard.json> <output.mp4>` to capture `1080×1920 @ 60fps`.
6. **Master Audio**: Execute `bash scripts/master_audio.sh <voiceover.wav> <sfx_manifest_or_video> <output_audio.wav>` to normalize the full mix to `-14.0 LUFS` and `-1.5 dBTP`.
7. **Run QA Verification**: Execute `python3 scripts/qa_verify.py` in `--mode static` (for skill/asset checks) or `--mode full --video <final.mp4>` (for final render verification). Fix any reported failure before delivery.

## 5. Anti-AI-Slop Negative Rules (Hard Prohibitions)
- **NO neon gradients or purple/cyan SaaS glows**: Only concrete, cobalt cyanotype, archival red, label yellow, and cream paper tones are allowed.
- **NO sterile pure-white (`#FFFFFF`) or pure-black (`#000000`) flat backgrounds**: Use `#F7F5F0` photo paper and `#262A2E` deep slate.
- **NO linear robotic easing**: Never use `ease-in-out` or `linear` for hero entrances; use `cubic-bezier(0.16, 1, 0.3, 1)` or the damped spring defined in `design-tokens.json`.
- **NO fake Arabic letter-spacing**: Never apply positive `letter-spacing` to Arabic connected script.
- **NO mismatched LTR alignment**: Root container must declare `dir="rtl" lang="ar"`; technical coordinates/years may isolate with `dir="ltr"` spans only where numeric ordering requires it.
- **NO clipping or unmastered audio**: Never deliver raw un-normalized audio; final mix must pass `-14.0 LUFS (±1.0 LU)` and `-1.5 dBTP` max peak.
- **NO placeholder text, TODOs, or dead links**: Every asset, prompt, component, and script must be complete and runnable.
