# story.json: the storyboard Claude writes

One file per reel, in the reel folder next to `voice.wav` and `words.json`. `align.py` turns it into
`timeline.json` (absolute times); never write `timeline.json` by hand.

```json
{
  "meta": { "title": "...", "palette": "night", "kicker": "القلب السليم", "speaker": "د. أحمد العربي", "handle": "@account", "whoosh": true },
  "scenes": [
    {
      "id": "s1", "palette": "night",
      "transition": { "type": "iris", "dur": 0.7, "at": [540, 1100] },
      "camera": { "zoom": 0.05, "focus": [540, 1150] },
      "ambient": "stars",
      "beats": [
        { "text": "قال سلمان الفارسي", "style": "small" },
        { "text": "من أصلح *جوّانيّته*|أصلح الله *برّانيّته*", "stack": true, "dimPrev": false }
      ],
      "art": [
        { "type": "figure", "x": 540, "y": 1500, "s": 1.5, "at": 0.05,
          "do": [ { "at": "جوّانيّته", "pose": "pray", "dur": 0.8 }, { "at": "برّانيّته", "glow": 1, "color": "accent" } ] }
      ]
    }
  ]
}
```

## meta
`style`: `motion` (default) · `mix` · `podcast` (mix/podcast need `speaker.mp4` from speaker.py) ·
`capAccent` / `capAccent2` accent colours of captions over the video · `host` the host's name on the duo seam ·
`palette` default for scenes · `kicker` small topic label at the top of every scene (a scene can override or
set `"kicker": ""`) · `speaker` the speaker chip (always credit the scholar) · `handle` the account, tiny at
the bottom · `whoosh: false` turns off the transition whooshes · `safe: true` (use it on every new reel) keeps the layout clear of the Instagram UI: header at y 250, text from y 370, `low` at y 1280; keep the picture's people and key props between y 720 and 1480 (feet ≤ 1480, ground horizon ≈ y 1040) and out of the right column x > 940 below y 1000 - the bottom 420 px are floor only · `header: "corner"` puts the kicker at the top
right as a gold logotype and the speaker's name plain at the top left (the doll look).

## scene
| key | meaning |
|---|---|
| `palette` | sand, night, ink, midnight, dawn, olive, maroon, paper, rose (see style-guide.md); the doll look: dune, room, dusk, studio (see art-library.md). `colors` overrides single keys, e.g. `{"accent": "#E9A23B"}` |
| `transition` | how this scene comes in: `fade` (default), `zoom`, `blur`, `iris` (circle from `at`), `wipe` (diagonal sweep right→left), `rise` (arch from the bottom), `slide`, `flash` (white flash, for the climax), `cut`. `dur` 0.4-0.9 |
| `camera` | slow push over the whole scene: `zoom` (0.03 calm … 0.15 dramatic push into the subject), `focus` [x,y], `pan` (px, + = down), `panX` (px, + = travel right; use on `land` sets) |
| `ambient` | `stars`, `motes`, `dust`, `none` (default comes from the palette) |
| `start` | optional, force the scene start (seconds); normally it starts 0.3 s before its first spoken word |
| `sfx` | extra sounds: `[{"type": "chime", "at": "القلب"}]` |
| `speaker` | `false` hides the speaker chip in this scene |
| `layout` | mix/podcast: `speaker` (video + captions at y 1400), `motion` (full drawings, no video), `duo` (host on top, guest below, captions at y 1610; needs duo.mp4; at most once, where the host speaks). Default `speaker`. speaker → motion opens a lit iris over `layoutDur` (0.6-0.8 s) from the scene start; motion → speaker/duo closes it *before* the scene starts (align.py does this and makes that scene a cut). `split` (motion on top, video below) still works but is not used in mix |
| `layouts` | switches inside the scene, best between two pages: `[{"at": "b2-0.4", "mode": "motion", "dur": 0.8}]` (a page keeps the place and colours of the layout it started in, and fades if that layout goes) |

A scene lasts from its first word to the next scene's first word. Change scene when the *idea* changes
(4-10 s); inside a scene let the picture evolve with `do` actions on words.

