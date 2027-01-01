---
name: skill-2-editorial-orbital-saas
description: Production-grade Editorial Orbital SaaS Technical Explainer motion-graphics skill (Cream & Crimson, 9:16 vertical, 1080x1920 @ 60fps, native RTL Arabic with IBM Plex Sans Arabic).
version: 1.0.0
format: 1080x1920
fps: 60
direction: rtl
loudness_lufs: -14.0
true_peak_dbtp: -1.5
---

# SKILL: Editorial Orbital SaaS Technical Explainer (Cream & Crimson)

Reverse-engineered from a 31.48s 1080x1920 @ 60fps Arabic SaaS technical explainer (`Video by ihsanalapsi.dev [DgRBpXOhlYS].mp4`), this skill enforces an ultra-clean, magazine-editorial, orbital-diagram motion language designed for technical product stories, coding-agent workflows, and SaaS feature breakdowns in native RTL Arabic.

## 1. Usage Triggers

Activate this skill whenever the user asks to:
- Produce a vertical 9:16 Arabic technical explainer, SaaS demo reel, or coding-agent workflow video.
- Convert a script, product feature list, or architecture diagram into a kinetic cream-and-crimson motion-graphics piece.
- Render animated orbital node graphs, step-by-step carousel breakdowns (`STEP 01 / 02 / 03`), comparison signposts, or creator monogram outros at 1080x1920 @ 60fps.
- Master Arabic voiceover with restrained tactile UI sound effects normalized to `-14.0 LUFS` and `-1.5 dBTP`.

## 2. Locked Aesthetic Constitution

Every rendered frame MUST obey these non-negotiable tokens from `design-tokens.json`:
- **Canvas**: Warm ivory/cream `#F6F3EC` with subtle radial vignette and ultra-fine 2-3% warm paper grain.
- **Surfaces**: Pure card white `#FFFFFF` with `18px` radius and soft editorial drop shadow `0 12px 32px rgba(20, 18, 15, 0.08)`.
- **Primary Accent**: Crimson `#D82E2F` exclusively for high-signal emphasis (active borders, animated SVG hairline paths, word underline highlights, CTA pills, progress bars, checkmarks).
- **Orbital Geometry**: Soft crimson hairline rings `rgba(216, 46, 47, 0.18)` and dashed inner orbits rotating slowly (`0.04–0.08 rad/s` equivalent CSS/JS rotation).
- **Ink & Dark Chips**: Obsidian `#141414` for primary typography, core hub badges (`SKILL.md`), active mode pills, and IDE mockup frames.
- **Muted Copy**: Warm slate `#6E6A63` for secondary metadata, step labels, and captions.
- **Typography**: Native `dir="rtl"` using `IBM Plex Sans Arabic` (weights 500, 600, 700, 800) paired with `Inter` / monospace strictly for Latin code identifiers, filenames, FPS metrics, and LUFS readouts.
- **Safe Zones (1080x1920)**: Top `150px`, bottom `220px`, left/right `72px`. Never place headlines, CTAs, or critical badges outside this inner frame.
- **Physics**:
  - Editorial bezier: `cubic-bezier(0.22, 1, 0.36, 1)`
  - Damped spring: `stiffness: 240, damping: 26, mass: 1.0`
  - Frame rate: Locked `60 fps` (step `16.6667 ms`).
- **Audio Target**: Integrated loudness `-14.0 LUFS`, True Peak `<= -1.5 dBTP`, 48kHz stereo. Only restrained tactile SFX (`soft_pop.wav`, `tick.wav`, `step_slide.wav`, `connector_whoosh.wav`, `pulse_hit.wav`).

## 3. Execution Steps

