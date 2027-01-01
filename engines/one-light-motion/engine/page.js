// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// Runs inside Chrome: loads fonts and the film, then hands finished frames to render.mjs.
import { faces } from './draw.js';
const q = new URLSearchParams(location.search), base = [['IBM Plex Sans Arabic', '/engine/fonts/IBMPlexSansArabic-Regular.ttf', '400'], ['IBM Plex Sans Arabic', '/engine/fonts/IBMPlexSansArabic-Bold.ttf', '700'], ['Inter Tight', '/engine/fonts/InterTight-Variable.ttf', '100 900'], ['DM Mono', '/engine/fonts/DMMono-Medium.ttf', '500']];
const { default: film } = await import('/' + q.get('film')); const own = (film.fonts ?? []).map(f => [f.family, '/' + f.src, String(f.weight ?? 400)]);
await Promise.all([...base, ...own].map(async ([name, url, weight]) => { const f = new FontFace(name, `url("${encodeURI(url)}")`, { weight }); try { document.fonts.add(await f.load()); } catch { throw Error('Font not loaded: ' + url); } }));
faces(film.faces); await film.init(+q.get('scale') || 1);
window.draw = async (t, id, stamp) => { const c = film.render(t), g = c.g; if (stamp) { const s = t.toFixed(2) + ' s', h = Math.max(16, c.height * .05); g.font = `600 ${h * .7}px monospace`; const w = g.measureText(s).width + h * .5; g.fillStyle = 'rgba(0,0,0,.7)'; g.fillRect(0, c.height - h, w, h); g.fillStyle = '#ffe08a'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.direction = 'ltr'; g.fillText(s, h * .25, c.height - h / 2); } await fetch('/pixels/' + id, { method: 'POST', body: g.getImageData(0, 0, c.width, c.height).data }); };
window.film = { width: film.cw, height: film.ch, fps: film.fps, duration: film.duration };