## beats (the on-screen words)
- `text`: exactly the words the speaker says, in order (tashkeel welcome; spelling fixed; repetitions,
  fillers like «يعني، طيب، اه» may be left out — the aligner skips unsaid voice words). `|` starts a new line.
  `*word*` accent colour, `^word^` second accent (warnings: فسدت، السوء، الحرام). `*two words*` works.
- `style`: `speech` (default, 66 px bold sans), `soft`, `small` (38 px, dim: «قال رسول الله ﷺ»), `hadith`
  (naskh 100 px — Prophet's words and athar), `quran` (naskh 104 px), `big` (150 px — one climactic phrase).
  `size` overrides the px size.
- `pos`: `top` (default, under the kicker), `center` (y 860), `low` (y 1470, under the picture); `y` overrides.
- `stack: true` keeps the previous beat on screen and adds this one under it (previous dims to 38 %;
  `"dimPrev": false` keeps it bright). Without `stack` the old text blurs out as the new one starts.
- `cite`: small source under the block: «متفق عليه»، «رواه مسلم (٢٧٤٩)», «الأحزاب: ٣٥».
- `say: false` + `at`: text that is not spoken (a label «قال رسول الله ﷺ», an ending «شاركها لمن تحب»);
  its words appear from `at` with a 0.09 s stagger.

Keep each page ≤ 3 lines and ≤ 14 words; `render.js` warns when a page runs into the picture.

## anchors (every `at`, `out`, and `do[].at`)
| form | means |
|---|---|
| `"start"`, `"end"`, `"end-0.5"` | the scene's start / end |
| `1.2` (number) | seconds after the scene start |
| `"القلب"`, `"القلب+0.3"`, `"القلب-0.2"` | the moment that word of *this scene's text* is spoken (exact word first, then without و/ف/ال, then any word containing it) |
| `"الجسد#2"` | the 2nd occurrence |
| `"b2"`, `"b2.end"` | start / end of the scene's 2nd beat |
| `"@12.5"` | absolute reel time |

## art elements
Common keys: `type`, `x`, `y`, `s` (scale), `o` (opacity), `rot` (deg), `color` (palette key: ink, soft,
accent, accent2, light, or a hex), `glow` (0-2), `at`, `enter` (`draw` line-on · `fade` · `pop` · `rise` ·
`grow` · `blur` · `walk` (figure walks in from `from` x) · `none`), `enterDur`, `out` + `exit`
(`fade` · `undraw` · `shrink`), `react` (glow follows the voice loudness, e.g. 0.6), `sfx` (sound at `at`),
`over: true` (mix/podcast: drawn above the video, not clipped to the motion panel — chips, ✓, a heart, rays),
`path` + `p` (move along a curve: `"path": [[x0,y0],[cx,cy],[x1,y1]]`, animate `p` 0→1).

`do`: a list of actions `{ "at": anchor, "dur": 0.6, "ease": "inOut|out|in|lin|back", ...targets }`.
Any number tweens (x, y, s, o, glow, fill, tilt, p, open, stains, clean, crack, beat, grow …), `pose` blends
between poses, `color` blends hex→hex (palette names switch half-way), any other value switches half-way.
An action can carry `"sfx": "pop"`.

Sound effects: `whoosh` (automatic on scene changes), `chime` (the climax word), `swell` (low warm rise),
`pop` (a small item appearing), `heartbeat`.

## figure poses
`stand, walk, sad, bow, proud, lookup, dua, pray (hands on chest), armsup, point, reach, give, think, trip,
fallen, kneel, kneeldua, sujood, ruku, sit, open (arms and legs open — "the whole body")`.
A figure walks automatically (legs + arms swing, faces the direction) whenever its `x` is animated.
Other figure keys: `dir` (1 faces right, -1 left), `face` (`calm|smile|sad|closed|peace`), `head` (`fill|ring`),
`w` stroke width, `lift` (px off the ground), `shadow` 0-1.

Geometry of a standing figure, ground at `y`: height ≈ 300·s; hip ≈ y − 142·s; chest ≈ y − 205·s;
head centre ≈ y − 280·s (s = 1). Use this to place a heart in the chest or an orb in a hand.
