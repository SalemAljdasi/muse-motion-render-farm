# Art library and metaphors

Canvas is 1080x1920. Text zone ends ≈ y 700 (with 2-3 lines); put the picture between y 760 and 1600,
ground lines around y 1480-1560.

## Elements (type → key params)

| type | params | good for |
|---|---|---|
| `figure` | pose, dir, face, head, glow, color, w, lift | the person, the self (accent colour), others (soft) |
| `crowd` | n, gap, s, pose, color | people, the ummah, "the limbs" |
| `ground` | y, style `line\|plain\|hill`, h, fill | every grounded scene |
| `heart` | size, fill 0-1, glow, beat 0-1, stains 0-1, clean 0-1, crack 0-1, outline `ink\|accent` | القلب, its health, sins (stains), repentance (clean), hardness (crack) |
| `door` | w, h, glow, open 0-1, beam ±1 | tawbah, Jannah, the akhira, hope, "the door is open" |
| `moon` / `sun` / `stars` | r, glow / rays, spin / count, area | night prayer, time, dunya |
| `rays` | x, y, angle, spread (360 = burst), count, len, intensity, soft | mercy from above, guidance, the climax |
| `hands` | s, glow | dua |
| `mat` | w | salah |
| `stairs` | steps, sw, sh, dir, top | striving, levels of Jannah, step by step |
| `pillar` | w, h (animate h) | arrogance (self on a pedestal), status |
| `cloud`, `rain`, `drops` | area, count, speed | worry, trials, mercy, purification, tears |
| `bird` | flap, carry | tawakkul (leaves empty, returns full); move with path+p |
| `trail` / `arrow` | pts, style `dots\|dash\|line`, lw, arrow | a path of life, flow from the heart to the limbs, control strings |
| `orb` | r, glow; path+p | light, a good deed, the heart's light moving |
| `card` | text, size, rot, font `naskh\|sans` | names and attributes (حيّ، كريم), worries (همومنا), labels |
| `chip` | text, solid | «رواه مسلم», «باب التوبة مفتوح» |
| `label` | text, size, color, glow, font | a word in the picture (الدنيا / الآخرة) |
| `bigword` | text, size, disc, font | the one climactic concept (الكِبْر, الوهّاب) |
| `ring` | r, count, period, dot | a pulse: heartbeat, a call, impact |
| `particles` | area, count, color, speed, size, dir `up\|down\|float` | light motes, dust, embers |
| `tree` | h, grow 0-1, leaves 0-1, seed | good deeds growing, sadaqah, patience |
| `balance` | w, tilt -1..1, left, right | the Mizan, judgement, weighing |
| `lantern` | len, glow, sway | guidance, Ramadan, night |
| `mosque` | s, glow | masjid, community, salah |
| `book` | w, open, glow | the Qur'an, knowledge |
| `chain` | len, links, broken 0-1 | attachment to dunya, sins that bind, freedom |
| `hourglass` | h, p 0-1 | time running out, death, the end of life |
| `house` | w, glow | family, home, rizq |
| `badge` | kind `check\|cross`, big | right / wrong, do / don't |
| `bubble` | w, h, lines | speech, gossip, dhikr |
| `eye` | w | Allah sees, muraqabah, ihsan |
| `crown` | w | the heart is the king, dominion, pride |
| `mirror` | w, h, s, stains, clean, warp 0-1 (concave, enlarges), reflect 0-1, glow | self-knowledge, the advising friend («المؤمن مرآة أخيه»), seeing one's faults |
| `jar` | w, h, s, text (label), inside 0-1, lid 0-1, insideColor | something kept unchanged: «مادة حافظة», bottled habits |
| `mask` | r, s, rot; animate y/rot/o to pull it off | hidden faces, hypocrisy, «تنزع أقنعتنا»; place over a figure's head (head ≈ y − 280·s) |
| `floor` | style `dunes\|room\|plaza\|spot\|land`, y (horizon), hills, stones, seed, win [x,y] + ww/wh (room window), x/r/beam (spot) | a 3D-looking set, drawn first: desert, a room with a door, a street at dusk, a lone figure in a pool of light |
| `block` | w, h, dz (depth), color, glow; animate h | solid 3D boxes: steps (3 blocks rising), a pedestal, a bed, a crate |

