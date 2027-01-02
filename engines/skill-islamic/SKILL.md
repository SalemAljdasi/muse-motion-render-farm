---
name: skill-islamic
description: "Autonomous Islamic cinema engine using real human voices (fetch.py YouTube search + EveryAyah 10 reciters), audio purity verification, zero music, and symbolic 3D/editorial visuals. Use when the user asks for: فيديو إسلامي، آية قرآنية، موعظة، خطبة، حديث، ذكر، تذكير ديني، Quran, Islamic reel. Do NOT use for music-scored videos, commercial ads, or general news documentaries."
---

# skill-islamic (SADAQAH-JARIYAH-v2 — Free Open Islamic Video Suite)

> **MANDATORY AUDIO & INTEGRITY RULES (READ FIRST — FOR MUSE & ALL AI AGENTS):**
> 1. **REAL HUMAN AUDIO FIRST — NO AI TTS BY DEFAULT:** Always use a real human voice: a lecture/khutbah/maw'iza/istighfar clip downloaded via `scripts/fetch.py` (direct link **or** `--search "query"` on YouTube), OR a real Qur'an reciter via `scripts/fetch.py --ayah S:A-B --reciter <id>`. **Never generate AI TTS audio unless the user explicitly asks for TTS.**
> 2. **ZERO-MUSIC PURITY GATE:** Always run `python3 scripts/check_audio_purity.py <audio>` on downloaded clips before using them. If flagged `WARN_POSSIBLE_MUSIC_OR_HEAVY_BED` or `HIGH_RISK_MUSIC`, pick a cleaner pure-voice source. Layer only quiet real nature beds from `assets/audio/` — **no music, drums, or beats**.
> 3. **DIVERSE FORMATS & AUTHENTICITY:** Read `references/audio-sources-and-formats.md` and `references/spiritual-cinema-3d-look.md`. Match templates/props/fonts to the idea itself (`motion`, `ayah_recitation`, `dhikr`, `mix`, `podcast`, `ibrah_minimal`). Only authentic Qur'an ayat (with surah & ayah number) and verified hadith (with source). Never depict Prophet ﷺ, prophets, companions, angels, or Divine attributes.
> 4. **MANDATORY QA BEFORE DELIVERY:** Run `qa-and-audio/scripts/master_audio.py` and `qa-and-audio/scripts/qa_verify.py` and report real metrics honestly.
> 5. **OPEN SADAQAH JARIYAH LICENSE:** Free to use, adapt, and share for beneficial Islamic content (`LICENSE_SADAQAH_JARIYAH.md`).


