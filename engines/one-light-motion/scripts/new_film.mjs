#!/usr/bin/env node
// One Light Motion · © 2026 majdhkeem · see LICENSE.txt
// node new_film.mjs "D:/videos/my film" [--size 1920x1080|1080x1920|1080x1080] [--dark #0e4027] [--light #f6f0e4]
// Makes a project that carries its own copy of the engine, so an update of the skill never changes a finished film.
import { cp, mkdir, readFile, writeFile } from 'node:fs/promises'; import { existsSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const SKILL = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf('--' + k); return i < 0 ? d : a[i + 1]; };
if (!a[0] || a[0].startsWith('--')) { console.error('Give the project folder.'); process.exit(1); } const to = path.resolve(a[0]); if (existsSync(path.join(to, 'src/film.js'))) { console.error('There is already a film in ' + to + '. Nothing was changed.'); process.exit(1); }
const [w, h] = opt('size', '1920x1080').split('x').map(Number), dark = opt('dark', '#0e4027'), light = opt('light', '#f6f0e4'); if (!(w > 0 && h > 0) || ![dark, light].every(c => /^#[0-9a-f]{6}$/i.test(c))) { console.error('Size looks like 1920x1080, colours like #0e4027.'); process.exit(1); }
for (const d of ['assets/voice', 'assets/fonts', 'assets/logo', 'plan', 'cache', 'renders']) await mkdir(path.join(to, d), { recursive: true });
await cp(path.join(SKILL, 'engine'), path.join(to, 'engine'), { recursive: true }); await cp(path.join(SKILL, 'starter'), to, { recursive: true }); await mkdir(path.join(to, 'tools'), { recursive: true }); for (const f of ['voice.py', 'mix.py']) await cp(path.join(SKILL, 'scripts', f), path.join(to, 'tools', f));
const f = path.join(to, 'src/config.js'); await writeFile(f, (await readFile(f, 'utf8')).replace('WIDTH', w).replace('HEIGHT', h).replace('DARK', dark).replace('LIGHT', light));
console.log(`Project ready: ${to}\n  cd there, then: node engine/render.mjs sheet 0:9 .3 cache/a.jpg`);
