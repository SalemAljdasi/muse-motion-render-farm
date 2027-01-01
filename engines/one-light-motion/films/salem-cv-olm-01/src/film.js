// Salem CV/services film on the real @one-light-motion engine.
// © 2026 majdhkeem engine; LICENSE.txt and NOTICE.md preserved in parent folder.
import { Film, light, go, tween, clamp, lerp, ease, spring, timing, alpha, row, caption, glass, line, rings, selection, steps } from 'one-light';
import { W, H, P, FONTS, FACES } from './config.js';
import words from '../plan/words.json' with { type: 'json' };
const at = timing(words), CX = W / 2, CY = H / 2;
const T = {
  ana: at('أنا'), salem: at('سالم'), family: at('الجداسي'), pr: at('علاقات'), degree: at('بتقدير'),
  honor: at('الشرف'), zip: 7.42, build: at('أبني'), safe: at('آمنا'), sites: at('ومواقع'),
  motion: at('ومحتوى'), ai: at('بالذكاء'), auto: at('وأتمتة'), ideaWord: at('الفكرة'),
  cut: 16.58, idea: at('فكرة'), oneIdea: at('واحدة'), glow: at('ضوء'), oneLight: at('واحد'),
  impact: at('وأثر'), stays: at('يبقى'), end: 22.8
};
const serviceTimes = [T.build, T.sites, T.motion, T.auto];

const intro = {
  bg: t => ({ rings: rings.dark(P, W, H, lerp(.14, .25, tween(t, 0, 7)), lerp(.95, .84, tween(t, 0, 7))) }),
  back(a, t) {
    row(a.b, a.S, t, { x: CX, y: CY - 330, size: 92, gap: .3, out: T.zip + .1, words: [
      { s: 'أنا', at: T.ana, wt: 400, color: P.haze }
    ]});
    row(a.b, a.S, t, { x: CX, y: CY - 105, size: 178, maxW: W * .88, gap: .24, out: T.zip + .1, words: [
      { s: 'سالم', at: T.salem, wt: 700, grad: [P.white, P.light], gleam: true, gleamC: P.warm },
      { s: 'الجداسي', at: T.family, wt: 700, grad: [P.white, P.light], gleam: true, gleamC: P.warm }
    ]});
    const l = tween(t, T.pr, .8, ease.inOutCubic);
    line(a, k => { k.moveTo(W * .9, CY + 70); k.lineTo(W * .9 - W * .8 * l, CY + 70); },
      { w: 5, color: P.warm, gw: 22, a: l > 0 && t < T.zip ? 1 : 0 });
    if (t < T.degree) caption(a, t, { y: CY + 300, leadSize: 84, keySize: 150, gap: 158, out: T.degree + .05,
      lead: [['علاقات', T.pr], ['عامة', at('عامة')]], key: [['وإعلان', at('وإعلان')]] });
    else caption(a, t, { y: CY + 300, leadSize: 80, keySize: 142, gap: 154, out: T.zip + .15,
      lead: [['بتقدير', T.degree], ['جيد', at('جيد')], ['جداً', at('جدا')]],
      key: [['مرتبة', at('مرتبة')], ['الشرف', T.honor]] });
  }
};

const services = {
  bg: t => ({ light: 1, rings: rings.light(P, W, H, lerp(.88, .74, tween(t, T.zip, 9)), .14) }),
  back(a, t) {
    const g = a.b, y = CY + 300;
    const beat = d => d <= 0 ? 0 : Math.exp(-(((d - .27) / .045) ** 2)) * 1.25 - Math.exp(-(((d - .38) / .04) ** 2)) * .55;
    const travel = tween(t, T.zip + .25, 8.6, ease.linear);
    g.save(); g.strokeStyle = P.ink; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round'; g.beginPath();
    for (let x = -20; x <= W + 20; x += 6) {
      const phase = travel * 2.2 - (W - x) / (W * 1.15) + .2;
      const Y = y - beat(phase) * 145 - Math.sin((x / W) * Math.PI) * 16;
      x < 0 ? g.moveTo(x, Y) : g.lineTo(x, Y);
    }
    g.stroke(); g.restore();
    const done = serviceTimes.filter(x => t >= x).length;
    const g2 = a.f; g2.save(); g2.direction = 'ltr'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
    g2.font = '700 74px Alexandria'; g2.fillStyle = alpha(P.ink, .84);
    g2.fillText(done + '/4', CX, CY + 520); g2.restore();
    steps(a, t, serviceTimes, { y: CY + 600, rtl: true, light: true });
  },
  front(a, t) {
    if (t < T.sites) caption(a, t, { y: CY - 330, leadSize: 86, keySize: 158, gap: 164, out: T.sites + .05, light: true,
      lead: [['أبني', T.build], ['حضوراً', at('حضورا')], ['رقمياً', at('رقميا')]], key: [['آمناً', T.safe]] });
    else if (t < T.motion) caption(a, t, { y: CY - 330, leadSize: 86, keySize: 158, gap: 164, out: T.motion + .05, light: true,
      lead: [['ومواقع', T.sites], ['عربية', at('عربية')]], key: [['فاخرة', at('فاخرة')]] });
    else if (t < T.auto) caption(a, t, { y: CY - 330, leadSize: 82, keySize: 148, gap: 160, out: T.auto + .05, light: true,
      lead: [['ومحتوى', T.motion], ['موشن', at('موشن')]], key: [['بالذكاء', T.ai], ['الاصطناعي', at('الاصطناعي')]] });
    else caption(a, t, { y: CY - 330, leadSize: 86, keySize: 158, gap: 164, out: T.cut + .8, light: true,
      lead: [['وأتمتة', T.auto], ['تخدم', at('تخدم')]], key: [['الفكرة', T.ideaWord]] });
  }
};