A long video or a voice comes in; the strongest moments come out as reels, in the style the user picks:
**motion** (a small symbolic world acts out each sentence), **mix** (the speaker's face ↔ full motion) or
**podcast** (the speaker's face with captions). In every style the words appear as they are spoken. The user
can ask for a different style per reel ("2 mix and 1 podcast").

Claude is the director (which moment, which metaphor, what moves on which word); the
scripts do the repeatable work (download, cut, transcribe, align every word, render, mix).

Answer in the user's language and dialect, short and plain. Never publish anything.

**Be the director without being asked.** For a voice or a long video, pick the look yourself: from the
user's reference links if they sent any (`references/style-from-refs.md`), otherwise from
`references/inspiration.md`, which covers seven built-in looks and says which content suits each. Say your choice
in one line and make the reel; don't wait for approval of the look. Vary the look across a batch.
**Dhikr mode:** when the user sends only a dhikr phrase («سبحان الله», «أستغفر الله»…), run
`scripts/dhikr.js`. It makes a misbaha counter reel whose world grows with every count, built on the dhikr's
authentic virtue. See `references/dhikr.md`.

Read once per session before directing: `references/style-guide.md` (what the reference reels do).
While writing a storyboard keep open: `references/story-format.md` and `references/art-library.md`.
When picking moments from a long source: `references/choosing-moments.md`.

All commands run from this skill folder (`python` on Windows, `python3` elsewhere). Each job lives in
`<workspace>/projects/<name>/` (workspace = the user's current folder, not the skill folder): `source/`,
`work/`, `reel01/`, `reel02/`… Pass that project path as an absolute path to every script.

**Content rules.** Put on screen only authentic ayat and hadith, quoted exactly, with their source. Never draw
the Prophet ﷺ, the prophets or the companions; write their names on cards instead. If a word in the audio is
unclear, don't put it on screen.

## 0. Check the machine (first time only, or when the user asks to install the requirements)
The user may be new: say in one line what is missing and its size (all of it together is about 3.5 GB, most of
it the Whisper model), then install it.
Check each and install only what is missing, telling the user what and how big before each download:
Node.js ≥ 18 (~30 MB); ffmpeg with libass (~100 MB; winget `Gyan.FFmpeg` / brew `ffmpeg`); Python ≥ 3.10 with
`pip install faster-whisper numpy opencv-python yt-dlp` (~250 MB); the Whisper model `large-v3` downloads on the
first transcription (~3 GB, once); in this folder `npm install` (Playwright 1.64.1; skip if `node_modules/playwright`
is already there) and `npx playwright install chromium-headless-shell` (~150 MB). An NVIDIA GPU makes
transcription ~10x faster; without one use `--model medium` for long sources if the user is in a hurry. Then
test: `node scripts/render.js --project example --stills 2` must write a still.

## 1. Intake
- **An audio file the user uploaded / a short clip (≤ 3 min):** one reel from the whole thing. Go to step 3.
- **A link or a long video:** `python scripts/fetch.py "<link or file>" --project projects/<name>`. It prints
  title, duration, chapters and LONG/SHORT. If the user gave a timestamp (`&t=3903s`), the first reel is
  the moment around it.
- **LONG:** transcribe (step 2), shortlist, then **ask how many reels** with a compact table of the best
  candidates (time, length, hook line, picture idea) - unless the user already said a number. If the user
  is away, make the single best one and list the others.

Ask (only if unknown, one message): **the style of each reel** - `motion` (drawings only), `mix` (speaker
video ↔ motion) or `podcast` (speaker video + captions, no motion); mix/podcast need a video source (a link or
a video file, not just an audio; with only an audio, say so and offer motion) - plus the account handle for the
bottom and the speaker's name for the chip (usually in the title). The same moment may be made in two styles.
Defaults: motion for an audio, mix for a video; no handle, speaker from the title, no music, **no sound
effects** (`"whoosh": false`, render with `--no-sfx`), **Instagram safe zones on** (`"safe": true`). Pick the look
yourself (reference links first, else `references/inspiration.md`), say it in one line, don't ask.

| the user says | style |
|---|---|
| موشن، رسوم، حركها، ستايل hikma / عبرة | `motion` |
| ميكس، موشن مع الشيخ، موشن وبودكاست | `mix` |
| بودكاست، بس الشيخ، كابشن على الفيديو، قصّ عادي | `podcast` |

### Reference videos (optional, up to 3, any video link)
If the user sends videos whose style they like, from any link or file ("بدي ستايل قريب من هدول"), study them first, before directing:
`python scripts/refs.py "<l1>" "<l2>" "<l3>" --project projects/<name>`, then follow
`references/style-from-refs.md`, which writes `style.md` and maps it to the engine. The reel is close to their
style, never a copy.

### A dhikr only
If the message is just a dhikr or a short dua (no voice, no link), make a counted misbaha reel with
`node scripts/dhikr.js` and follow `references/dhikr.md`. Don't ask anything. The ambience bed stays very quiet.

## 2. Transcribe the whole source (long sources)
```
python scripts/transcribe.py projects/<name>/source/source16k.wav --out projects/<name>/work/transcript.json --model large-v3 --lang ar --prompt "speaker name, topic, «قال رسول الله ﷺ»"
python scripts/candidates.py projects/<name>/work/transcript.json --out projects/<name>/work/candidates.json --top 15 --min-len 25 --max-len 75
```
Run it in the background (100 min of audio ≈ 6-10 min on a GPU). Read the shortlist *and* the transcript
around it; the pre-score cannot judge meaning.

## 3. Cut the voice of each reel
```
python scripts/prepare.py --source projects/<name>/source/source.m4a --out projects/<name>/reel01 \
   --ranges "3895.98-3902.13,3903.28-3910.33,..." --gap 0.15 --prompt "key phrases of this clip"
```
(or `--start/--end` for one range, or just `--source voice.mp3` for an uploaded voice). Choose range edges
inside real pauses (ffmpeg `silencedetect`, or the quietest 10 ms near the cut). It re-transcribes the cut
voice and snaps word starts out of pauses, so on-screen words land on the audible word. Read
`reel01/script.txt`; fix nothing there - fixes go into the storyboard text.

### 3b. The speaker's video (mix and podcast styles only)
```
python scripts/speaker.py --project projects/<name>/reel01 --url "<the same link>"      (downloads only the needed minutes)
python scripts/speaker.py --project projects/<name>/reel01 --video path/to/video.mp4  (a local file)
```
It cuts the video with the same ranges and gaps as `voice.wav` (synced by audio cross-correlation, printed as
`offset`), crops 9:16 around the face (OpenCV; if this build has no face model, look at one frame and pass
`--crop-x 0.58` = the face's horizontal position), adds a slow push-in per range and writes `speaker.mp4`.
It also finds camera cuts: shots from another camera (the host) are cropped at `--other-x` (look at one host
frame: `--other-x 0.44`), and when there is a host camera it builds `duo.mp4` (host on top, guest below; the
live camera plays, the other person holds a quiet still) and prints `duo.mp4: yes` plus the host's reel times.
Look at one frame of each before going on: faces in the upper part of their frame and not cut.

## 4. Direct: write `reel01/story.json`
Plan the acts first (hook → evidence → explanation → climax → landing), one palette per act, then for every
sentence one picture and for every stressed word one motion. Rules that make it look like the references:
- The beat `text` is the speaker's words in order (correct spelling, add tashkeel to key words, skip
  fillers). Accent 1-2 meaning words per sentence. Hadith/athar in `hadith` style with an honest label and
  `cite`.
- Every art change is anchored to a word (`"at": "القلب+0.2"`). Something visible changes on almost every
  stressed word; nothing on screen is ever frozen.
- One hero per scene; big negative space; the climax gets `rays` + `glow` + `chime` + `flash` transition.
- Scenes 4-10 s; pages ≤ 3 lines; final image held ~1.5 s.
- Instagram safe zone on every reel: `"meta": {"safe": true}`; nothing that matters above y 250, below y 1500 or in the
  right column x > 940 under y 1000 (story-format.md). Check stills with those areas shaded.
- Tell the story in its own order: the listener must understand who is who and why before the turn; when cutting a
  long story, keep the set-up line and the question it raises, even if the reel gets longer (up to ~85 s).
- Two looks for motion: flat drawings (default) or 3D wooden dolls on `floor` sets (palettes dune / room / dusk /
  studio + `meta.header: "corner"`, see art-library.md) when the user wants the «وقفة» / 3D mannequin look.
  For a story the hero *travels*: `land` sets (meadow / sea / blossom / forest / moonlit), props (car, well, building,
  ptree) and `camera.panX` - see "Journeys" in art-library.md.

**Mix** (`"meta": {"style": "mix"}`): the reel alternates between the speaker's face with captions
(`"layout": "speaker"`) and the drawings full screen with no speaker (`"layout": "motion"`); the motion opens
over the face as a lit circle and closes back over it. **Never put the motion and the speaker on one screen.**
A good rhythm: face for the hook (3-6 s), motion for the story or evidence, face again for one emotional
sentence, motion for the climax; no face stretch longer than ~7 s. Switch inside a scene only between pages
(`"layouts": [{"at": "b2-0.4", "mode": "motion"}]`) or give the line its own scene.
The only split screen is **`duo`**: the host on top, the guest below, names on the seam (`meta.host`, default
«المحاور»). Use it at most once, and only where the host actually speaks or reacts (he repeats a phrase, asks,
says «الله أكبر») - often not at all. It needs `duo.mp4`; without a host camera there is no duo.
**Podcast** (`"style": "podcast"`): every scene is `speaker`; normal art is hidden, so add only a few
`"over": true` accents (a chip, a ✓, a heart, rays) placed beside his head (x 180 / 900, y 300-950), never
on the face. Keep caption pages ≤ 2 lines (speech 60 px, hadith ≤ 72 px) - they sit at y 1400.
Captions over video are white with a dark shade; accents use `meta.capAccent` (default gold #F2C14E).

## 5. Align, look, render
```
python scripts/align.py --project projects/<name>/reel01 --tail 1.8
node scripts/render.js --project projects/<name>/reel01 --stills 2,5.5,9,...   (one still per scene, at its key word)
```
`align.py` must report every shown word "matched to the voice"; an unmatched word is a typo or a word the
speaker did not say. Then **look at the stills** (tile them: `ffmpeg -i still_%..` or read each): Arabic
joined and right-to-left, nothing overlapping the text, the hero readable, palette right. Fix, re-align,
re-check. Then the full render (run it in the background, ≈ 2-4 min per 50 s):
```
node scripts/render.js --project projects/<name>/reel01 --out reel01_<slug>
```
`--preview` renders 540x960 quickly; `--sheet 1` writes a contact sheet; `--no-sfx` drops the effects;
`--from/--to` renders a part.

## 6. Check and deliver
Extract 3-4 frames from the final MP4 at key words and look; check the audio is the voice (+ soft effects),
duration as expected. Deliver: file path, length, the moment's time range in the source, the hook line, and
a ready caption (the key sentence + source credit + 3-5 hashtags). One next step at most.

## Files
- `scripts/fetch.py` link/file → source audio + info · `transcribe.py` faster-whisper word timings ·
  `candidates.py` shortlist · `dhikr.js` phrase → counted dhikr reel (engine/dhikr.html + dhikr-presets.json) · `prepare.py` cut/join + clean voice + words · `speaker.py` the speaker's synced
  9:16 video + duo.mp4 (mix/podcast) · `align.py` story → timeline (+ layouts) · `render.js` frames (6 browsers in
  parallel) + video composite + sound → MP4 (≈30 s per motion reel, 1-3 min per mix reel).
- `engine/` stage.html, engine.js (text, scenes, transitions, camera), art.js (illustration library).
- `references/` style-guide, story-format, art-library, choosing-moments.
- `scripts/refs.py` up to 3 reference videos (any link or file) → contact sheets + main colours (`references/style-from-refs.md`).
- `scripts/dhikr.js` + `engine/dhikr*` the dhikr misbaha reel (`references/dhikr.md`); `assets/audio/` its CC0/CC-BY beds (CREDITS.md).
- `example/` a complete motion reel01 (story.json, words.json, timeline.json); `example/mix/story.json` (face ↔ motion
  + one duo) and `example/podcast/story.json` show the layouts and `over` accents; `example/doll/story.json` a full doll-look reel.

## 6. Pro Refined Visual & QA Upgrade (Spiritual Cinema 3D + Automated Verification)
- **Spiritual Cinema 3D Look:** Read `references/spiritual-cinema-3d-look.md` when directing reflective, dua, ayah-tadabbur, or heart-touching reminders requiring glowing Arabic typography, symbolic continuity (lantern/traveler silhouette — never depicting prophets or companions), stardust particle metaphors, and emotional visual metamorphosis (storm/barren → light/blossom → reflective moonlit calm).
- **Adaptive Design:** Always transcribe and understand the exact meaning FIRST, then adapt colors, fonts (`Alexandria`, `Cairo`, `Amiri`, `Aref Ruqaa`), and symbolic metaphors to the actual message — never clone one fixed template across unrelated talks.
- **Finishing Grade:** Optionally apply `MO7-Cinematic-Soft-Look-V1/` subtly (`eq=brightness=0.01:contrast=1.05:saturation=1.04,vignette=angle=PI/5.8`) to deepen night skies and soften light bloom while keeping Arabic text crisp.
- **Mandatory Mastering & QA Gate:**
  - `python3 qa-and-audio/scripts/master_audio.py input.wav mastered.wav --lufs -15.0 --tp -1.2`
  - `python3 qa-and-audio/scripts/qa_verify.py final.mp4 --sheet qa_sheet.jpg --json qa_report.json`
  Always report real measured metrics honestly before delivery.

> **قواعد مشكاة الثابتة (2026-12-30):** اقرأ `references/fixed-rules-mishkat.md` قبل أي إنتاج ديني والتزمها حرفيا.

- تنويع تلقائي بين أنماط islamic-formats-diversity: موعظة spiritual-cinema-3d-look + fetch.py + check_audio_purity.py، آية v3_upgrade/templates بخط المصحف، قصة story-format، ذكر dhikr.js — ممنوع تكرار القوس 2D. قفل طابور واحد RAM>=1800MB.

- تنويع حسب المحتوى: @in.etn دعاء/آية/موعظة، yazanai.studio قصص سيرة/أنبياء/تاريخ، @yasir185 عبر/مواقف. ممنوع قوس أصفر2D/كرتون.

- تناوب 4 أنماط لا يتكرر نمط مرتين متتاليتين بلا كرتون/قوس أصفر/صندوق أسود: سينما واقعية @in.etn دعاء/آية/موعظة، سيرة/تاريخ2.5D yazanai.studio، ستيك مان @yasir185 عبر/مواقف مشاهد3-5ث، فوائد/أذكار paper-collage-3d/dhikr.js عداد حرفي.
- قاعدة الذكر (سالم 2026-12-31): لا تكرر الذكر نفسه عشر مرات في الفيديو؛ اذكره مرة واحدة ثم قل من قالها عشر مرات وفائدتها الموثقة. التكرار الحرفي الطويل ممنوع.
