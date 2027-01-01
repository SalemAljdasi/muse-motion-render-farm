# Multi-Plane Compositing & Layer Alignment Guide

How to assemble Nano Banana 3 generated assets, local SVG stickers, PNG overlays, and Arabic RTL typography inside `skill-ultimate-arabic-motion-director` without clipping, muddied shadows, or broken Arabic shaping.

## 1. Master Z-Index Stack (`1080×1920`)

| Z-Index | Layer | Blend Mode | Source / Component |
| --- | --- | --- | --- |
| `0` | Mode Background Plate | `normal` | CSS mode gradient / `#F4F2EE` / `#141414` / `#F7F5F2` |
| `5` | Background Depth Plane (`px-bg`) | `normal` | `MultiPlaneParallaxScene` (`0.18×` drift) |
| `8` | Orbital Rings / Halftone Grid | `normal` / `soft-light` | `GlossyOrbitalBadge` / `HalftoneSpotlightStage` |
| `10` | Midground Depth Plane (`px-mid`) | `normal` | `MultiPlaneParallaxScene` (`0.55×` drift) |
| `12` | Volumetric Overhead Spotlight | `screen` | `assets/overlays/spotlight_cone.svg` |
| `15` | Giant Behind-Subject Typography | `normal` | `DepthBehindSubjectTitle` (`.sd-giant`) |
| `20` | Foreground Subject Cutout (`alpha`) | `normal` | `.sd-subject` (transparent PNG or silhouette SVG) |
| `22` | Polaroid Clothesline / Newspaper Card | `normal` | `ClotheslineStoryboard` / `NewspaperCutoutCard` |
| `25` | Hero Arabic Typography & Kashida | `normal` | `KashidaStretchTitle` (`.cmp-kashida-title`) |
| `30` | Selection Box / Price Contrast | `normal` | `SelectionBoxReveal` / `PriceStrikeContrast` |
| `40` | Vector Stickers & Tape | `normal` | `StickerTapeLayer` (`assets/stickers/*.svg`) |
| `88` | Whip/Glitch Transition Flash | `normal` | `#transition-flash` |
| `90` | Film Grain Texture Overlay | `overlay` | `assets/overlays/film_grain.png` (`opacity: 0.22`) |
| `95` | Top Safe-Zone Progress Rail | `normal` | `#progress-rail` (`top: 48px`) |

## 2. Alpha Cutout & Edge-Blending Checklist
- **White-background cutouts**: Remove `#FFFFFF` with `1–2px` inner feather/defringe so zero bright halo shows on dark modes (`keyed-dark-orbital`, `earn-halftone`, `parallax-25d`).
- **Black-background FX layers** (sparkles, spotlight lamp, floating embers): Composite directly using CSS `mix-blend-mode: screen;` — zero masking required.
- **Contact Shadows**: Anchor grounded objects with soft multi-stop shadows (`0 28px 42px rgba(0,0,0,0.18)` on light studio modes, `0 20px 60px rgba(242,100,59,0.45)` glow on dark orbital mode).

## 3. Dynamic Arabic Kashida & Bidi Rules During Compositing
1. **Always keep `<html lang="ar" dir="rtl">`** and isolate embedded Latin words or negative numbers (`-14 LUFS`, `$75`) with `dir="ltr"` + `unicode-bidi: isolate;` so minus signs and punctuation never flip.
2. **Descender & Hamza Breathing Room**: For giant display Arabic headlines (`font-size >= 180px`) using `background-clip: text`, set `line-height: 1.45–1.50` and add bottom padding (`36–44px`) so `إ` hamza and descending letters (`ع`, `ح`, `ج`, `ي`, `ر`, `و`) are never clipped.
3. **Kashida Safety**: Only stretch via `KashidaStretchTitle.js` (which blocks tatweels after `ا أ إ آ د ذ ر ز و ؤ ة ى ء`). Never apply `letter-spacing` to connected Arabic text (CSS `letter-spacing` breaks Arabic cursive joins in Chromium!).

## 4. Safe Zones & Visual Balance (`1080×1920`)
- **Top Safe Margin**: `140px` (clears progress rail + Reels/TikTok top UI).
- **Bottom Safe Margin**: `220px` (clears platform captions & action icons).
- **Side Safe Margin**: `72px` left/right (`titleMaxWidth: 936px`).
- **RTL Reading Flow**: Sequence numbered cards/steps strictly **right → left** (`01` at `right: 62px`, `02` at `right: 400px`, `03` at `right: 738px`).
