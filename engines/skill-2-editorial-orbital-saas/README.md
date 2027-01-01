# Skill 2 — Editorial Orbital SaaS Technical Explainer

Production-grade vertical motion-graphics skill (`1080×1920 @ 60fps`, native `dir="rtl"`, Cream `#F6F3EC` & Crimson `#D82E2F`, `-14.0 LUFS` audio master) reverse-engineered from `Video by ihsanalapsi.dev [DgRBpXOhlYS].mp4`.

## Structure

- `SKILL.md` — Aesthetic constitution, scene architecture, anti-AI-slop rules, and execution workflow.
- `design-tokens.json` — Machine-readable colors, shadows, radii, orbital rings, typography, bezier & spring physics, and audio specs.
- `storyboard-schema.json` — JSON Schema validating scenes, timing, RTL text, badges, nodes, carousel steps, and SFX hooks.
- `templates/` — Complete interactive/renderable `1080×1920` RTL canvas (`index.html`, `styles.css`, `motion-engine.js`) and 6 reusable modules in `templates/components/`.
- `assets/prompts/` — Nano Banana 3 prompts for subtle warm paper grain, clean studio device mockups, and crisp flat vector icons.
- `assets/sfx/` — Five synthesized 48kHz stereo WAV cues (`soft_pop.wav`, `tick.wav`, `step_slide.wav`, `connector_whoosh.wav`, `pulse_hit.wav`).
- `assets/fonts/fonts.css` — `IBM Plex Sans Arabic` (500–800), `Inter`, and `JetBrains Mono` definitions with local fallbacks.
- `scripts/` — `render.sh`, `master_audio.sh`, and `qa_verify.py`.
- `sample-project/storyboard.json` — Complete 31.48s Arabic SaaS explainer storyboard.

## Quickstart

1. Verify all assets, JSON schemas, WAV files, and RTL flags:
   ```bash
   python3 scripts/qa_verify.py --project .
   ```
2. Preview the timeline interactively:
   Open `templates/index.html` in Chromium (supports `Play/Pause`, scrubbing, and `window.__seekTo(seconds)` deterministic frame capture).
3. Master voiceover + SFX timeline to `-14.0 LUFS / -1.5 dBTP`:
   ```bash
   ./scripts/master_audio.sh --vo path/to/voiceover.wav --storyboard sample-project/storyboard.json --out out/master.wav
   ```
4. Render `1080×1920 @ 60fps` MP4:
   ```bash
   ./scripts/render.sh --storyboard sample-project/storyboard.json --audio out/master.wav --out out/final.mp4
   ```
5. Run full delivery QA against the final MP4:
   ```bash
   python3 scripts/qa_verify.py --project . --video out/final.mp4
   ```
