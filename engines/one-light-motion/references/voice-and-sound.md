# Voice and sound

You cannot hear. Measure, tell what you measured, and ask the person to listen once with headphones, above all to the first and last three seconds.

## Raw recording → finished voice
`voice.py clean raw.m4a --out assets/voice/vo.wav`
It finds the spoken pieces, listens to each one alone, drops first tries that are said again, breath, clicks and sentences that speech models invent in noise, removes steady tones and hiss, shortens the pauses and brings every sentence to one level.
1. Read the report. `CHECK` lines are decisions a person should confirm.
2. Compare the kept text with the meaning. Is something gone that was said only once? `--keep 7`. Is a try still in? `--drop 4`.
3. The "heard" column is the model's spelling. Write `plan/script.txt` in the person's words: the dialect as spoken, names and numbers right. If two readings are possible, ask.
4. Never change the original file.

## When are the words?
`voice.py words assets/voice/vo.wav --script plan/script.txt` writes `plan/words.json`. Words after a pause are placed on the real start of the sound. Words listed as unsure: look at the level around them and correct with `--set "Opus=3.09"`. Numbers and foreign names are the usual ones.
In the film: `const at = timing(words)`, then `at('قهوتك')`, `at('اطلب', 2)` for the second time. It throws when a word was not spoken. Good.

## Pauses
`voice.py pauses vo.wav` lists them. About .10 s between sentences, .07–.09 inside a list, .13–.15 at the turn or where silence is the message. Longer ones only if the person wants a slow film.

## Two recordings in one voice
Lines filmed outside and lines read inside differ in level (often 5 to 8 dB), in body and in room. `voice.py match vo.wav --like 3.0-14.8 --fix 0-3.0,14.8-17.8 --out vo2.wav`. Afterwards sentences should lie within 2 dB. What stays different is how the person spoke; say that, and that a new recording in the same room is the clean way.

## Effects
Ask where their library is. Never take sound from the reference video.
- One sound per meaningful move. Typing gets soft clicks, not one per letter at full level.
- Whoosh `peak` on the fastest frame, click and tap `hit` on the contact, riser `end` on the cut.
- Effects stay about 7 to 10 dB below the voice at the peaks; -12 is heard, -18 is a texture.
- Where the film says silence, there is no effect at all.
- Trim tails. A sound that rings into the next sentence makes the voice unclear.
- No music unless they give it. Deliver a voice-only version for that.

`mix.py plan/cues.json --voice vo.wav --length 19.4 --out assets/voice/mix.wav` ducks the effects under the voice and sets the loudness: -14 LUFS for YouTube and social media.
