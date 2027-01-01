# Look

## Colour
Two colours from the brand are enough: `palette({ dark, light, accent? })` mixes the rest. Use the given values unchanged for the large areas, so the brand recognises itself.
- **Dark world**: `P.bgDark`, large blurred rings in `P.glow`, type in `P.white`, small lines in `P.haze`, the light in `P.white` with a warm edge.
- **Light world**: `P.bgLight`, pale discs, type in `P.ink`, small lines in a mix of accent and dark. The light becomes a solid drop with a soft shadow; glow does not exist on white.
- Contrast: large type 3:1, small type 4.5:1. Mint on ivory fails sooner than you think.
- Logos and store badges keep their own colours. A character or product that belongs to somebody keeps its own colour and is the only thing that has it.

## Depth
Depth comes from light and distance, not from more objects: two or three soft rings that drift slowly (`rings.dark`, `rings.light`), glass cards with one bright edge, one real shadow direction, fine grain. Grain also hides the bands that dark gradients get in compressed video.

## Type
- **Arabic**: the person's font, else IBM Plex Sans Arabic from this folder. A light and a bold weight; one bold thing per line. No letter spacing. No marks except where a word would be misread. Write the dialect as it is spoken.
- **Latin inside an Arabic film**: many Arabic fonts have no Latin. Choose a partner with the same construction (a geometric sans to a geometric sans). Put it in `FACES.la`.
- Check a font before using it: Arabic letters, `؟ ،`, digits, Latin. And check that the person may use it.
- Big against small. Sizes for a frame whose short side is 1080:

| | wide 16:9 | tall 9:16 |
|---|---|---|
| lead line | 100–130 | 80–90 |
| key line | 170–260 | 150–170 |
| one word that is the scene | 300–420 | 210–240 |
| text inside a card | 34+ | 34+ |

## Captions
`caption()` is one system for the whole film: a small lead line, a large key line under it, one place.
- The lead may stay while the key changes. "اختار" stays, "لونك" becomes "وبعدين مقاسك". It saves reading and ties the sentences together.
- Only what carries the meaning. The voice says the rest.
- When the word *is* the scene (on a button, cut in two, eaten), there is no caption next to it.

## Layout
- **Tall**: captions in the upper quarter (lead near y 260, key near y 400), the main thing in the middle, nothing important in the lowest 350 px or the highest 150 px: the apps put their buttons there.
- **Wide**: the thing and the word can stand side by side. Keep 90 px free at the sides.
- Right to left: the first thing is on the right. In a split frame the first speaker stands right, lines and zips run from right to left, counters fill from the right.
- Leave the light a free way. If it must cross a word, it crosses fast.

## Products and apps
- A phone is a real phone in 3D that turns with the light, not a flat frame. Let the important field come out of the glass, large enough to read.
- Redraw screens cleanly from public pictures or what you were given. Say which parts are redrawn.
- Personal data is hidden or invented: `944 ••• •••`, names nobody has asked for, prices marked as examples.
