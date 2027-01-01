// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// The light: one drop that goes through the whole film. It stretches with its speed, can turn into a blade, and rests on what matters.
import { clamp, lerp, tween, ease } from './core.js';
/**
 * light({ keys, hide, blades, onLight }) → function for Film.light
 *   keys   [[t, x, y, r, ease?, arc?], …] or [t, fn, 0, r, ease?, arc?] with fn(t) → [x, y] to follow something. arc bends the way: .2 = a fifth of the distance.
 *   hide   [[from, to], …] moments without it (it has become something else)
 *   blades [[from, to, angle?], …] moments in which it is a vertical blade
 *   onLight(t) → true while it is seen on a light world: then it is a solid drop with a shadow, not a lamp
 */
export function light({ keys, hide = [], blades = [], onLight = () => false, trail = .088, bladeH = 150 }) {
  const at = (k, t) => (typeof k[1] === 'function' ? k[1](t) : [k[1], k[2]]);
  const pos = t => { let i = 1; while (i < keys.length - 1 && t > keys[i][0]) i++; const a = keys[i - 1], b = keys[i], p = (b[4] ?? ease.linear)(clamp((t - a[0]) / (b[0] - a[0]))), A = at(a, t), B = at(b, t), dx = B[0] - A[0], dy = B[1] - A[1], k = (b[5] ?? 0) * Math.sin(Math.PI * p); return [A[0] + dx * p - dy * k, A[1] + dy * p + dx * k, lerp(a[3], b[3], p)]; };
  const f = t => {
    if (t < keys[0][0] || hide.some(([a, b]) => t >= a && t < b)) return { a: 0 }; const p = pos(t); let since = keys[0][0]; for (const [, b] of hide) if (t >= b) since = Math.max(since, b);
    const pts = [p]; for (let i = 1; i < 14; i++) { const u = t - i * trail / 13; if (u < since) break; const q = pos(u); pts.push([q[0], q[1], Math.min(q[2], p[2] + 8) * (1 - i * .052)]); }
    let bar = 0, angle = 0; for (const [a, b, g = .1] of blades) if (t > a && t < b) { bar = tween(t, a, .1, ease.inOutCubic); angle = g; } const L = onLight(t) ? 1 : 0;
    return { a: p[2] < 2 ? clamp(p[2] - 1) : 1, pts: bar > .3 ? [p] : pts, r: p[2] * (1 + .05 * Math.sin(t * 16)), bar, barH: bladeH, angle, onLight: L, glow: L ? p[2] * 1.2 + 8 : p[2] * 1.9 + 18 };
  }; f.pos = pos; return f;
}
