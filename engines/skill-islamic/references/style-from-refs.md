# A style from 3 reference videos

The user sends up to 3 videos whose style they like (any video link: Instagram, TikTok, YouTube, YouTube Shorts,
X, Facebook, or a video file) with the voice or the video to work on. A horizontal video is fine. Make the new reel **close to that style, not a copy**: the same feel, but your own drawings and
your own layout.

## 1. Study the references
```
python scripts/refs.py "<link1>" "<link2>" "<link3>" --project <workspace>/projects/<name>
```
- If Instagram refuses, add `--cookies-from-browser chrome` (or `edge`, `firefox`).
- If it still fails, ask the user to download the video and send the file.

Open every `refs/refN_sheet.jpg` and look at it. The printed numbers help: the 6 main colours, the brightness,
and the hard cuts per 10 s (0 means only fades).

## 2. Write `projects/<name>/style.md` (10 lines at most)
1. **Background:** dark or light, flat or gradient, its texture (paper, chalk, grain).
2. **Palette:** 5 hex colours, taken from the printed colours: bg1, bg2, ink, accent, accent2.
3. **Drawing:** line figures, flat shapes, dolls, only words (kinetic type), or one metaphor.
4. **Text:** where it sits, its size, the font feel (naskh, ruqaa, modern sans), and how a word is highlighted.
5. **Motion:** what changes on the stressed word (glow, grow, fly in, strike), and the speed of the cuts.
6. **Transitions:** fade, wipe, zoom or a hard cut.
7. **Ending:** an ayah or hadith card, a logo, or a held image.
8. **Shared idea:** one line on what the three references have in common. That line is the style.

Tell the user the style in one line, then make the reel. Don't wait for an answer.

## 3. Map it to the engine
- **Colours.** Pick the nearest base palette (`story-format.md`), then override it in every scene with
  `"colors": {"bg1": "#..", "bg2": "#..", "ink": "#..", "accent": "#..", "accent2": "#..", "light": "#.."}`.
  Keep the text contrast at 4.5:1 or more.
- **Look.**
  - Line figures: `figure` with the ink, night, midnight or paper palettes.
  - Dolls: the doll palettes.
  - Words only: `bigword`, `chip`, `card`, `mark`, `badge`.
  - One metaphor: a single scene with `do` tweens.
- **Font feel.** `quran` / `hadith` styles use Amiri. Big, soft or modern words use the speech, `big` or `soft` styles.
- **Speed.** Short scenes (3–5 s) when the references cut fast, long scenes (6–10 s) when they are calm.

## Rules
- Never copy a reference's logo, handle, watermark, characters, or exact frames. Never cut their footage into the
  reel. The references are for inspiration only.
- Keep `refs/` local and never publish it.
- Keep `style.md` in the project and reuse it for every reel of the same batch.
- With no references, use the 7 built-in looks in `inspiration.md`.
