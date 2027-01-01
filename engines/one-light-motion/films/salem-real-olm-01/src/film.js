// Salem real One Light Motion film. Engine: engines/one-light-motion/engine/render.mjs
// © 2026 majdhkeem engine; LICENSE.txt and NOTICE.md preserved in parent folder.
import { Film, light, go, tween, clamp, lerp, ease, spring, timing, mix, alpha, row, word, caption, glass, line, rings, selection, measure, steps } from 'one-light';
import { W, H, P, FONTS, FACES } from './config.js';
import words from '../plan/words.json' with { type: 'json' };
const at = timing(words), CX = W / 2, CY = H / 2, U = 1;
const T = {
  ask: at('عندك'), idea: at('فكرة'), danger: at('خطر'), idea2: at('فكرة', 2), one: at('واحدة'),
  system: at('نظام'), moves: at('يتحرك'), zip: 5.95, when: at('حين'), leads: at('تقود'),
  idea3: at('الفكرة'), glow: at('الضوء'), turns: at('يتحول'), danger2: at('الخطر'),
  system2: at('نظام', 2), clear: at('واضح'), aman: at('أمان'), waey: at('وعي'),
  auto: at('أتمتة'), cut: 15.25, name: at('سالم'), family: at('الجداسي'),
  security: at('الأمن'), digital: at('الرقمي'), ai: at('والذكاء'), end: 21.6
};
const question = {
  bg: t => ({ rings: rings.dark(P, W, H, lerp(.14, .24, tween(t, 0, 6)), lerp(.94, .84, tween(t, 0, 6))) }),
  size: 0,
  get geo() {
    if (!this.size) {
      const z0 = 190, w = z => measure('عندك', z, 400) + measure('فكرة', z) + measure('أو', z, 400) + measure('خطر', z) + measure('؟', z) + z * .95;
      this.size = Math.min(z0, z0 * W * .86 / w(z0));
      const z = this.size, tot = w(z), m = measure('؟', z);
      this.g = { z, mark: CX - tot / 2 + m / 2, words: CX + (m + z * .14) / 2 };
    }
    return this.g;
  },
  dot(t) { const { z, mark } = this.geo; return [mark, CY - 170 + z * .40 + 4 * Math.sin(t * 5)]; },
  back(a, t) {
    const { z, mark } = this.geo, y = CY - 170;
    row(a.b, a.S, t, { x: this.geo.words, y, size: z, gap: .28, out: T.idea2 - .12, words: [
      { s: 'عندك', at: T.ask, wt: 400, color: P.haze }, { s: 'فكرة', at: T.idea, grad: [P.white, P.light], gleam: true, gleamC: P.warm },
      { s: 'أو', at: at('أو'), wt: 400, color: P.haze }, { s: 'خطر', at: T.danger, grad: [P.white, P.warm], gleam: true, gleamC: P.warm }] });
    const p = tween(t, T.danger + .18, .36, ease.outBack), q = 1 - tween(t, T.idea2 - .05, .15);
    if (p > 0 && q > 0) { const g = a.b; g.save(); g.globalAlpha = q; g.translate(mark, y); g.scale(p, p); g.beginPath(); g.rect(-z, -z * 1.2, z * 2, z * 1.2 + z * .19); g.clip(); word(g, a.S, '؟', { x: 0, y: 0, size: z, grad: [P.white, P.light] }); g.restore(); }
    const l = tween(t, T.idea2, .55, ease.inOutCubic);
    line(a, k => { k.moveTo(W, CY + 80); k.lineTo(W - W * l, CY + 80); }, { w: 5, color: P.warm, gw: 22, a: l > 0 && t < T.zip ? 1 : 0 });
    caption(a, t, { y: CY + 300, leadSize: 92, keySize: 176, gap: 168, out: T.zip + .05,
      lead: [['فكرة', T.idea2], ['واحدة', T.one]], key: [['نظام', T.system], ['يتحرك', T.moves]] });
  }
};
const answer = {
  bg: t => ({ light: 1, rings: rings.light(P, W, H, lerp(.86, .74, tween(t, T.zip, 9)), .14) }),
  back(a, t) {
    const g = a.b, y = CY + 300;
    const beat = d => d <= 0 ? 0 : Math.exp(-(((d - .27) / .045) ** 2)) * 1.25 - Math.exp(-(((d - .38) / .04) ** 2)) * .55;
    const travel = tween(t, T.zip + .25, 4.8, ease.linear);
    g.save(); g.strokeStyle = P.ink; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; g.beginPath();
    for (let x = -20; x <= W + 20; x += 6) {
      const phase = travel * 1.35 - (W - x) / (W * 1.15) + .2;
      const Y = y - beat(phase) * 150 - Math.sin((x / W) * Math.PI) * 18;
      x < 0 ? g.moveTo(x, Y) : g.lineTo(x, Y);
    }
    g.stroke(); g.restore();
    const done = (t >= T.aman ? 1 : 0) + (t >= T.waey ? 1 : 0) + (t >= T.auto ? 1 : 0);
    if (t > T.clear) {
      const g2 = a.f; g2.save(); g2.direction = 'ltr'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
      g2.font = '700 72px "IBM Plex Sans Arabic"'; g2.fillStyle = alpha(P.ink, .82);
      g2.fillText(done + '/3', CX, CY + 520); g2.restore();
      steps(a, t, [T.aman, T.waey, T.auto], { y: CY + 590, rtl: true, light: true });
    }
  },
  front(a, t) {
    if (t < T.aman - .25) caption(a, t, { y: CY - 330, leadSize: 88, keySize: 166, gap: 160, out: T.aman - .1, light: true,
      lead: [['حين', T.when], ['تقود', T.leads], ['الفكرة', T.idea3], ['الضوء', T.glow]],
      key: [['يتحول', T.turns], ['الخطر', T.danger2], ['إلى', at('إلى')], ['نظام', T.system2], ['واضح', T.clear]] });
    else caption(a, t, { y: CY - 300, leadSize: 92, keySize: 190, gap: 176, out: T.cut + .8, light: true,
      lead: [['ثلاث', T.clear + .15], ['قيم', T.clear + .35]],
      key: [['أمان', T.aman], ['وعي', T.waey], ['أتمتة', T.auto]] });
  }
};
const identity = {
  bg: t => ({ rings: rings.dark(P, W, H, lerp(.82, .68, tween(t, T.cut, 6)), .18) }),
  front(a, t) {
    const g = a.f, k = spring(t - T.name + .08, 1.75, .58), w = W * .88, h = 520;
    if (k <= 0) return;
    g.save(); g.translate(CX, CY - 60); g.scale(k, k); g.rotate((1 - k) * .09 + .006 * Math.sin(t * 2));
    glass(a, g, -w / 2, -h / 2, w, h, 64);
    const b = row(g, a.S, t, { x: 0, y: -105, size: 154, maxW: w * .86, words: [
      { s: 'سالم', at: T.name, wt: 700, grad: [P.white, P.light], gleam: true, gleamC: P.warm },
      { s: 'الجداسي', at: T.family, wt: 700, grad: [P.white, P.light], gleam: true, gleamC: P.warm }] });
    selection(g, 0, -105, Math.min(w * .9, b.reduce((s, x) => s + x.w, 0) + 260), 230, clamp((t - T.security) / .45), P.warm);
    row(g, a.S, t, { x: 0, y: 105, size: 72, maxW: w * .86, gap: .3, words: [
      { s: 'الأمن', at: T.security, wt: 400, color: P.haze }, { s: 'الرقمي', at: T.digital, wt: 700, color: P.white },
      { s: '·', at: T.digital + .25, wt: 400, color: P.warm }, { s: 'الذكاء', at: T.ai, wt: 700, color: P.white },
      { s: 'الاصطناعي', at: at('الاصطناعي'), wt: 700, grad: [P.white, P.light] }] });
    g.restore();
    caption(a, t, { y: CY + 470, leadSize: 76, keySize: 112, gap: 132, out: 99,
      lead: [['فكرة', T.security], ['واحدة', T.digital]], key: [['نظام', T.ai], ['يتحرك', at('الاصطناعي') + .2]] });
  }
};
const zipP = t => tween(t, T.zip, .42, u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2);
function timeline(t) {
  if (t < T.zip) return { A: question };
  if (t < T.zip + .42) return go.zip(question, answer, zipP(t), { y: CY + 80, dir: -1 }, W, H);
  if (t < T.cut) return { A: answer };
  if (t < T.cut + .9) return go.slice(answer, t - T.cut, { x: W * .56, c: P.deep }, W, H);
  if (t < T.cut + 1.3) return go.part(answer, identity, (t - T.cut - .9) / .4, { x: W * .56 }, W, H);
  return { A: identity };
}
const drop = light({
  onLight: t => t > T.zip + .3 && t < T.cut + 1.1,
  blades: [[T.cut - .12, T.cut + .12], [T.cut + .82, T.cut + 1.02]],
  hide: [[T.zip + .36, T.when], [T.cut - .26, T.cut - .2], [T.cut + .12, T.cut + .6], [T.cut + 1.02, T.name - .25]],
  bladeH: H * .16,
  keys: [
    [-.2, W * .84, H * .18, 14], [T.idea, W * .72, H * .23, 34, ease.outCubic, .15],
    [T.danger + .25, t => question.dot(t), 0, 25, ease.inOutCubic, .18],
    [T.idea2 - .08, t => question.dot(t), 0, 25], [T.idea2 + .25, W * .82, CY + 80, 26, ease.inOutCubic, -.12],
    [T.moves, W * .18, CY + 80, 24, ease.inOutCubic, .08], [T.zip, W * 1.05, CY + 80, 24, ease.inOutCubic, -.15],
    [T.zip + .36, t => [go.zipHead(zipP(t), -1, W) - 20, CY + 80], 0, 24],
    [T.when, W * 1.06, CY + 300, 22], [T.glow, CX, CY + 150, 30, ease.inOutCubic, .16],
    [T.clear, CX, CY + 300, 28, ease.inOutCubic, .1], [T.aman, W * .72, CY + 520, 24, ease.outCubic, .12],
    [T.waey, CX, CY + 520, 24, ease.inOutCubic, .12], [T.auto, W * .28, CY + 520, 24, ease.inOutCubic, .12],
    [T.cut - .5, W * .28, CY + 520, 24], [T.cut - .26, W * 1.06, CY + 420, 26, ease.inCubic],
    [T.cut - .2, W * .68, -80, 24], [T.cut - .04, W * .575, H * .1, 24, ease.outCubic],
    [T.cut + .1, W * .545, H * 1.15, 20, ease.inQuad], [T.cut + .6, W * .7, -80, 24],
    [T.cut + .84, W * .575, H * .1, 24, ease.outCubic], [T.cut + 1.0, W * .545, H * 1.15, 20, ease.inQuad],
    [T.name - .25, W * .94, H * .16, 16], [T.security, CX + 360, CY - 390, 22, ease.outCubic, .2],
    [30, CX + 360, CY - 390, 22]
  ]
});
export default new Film({ width: W, height: H, fps: 30, duration: T.end, palette: P, fonts: FONTS, faces: FACES, timeline, light: drop,
  blur: t => { let n = 4; for (const [a, b, k] of [[.3, 2.8, 12], [2.4, 6.5, 16], [6.2, 8.4, 10], [11.4, 15.2, 10], [T.cut - .4, T.cut + 1.6, 20], [T.name - .3, T.security + .8, 12]]) if (t >= a && t <= b) n = Math.max(n, k); return n; } });
