// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// Type and 2D vocabulary. Words are the smallest unit: Arabic letters are joined, so nothing here animates single letters.
import { clamp, lerp, tween, ease, TAU, mix, alpha } from './core.js';
const FAM = { ar: 'IBM Plex Sans Arabic', la: 'Inter Tight', mono: 'DM Mono' }; let OFF = { ar: .3, la: .35, mono: .33 };
const mc = document.createElement('canvas').getContext('2d'), wc = document.createElement('canvas'), wg = wc.getContext('2d');
export const isArabic = s => /[\u0600-\u06FF]/.test(s);
const kind = (s, fam) => fam ?? (isArabic(s) ? 'ar' : 'la');
export const font = (size, wt = 700, k = 'ar') => `${wt} ${size}px "${FAM[k] ?? k}"`;
/** faces({ ar:'SST Arabic', la:'Helvetica' }) after the fonts are loaded: measures where the optical middle of a line is */
export function faces(f = {}) { Object.assign(FAM, f); for (const [k, s] of [['ar', 'السعر'], ['la', 'Hax'], ['mono', 'x0']]) { mc.font = font(200, 700, k); mc.direction = k === 'ar' ? 'rtl' : 'ltr'; const m = mc.measureText(s); OFF[k] = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 400; } }
export function measure(s, size, wt = 700, fam) { const k = kind(s, fam); mc.font = font(size, wt, k); mc.direction = isArabic(s) ? 'rtl' : 'ltr'; return mc.measureText(s).width; }
const UP = 1.2, DOWN = .9;
/**
 * One word, centred on x,y. p 0→1: it rises from behind its line, out of focus → sharp. q 0→1: it leaves upwards. gleam 0→1: light crosses it once.
 * { size, wt, color, grad:[top, bottom], fam:'ar|la|mono' }
 */
export function word(g, S, s, { x, y, size, wt = 700, color = '#fff', grad, fam, p = 1, q = 0, gleam = 1, gleamC = '#fff' }) {
  if (p <= 0 || q >= 1) return; const k = kind(s, fam), w = measure(s, size, wt, k), off = OFF[k] ?? .33;
  const paint = (c, cx, cy) => { c.font = font(size, wt, k); c.direction = isArabic(s) ? 'rtl' : 'ltr'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; if (grad) { const l = c.createLinearGradient(0, cy - size * .5, 0, cy + size * .5); grad.forEach((v, i) => l.addColorStop(i / (grad.length - 1), v)); c.fillStyle = l; } else c.fillStyle = color; c.fillText(s, cx, cy + size * off); };
  const shine = gleam > 0 && gleam < 1; if (p >= 1 && q <= 0 && !shine) { g.save(); paint(g, x, y); g.restore(); return; }
  const e = ease.outExpo(clamp(p)), u = ease.inCubic(clamp(q)), pad = size * .35, bw = w + pad * 2, bh = size * (UP + DOWN), cw = Math.ceil(bw * S), ch = Math.ceil(bh * S); if (wc.width < cw) wc.width = cw; if (wc.height < ch) wc.height = ch;
  wg.setTransform(1, 0, 0, 1, 0, 0); wg.globalCompositeOperation = 'source-over'; wg.filter = 'none'; wg.globalAlpha = 1; wg.clearRect(0, 0, wc.width, wc.height); wg.setTransform(S, 0, 0, S, 0, 0); const bl = ((1 - e) + u) * size * .1 * S; if (bl > .3) wg.filter = `blur(${bl}px)`; paint(wg, bw / 2, size * UP + (1 - e) * size * .92 - u * size * .3); wg.filter = 'none';
  if (shine) { wg.globalCompositeOperation = 'source-atop'; const r = size * .9, m = ease.inOutCubic(gleam), c = isArabic(s) ? lerp(bw * 1.25, -bw * .25, m) : lerp(-bw * .25, bw * 1.25, m), l = wg.createLinearGradient(c - r, 0, c + r, size * .35); l.addColorStop(0, alpha(gleamC, 0)); l.addColorStop(.5, gleamC); l.addColorStop(1, alpha(gleamC, 0)); wg.fillStyle = l; wg.fillRect(0, 0, bw, bh); }
  if (p < 1 || q > 0) { wg.globalCompositeOperation = 'destination-in'; const l = wg.createLinearGradient(0, 0, 0, bh); l.addColorStop(0, q > 0 ? 'rgba(0,0,0,0)' : '#000'); l.addColorStop(.14, '#000'); l.addColorStop(.82, '#000'); l.addColorStop(1, p < 1 ? 'rgba(0,0,0,0)' : '#000'); wg.fillStyle = l; wg.fillRect(0, 0, bw, bh); }
  g.save(); g.globalAlpha *= clamp(p * 5) * (1 - u); g.drawImage(wc, 0, 0, cw, ch, x - bw / 2, y - size * UP, cw / S, ch / S); g.restore();
}
/**
 * A line of words, centred on x, in reading direction. words: [{ s, at, wt, color, grad, k: relative size, gleam: true }]
 * `at` = when the word is heard. out = when the line leaves. Shrinks to maxW. Returns [{ x, w }] per word.
 */