1. **Validate Storyboard**: Author or load a JSON storyboard conforming strictly to `storyboard-schema.json` (total duration, scene sequence, RTL Arabic copy, highlight keywords, node coordinates, SFX cues).
2. **Design & Asset Pass**: Reuse the reusable components under `templates/components/` (`OrbitalRingCanvas`, `FloatingAppBadge`, `RedConnectorPath`, `StepCarouselCard`, `PillCTABanner`, `MonogramOutro`). If bespoke textures, mockups, or icons are needed, generate them using the prompts in `assets/prompts/`.
3. **Timeline Preview**: Open `templates/index.html` with a storyboard URL parameter or embedded JSON to inspect kinetic RTL word-by-word reveals, SVG path draws, step carousel slides, and depth-of-field camera transitions.
4. **Render Video**: Execute `./scripts/render.sh --storyboard <path.json> --out <video.mp4>` to capture deterministic 1080x1920 @ 60fps frames via headless Chromium + FFmpeg H.264/yuv420p encoding.
5. **Master Audio**: Execute `./scripts/master_audio.sh --vo <voiceover.wav> --storyboard <path.json> --out <master.wav>` to schedule SFX hits on exact timestamps, duck lightly under speech, and run two-pass EBU R128 loudness normalization to `-14.0 LUFS / -1.5 dBTP`.
6. **Mux & QA Gate**: Mux final audio and video, then run `python3 scripts/qa_verify.py --project <dir>` (and optionally `--video <final.mp4>`) to verify JSON schemas, asset integrity, WAV specs, RTL compliance, resolution, FPS, and loudness targets.

## 4. Scene Architecture Pattern (31.5s Blueprint)

| Time | Scene Type | Visual Pattern | Primary SFX |
|------|------------|----------------|-------------|
| `0.0–2.2s` | `orbital_hero` | Top pill badge + rotating crimson rings + 4 tilted app/metric badges + RTL hook | `pulse_hit`, `soft_pop` |
| `2.2–6.0s` | `comparison_stack` | Dark IDE card blurring into stacked white default-template cards | `step_slide`, `tick` |
| `6.0–10.0s` | `orbital_grid` | 4 checked icons transitioning to 3 connected system pills (`السكربت — الحركة — الصوت`) | `soft_pop`, `connector_whoosh` |
| `10.0–12.2s` | `signpost_split` | Dual dark/light signpost card + sweeping crimson SVG bezier curve | `connector_whoosh` |
| `12.2–18.4s` | `orbital_hub` | Central obsidian `SKILL.md` core + 4 orbiting nodes highlighting sequentially | `tick`, `soft_pop` |
| `18.4–22.6s` | `step_carousel` | Horizontal 3-step sliding carousel (`STEP 01/02/03`) + KPI rows & progress bar | `step_slide`, `tick` |
| `22.6–26.2s` | `device_stack` | Depth-of-field studio media card + tilted hardware badges + role chips | `soft_pop`, `pulse_hit` |
| `26.2–29.4s` | `cta_pill` | Concentric rings + solid crimson pill CTA + DM preview card slide-up | `pulse_hit`, `soft_pop` |
| `29.4–31.5s` | `monogram_outro` | Minimal cream canvas + single crimson ring + `IA` geometric monogram + handle | `pulse_hit` |

## 5. Anti-AI-Slop Negative Rules

Strictly FORBIDDEN in every output:
- NO neon cyberpunk gradients, purple/cyan glow blobs, or dark-mode-everywhere templates.
- NO generic floating particles, lens flares, stock matrix code rain, or random glitch/RGB splits.
- NO chaotic bounce/elastic overshoot (`damping < 20` is forbidden); motion must feel editorial, calm, and deliberate.
- NO disconnected or misaligned Arabic glyphs; always keep `dir="rtl"`, full word-level spans (never break Arabic ligatures across individual character spans), and `IBM Plex Sans Arabic`.
- NO cluttered screens: maximum 1 primary headline + 1 visual focal cluster per scene, preserving generous `#F6F3EC` breathing room (minimum 45% negative space).
- NO loud trailer booms, cartoon whooshes, or harsh digital beeps; keep SFX subtle and mixed well below voiceover.
- NO unverified placeholder strings (`Lorem ipsum`, `TBD`, `TODO`, `INSERT_TEXT`) in rendered frames or production configs.
