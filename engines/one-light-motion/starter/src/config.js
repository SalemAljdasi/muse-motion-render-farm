// The brand of this film. Two colours are enough: everything else is mixed from them (engine/brand.js).
import { palette } from 'one-light';
export const W = WIDTH, H = HEIGHT, TALL = H > W;
export const P = palette({ dark: 'DARK', light: 'LIGHT' }); // accent: '#…' if the brand has one
// Own fonts: put the files in assets/fonts, list them here, name them in FACES.
export const FONTS = []; // { family: 'My Arabic', src: 'assets/fonts/MyArabic-Bold.ttf', weight: 700 }
export const FACES = {}; // { ar: 'My Arabic', la: 'My Latin' }
