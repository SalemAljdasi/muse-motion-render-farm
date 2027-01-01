# The engine

Plain JavaScript, no packages. `new_film.mjs` copies it into the project, so a finished film never changes when the skill does. Pixels: the origin is the upper left corner, sizes are those of the finished video. Every function gets `t` in seconds and must depend on nothing else: no clocks, no `Math.random` (use `random(seed)`), nothing remembered from the frame before. Only then can several browsers draw at once and every frame be blurred.

- [Film](#film) · [World](#world) · [Timeline](#timeline) · [Light](#light) · [Type](#type) · [Drawing](#drawing) · [3D](#3d) · [Time](#time) · [Own fonts, logo, pictures](#own-fonts-logo-pictures) · [Commands](#commands)

## Film
```js
export default new Film({ width: W, height: H, fps: 30, duration: 19.4, palette: P, fonts: FONTS, faces: FACES,
  timeline, light: drop, blur: t => 4, setup: async film => { … load pictures, build 3D … }, warp /* optional */ });
```
## World
An object. Only `bg` is needed.
```js
const map = {
  bg: t => ({ light: 1, rings: rings.light(P, W, H, .8, .1) }),   // light: 1 = light world. Also bloom, dark:[3], pale:[2]
  back(a, t) { … },     // 2D behind the 3D
  front(a, t) { … },    // 2D in front of it
  scene, cam, update(t) { … },   // three.js, optional; pose the camera and everything else here
  show: t => t > 2,     // when the 3D is drawn, optional
};
```
`a` = `{ b, f, G, S, W, H, P }`: 2D contexts for back, front and glow, the scale, the size, the palette. What you draw on `a.G` shines softly in dark worlds. Shadows and blurs of the canvas need `* a.S`.
A ring: `{ x, y, r, w, c, a, disc?, k?, gx?, gy? }`, `w` = how soft, `a` = how strong. Up to five.

## Timeline
Returns what is seen at `t`:
```js
if (t < 3) return { A: question };
if (t < 3.4) return go.zip(question, answer, tween(t, 3, .4), { y: H / 2, dir: -1 }, W, H);
return { A: answer };
```
`go.into · go.fold · go.iris · go.zip · go.panel · go.grow · go.part · go.slice`, see `motion.md` for their meaning and the head of `engine/transitions.js` for their values. By hand: `{ A, B, mask, moveA:[x, y, zoom, turn], moveB, flash, cut }`.
A transition that follows a 3D object needs its place on the screen: `space.project(film, cam, x, y, z)`, asked inside `mask: t => …`.

## Light
```js
const drop = light({ keys: [[0, 300, 200, 20], [1.2, 960, 540, 34, ease.inCubic, .2], [2, t => pinTop(t), 0, 20]], hide: [[2, 2.6]], blades: [[4.1, 4.4]], onLight: t => t > 3.2 && t < 6 });
```
Keys in order of time. `drop.pos(t)` gives its place for things that follow it.

## Type
- `word(g, S, 'كيف', { x, y, size, wt, color | grad, p, q, gleam, gleamC })` one word; `p` in, `q` out.
- `row(g, S, t, { x, y, size, maxW, gap, out, words: [{ s, at, wt, color, grad, k, gleam }] })` a line; the direction follows the language. Returns where each word stands.
- `caption(a, t, { y, lead: [['اطلب', at('اطلب')]], key: [['قهوتك', at('قهوتك')]], out, leadOut, light })` the caption system.
- `label(g, s, x, y, size, {…})` still text in cards. `measure(s, size, wt)` its width.
- `steps(a, t, [t1, t2, …], { y, rtl, light })` progress marks for how-to films.

A word that loses parts (bitten, cut, written by hand): draw it on its own canvas, or clip before `word()`.

## Drawing
`box` rounded rectangle path · `glass(a, g, x, y, w, h, r)` · `line(a, path, { w, color, glow, gw, layer })` · `selection` · `curve(points)` + `ribbon(g, pts, w, from, to, colours)` · `rings` · `mix(a, b, u)` · `alpha(c, a)`.

## 3D
```js
import { space } from 'one-light'; const { THREE } = space;
// in setup(film): the engine is ready, film.env holds the studio light
const st = space.stage(film, { fov: 30, floor: -2 }); world.scene = st.scene; world.cam = st.cam;
st.scene.add(space.solid(new THREE.SphereGeometry(.6, 64, 48), space.material(P.light)));
```
- `space.phone(h)` with `phone.paint((g, w, h) => …)` every frame; the screen is 760 px wide. `phone.screen` for `go.into`.
- `space.hud(film, cam)` + `space.card(hud, w, h)`: cards in film pixels that can turn in space. `card.paint(…)`, `card.place(film, x, y, { rx, ry, rz, s, a })`.
- `space.pin(colour)`, `space.balls({ sources, floor, … })`: a simulation that is computed once and read by time.
- White objects burn out quickly: `#e4e9ea` and less environment light instead of pure white.

## Time
`tween(t, start, dur, ease)` 0→1 · `track(t, [[t, v, ease], …])` numbers or lists · `spring(dt, freq, damp)` · `kick(dt, freq, damp)` · `timing(words)` · `warp(knots)` · `ease.linear inQuad outQuad inCubic outCubic inOutCubic outQuint outExpo inExpo outBack`.
JSON: `import words from '../plan/words.json' with { type: 'json' };`

## Own fonts, logo, pictures
Fonts: files into `assets/fonts`, then `FONTS` and `FACES` in `src/config.js`. A missing file stops the render with its name.
Pictures: in `setup`, `const logo = await createImageBitmap(await (await fetch('/assets/logo/logo.png')).blob())`, later `g.drawImage`. A logo is drawn as it is: never redraw or recolour it. To build it in parts, cut the picture into parts at its own seams.

## Commands
At the head of `engine/render.mjs`. `--scale .2` for sheets, `.5` for stills, `1` for the film. Three workers are good for most graphics cards; if Chrome closes, use one.
