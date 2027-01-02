# Style guide: what the reference reels do

Learned from 7 high-performing Arabic reels (Oct 2026): hikma.visuals (الكبر, 168k likes),
ibrah.n73 (الرزق والتوكل), abd17.o (أثر الصحبة، التوبة), mohammedfadaaq (وحسبي أنك الله, 92k likes),
mohame_d._.a_mine (الصديق الصالح), tab.takhayal (الرزق مكتوب). 17-95 s each, 1080x1920, 30 fps.

## The one idea behind all of them

The voice says it, the screen **shows the meaning as a picture** at the same moment.
Never a talking head, never stock footage. A tiny symbolic world (stick figures, a door, a moon,
a heart) acts out each sentence, and the words appear on top as they are spoken.

## Layout (1080x1920)

| zone | y (px) | what goes there |
|---|---|---|
| top safe | 0-150 | empty (platform UI) or a tiny handle / logo |
| kicker | 170-230 | a small topic label between two thin lines with dots: `• ——— التوبة ——— •`; under it an optional speaker chip `🎙 د. فلان` |
| text | 250-700 | the spoken words, 1-4 lines, centred, right-to-left |
| art | 720-1500 | the illustration, standing on a ground line around y 1400-1500 |
| caption chip | 1520-1600 | optional small pill: `رواه مسلم`, `كلنا نتعثر`, `باب التوبة مفتوح` |
| bottom safe | 1650-1920 | empty, or handle text tiny and low-contrast |

## Text rules

- Words appear **on the word**: each word fades in, rises ~16 px and un-blurs in about 0.25 s, starting
  exactly when it is spoken. Never a whole sentence at once (the hadith card is the only exception,
  and even there it reveals line by line).
- 1-2 key words per sentence get the accent colour (and a soft glow on dark themes). Choose the word
  that carries the meaning: عملقت / قزمًا, رزقك, يتوب, السوء, الوهّاب. Never accent filler.
- Max ~4 lines visible. When a new sentence starts, the old lines either clear (most common, quick
  fade + blur out) or dim to 35 % and stay above (used in hadith build-ups).
- Fonts: a geometric bold sans for speech (Alexandria / Cairo style, 56-72 px), a naskh for Qur'an and
  hadith wording (Sakkal Majalla / Traditional Arabic style, 64-80 px), with tashkeel kept.
- A huge single word (120-200 px) in a glowing circle for the climax concept: الكِبْر, الوهّاب.
- The source citation is small (26-30 px) and dim under the quote: `رواه مسلم (٢٧٤٩)`.

## Picture rules

- **One metaphor per sentence**, literal and instant to read in under a second:
  arrogance = I grow, others shrink; tawakkul = a bird leaves the nest empty and comes back full;
  tawbah = a door of light that stays open while the figure keeps tripping; bad company = a red
  figure next to a white one; rizq = a hand / a ray from above; dua = raised hands with a glow.
- Stick figures, 3-6 px strokes, round heads; poses carry emotion (head down = sad, sujood, raised
  hands, walking toward light). The "self" figure gets the accent colour, others are neutral.
- Few elements on screen (1-5). Big negative space. Shadows are soft ellipses under feet.
- Everything moves a little all the time: breathing figures, twinkling stars, drifting particles,
  slow camera push (2-4 % over a scene). Nothing is ever frozen.
- Moves are eased (ease-out for entrances, ease-in-out for moves, small overshoot for pops).
  Lines draw themselves on (stroke reveal) instead of popping in.

## Colour

Each reel has one palette, 2-3 base colours + 1 accent. The background colour shifts with the act
of the story (problem → evidence → solution → call to action), always by a smooth tween or a wipe.

| palette | bg | ink | accent | mood / use |
|---|---|---|---|---|
| sand | #EFE8DA | #1F2A30 | #1E7A78 teal, #E0624A coral | moral lessons, daylight, people |
| night | #0F2A33 → #08161C | #F3EBDD | #F2C14E gold | tawbah, dua, night prayer, hope |
| ink | #1E1C1A | #EDE4D3 | #C9A86A gold | intimate dhikr, sujood, quiet awe |
| olive | #3F4A2C | #F1E3C3 | #E7B04B | reflection, nature, rizq |
| maroon | #6E2A1B | #F3E2C3 | #F2C14E | hadith quotes |
| paper | #ECE5D3 | #2B2622 | #C8553D | line-art "sketch" lessons |
| rose | #F4E1D6 | #2A1F1C | #E06C4C | warnings, contrast scenes |

## Rhythm

- A new picture beat every 2-5 s (on sentence or clause boundaries); a full scene change every
  4-10 s. 17-60 s total is the sweet spot; 90 s only for very strong audio.
- First 1.5 s: the hook is already on screen and something is already moving.
- The climax gets the biggest visual (light rays, the glowing word, the door opening).
- Ending: a calm hold of 1-2 s on the final image (or a handle card), so the loop feels finished.

## Sound

The voice is everything: clean it (high-pass, light de-noise, -14 LUFS). No music by default
(many viewers of this niche avoid it). Optional soft whoosh on scene changes and a soft chime on
the climax, both low (-24 to -30 dB under the voice).

## What makes them perform

1. The voice is a known scholar or a hadith with a strong emotional line.
2. The visual metaphor is instantly readable, and it *changes on the word*.
3. One clear idea per reel, ending on hope or a call to act (share with someone who needs it).
