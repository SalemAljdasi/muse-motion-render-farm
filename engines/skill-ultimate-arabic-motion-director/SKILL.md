---
name: skill-ultimate-arabic-motion-director
description: Unified production-grade Arabic RTL motion-graphics director fusing 5 cinematic modes (Mirsat Editorial + Dynamic Arabic Kashida Stretch, KEYED Dark Orbital, 2.5D Multi-Plane Parallax, Earn.Edits Documentary Halftone, and v1_forge Clean Studio Depth) with deterministic Chromium CDP rendering and -14.0 LUFS audio mastering.
---

# Ultimate Arabic Motion Director — Master Constitution

Use this skill whenever producing vertical (`1080×1920`, `9:16`, `30–60fps`) Arabic motion-graphics reels, promos, explainers, editorial cuts, or agency showcases in code.

## 1. The 5 Visual Modes (Pick One or Fuse Across Scenes)

| Mode Key | Palette & Atmosphere | Signature Components | Best For |
| --- | --- | --- | --- |
| `mirsat-editorial` | Off-white `#F4F2EE`, orange-red `#F2542D`, tiny italic English accents | `KashidaStretchTitle`, `ClotheslineStoryboard`, `StickerTapeLayer` | Editorial hooks, agency reels, Arabic typography showcases |
| `keyed-dark-orbital` | Deep charcoal `#141414`, coral `#F2643B`, emerald `#22C55E` vs `#EF4444` strike | `GlossyOrbitalBadge`, `SelectionBoxReveal`, `PriceStrikeContrast` | Product offers, pricing contrasts, dark tech promos |
| `parallax-25d` | Atmospheric slate `#171A1E`, crimson `#D92B2B`, gold `#C99A5B` | `MultiPlaneParallaxScene`, `StickerTapeLayer` | Historical storytelling, epic reveals, depth-plane push-ins |
| `earn-halftone` | Dark `#0F1012`, halftone dot grid, overhead spotlight, amber `#F59E0B` | `HalftoneSpotlightStage`, `NewspaperCutoutCard`, `StickerTapeLayer` | Documentary explainers, archival facts, newsroom cutouts |
| `v1-studio-depth` | Studio dotted `#F7F5F2`, deep-red gradient `#9E1B1B→#6E0D0D` | `DepthBehindSubjectTitle`, `StickerTapeLayer` | Clean creator intros, behind-subject titles, card pops |

## 2. Dynamic Arabic Kashida (تمديد الكشيدة) Rules

`templates/components/KashidaStretchTitle.js` smoothly inserts Unicode tatweel (`ـ`, `U+0640`) synced to narration without breaking cursive Arabic letter connections:
- **Never** insert `ـ` after non-left-joining letters: `ا أ إ آ د ذ ر ز و ؤ ة ى ء`.
- **Never** split diacritics/harakat (`\u064B-\u065F`, `\u0670`) from their host consonant.
- Prefer placing the stretch near 55% through the word (e.g., `أعطينــــى`, `كبيــــر`, `فيديــــو`) with `maxTatweels` between `5` and `8`.
- Pair tatweel growth with a subtle `scaleX(1.0 → 1.045)` using curve `cubic-bezier(0.2, 0.9, 0.25, 1)` so motion stays silky at both 30fps and 60fps.

## 3. Strict Anti-AI-Slop Rules

1. **Connected RTL Shaping Always**: Set `<html lang="ar" dir="rtl">` and isolate Latin accents with `unicode-bidi: isolate; direction: ltr;`.
2. **Respect 9:16 Safe Zones**: Top `140px`, bottom `220px`, sides `72px` (`titleMaxWidth: 936px`). Never clip captions or stamps.
3. **One Focal Hierarchy per Beat**: Pair one hero element with at most one secondary prop/sticker per scene beat.
4. **No Fake Silence/Static Frames**: Every scene drives continuous micro-motion (parallax drift, orbital rotation, pendulum sway, or Kashida swell).
5. **Broadcast Audio Standard**: Always finish with two-pass FFmpeg `loudnorm` to `-14.0 LUFS` / `-1.5 dBTP` / `48kHz stereo`.
6. **Mandatory Visual QA**: Extract and inspect stills after rendering to verify Arabic ligatures, visible Kashida elongation, zero overlap, zero black frames, and exact A/V sync.

## 4. Compatibility with Soso / Muse & Skills 1–3

- **Browser Engine**: `scripts/cdp_render.py` uses pure Python + Chromium CDP (`websockets`) for zero-Playwright portability, and runs seamlessly inside `soso-skills` environments that already provide Chromium/Playwright.
- **Swap in Real `Ihsan SFX` CC0 Files**: Replace any of the 8 compact local procedural WAVs in `assets/sfx/` (`sub_hit.wav`, `whoosh_heavy.wav`, `paper_slap.wav`, `tape_rip.wav`, `ui_pop.wav`, `glitch_tick.wav`, `camera_shutter.wav`, `chime_reveal.wav`) with matching filenames from your `Ihsan SFX` CC0 library without editing any storyboard JSON.
- **Icons & Visuals**: Drop `Lucide SVG` icons into `assets/stickers/` or reference custom cutouts generated from `assets/prompts/nano-banana-3-prompts.md`.
- **Color Grading (`FreeVisuals LUTs`)**: Pass a `.cube` LUT via `-vf lut3d=path/to/look.cube` during final FFmpeg mux if matching an agency grade.
- **Voiceover TTS**: Pair with `ar-XA` `Charon` (authoritative/documentary) or `Leda` (youthful/energetic) voices.

## 5. Standard Execution Pipeline

```bash
# 1. Verify integrity, JSON schema, RTL, asset paths, and +x script bits
python3 scripts/qa_verify.py

# 2. Render live HTML/CSS/SVG/JS storyboard + two-pass loudnorm audio + MP4 mux
bash scripts/render.sh sample-project/ultimate-showcase.json ultimate-motion-demo.mp4 path/to/vo.wav 30
```
