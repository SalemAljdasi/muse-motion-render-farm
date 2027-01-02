# Choosing moments from a long talk

Read `work/transcript.json` (or the `candidates.py` shortlist) and pick moments a stranger scrolling at night
would stop for. Good reels in this niche (17-60 s) have:

1. **One idea**, stated in the first 3 seconds (a question, a striking saying, a hadith's opening line).
2. **Evidence** in the speaker's voice: a verse, a hadith, a saying of a companion or imam.
3. **A picture** you can draw: the idea must have a visual metaphor (see art-library.md). If you cannot
   picture it, it is a lecture fragment, not a reel.
4. **A landing**: hope, a call to act, or the hadith's punchline («ألا وهي القلب»). Never end mid-thought.

## Cutting (prepare.py --ranges)
- You may join several ranges of the *same* speaker to remove repetitions, side remarks, sponsor mentions,
  "طيب، الحديث الثاني…" — as long as the meaning stays exactly what the speaker meant.
- Cut only inside real pauses: check with `silencedetect`, or find the quietest 10 ms near the cut. Never
  cut inside a word. 0.12-0.2 s of silence between joined ranges keeps the breath natural.
- Never cut a verse or a hadith in a way that changes its meaning; never attribute words to the Prophet ﷺ
  that the speaker attributes to someone else. If the speaker quotes a hadith loosely, show his wording and
  keep the label honest («قال رسول الله ﷺ» only for hadith; companion sayings get the companion's name).
- Start a little before the first word (0.1-0.3 s), end after the last word's tail.

## How many?
- Short source (≤ 3 min) or the user gave a timestamp/range: make that one reel, no question.
- Long source: show a short table (time range, length, the hook line, the picture idea) of the best 5-8
  candidates and ask how many reels they want (options 1 / 3 / 5 / all). If the user is not there, make the
  best one and list the rest.

## Ethics
- Credit the speaker on screen (speaker chip) and suggest crediting the source in the caption.
- Only use talks the user may reuse; most scholars and podcasts allow short clips with credit, but say so
  if it is unclear. Never publish anything yourself.
- No music by default (many in this audience avoid it); sound effects stay soft.