## The doll look (3D wooden mannequins, like the «وقفة» reels)
The palettes `dune` (sand, daylight), `room` (warm interior), `dusk` (purple sky, terracotta floor) and `studio`
(dark, spotlight) draw every `figure` and `crowd` as a shaded wooden doll with ball joints and a cast shadow
(`"look": "doll"` on one figure does the same in any palette). Build each scene on a `floor` set, figures large
(s 1.2-1.5, feet at y 1500-1600), one prop at most (a `door`, `block`s, a `book`, a `bubble`). Pair it with
`"meta": {"header": "corner"}`: the kicker becomes a small gold logotype at the top right and the speaker's name
sits plain at the top left; end on `studio` with the last lines stacked in the centre.
A doll can wear a long dress and a hijab: `"robe": "#5B3A5E", "scarf": "#2E2638"` (a mother, a grandmother); a child is
a plain doll at s 0.8-0.9. Props for a lived-in room: `chair` (x, y on the floor, s, dir, `shawl` colour, glow — an
empty chair says "she is gone"), `photo` (a framed portrait, `ribbon: true` for mourning, glow), `cup` (a tea glass,
`steam` 0-1: tween it to 0 when someone leaves). A soul or memory leaving: animate the doll's `o` to 0 with `glow`
and rising `particles`. Scenes need no beats: give each one a `start` and anchor actions to `"@seconds"`.
Loss and faith sets: `masjid` (x, y base, s, glow windows, color, dome), `bier` (a janazah under a green cloth; put it on
four `carry`-pose dolls at shoulder height ≈ y − 240·s and move them all with the same x tween), `grave` (x, y, s, w,
`wet`, `plant`, glow; small ones at s 0.4 make a cemetery), `rug` (prayer rug on the floor, dir = qibla side) with a doll
going `pray → ruku → sujood → kneel`, `rahl` (Qur'an stand with an open mushaf, glow) with the doll in pose `read`.
Captions of your own words: `say: false` beats with `"at": "@seconds"`, `pos: top, y: 300` (inside the Instagram safe
zone); on light palettes override `colors.accent` to a darker tone so the gold word stays readable.

## The storyteller look (one narrator in an old city at dusk, gold medallions)
Palettes `crimson` (rose dusk), `crimsonNight` (tension) and `amber` (the landing). Every scene repeats the same
backdrop with `"enter": "none"`: a full `moon` (`full: true`, x 850 y 660), a `city` (y 1500, same `seed`), and one
`man` at x 540 y 1495 who tells the story with poses (`stand, point, pointR, explain, think, armsup, one, dua, chest,
give, sad`). Start each scene's `man` in the pose the previous scene ended in, so the fade does not ghost. The story's
people and objects are `medal`s (r 90 above the head at y 815; r 76 at the sides, x 215 / 865, y 1090) with an
`icon`: person, door, coins, coin, bag, horse, market, hourglass, scroll, shield, crescent, scale, hand, dua, key,
clock, sprout, house, mosque, bird, rain, heart, book, lock, sun, star, check, cross, eye, tree (or `text` for a
number). `mark` (`kind` `?`, `!`, `...`) pops beside the head (x 655, y 940). Props on the floor: `coins` (w),
`goldhill` (w, h, n), `fire` (w, h). Never draw the Prophet ﷺ or a companion as the `man`: he is the narrator;
named people appear only as words or a `person` medal.
meta: `"textStyle": "chunk", "textY": 470, "reflect": 1500, "frame": true`. Write 1-4 spoken words per beat and
mark one word `*…*`: it turns into big gold ruqaa calligraphy with a swash (`^…^` = red-gold). Everything stays
inside the Instagram safe zone: text y 370-570, medals x ≥ 140 and ≤ 940, the bottom 400 px only floor.

## Journeys (the doll look in open country: one hero who travels from place to place)
`floor` style `land`: far mountains (`mtn` height), rolling ground, optional `path: true` (a road from the viewer to the
horizon: `vx` horizon x, `px` near x, `pw` width, `bend`), `trees` n (round 3D trees), or `water: true` (+ `sea` px) for a
calm sea and a shore. It is drawn wide (x −320…1400), so `camera.panX` (px, + = the view travels right) gives a slow
travelling shot. Palettes: `meadow` (green day), `sea` (teal shore), `blossom` (pink dawn), `forest` (deep green evening),
`moonlit` (blue night, stars) — vary them scene to scene; a filled sun is an `orb` (r 56, color #FFF4D2, glow 1).
Props: `car` (dir, color, `driver`, `lights`; wheels turn as x moves; a road is a `block` w 2200 h 8 dz 170 skew 0),
`signal` (traffic light, `state` red/amber/green), `well` (`water` 0-1, `glow`, `frame` true = wooden frame + bucket),
`building` (w, h, dz, color, `sign` text, `win` [cols, rows], `lit` 0-1, `flag`; `gold` 0-1 = a jeweller's window,
`shut` 0-1 lowers its shutter), `ptree` (one round tree, `grow` 0→1 with ease `back` = a tree springing up, `fruit`).
Story grammar: the hero leaves a scene by walking off one edge (`x` 1180 or −150) and the next scene starts with him
walking in from the other side; calm transitions only (fade 0.6-1.0, blur, slide), `whoosh: false`, render `--no-sfx`.
A crown on a ruler: `crown` w 74 at the head top (≈ y − 300·s). Doll poses only: stand, walk, sad, bow, proud, lookup,
dua, pray, armsup, point, reach, give, think, trip, fallen, kneel, kneeldua, sujood, ruku, sit, open, carry, read.

## Metaphors that read in under a second

| idea | picture |
|---|---|
| heart sound / sick | heart `fill` + `glow` vs `stains` + `crack`; `clean` 0→1 to show tawbah washing it |
| inner shapes outer | heart in the chest of an `open` figure, dotted `trail`s + `orb`s flow to hands and feet, then the figure turns accent |
| arrogance | self `proud` on a growing `pillar`, others shrink (`s` → .5); humility: others grow, self bows |
| tawbah | figure `trip`s again and again, the `door` stays lit; at the promise it opens (`open` 1) |
| rizq / tawakkul | `bird` leaves the nest empty (path arc), returns with `carry`; a ray from above onto the house |
| dua | `kneeldua` figure or `hands`, `particles` rising, `rays` answering from above |
| company | two figures side by side; good friend `accent`, bad friend `accent2` with a red `ring` |
| dunya vs akhira | `sun` + label left, glowing `door` right, the figure walks between them |
| hisab | `balance` tilts as a heart/orb drops on a pan (+ `swell`) |
| attachment | `chain` between the figure and a `house`/`orb`, `broken` 0→1 on «تحرّر» |
| time | `hourglass` running, `sun` → `moon` scene change |
| small but mighty | a tiny glowing heart inside a large dim figure, `ring` pulses, `camera.zoom` 0.14 |
| ruler and soldiers | heart above + `crown`, `trail` strings to a row of figures that `bow` |

## Motion rules
- Something moves on almost every stressed word: a pose change, a glow, a pop, a ring.
- Entrances 0.4-0.9 s, eased; nothing pops without easing except deliberate `pop` with a `pop` sound.
- One hero per scene; the rest is quiet (soft colour, low opacity).
- Climax = biggest light: `rays` + `glow` 1.5 + `chime`, ideally on the key word itself.
