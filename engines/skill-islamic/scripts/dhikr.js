// Dhikr reel: one phrase in, a counted misbaha reel out.
//   node scripts/dhikr.js --project projects/dhikr/istighfar --phrase "أستغفر الله" [--count 100] [--dt 0.8]
//        [--theme rain] [--handle @name] [--no-tick] [--stills 3,20,60] [--preview] [--out name] [--workers 4]
// Reads/writes <project>/dhikr.json (phrase + overrides), picks the preset from engine/dhikr-presets.json,
// renders engine/dhikr.html frame by frame and mixes a quiet ambience bed (+ a soft bead tick per count).
const path = require('path'), fs = require('fs'), os = require('os'), { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');
const ROOT = path.resolve(__dirname, '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const flag = k => process.argv.includes('--' + k);
const LIB = path.join(__dirname, '..', 'assets', 'audio');   // CC0 / CC-BY beds shipped with the skill (see assets/audio/CREDITS.md)

const PROJ = path.resolve(arg('project', 'projects/dhikr/' + Date.now()));
fs.mkdirSync(PROJ, { recursive: true });
const jf = path.join(PROJ, 'dhikr.json');
let user = fs.existsSync(jf) ? JSON.parse(fs.readFileSync(jf, 'utf8')) : {};
if (arg('phrase')) user.phrase = arg('phrase');
if (arg('count')) user.N = +arg('count');
if (arg('dt')) user.dt = +arg('dt');
if (arg('theme')) user.theme = arg('theme');
if (arg('handle')) user.handle = arg('handle');
if (flag('no-tick')) user.tick = false;
if (!user.phrase) { console.error('give --phrase "سبحان الله" (or a dhikr.json with "phrase")'); process.exit(1); }
fs.writeFileSync(jf, JSON.stringify(user, null, 2));

// ---------- pick the preset ----------
const norm = s => String(s).replace(/[ً-ْٰـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
  .replace(/[^ء-ي\s]/g, ' ').replace(/\s+/g, ' ').trim();
const PRE = JSON.parse(fs.readFileSync(path.join(ROOT, 'engine', 'dhikr-presets.json'), 'utf8')).presets;
const said = norm(user.phrase);
let best = null, bestLen = 0;
for (const p of PRE) for (const m of p.match) { const n = norm(m); if (said.includes(n) && n.length > bestLen) { best = p; bestLen = n.length; } }
const preset = user.preset ? PRE.find(p => p.id === user.preset) : (best || PRE.find(p => p.id === 'generic'));
const cfg = Object.assign({}, preset, user);
// the preset's own spelling (with tashkeel) wins when the user's phrase is just that dhikr
// (only when it is the very same words: a longer or different phrase keeps the user's own wording)
if (preset.phrase && best && !user.keepPhrase && norm(preset.phrase.replace(/\|/g, ' ')) === said) cfg.phrase = preset.phrase;
if (!best && !user.preset && !user.theme)
  console.log('  NOTE: no preset for this phrase. As director, write theme / sub / stages / outro / audio (and the phrase with tashkeel) into dhikr.json - see references/dhikr.md');
cfg.intro = cfg.intro ?? 2.4;
cfg.outroDur = cfg.outroDur ?? 7.5;
cfg.total = cfg.intro + (cfg.N - 1) * cfg.dt + cfg.outroDur;
const FPS = 30, DUR = cfg.total, preview = flag('preview');
const tCount = k => cfg.intro + (k - 1) * cfg.dt;
console.log(`preset ${preset.id} (theme ${cfg.theme}), ${cfg.N} x ${cfg.dt}s -> ${DUR.toFixed(1)} s  phrase: ${cfg.phrase}`);

const { chromium } = require(require.resolve('playwright', { paths: [ROOT] }));
function findChrome() {
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'), path.join(os.homedir(), '.cache', 'ms-playwright'), path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright')].filter(Boolean);
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    for (const d of fs.readdirSync(r).filter(d => d.startsWith('chromium_headless_shell-')).sort().reverse())
      for (const sub of ['chrome-headless-shell-win64/chrome-headless-shell.exe', 'chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-headless-shell-mac-x64/chrome-headless-shell']) {
        const exe = path.join(r, d, sub); if (fs.existsSync(exe)) return exe;
      }
  }
}
async function openPage(scale) {
  const b = await chromium.launch({ executablePath: findChrome(), args: ['--force-color-profile=srgb', '--font-render-hinting=none'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: scale });
  pg.on('pageerror', e => { console.error('[page error]', e.message); process.exit(1); });
  await pg.goto(pathToFileURL(path.join(ROOT, 'engine', 'dhikr.html')).href);
  await pg.evaluate(() => window.ready);
  await pg.evaluate(c => window.setup(c), cfg);
  return { b, pg };
}

// ---------- sound: ambience bed + soft bead ticks (no music, no voice) ----------
function tickWav(file) {
  const sr = 48000, n = Math.ceil(DUR * sr), buf = new Float32Array(n);
  let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff) * 2 - 1;
  for (let k = 1; k <= cfg.N; k++) {
    for (const [off, amp, f] of [[0, 1, 2300], [0.024, 0.55, 2700]]) {
      const s0 = Math.round((tCount(k) + off) * sr); let prev = 0;
      for (let i = 0; i < 0.06 * sr && s0 + i < n; i++) {
        const t = i / sr, nz = rnd(), hp = nz - prev; prev = nz;
        buf[s0 + i] += amp * (0.5 * hp * Math.exp(-t / 0.0035) + 0.35 * Math.sin(2 * Math.PI * f * t) * Math.exp(-t / 0.011) + 0.25 * Math.sin(2 * Math.PI * 520 * t) * Math.exp(-t / 0.02));
      }
    }
  }
  const out = Buffer.alloc(44 + n * 2);
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * 2, 4); out.write('WAVEfmt ', 8); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
  out.writeUInt32LE(sr, 24); out.writeUInt32LE(sr * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34); out.write('data', 36); out.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(buf[i] * 0.09 * 32767))), 44 + i * 2);
  fs.writeFileSync(file, out);
}
function mixAudio(file) {
  const SYN = { air: 'anoisesrc=c=pink:a=0.6:r=48000,highpass=f=90,lowpass=f=650', waves: 'anoisesrc=c=brown:a=0.8:r=48000,lowpass=f=900,highpass=f=60,tremolo=f=0.11:d=0.8' };
  const countEnd = tCount(cfg.N), inputs = [], parts = []; let i = 0;
  for (const lay of cfg.audio || [{ synth: 'air', vol: -30 }]) {
    let src = lay.lib ? path.join(LIB, lay.lib) : null;
    if (src && !fs.existsSync(src)) { console.log('  (ambience missing, soft air instead):', lay.lib); src = null; }
    if (src) inputs.push('-stream_loop', '-1', '-i', src); else inputs.push('-f', 'lavfi', '-t', DUR.toFixed(2), '-i', SYN[lay.synth] || SYN.air);
    const a = lay.from != null ? Math.max(0, cfg.intro + lay.from * (countEnd - cfg.intro)) : 0;
    const z = lay.to != null && lay.to < 1.1 ? cfg.intro + lay.to * (countEnd - cfg.intro) : DUR;
    parts.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:${DUR.toFixed(2)},asetpts=PTS-STARTPTS,volume=${lay.vol ?? -28}dB,` +
      `afade=t=in:st=${a.toFixed(2)}:d=${a ? 3 : 1.5},afade=t=out:st=${Math.max(0, Math.min(z, DUR) - 3).toFixed(2)}:d=3[l${i}]`);
    i++;
  }
  // the bed stays very quiet and steady (user rule): beds are mixed, then held at a fixed low loudness
  // (cfg.bedLufs, default -42), and the ticks sit on top at a fixed gain; no loudnorm over the whole mix,
  // so the quiet outro is not pumped back up.
  const nb = i, bedLufs = cfg.bedLufs ?? -42;
  parts.push([...Array(nb).keys()].map(k => `[l${k}]`).join('') + `amix=inputs=${nb}:normalize=0:duration=longest,loudnorm=I=${bedLufs}:TP=-9:LRA=5[bed]`);
  let mixIn = '[bed]', n = 1;
  if (cfg.tick !== false) { const tw = path.join(PROJ, 'work_tick.wav'); tickWav(tw); inputs.push('-i', tw); parts.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${cfg.tickGain ?? 16}dB[tk]`); i++; mixIn += '[tk]'; n++; }
  const fc = parts.join(';') + ';' + mixIn + `amix=inputs=${n}:normalize=0:duration=longest,aresample=48000,alimiter=limit=0.7,` +
    `afade=t=in:d=0.8,afade=t=out:st=${(DUR - 1.4).toFixed(2)}:d=1.4,atrim=0:${DUR.toFixed(2)}[a]`;
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', fc, '-map', '[a]', '-c:a', 'pcm_s16le', file], { stdio: 'inherit' });
  if (r.status) { console.error('audio mix failed'); process.exit(1); }
}

