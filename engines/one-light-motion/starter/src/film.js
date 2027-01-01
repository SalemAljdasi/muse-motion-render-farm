// Starter film: 9 seconds that show the way of working. Replace the worlds with the ones of your storyboard; keep the structure.
// question (dark) → the light becomes the answer's line → zip → answer (light world) → cut → name (dark)
import { Film, light, go, tween, clamp, lerp, ease, kick, spring, TAU, mix, alpha, row, word, caption, glass, line, rings, selection, measure } from 'one-light';
import { W, H, TALL, P, FONTS, FACES } from './config.js';
const CX = W / 2, CY = H / 2, U = Math.min(W, H) / 1080; // U: one size for wide and tall films
// Times in seconds. With a voice: import words from '../plan/words.json' with { type: 'json' }; const at = timing(words); T.ask = at('عندك')
const T = { ask: .15, idea: .55, mark: 1.05, line: 2.35, zip: 2.6, one: 3.05, light: 3.4, whole: 4.0, cut: 5.3, name: 6.55, end: 9 };

const question = {
  bg: t => ({ rings: rings.dark(P, W, H, lerp(.12, .24, tween(t, 0, 3)), lerp(.95, .86, tween(t, 0, 3))) }),
  // «عندك فكرة؟» is one line: the mark is measured with the words, so it fits every font and every format
  size: 0, get geo() { if (!this.size) { const w = z => measure('عندك', z, 400) + measure('فكرة', z) + measure('؟', z) + z * .42; this.size = Math.min(210 * U, 210 * U * W * .84 / w(210 * U)); const z = this.size, tot = w(z), m = measure('؟', z); this.g = { z, mark: CX - tot / 2 + m / 2, words: CX + (m + z * .12) / 2 }; } return this.g; },
  dot(t) { const { z, mark } = this.geo; return [mark, CY + z * .40 + 5 * Math.sin(t * 5)]; },
  back(a, t) {
    const { z, mark } = this.geo; row(a.b, a.S, t, { x: this.geo.words, y: CY, size: z, gap: .3, words: [{ s: 'عندك', at: T.ask, wt: 400, color: P.haze }, { s: 'فكرة', at: T.idea, grad: [P.white, P.light], gleam: true, gleamC: P.warm }], out: T.line });
    const p = tween(t, T.mark, .36, ease.outBack), q = 1 - tween(t, T.line, .15); if (p > 0 && q > 0) { const g = a.b; g.save(); g.globalAlpha = q; g.translate(mark, CY); g.scale(p, p); g.beginPath(); g.rect(-z, -z * 1.2, z * 2, z * 1.2 + z * .19); g.clip(); word(g, a.S, '؟', { x: 0, y: 0, size: z, grad: [P.white, P.light] }); g.restore(); } // its dot is the light itself
    const l = tween(t, T.line, .3, ease.inOutCubic); line(a, k => { k.moveTo(W, CY); k.lineTo(W - W * l, CY); }, { w: 4, color: P.warm, gw: 18, a: l > 0 ? 1 : 0 });
  },
};
const answer = {
  bg: t => ({ light: 1, rings: rings.light(P, W, H, lerp(.86, .76, tween(t, T.zip, 3)), .12) }),
  back(a, t) {
    const g = a.b, y = CY + 250 * U, beat = d => (d <= 0 ? 0 : Math.exp(-(((d - .27) / .04) ** 2)) * 1.2 - Math.exp(-(((d - .36) / .035) ** 2)) * .5); g.save(); g.strokeStyle = P.ink; g.lineWidth = 6 * U; g.lineJoin = g.lineCap = 'round'; g.beginPath(); for (let x = -20; x <= W + 20; x += 6) { const Y = lerp(CY, y, tween(t, T.zip + .28, .35, ease.inOutCubic)) - beat((t - T.whole) * 1.5 - (W - x) / (W * 1.2) + .25) * 130 * U; x < 0 ? g.moveTo(x, Y) : g.lineTo(x, Y); } g.stroke(); g.restore();
  },
  front(a, t) { caption(a, t, { y: CY - 190 * U, leadSize: 104 * U, keySize: 200 * U, gap: 176 * U, lead: [['ضو', T.one], ['واحد', T.one + .2]], key: [['بيمشي', T.light], ['معها', T.whole]], out: T.cut + 1.2, light: true }); },
};
const name = {
  bg: t => ({ rings: rings.dark(P, W, H, lerp(.8, .7, tween(t, T.cut, 4)), .2) }),
  front(a, t) { const g = a.f, k = spring(t - T.name + .1, 1.8, .6), w = Math.min(W * .86, 1080 * U), h = 330 * U; if (k <= 0) return; g.save(); g.translate(CX, CY); g.scale(k, k); g.rotate((1 - k) * .1 + .008 * Math.sin(t * 2)); glass(a, g, -w / 2, -h / 2, w, h, 60 * U); const b = row(g, a.S, t, { x: 0, y: 0, size: 150 * U, maxW: w * .84, words: [{ s: 'One', at: T.name, wt: 300, color: P.haze }, { s: 'Light', at: T.name + .18, wt: 700, grad: [P.white, P.light], gleam: true, gleamC: P.warm }] }); selection(g, b[1].x, 0, b[1].w + 50 * U, 196 * U, clamp((t - T.name - .6) / .4), P.warm); g.restore(); },
};
const zipP = t => tween(t, T.zip, .42, u => (u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2));
function timeline(t) {
  if (t < T.zip) return { A: question };
  if (t < T.zip + .42) return go.zip(question, answer, zipP(t), { y: CY, dir: -1 }, W, H);
  if (t < T.cut) return { A: answer };
  if (t < T.cut + .9) return go.slice(answer, t - T.cut, { x: W * .56, c: P.deep }, W, H);
  if (t < T.cut + 1.3) return go.part(answer, name, (t - T.cut - .9) / .4, { x: W * .56 }, W, H);
  return { A: name };
}
const drop = light({
  onLight: t => t > T.zip + .3 && t < T.cut + 1.1, blades: [[T.cut - .12, T.cut + .12], [T.cut + .82, T.cut + 1.02]], hide: [[T.zip + .36, T.one], [T.cut - .26, T.cut - .2], [T.cut + .12, T.cut + .6], [T.cut + 1.02, T.name - .3]], bladeH: H * .16,
  keys: [[-.2, W * .82, H * .2, 14 * U], [T.idea, W * .7, H * .24, 34 * U, ease.outCubic, .15], [T.mark + .08, t => question.dot(t), 0, 25 * U, ease.inOutCubic, .18], [T.line - .1, t => question.dot(t), 0, 25 * U], [T.zip, W * 1.05, CY, 24 * U, ease.inOutCubic, -.15], [T.zip + .36, t => [go.zipHead(zipP(t), -1, W) - 20, CY], 0, 24 * U],
    [T.one, W * 1.06, CY + 60 * U, 22 * U], [T.one + .35, CX, CY + 222 * U, 30 * U, ease.inOutCubic, .16], [T.one + .5, CX, CY + 160 * U, 30 * U, ease.outQuad], [T.one + .65, CX, CY + 222 * U, 30 * U, ease.inQuad], [T.cut - .5, CX, CY + 222 * U, 30 * U], [T.cut - .26, W * 1.06, CY + 200 * U, 26 * U, ease.inCubic], [T.cut - .2, W * .68, -80, 24 * U], [T.cut - .04, W * .575, H * .1, 24 * U, ease.outCubic], [T.cut + .1, W * .545, H * 1.15, 20 * U, ease.inQuad],
    [T.cut + .6, W * .7, -80, 24 * U], [T.cut + .84, W * .575, H * .1, 24 * U, ease.outCubic], [T.cut + 1.0, W * .545, H * 1.15, 20 * U, ease.inQuad], [T.name - .3, W * .95, H * .1, 16 * U], [T.name + .75, t => [CX + 330 * U * (TALL ? .9 : 1), CY - 165 * U], 0, 22 * U, ease.outCubic, .2], [30, CX + 330 * U * (TALL ? .9 : 1), CY - 165 * U, 22 * U]],
});
export default new Film({ width: W, height: H, fps: 30, duration: T.end, palette: P, fonts: FONTS, faces: FACES, timeline, light: drop,
  // sub-frames per frame: more while something moves fast
  blur: t => { let n = 4; for (const [a, b, k] of [[.3, 1.3, 9], [2.2, 3.1, 16], [3.3, 4.4, 10], [T.cut - .4, T.cut + 1.5, 18], [T.name - .3, T.name + 1, 10]]) if (t >= a && t <= b) n = Math.max(n, k); return n; } });
