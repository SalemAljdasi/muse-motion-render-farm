# Before anybody sees it

## Look
1. Sheet of the whole film (`sheet 0:end .4`). Cover the captions with your hand: is the story still there? Does any frame look like a slide?
2. Every frame of every transition and of every place where one word follows another (`.0334` steps). This is where the mistakes are: two words on top of each other for three frames, a line that crosses a word, a card that jumps.
3. Stills at half size of the ten most important moments. Text at the edge? Something covered? A dark line, a dot, a seam that should not be there?
4. First frame and last frame side by side. Is that the way from the storyboard?
5. Write down the three weakest moments. Fix them. Once more.

## Measure
- Sound: loudness, true peak below -1.5 dB, sentences within 2 dB of each other, no pause longer than planned.
- Words: compare five words in `plan/words.json` with the frame in which they appear.
- File: size, frame rate, length, number of frames.

## Say
- What you invented: prices, names, numbers, places.
- What you redrew and from what.
- What you could not check: you did not hear it; other computers were not tested.
- What is missing and would make it better (logo, contact, music).

## When something is wrong
| you see | reason | do |
|---|---|---|
| separate copies instead of blur | too few sub-frames | raise `blur(t)` there |
| black dots or dashes in 3D | a negative number under `pow` in a shader | `max(x, 0.)` |
| the light draws a straight line across the frame | two keys in the wrong order, or its way during `hide` | sort the keys; the first key after a `hide` starts when it ends |
| old and new caption overlap | `out` too late, or it travels too far | leave .2 s before the next word |
| the frame jumps at the end of a transition | the last zoom is not 1 | the mask must end exactly at the size of the frame |
| everything on a card looks washed out | glow from the white card | less bloom, or `th` higher |
| bands in dark areas | 8-bit video | leave the grain on |
| text looks too high or low | another font | `FACES` is set? It measures the middle of the line |
| words come early | the speech model puts the pause into the word | `voice.py words` again, then `--set` |
| "Chrome did not start" | another path | set the `CHROME` variable |
| the render stops with a font name | file missing or wrong name | `FONTS` in `src/config.js` |
