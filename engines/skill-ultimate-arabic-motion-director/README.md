# skill-ultimate-arabic-motion-director

مهارة إخراج موشن جرافيك عربي متكاملة تدمج 5 أنماط بصرية احترافية في محرك HTML/CSS/SVG/JS واحد حتمي الإطارات، مع محرك **الكشيدة العربية المتحركة (Dynamic Arabic Kashida)** وهندسة صوت `two-pass loudnorm` بمعيار `-14.0 LUFS / -1.5 dBTP`.

A unified, compact Arabic RTL motion-graphics skill fusing 5 reference styles:
1. **Mirsat Editorial & Dynamic Arabic Kashida** (`mirsat-editorial`)
2. **KEYED Dark Orbital & Price Strike** (`keyed-dark-orbital`)
3. **2.5D Multi-Plane Camera Parallax** (`parallax-25d`)
4. **Earn.Edits Documentary Halftone & Newspaper Cutouts** (`earn-halftone`)
5. **v1_forge Clean Studio Depth-Behind-Subject** (`v1-studio-depth`)

## Quickstart (Local & Soso/Muse `soso-skills`)

```bash
# 1. Run QA checks (JSON schema, asset paths, RTL, zero placeholders, +x permissions)
python3 scripts/qa_verify.py

# 2. Render end-to-end demo MP4 (1080x1920, H.264/AAC, -14.0 LUFS)
bash scripts/render.sh sample-project/ultimate-showcase.json ultimate-motion-demo.mp4 ultimate_demo_vo.wav 30
```

## Replacing Bundled Procedural SFX with `Ihsan SFX` CC0

The 8 bundled files in `assets/sfx/` (`sub_hit.wav`, `whoosh_heavy.wav`, `paper_slap.wav`, `tape_rip.wav`, `ui_pop.wav`, `glitch_tick.wav`, `camera_shutter.wav`, `chime_reveal.wav`) are compact locally synthesized 48kHz stereo WAVs for instant offline portability. In Soso/Muse, simply drop matching filenames from your `Ihsan SFX` CC0 pack into `assets/sfx/` — no storyboard edits required.

## Requirements
- Chromium or Google Chrome (`/usr/bin/chromium` or `/usr/bin/google-chrome`)
- Python 3 with `websockets` (and optional `jsonschema` for strict validation)
- `ffmpeg` & `ffprobe` (with `libx264` and `loudnorm`)