export function row(g, S, t, { x, y, size, words, gap = .26, out, dur = .46, maxW = Infinity, gleamC }) {
  const sum = z => words.reduce((a, o) => a + measure(o.s, z * (o.k ?? 1), o.wt ?? 700, o.fam), 0) + gap * z * (words.length - 1), rtl = words.some(o => isArabic(o.s)); size *= Math.min(1, maxW / sum(size)); const tot = sum(size); let c = rtl ? x + tot / 2 : x - tot / 2; const d = rtl ? -1 : 1, box = [];
  words.forEach((o, i) => { const z = size * (o.k ?? 1), w = measure(o.s, z, o.wt ?? 700, o.fam), X = c + d * w / 2; c += d * (w + gap * size); box.push({ x: X, w }); word(g, S, o.s, { x: X, y, size: z, wt: o.wt, color: o.color, grad: o.grad, fam: o.fam, p: clamp((t - o.at) / (o.dur ?? dur)), q: out != null ? clamp((t - out - i * .015) / .2) : 0, gleam: o.gleam ? clamp((t - o.at - .2) / .6) : 1, gleamC: o.gleamC ?? gleamC }); }); return box;
}
/**
 * The caption system: a small lead line and a large key line at one fixed place for the whole film.
 * lead, key: [[text, at], …]. The lead may stay while the key changes: give the lead its own leadOut and call it again with a new key.
 */
export function caption(a, t, { lead = [], key = [], leadOut, out, light = false, x = a.W / 2, y, leadSize = 82, keySize = 156, gap = 142 }) {
  const P = a.P, c = light ? mix(P.accent, P.dark, .35) : P.haze, kg = light ? [mix(P.ink, '#000000', .1), P.ink] : [P.white, mix(P.light, P.haze, .35)]; const w = a.W * .86;
  if (lead.length) row(a.f, a.S, t, { x, y, size: leadSize, maxW: w, words: lead.map(([s, at]) => ({ s, at: at - .02, wt: 400, color: c })), out: leadOut ?? out });
  if (key.length) row(a.f, a.S, t, { x, y: y + gap, size: keySize, maxW: w, words: key.map(([s, at]) => ({ s, at: at - .02, wt: 700, grad: kg, gleam: true, gleamC: P.accent })), out });
}
export function label(g, s, x, y, size, { wt = 400, color = '#fff', align = 'center', a = 1, fam } = {}) { const k = kind(s, fam); g.save(); g.globalAlpha *= a; g.font = font(size, wt, k); g.direction = isArabic(s) ? 'rtl' : 'ltr'; g.textAlign = align; g.textBaseline = 'alphabetic'; g.fillStyle = color; g.fillText(s, x, y + size * (OFF[k] ?? .33)); g.restore(); }

