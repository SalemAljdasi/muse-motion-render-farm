// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// Time, easing, seeded chance. Every value in a film is a pure function of t, so any frame can be drawn alone and twice the same.
export const TAU = Math.PI * 2;
export const clamp = (v, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);
export const lerp = (a, b, u) => a + (b - a) * u;
export const ease = {
  linear: u => u,
  inQuad: u => u * u, outQuad: u => u * (2 - u),
  inCubic: u => u * u * u, outCubic: u => 1 + (u - 1) ** 3, inOutCubic: u => (u < .5 ? 4 * u ** 3 : 1 + 4 * (u - 1) ** 3),
  outQuint: u => 1 + (u - 1) ** 5,
  outExpo: u => (u >= 1 ? 1 : 1 - 2 ** (-10 * u)), inExpo: u => (u <= 0 ? 0 : 2 ** (10 * (u - 1))),
  outBack: u => { const s = 1.6, v = u - 1; return 1 + (s + 1) * v ** 3 + s * v * v; },
};
/** progress 0→1 of a move that starts at `start` and lasts `dur` */
export const tween = (t, start, dur, fn = ease.outCubic) => fn(clamp((t - start) / dur));
/** keyframes [[time, value, ease?], …]. value: number or array. The ease belongs to the part that ends at that key. */
export function track(t, keys, fn = ease.inOutCubic) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [b, y, f] = keys[i]; if (t <= b) { const [a, x] = keys[i - 1], p = (f ?? fn)((t - a) / (b - a)); return Array.isArray(x) ? x.map((v, k) => lerp(v, y[k], p)) : lerp(x, y, p); } }
  return keys[keys.length - 1][1];
}
/** damped spring 0→1. freq = swings per second, damp < 1 overshoots */
export const spring = (dt, freq = 2.2, damp = .5) => { if (dt <= 0) return 0; const w = TAU * freq, d = w * Math.sqrt(1 - damp * damp); return 1 - Math.exp(-damp * w * dt) * (Math.cos(d * dt) + damp * w / d * Math.sin(d * dt)); };
/** a hit that rings out: starts and ends at 0. Add it to position, scale or rotation */
export const kick = (dt, freq = 3, damp = .3) => { if (dt <= 0) return 0; const w = TAU * freq, d = w * Math.sqrt(1 - damp * damp); return Math.exp(-damp * w * dt) * Math.sin(d * dt); };
export function random(seed = 1) { let a = seed * 0x9e3779b1 >>> 0; return () => { a = a + 0x9e3779b9 | 0; let z = a ^ a >>> 16; z = Math.imul(z, 0x21f0aaad); z ^= z >>> 15; z = Math.imul(z, 0x735a2d97); return ((z ^ z >>> 15) >>> 0) / 4294967296; }; }

const plain = s => s.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}.]/gu, '').replace(/\.+$/, '').toLowerCase();
/** plan/words.json → at('word', nth): the second in which the word is heard. Throws when the word was not spoken, so nothing is timed by guess. */
export function timing(words) { return (s, nth = 1) => { const hit = words.filter(w => plain(w.w) === plain(s))[nth - 1]; if (!hit) throw Error(`"${s}" (${nth}) is not in the voice: ${words.map(w => w.w).join(' ')}`); return hit.t; }; }
/** plan/warp.json → function: moment of the edited voice → moment of the film as it was written. Monotone cubic, so speed never jumps. */
export function warp(K) {
  const s = K.slice(1).map((k, i) => (k[1] - K[i][1]) / (k[0] - K[i][0])), m = K.map((_, i) => (i === 0 ? s[0] : i === K.length - 1 ? s[i - 1] : 2 * s[i - 1] * s[i] / (s[i - 1] + s[i])));
  return t => { let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [a, x] = K[i], [b, y] = K[i + 1], h = b - a, u = clamp((t - a) / h), q = u * u, c = q * u; return (2 * c - 3 * q + 1) * x + (c - 2 * q + u) * h * m[i] + (3 * q - 2 * c) * y + (c - q) * h * m[i + 1]; };
}
// colour
const memo = new Map();
export function rgb(h) { let v = memo.get(h); if (!v) { const n = parseInt(h.slice(1, 7), 16); memo.set(h, v = [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]); } return v; }
export const mix = (a, b, u) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(clamp(lerp(v, B[i], u)) * 255).toString(16).padStart(2, '0')).join(''); };
export const alpha = (h, a) => { const c = rgb(h); return `rgba(${c.map(v => Math.round(v * 255)).join()},${clamp(a)})`; };
