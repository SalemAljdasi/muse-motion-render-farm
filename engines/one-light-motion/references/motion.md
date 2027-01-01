# Motion in numbers

Seconds, for 30 frames per second. Starting points, not laws: the voice decides.

| move | time | curve |
|---|---|---|
| word arrives | .46, readable after .15 | `outExpo`, blurred → sharp, from behind its line |
| word leaves | .20 | `inQuad`/`inCubic`, a third of its height at most, so it does not touch the line above |
| card, window, pin | spring 1.8–2.4 swings/s, damp .5–.6 | `spring()` |
| something is hit | rings out in .5 | `kick()` on scale, position and rotation |
| camera to the next place | .4–.6 | `inOutCubic` |
| change of world | .3–.42 | see below |
| slow life (rings, cards, camera) | always | sine or linear, very small |

- Arrive fast, settle long. A hard stop looks dead.
- One main move at a time. Everything else is ten times slower.
- Cause before effect: the light lands, then the pill lights up, then it swings.
- Nothing stands still longer than about a second, except once, on purpose.
- Two characters can have two ways of moving. A machine moves in steps (`Math.floor(t * 12) / 12`), a person in curves. The viewer understands without being told.

## The light
`light({ keys, hide, blades, onLight })`, keys `[t, x, y, r, ease, arc]`, or a function instead of x, y to follow something.
- It stretches by itself when it is fast. Give it an arc (`.15` to `.25`); straight ways look like a cursor.
- It gets heavier before it falls: up a little, larger, then down with `inCubic` or `inQuad`.
- When it *becomes* something (an icon, a pin, a tick), shrink it to 1 px in .04 s on that spot and let the thing grow there in the same frame. Put the time in between into `hide`.
- As a blade: about .1 s to become a line, .1 s to fall. The cut happens when it passes the middle.
- Let it leave on one side and come back from another instead of flying across a word.

## Ways to the next world
| `go.` | says | use when |
|---|---|---|
| `into(rect)` | deeper, inside it | a screen, a window, a card is the next place |
| `zip` | stop, now quietly | a hard "but", a change from dark to light |
| `iris(point)` | it spreads from here | arrival, a button, a pulse |
| `fold(card)` | that was one step of many | the finished page becomes a card of the next world |
| `panel` + `grow` | he / I | two voices, two sides; later one side wins |
| `slice` | cut | the word is "cut", "divide", "half"; the frame heals |
| `part` | behind it was this | the answer to a question |

One or two kinds per film, each with a reason. The word belongs to the moment the new world opens, not .3 s later.
A match is worth more than an effect: the ring of the clock becomes the orbit, the card has the size of the page that folded into it.

## Motion blur
`blur(t)` gives the number of sub-frames. 4 when calm, 8–10 for moving cards, 14–20 for camera and light, 22–28 for a page that turns or a world that opens. If you see separate copies instead of a blur, there are too few. It costs render time, so raise it only where something is fast.

## Faster or slower afterwards
When the voice is cut again after the film exists, do not move times by hand. `voice.py pauses --out … --warp plan/warp.json` writes a map; with `warp: warp(map.knots)` every word keeps its picture and only the time between the sentences runs faster. `mix.py --warp` moves the sounds too.
