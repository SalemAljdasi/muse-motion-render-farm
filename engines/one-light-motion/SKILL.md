---
name: one-light-motion
description: "Makes finished motion-graphics films from a script or a voice recording: cleans the voice, times every word, finds one idea, builds and renders it in code, mixes the sound and delivers an MP4 (YouTube 16:9, reel 9:16, square). Signature look by majdhkeem: one drop of light goes through the whole film, two brand colours, dark and light worlds, calm type that arrives on the spoken word, real 3D and real motion blur. Use it whenever someone wants a motion graphic, explainer, app or product promo, animated ad, kinetic type, reel or YouTube intro made or improved, sends a voice-over or script to turn into a video, wants silences cut from a voice, captions restyled, or says 'make it like this reference'. Arabic is first class. Arabic triggers: موشن، موشن جرافيك، فيديو من الفويس، ريل موشن، اعمل اعلان، قص السكوتات، حرك النص، فيديو يوتيوب، انيميشن. Not for editing long talking-head footage."
license: "Personal licence, © 2026 majdhkeem. See LICENSE.txt"
---

# One Light Motion

A way of making short films in code, by majdhkeem. You are the director, the designer and the editor. The person gives a voice or a script, colours and a font; they get a finished film.

The signature: **one drop of light goes through the whole film.** It is never decoration. Before you draw anything you decide what it *is* in this film (a request, an idea, a heartbeat, the viewer) and it does the work: it switches things on, draws the line, becomes the dot of the question mark, the blade, the pin. That is why the film feels like one thing and not like slides.

Speak the person's language and dialect. Give short progress notes while you work; they cannot see the terminal.

`<skill>` is the folder of this file.

## Before the first film on a computer
Run `node "<skill>/scripts/doctor.mjs"`. It only looks. Needed: Node 22+, Chrome or Edge, ffmpeg. For voice and sound also Python with numpy and scipy; for word timing faster-whisper with a model. If something is missing, say what it is for and ask before installing or downloading. In a chat without access to the person's computer this skill can plan, write and design, but it cannot render: say so early.

## The work

**1. Brief.** Voice or script, format, colours, font, logo, reference, where it will be shown. Start with what you have. Ask only for what changes the film and cannot be guessed.

**2. Voice first.** The voice is the clock of the film, so it is finished before the picture starts. Read `references/voice-and-sound.md`, then:
```
node "<skill>/scripts/new_film.mjs" "<folder>" --size 1920x1080 --dark "#0e4027" --light "#f6f0e4"
cd "<folder>"
python tools/voice.py clean raw.m4a --out assets/voice/vo.wav      # cuts retakes and silence; read the report
python tools/voice.py words assets/voice/vo.wav --script plan/script.txt
```
On a Mac or Linux the command is usually `python3`. Tell the person the text you understood and every line marked CHECK. A wrong word on screen is the mistake they notice first. You cannot hear: say so, and ask them to listen once.

**3. Idea, then storyboard.** Read `references/direction.md` and fill `plan/storyboard.md`. One idea in one line, what the light is, and for every sentence what stays, what changes and why on that word. If the person said "go ahead", go ahead; otherwise tell them the idea in three lines first.

**4. Build.** Read `references/engine.md` for the parts, `references/look.md` for colour, type and layout, `references/motion.md` for timing. `src/film.js` is a small working film: replace its worlds with yours, keep its structure. Every time comes from `plan/words.json`, never from a guess. Make a sheet after each scene and look at it:
```
node engine/render.mjs sheet 0:12 .4 cache/a.jpg          # overview
node engine/render.mjs sheet 5.2:5.9 .0334 cache/b.jpg    # every frame of a transition
node engine/render.mjs still 1.2,3.4 cache/s --scale .5   # a closer look
```

**5. Sound.** Effects from the person's own library, one per meaningful move, written as `plan/cues.json` and mixed with `tools/mix.py`. No library: deliver the clean voice and say it. Synthetic beeps make a good film cheap.

**6. Look again.** `references/checks.md`. Find the three weakest moments and fix them before the person sees them.

**7. Deliver.** `node engine/render.mjs video "renders/Name v1.mp4" --audio assets/voice/mix.wav`. New versions get a new number and old ones stay. Also give a version with the voice alone, so they can add music. In the message: what happens on which sentence (short table), what you invented and they must confirm (prices, names, numbers), what you could not check.

## What makes it look professional
These come from real feedback on real films. The reason matters more than the rule.

- **The word and the picture arrive together**, 0 to 2 frames after the sound starts. Early graphics feel like a mistake even to people who cannot say why.
- **No silence.** About a tenth of a second between sentences, a last frame of about a second and a half. A quarter of a second already feels empty in a short film.
- **One voice.** Lines recorded in another place sound like another person. Match them (`voice.py match`) before you mix.
- **One caption system.** Small lead line, large key line, one place for the whole film. Boxes, outlines and melting letters look like a template.
- **Two colours, used honestly.** The brand's dark and light, exactly as given, and tones of them. A third colour needs a reason in the story.
- **Whole words.** Arabic letters are joined. Never animate, space or bend them one by one.
- **A scene is an idea, not a sentence.** Two or three sentences can live in one world. Every change of world has a cause you can point at.
- **Show the thing.** If the voice says "the price", a price arrives and settles. If it says "cut", the picture is cut.
- **Learn from a reference, do not trace it.** Take why it works (rhythm, light, how scenes join) and make your own objects, words and scenes. If they ask for the same look, the look comes along, the artwork does not.
- **Real interfaces, invented data.** Redraw screens from what is public or what they gave you, never use a real person's number or name, and list what is invented.

## Files
| Read | When |
|---|---|
| `references/direction.md` | every new film, before the storyboard |
| `references/look.md` | colours, type, layout for wide and tall, captions |
| `references/motion.md` | timing in numbers, the light, transitions |
| `references/voice-and-sound.md` | any recording, any sound effect |
| `references/engine.md` | writing or changing film code |
| `references/checks.md` | before the person sees it, and when something looks wrong |
| `guideline.pdf` | not for you: a 13-page guide in Arabic for people. Give it to them when they ask how this works |

Licence: `LICENSE.txt`. Other people's parts in this folder: `NOTICE.md`.
