# Nano Banana 3 — Layered Asset Prompt Library (Ultimate Arabic Motion Director)

Every prompt below is engineered to generate **clean, separable depth layers** (no baked-in text, consistent lighting direction, easy alpha masking/cutout) that plug straight into the skill's HTML/CSS/SVG/JS components.

## Global Rules Before Generating
- **Match Aspect Ratio to Canvas**: `9:16` (`1080×1920`) for full-frame plates (`background`, `midground`, `foreground`); `1:1` (`1024×1024`) for isolated `3D glossy icons`, `stickers`, and `props`; `4:5` (`864×1080`) for `Polaroid` and `archival cutout` inserts.
- **Lock Key Light Direction**: Top-left 45° soft key light across all layers in a single scene so shadows match during compositing.
- **Universal Negative Suffix**: Append to every prompt: `zero text, zero Arabic or English letters, zero watermarks, zero UI borders, sharp crisp edges, no motion blur`.

---

## Mode 1: Mirsat Editorial (`mirsat-editorial`)

| Layer | Slot / Component | Ratio | Nano Banana 3 Prompt |
| --- | --- | --- | --- |
| Background Plate | Scene Backdrop | `9:16` | Seamless warm off-white editorial studio paper backdrop `#F4F2EE`, ultra-subtle fine cotton fiber texture, gentle radial vignette from center to corners, soft neutral daylight, zero text, zero objects |
| Hero Cutout Prop | Foreground Anchor | `1:1` | Photorealistic brushed brass and clear borosilicate glass hourglass floating slightly above pure solid white `#FFFFFF` background for clean alpha cutout, fine teal sand mid-fall, crisp specular highlights, top-left soft key light, zero shadow on background, zero text |
| Secondary Flat-Lay | Midground Prop | `1:1` | Isolated overhead vintage 16mm cinema camera and silver metal film reel on pure solid white `#FFFFFF` background for clean cutout, matte black and brushed steel finish, sharp product photography, zero text |
| Polaroid Insert 01 | `ClotheslineStoryboard` | `4:5` | Moody high-contrast editorial portrait silhouette wearing a matte crimson VR visor, subtle dark charcoal rim lighting, shallow depth of field, cinematic still frame, zero text |
| Polaroid Insert 02 | `ClotheslineStoryboard` | `4:5` | Surreal minimalist red ceramic sculpture entangled with soft golden silk ribbon on deep obsidian backdrop, dramatic museum spotlight, fine art photography, zero text |
| Polaroid Insert 03 | `ClotheslineStoryboard` | `4:5` | Close-up studio shot of analog fountain pen nib hovering over warm cream paper with a single vivid orange-red ink drop, shallow depth of field, zero text |

---

## Mode 2: KEYED Dark Orbital (`keyed-dark-orbital`)

| Layer | Slot / Component | Ratio | Nano Banana 3 Prompt |
| --- | --- | --- | --- |
| Background Plate | Orbital Void | `9:16` | Deep matte charcoal gradient background `#232326` center fading to `#141414` and `#0E0E10` edges, ultra-subtle micro-grain, faint atmospheric glow at center, zero objects, zero text |
| 3D Glossy Emblem | `GlossyOrbitalBadge` | `1:1` | 3D rendered glossy coral-orange `#F2643B` rounded 10-point burst sculpture isolated on pure solid `#141414` dark background, translucent subsurface sheen, crisp white studio rim reflections, centered, zero text |
| 3D Obsidian Keycap | Secondary Badge | `1:1` | 3D matte obsidian-black rounded square button tilted 15 degrees, thin glowing coral-orange `#F2643B` edge rim light, embossed brushed silver geometric star on top, isolated on pure `#141414` background, zero text |
| 3D Chrome Digit/Prop | `PriceStrikeContrast` | `1:1` | 3D liquid chrome polished metallic chess knight or hourglass sculpture isolated on pure `#141414` dark background, sharp high-contrast studio reflections, dramatic coral rim light, zero text |
| Sparkle Accent | `StickerTapeLayer` | `1:1` | Pure crisp white glowing 4-point star flare centered on solid pure black `#000000` background for screen-blend compositing, razor-clean spikes, zero text |

---

## Mode 3: 2.5D Multi-Plane Camera Parallax (`parallax-25d`)

