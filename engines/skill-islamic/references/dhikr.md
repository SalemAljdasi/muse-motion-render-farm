# Dhikr mode: one phrase in, a counted reel out

The user sends just a dhikr, for example «سبحان الله», «أستغفر الله», «الحمد لله» or «لا حول ولا قوة إلا بالله».
No voice and no video come with it. Make the reel straight away:

```
node scripts/dhikr.js --project <workspace>/projects/dhikr/<slug> --phrase "سبحان الله" --stills 12%,55%,92%,end
node scripts/dhikr.js --project <workspace>/projects/dhikr/<slug>          (full render, ≈1.5 min for 90 s)
```
Options: `--count 33`, `--dt 1.2` (seconds per bead), `--theme rain`, `--handle @name`, `--no-tick`, `--preview`,
`--out name`. The same keys (and `sub`, `stages`, `outro`, `colors`, `keepPhrase`) can go in
`<project>/dhikr.json`. Stills take seconds, `NN%` of the counting, or `end`.

## What the reel is (the developed version of reference F in inspiration.md)
- **Top:** the phrase in Amiri with tashkeel, written in right to left, and a short line under it.
- **The misbaha:** a strand of beads that slides one bead per count. Counted beads turn gold, and every 33rd
  bead and the head bead (with its tassel) are in the accent colour. A «+1» rises on each count.
- **The counter:** a ring that fills, with the count and «/ N». Presets with `unit` also show a running total
  (stars: «1000 حسنة»).
- **The world below grows with the count.** This is the development: each dhikr gets the picture of its own
  authentic virtue, and the picture moves forward on every bead. Lines of that ayah or hadith appear as the
  count passes each `stage`.
- **The end:** a pause, then the full hadith or ayah card with «قال رسول الله ﷺ» and its source, held about 6 s.
- **Sound:** a quiet nature bed (rain, birds, stream, sea, air) from the stickman skill's CC0 / CC-BY
  library, or a soft generated air bed, plus a soft wooden bead tick on every count, as in the reference. No
  music and no voice. The bed is always very quiet and simple (user rule, 2026-11-29): it is held at a fixed
  `bedLufs` −42 under the ticks (`tickGain` 16 dB), with no loudnorm over the whole mix. Don't raise it. `--no-tick` removes the tick. The CC-BY beds come from Antoine Goumain's Nature Sounds Pack;
  credit him in the caption when a reel uses one (the istighfar preset does).

| preset | matched phrase | world (theme) | text |
|---|---|---|---|
| istighfar | أستغفر الله | rain: dry cracked land, then clouds, rain, grass, gardens with fruit, a river and a rainbow; a figure kneels in dua throughout | Nuh 10–12, then «توبوا إلى الله… مئة مرة» (Muslim) |
| stars | سبحان الله | stars: each tasbih sends 10 lights from a seated figure into the sky (1000) | «أيعجز أحدكم… ألف حسنة» (Muslim) |
| sea | سبحان الله وبحمده | sea: a foam cluster (زبد البحر) dissolves per count; the sun rises | «حُطّت خطاياه وإن كانت مثل زبد البحر» (متفق عليه) |
| palms | سبحان الله العظيم وبحمده | palms: a palm is planted along a path in a garden, from far to near | «غُرست له نخلة في الجنة» (الترمذي) |
| kalimatan | سبحان الله وبحمده سبحان الله العظيم | scale: lights fill one pan, which tips | «كلمتان خفيفتان… ثقيلتان في الميزان» (متفق عليه) |
| hamd | الحمد لله | scale | «والحمد لله تملأ الميزان» (Muslim) |
| fill | سبحان الله والحمد لله | stars (12 per count) | «تملآن ما بين السماوات والأرض» (Muslim) |
| takbir | الله أكبر | worry tags (همّ، دَين، خوف…) shrink and float off; the sky widens to dawn | «أحب الكلام إلى الله أربع» (Muslim) |
| tahlil | لا إله إلا الله | garden: a flower opens per count | «أفضل الذكر لا إله إلا الله» (الترمذي) |
| fortress | لا إله إلا الله وحده لا شريك له… | a ring wall of light is built brick by brick around a kneeling figure; shadows retreat | «حرزًا من الشيطان» (متفق عليه) |
| treasure | لا حول ولا قوة إلا بالله | a chest fills with coins of light, then opens | «كنز من كنوز الجنة» (متفق عليه) |
| lanterns | صلى الله عليه وسلم / اللهم صلّ… | each salah sends 10 lanterns over a city of domes | «صلّى الله عليه عشرًا» (Muslim) |
| hasbuna | حسبنا / حسبي الله ونعم الوكيل | fire: a fire cools to blue and flowers bloom around it (no figure in it) | Al Imran 173–174, Al-Anbiya 69; Ibn Abbas's athar (Bukhari) |
| yunus | لا إله إلا أنت سبحانك إني كنت من الظالمين | depths: lights rise out of three darknesses to the sea's surface | Al-Anbiya 87–88; «دعوة ذي النون… إلا استجاب الله له» (الترمذي) |
| muqallib | يا مقلب القلوب ثبت قلبي على دينك | heart: stains fade, a swaying heart grows steady under a beam of light | Anas: «كان يكثر أن يقول…» (الترمذي) |
| afw | اللهم إنك عفو تحب العفو فاعف عني | dawn: a figure in dua on a mat; a light comes down per count; night turns to dawn | Aisha's question about Laylat al-Qadr (الترمذي) |
| tawba | رب اغفر لي وتب علي إنك أنت التواب الرحيم | door: a figure walks the path to an arch of light, which opens at 100 | Ibn Umar: counted 100 times in one sitting (أبو داود) |
| juwayriya | سبحان الله وبحمده عدد خلقه… | scale, 3 counts, big orbs | «لو وُزنت بما قلتِ منذ اليوم لوزنتهن» (مسلم) |
| generic | anything else | garden | ﴿ألا بذكر الله تطمئن القلوب﴾ (الرعد ٢٨) |

