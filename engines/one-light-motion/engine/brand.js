// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// Two colours in, a whole film palette out.
import { mix, rgb, clamp } from './core.js';
const hsl = c => { const [r, g, b] = rgb(c), M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d === 0 ? 0 : ((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) / 6, d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1)), l]; };
const hex = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h * 12) % 12; return Math.round(clamp(l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255).toString(16).padStart(2, '0'); }; return '#' + f(0) + f(8) + f(4); };
/**
 * palette({ dark:'#0e4027', light:'#f6f0e4', accent? }) → every tone the engine asks for.
 * dark, light: the two brand colours, used as they are. accent: a third brand colour; without one a living tone of the dark colour is made.
 */
export function palette({ dark, light, accent }) {
  const [h, s] = hsl(dark), k = Math.min(1, s), tone = (a, l) => hex(h, Math.min(.85, k * a), l), a = accent ?? tone(.75, .40);
  return { dark, light, accent: a, abyss: mix(dark, '#000000', .72), deep: mix(dark, '#000000', .35), lift: tone(.95, .22), glow: accent ? mix(dark, accent, .6) : tone(.75, .36), haze: tone(.42, .76), white: mix(light, '#ffffff', .7), ink: mix(dark, '#000000', .25), soft: tone(.5, .34), warm: mix(light, '#ffcf7a', .5),
    bgDark: [mix(dark, '#000000', .60), mix(dark, '#000000', .18), tone(.95, .19)], bgLight: [mix(light, '#ffffff', .4), mix(light, dark, .025)] };
}