export function box(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); }
/** a crisp line on layer 'b' or 'f' and the same line on the glow layer */
export function line(a, path, { w = 2.5, color, a: al = 1, glow = .8, gw = 10, layer = 'b' } = {}) { if (al <= .003) return; for (const [g, k, lw] of [[a[layer], 1, w], ...(glow > 0 ? [[a.G, glow, gw]] : [])]) { g.save(); g.globalAlpha *= al * k; g.lineWidth = lw; g.strokeStyle = color ?? a.P.haze; g.lineCap = g.lineJoin = 'round'; g.beginPath(); path(g); g.stroke(); g.restore(); } }
/** a dark glass card with a bright upper edge */
export function glass(a, g, x, y, w, h, r, { al = 1, top = .8, bottom = .94, edge = .8 } = {}) { const P = a.P; g.save(); g.globalAlpha *= al; g.save(); g.shadowColor = 'rgba(0,0,0,.42)'; g.shadowBlur = 70 * a.S; g.shadowOffsetY = 34 * a.S; box(g, x, y, w, h, r); g.fillStyle = P.bgDark[1]; g.fill(); g.restore(); let l = g.createLinearGradient(x, y, x + w * .2, y + h); l.addColorStop(0, alpha(mix(P.glow, P.dark, .55), top)); l.addColorStop(1, alpha(mix(P.dark, '#000000', .45), bottom)); box(g, x, y, w, h, r); g.fillStyle = l; g.fill(); l = g.createLinearGradient(x, y, x + w, y + h); [[0, 1], [.4, .16], [.75, .1], [1, .6]].forEach(([o, k]) => l.addColorStop(o, alpha(P.light, edge * k))); box(g, x + 1, y + 1, w - 2, h - 2, r - 1); g.strokeStyle = l; g.lineWidth = 2; g.stroke(); g.restore(); }
/** selection frame of a design tool around a word */
export function selection(g, x, y, w, h, p, color) { if (p <= 0) return; const e = ease.outExpo(clamp(p)), W = w * e, H = h * e; g.save(); g.globalAlpha *= clamp(p * 4); g.strokeStyle = g.fillStyle = color; g.lineWidth = 2.5; g.strokeRect(x - W / 2, y - H / 2, W, H); for (const i of [-1, 0, 1]) for (const j of [-1, 1]) g.fillRect(x + i * W / 2 - 7, y + j * H / 2 - 7, 14, 14); g.restore(); }
/** smooth points through keys, for ribbons and routes */
export function curve(K, n = 400) { const o = [], m = Math.ceil(n / (K.length - 1)); for (let i = 0; i < K.length - 1; i++) { const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(K.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m; o.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3))); } } o.push(K[K.length - 1]); return o; }
/** a ribbon along points, drawn from u0 to u1 of its length, colours along the way */
export function ribbon(g, P, w, u0, u1, cols, shadow = 'rgba(0,0,0,.16)') { const n = P.length - 1, a = Math.max(0, Math.floor(u0 * n)), b = Math.min(n, Math.ceil(u1 * n)); if (b - a < 2) return; const go = (i, j) => { g.beginPath(); g.moveTo(...P[i]); for (let m = i + 1; m <= j; m++) g.lineTo(...P[m]); g.stroke(); }; g.save(); g.lineJoin = 'round'; g.save(); g.translate(6, 16); g.strokeStyle = shadow; g.lineWidth = w * .9; go(a, b); g.restore(); for (let i = a; i < b; i += 6) { const k = i / n * (cols.length - 1), q = Math.floor(k); g.strokeStyle = mix(cols[q], cols[Math.min(cols.length - 1, q + 1)], k - q); g.lineWidth = w; go(i, Math.min(b, i + 7)); } g.restore(); }
/** progress marks of a how-to film; fills in reading direction */
export function steps(a, t, times, { x = a.W / 2, y, rtl = true, light = false, al = 1 } = {}) { const n = times.length, w = 46, gp = 12, tot = n * w + (n - 1) * gp, g = a.f, P = a.P; g.save(); g.globalAlpha *= al; for (let i = 0; i < n; i++) { const k = rtl ? n - 1 - i : i, X = x - tot / 2 + k * (w + gp), u = ease.outExpo(clamp((t - times[i]) / .6)), now = i === n - 1 || t < times[i + 1]; box(g, X, y, w, 6, 3); g.fillStyle = alpha(light ? P.ink : P.light, .17); g.fill(); if (u > 0) { box(g, rtl ? X + w * (1 - u) : X, y, w * u, 6, 3); g.fillStyle = now ? P.accent : alpha(light ? P.dark : P.haze, .5); g.fill(); } } g.restore(); }
/** soft rings for a dark or a light world: depth without objects. Move x and y slowly. */
export const rings = { dark: (P, W, H, x, y) => [{ x: x * W, y: y * H, r: H * .34, w: H * .09, c: P.glow, a: .62, k: .6, gy: -1 }, { x: (1 - x) * W, y: (1 - y) * H * 1.05, r: H * .3, w: H * .16, c: P.lift, a: .7, disc: true }], light: (P, W, H, x, y) => [{ x: x * W, y: y * H, r: H * .38, w: H * .23, c: mix(P.light, P.accent, .24), a: .8, disc: true }, { x: (1 - x) * W, y: (1 - y) * H, r: H * .36, w: H * .23, c: P.warm, a: .5, disc: true }] };