| Depth Plane | Speed Multiplier | Ratio | Nano Banana 3 Prompt |
| --- | --- | --- | --- |
| **BG Plate (`z=0`)** | `0.18×` | `9:16` | Sweeping overcast atmospheric mountain valley at dawn, distant misty peaks, muted slate-blue `#262B32` and faint crimson horizon haze, cinematic matte painting, wide empty sky in upper third for Arabic typography, zero foreground objects, zero text |
| **Midground (`z=1`)** | `0.55×` | `9:16` | Mid-distance historic stone archway and rolling ridges isolated with soft atmospheric mist bottom edge, muted charcoal and warm ochre tones, flat neutral mid-gray upper sky for easy alpha masking, zero text |
| **Subject Cutout (`z=2`)** | `1.00×` | `4:5` | Classical heroic oil-painting style figure in deep crimson cloak standing calmly in three-quarter pose, rich directional top-left key lighting, crisp hair and fabric edges isolated on pure flat neutral gray `#808080` studio backdrop for clean cutout, zero text |
| **Foreground (`z=3`)** | `1.45×` | `9:16` | Very dark out-of-focus foreground rock silhouettes and subtle overhanging branch along bottom and left frame edges only, large pure empty center, isolated on solid `#000000` black for masking, zero text |
| **Particle Overlay (`z=4`)** | `1.85×` | `9:16` | Sparse floating warm golden dust motes and tiny glowing red ember specks scattered evenly across pure solid `#000000` black background for `screen` blend mode overlay, soft depth-of-field bokeh dots, zero text |

---

## Mode 4: Earn.Edits Documentary Halftone (`earn-halftone`)

| Layer | Slot / Component | Ratio | Nano Banana 3 Prompt |
| --- | --- | --- | --- |
| Background Plate | Archival Dark Stage | `9:16` | Dark moody documentary backdrop `#0F1012` with faint slate vignette, dusty air haze near top center, zero objects, zero text |
| Archival Cutout | `NewspaperCutoutCard` | `4:5` | Aged 1950s broadsheet newspaper page cutout with monochrome halftone moon crater photograph, slightly yellowed `#EFE6D5` paper fibers, subtle creases and torn edges, isolated on pure solid `#000000` background, zero readable text |
| Volumetric Lamp Prop | `HalftoneSpotlightStage` | `1:1` | Vintage brushed metal industrial hanging ceiling lamp viewed straight-on from slight low angle, bright warm tungsten bulb glow underneath, isolated on pure solid `#000000` background for screen-blend compositing, zero text |
| Scientist Group Cutout | Midground Hero | `4:5` | Dramatic black-and-white 1950s archival style portrait of three researchers standing shoulder to shoulder, high-contrast film look, sharp shoulder/hair edges on solid pure `#FFFFFF` background for clean alpha cutout, zero text |
| Texture Overlay | Paper Grunge | `1:1` | Seamless aged archival cardstock texture with subtle warm stains, micro creases, and light fiber grain, flat even overhead lighting, zero text |

---

## Mode 5: v1_forge Clean Studio Depth (`v1-studio-depth`)

| Layer | Slot / Component | Ratio | Nano Banana 3 Prompt |
| --- | --- | --- | --- |
| Background Plate | Dotted Studio Canvas | `9:16` | Pure clean off-white seamless studio backdrop `#F7F5F2`, extremely subtle warm daylight gradient, zero objects, zero text |
| Foreground Subject Cutout | `DepthBehindSubjectTitle` | `4:5` | Clean modern studio portrait of a confident young creative director seated in a cognac leather armchair, neutral olive-gray shirt and dark trousers, soft even key lighting, razor-clean hair and shoulder silhouette on pure solid `#F7F5F2` backdrop for alpha masking behind giant headline text, zero text |
| Portfolio Card 01 | `sd-card` insert | `4:5` | Minimalist modern creative studio interior photograph, warm wood accents and moody desk lamp, clean architectural framing, zero text |
| Portfolio Card 02 | `sd-card` insert | `4:5` | Sleek dark-mode motion-editing desk setup with ultra-crisp monitor glow and brushed aluminum speakers, product photography, zero text |
| Portfolio Card 03 | `sd-card` insert | `4:5` | Dramatic editorial studio portrait with vivid crimson rim light on dark charcoal backdrop, crisp magazine photography, zero text |