## Any dhikr at all, with no limit
The user sends any dhikr or short dua and expects a finished reel without saying anything more. Presets are
shortcuts, not a limit. When the script prints `NOTE: no preset`, direct the reel yourself before rendering, and
don't ask the user anything:
1. **Phrase:** write it with full tashkeel in `dhikr.json` as `"phrase"`. If it is long, split it into two
   lines with `|` at a natural pause.
2. **Meaning, then world.** Name the one image of its meaning and pick the theme that acts it out:
   - rain: forgiveness, mercy, rizq
   - sea: sins washed away
   - palms or garden: reward in Jannah, growth
   - stars or lanterns: rewards multiplied, light filling
   - scale: weight on the Mizan, praise
   - takbir: worries made small, trust
   - fortress: protection, tawhid
   - treasure: a hidden reward, reliance on Allah
   - fire: fear and hardship turned to calm
   - depths: distress, getting out of a hardship, a dua being answered
   - heart: steadfastness, purity of the heart
   - dawn: dua at night, pardon, hope
   - door: tawbah, returning, a dua being accepted

   If none fits, write a new theme (see the last rule). Vary the themes: don't give two dhikr in a row the same
   world unless they share a virtue.
3. **Text:** `stages` and `outro` take only a Qur'an ayah or an authentic hadith, quoted exactly, with the
   source and grading. Never use a weak or fabricated report, and never a "virtue" from a forwarded message. If
   you are not sure of a narration, use a fitting ayah instead (e.g. ﴿ادْعُونِي أَسْتَجِبْ لَكُمْ﴾ for a dua,
   ﴿فَاذْكُرُونِي أَذْكُرْكُمْ﴾ for dhikr), or a short meaning line in `sub` with no attribution.
4. **Count:** use the count in the sunnah if there is one. Otherwise use 33, with `dt` 1.3–1.5. Keep 100 for
   phrases of four words or fewer.
5. **Sound:** an `audio` bed that suits the world: rain, birds, stream, fire, waves or air.
6. Then run the four stills, look at them, render, and deliver. Say in one line which world you chose and why.

Rules:
- **Never invent a virtue.** For a dhikr with no preset, use `generic`, or add a preset only with exact wording
  from an authentic source and its grading. Quote the ayah or hadith exactly; tashkeel is welcome.
- Counts follow the sunnah where there is one: 100 where the hadith says 100, 33 for the after-prayer
  tasbih. The user's `--count` always wins.
- The layout keeps the Instagram safe zone: phrase from y 262, picture objects between y 1000 and 1500, the
  ground only below that. A two-line phrase is written as `"line one|line two"`.
- Check the four stills (`12%,55%,92%,end`) before the full render: the text must be readable, the picture must
  change between stills, and nothing may sit under the top 250 px.
- Deliver the path, the length, and a ready caption: the phrase, the hadith with its source, and 3–4 hashtags.
- To make a new theme, add `THEMES.<name> = { bead, lit, mark, init(r), draw(S, t) }` in `engine/dhikr.js`.
  `S.kf / C.N` is the smooth progress, `tCount(k)` is the time of count k, and `R` holds what `init` built
  with the seeded random `r`. Then add a preset in `engine/dhikr-presets.json`.
