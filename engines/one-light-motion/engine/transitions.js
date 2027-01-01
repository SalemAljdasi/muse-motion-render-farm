// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// Ways from one world to the next. Each returns what Film.timeline(t) returns. p runs 0→1, already eased. W,H are the film's size.
import { lerp, clamp, ease } from './core.js';
/** the camera goes into a rectangle of A (a screen, a window, a card); B is inside it */
export const into = (A, B, p, { x, y, w, h, rad = 40 }, W, H) => { const z = Math.exp(p * Math.log(Math.max(W / w, H / h) * 1.05)), ox = (W / 2 - x) * p * z, oy = (H / 2 - y) * p * z; return { A, B, moveA: [ox, oy, z, 0], moveB: [0, 0, lerp(.82, 1, p), 0], mask: { type: 'rect', x: W / 2 + (x - W / 2) * z + ox, y: H / 2 + (y - H / 2) * z + oy, w: w * z, h: h * z, rad: rad * z * (1 - p), a: clamp(p * 5), rim: .4 * (1 - p) } }; };
/** the outgoing world A folds into a card that lies on B. Keep the card itself drawn in B at the same place. */
export const fold = (A, B, p, { x, y, w, h, rad = 48 }, W, H) => ({ A: B, B: A, mask: { type: 'rect', x: lerp(W / 2, x, p), y: lerp(H / 2, y, p) - Math.sin(p * Math.PI) * H * .03, w: lerp(W, w, p), h: lerp(H, h, p), rad: lerp(0, rad, clamp(p * 3)), rot: -.14 * Math.sin(p * Math.PI), fit: true, a: 1 - clamp((p - .93) / .07), shadow: clamp(p * 4) } });
/** a circle of B opens in A: from a pin, an eye, a button */
export const iris = (A, B, p, { x, y }, W, H) => ({ A, B, moveA: [0, 0, 1 + p * .22, 0], mask: { type: 'circle', x, y, r: 6 + p * Math.hypot(W, H) * 1.02, rim: 1.1 * (1 - p * .7) } });
/** a line runs across and the picture opens behind it like a zip. dir -1: from right to left (Arabic), 1: from left to right. Send the light along zipHead(). */
export const zipHead = (p, dir, W) => (dir < 0 ? lerp(W * 1.07, -W * .58, p) : lerp(-W * .07, W * 1.58, p));
export const zip = (A, B, p, { y, dir = -1 }, W, H) => ({ A, B, mask: { type: 'zip', x: zipHead(p, dir, W), y, w: -dir * W * .56, h: H * .6, rim: .8, shadow: .6 } });
/** B slides in as a panel over a part of the frame. side 1 = right half, -1 = left half. Use grow() to let it take the whole frame. */
export const panel = (A, B, p, { side = 1, share = .5 }, W, H) => { const w = W * share, x1 = side > 0 ? W - w / 2 : w / 2; return { A, B, mask: { type: 'rect', x: lerp(side > 0 ? W + w / 2 : -w / 2, x1, p), y: H / 2, w, h: H * 1.02, shadow: .5 } }; };
export const grow = (A, B, p, { side = 1, share = .5 }, W, H) => { const w = W * share, x1 = side > 0 ? W - w / 2 : w / 2; return { A, B, mask: { type: 'rect', x: lerp(x1, W / 2, p), y: H / 2, w: lerp(w, W * 1.02, p), h: H * 1.02, shadow: .5 } }; };
/** A is cut along a blade and both halves leave; B was behind it */
export const part = (A, B, u, { x, angle = .1 }, W, H) => { const p = u < .22 ? .05 * ease.outCubic(u / .22) : .05 + .95 * ease.inOutCubic((u - .22) / .78); return { A, B, mask: { type: 'part' }, cut: { x, y: H / 2, angle, gap: p * W * .57, slide: H * .037 * ease.outExpo(clamp(u * 3.5)) } }; };
/** the frame is cut and heals again: d = seconds since the cut. Returns null when it has healed. */
export const slice = (A, d, { x, angle = .1, c }, W, H) => { const k = d <= 0 ? 0 : Math.exp(-d * 7.5) * (1 - Math.exp(-d * 60)); return k > .1 ? { A, cut: { x, y: H / 2, angle, gap: H * .022 * k, slide: H * .054 * k, c } } : { A }; };