(async () => {
  const OUT = path.join(PROJ, 'out'); fs.mkdirSync(OUT, { recursive: true });
  const stills = arg('stills', null);
  if (stills) {
    const { b, pg } = await openPage(1);
    // a still is seconds, or '50%' (progress through the counting), or 'end' (the closing page)
    const when = v => v === 'end' ? DUR - 1.6 : v.endsWith('%') ? cfg.intro + (+v.slice(0, -1) / 100) * (cfg.N - 1) * cfg.dt + 0.5 : +v;
    for (const s of stills.split(',').map(when)) {
      await pg.evaluate(t => window.frame(t), s);
      const f = path.join(OUT, `still_${s.toFixed(2)}.jpg`); await pg.screenshot({ path: f, type: 'jpeg', quality: 90 }); console.log(f);
    }
    await b.close(); return;
  }
  const N = Math.round(DUR * FPS), FR = path.join(OUT, '_frames'), Wk = +arg('workers', 5);
  fs.rmSync(FR, { recursive: true, force: true }); fs.mkdirSync(FR, { recursive: true });
  const t0 = Date.now(); let done = 0;
  await Promise.all(Array.from({ length: Wk }, async (_, w) => {
    const { b, pg } = await openPage(preview ? 0.5 : 1);
    for (let f = Math.floor(N * w / Wk); f < Math.floor(N * (w + 1) / Wk); f++) {
      await pg.evaluate(t => window.frame(t), f / FPS);
      await pg.screenshot({ path: path.join(FR, String(f).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: preview ? 86 : 94 });
      if (++done % 300 === 0) console.log(`  ${done}/${N} frames  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    await b.close();
  }));
  const MIX = path.join(FR, '_mix.wav'); mixAudio(MIX);
  const name = arg('out', preview ? 'preview' : 'dhikr_' + preset.id), video = path.join(OUT, name + '.mp4');
  const r = spawnSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', path.join(FR, '%05d.jpg'), '-i', MIX,
    '-c:v', 'libx264', '-preset', preview ? 'veryfast' : 'medium', '-crf', preview ? '23' : '21', '-maxrate', '2600k', '-bufsize', '5200k', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '192k', '-t', DUR.toFixed(3), '-movflags', '+faststart', video], { stdio: 'inherit' });
  if (r.status) { console.error('ffmpeg failed'); process.exit(1); }
  if (!flag('keep-frames')) fs.rmSync(FR, { recursive: true, force: true });
  fs.rmSync(path.join(PROJ, 'work_tick.wav'), { force: true });
  console.log(`done ${video}  ${DUR.toFixed(1)} s, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
})();