const identity = {
  bg: t => ({ rings: rings.dark(P, W, H, lerp(.84, .68, tween(t, T.cut, 6)), .19) }),
  front(a, t) {
    const g = a.f, k = spring(t - T.idea + .05, 1.75, .58), w = W * .88, h = 560;
    if (k > 0) {
      g.save(); g.translate(CX, CY - 150); g.scale(k, k); g.rotate((1 - k) * .09 + .006 * Math.sin(t * 2));
      glass(a, g, -w / 2, -h / 2, w, h, 64);
      const b = row(g, a.S, t, { x: 0, y: -120, size: 154, maxW: w * .86, words: [
        { s: 'سالم', at: T.idea, wt: 700, grad: [P.white, P.light], gleam: true, gleamC: P.warm },
        { s: 'الجداسي', at: T.oneIdea, wt: 700, grad: [P.white, P.light], gleam: true, gleamC: P.warm }] });
      selection(g, 0, -120, Math.min(w * .9, b.reduce((s, x) => s + x.w, 0) + 250), 228, clamp((t - T.glow) / .45), P.warm);
      row(g, a.S, t, { x: 0, y: 88, size: 66, maxW: w * .88, gap: .26, words: [
        { s: 'أمن', at: T.glow, wt: 700, color: P.white }, { s: 'رقمي', at: T.glow + .18, wt: 400, color: P.haze },
        { s: '·', at: T.oneLight, wt: 400, color: P.warm }, { s: 'موشن', at: T.oneLight + .12, wt: 700, color: P.white },
        { s: '·', at: T.impact, wt: 400, color: P.warm }, { s: 'أتمتة', at: T.impact + .12, wt: 700, grad: [P.white, P.light] }] });
      row(g, a.S, t, { x: 0, y: 175, size: 52, maxW: w * .84, gap: .3, words: [
        { s: 'SalemAljdasi.github.io/CV', at: T.stays, wt: 400, color: P.haze }] });
      g.restore();
    }
    caption(a, t, { y: CY + 420, leadSize: 82, keySize: 132, gap: 164, out: 99,
      lead: [['فكرة', T.idea], ['واحدة', T.oneIdea], ['ضوء', T.glow], ['واحد', T.oneLight]],
      key: [['وأثر', T.impact], ['يبقى', T.stays]] });
  }
};

const zipP = t => tween(t, T.zip, .42, u => u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2);
function timeline(t) {
  if (t < T.zip) return { A: intro };
  if (t < T.zip + .42) return go.zip(intro, services, zipP(t), { y: CY + 70, dir: -1 }, W, H);
  if (t < T.cut) return { A: services };
  if (t < T.cut + .9) return go.slice(services, t - T.cut, { x: W * .56, c: P.deep }, W, H);
  if (t < T.cut + 1.3) return go.part(services, identity, (t - T.cut - .9) / .4, { x: W * .56 }, W, H);
  return { A: identity };
}
const drop = light({
  onLight: t => t > T.zip + .3 && t < T.cut + 1.1,
  blades: [[T.cut - .12, T.cut + .12], [T.cut + .82, T.cut + 1.02]],
  hide: [[T.zip + .36, T.build], [T.cut - .26, T.cut - .2], [T.cut + .12, T.cut + .6], [T.cut + 1.02, T.idea - .2]],
  bladeH: H * .16,
  keys: [
    [-.2, W * .84, H * .18, 14], [T.salem, W * .72, H * .30, 34, ease.outCubic, .15],
    [T.family + .2, CX, CY - 105, 28, ease.inOutCubic, .14], [T.pr, W * .9, CY + 70, 25, ease.inOutCubic, -.1],
    [T.degree, W * .18, CY + 70, 24, ease.inOutCubic, .08], [T.honor, CX, CY + 190, 30, ease.inOutCubic, .14],
    [T.zip, W * 1.05, CY + 70, 24, ease.inOutCubic, -.15],
    [T.zip + .36, t => [go.zipHead(zipP(t), -1, W) - 20, CY + 70], 0, 24],
    [T.build, W * .78, CY + 430, 24, ease.outCubic, .12], [T.sites, W * .59, CY + 430, 24, ease.outCubic, .12],
    [T.motion, W * .41, CY + 430, 24, ease.outCubic, .12], [T.auto, W * .22, CY + 430, 24, ease.outCubic, .12],
    [T.cut - .5, W * .22, CY + 430, 24], [T.cut - .26, W * 1.06, CY + 420, 26, ease.inCubic],
    [T.cut - .2, W * .68, -80, 24], [T.cut - .04, W * .575, H * .1, 24, ease.outCubic],
    [T.cut + .1, W * .545, H * 1.15, 20, ease.inQuad], [T.cut + .6, W * .7, -80, 24],
    [T.cut + .84, W * .575, H * .1, 24, ease.outCubic], [T.cut + 1.0, W * .545, H * 1.15, 20, ease.inQuad],
    [T.idea - .2, W * .94, H * .16, 16], [T.glow, CX + 360, CY - 470, 22, ease.outCubic, .2],
    [30, CX + 360, CY - 470, 22]
  ]
});
export default new Film({ width: W, height: H, fps: 30, duration: T.end, palette: P, fonts: FONTS, faces: FACES, timeline, light: drop,
  blur: t => { let n = 4; for (const [a, b, k] of [[.3, 2.4, 12], [1.8, 7.8, 16], [7.4, 16.8, 10], [T.cut - .4, T.cut + 1.6, 20], [T.idea - .3, T.glow + .8, 12]]) if (t >= a && t <= b) n = Math.max(n, k); return n; } });
