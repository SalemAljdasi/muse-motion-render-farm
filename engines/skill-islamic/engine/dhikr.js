// Dhikr reel engine: a misbaha counter + a world that grows with every count.
// window.setup(cfg) once, then window.frame(t) draws time t (seconds) on the 1080x1920 canvas.
// cfg comes from scripts/dhikr.js (preset merged with the user's dhikr.json).
'use strict';
const W = 1080, H = 1920;
const cv = document.getElementById('c'), ctx = cv.getContext('2d');
let C = null, TH = null, R = null, L = null;

// ---------- small helpers ----------
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
const easeBack = t => { t = clamp(t); const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const hex = c => { c = c.replace('#', ''); return [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)); };
const mixa = (a, b, t) => { const A = hex(a), B = hex(b); return A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))); };
const rgb = (arr, al = 1) => `rgba(${arr[0]},${arr[1]},${arr[2]},${al})`;
const rgba = (h, al) => rgb(hex(h), al);
function key(p, stops) {   // stops [[p, '#hex'], ...] -> [r,g,b]
  if (p <= stops[0][0]) return hex(stops[0][1]);
  for (let i = 1; i < stops.length; i++) if (p <= stops[i][0]) return mixa(stops[i - 1][1], stops[i][1], ss(stops[i - 1][0], stops[i][0], p));
  return hex(stops[stops.length - 1][1]);
}
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function glow(x, y, r, col, a) {
  if (a <= 0.001) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a * 0.45)); g.addColorStop(1, rgba(col, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function vgrad(y0, y1, c0, c1) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; }
function sky(top, bot, y1 = H) { ctx.fillStyle = vgrad(0, y1, rgb(top), rgb(bot)); ctx.fillRect(0, 0, W, y1); }
function hills(y, amp, seed, col, a = 1) {
  const r = rng(seed), ph = [r() * 6, r() * 6, r() * 6];
  ctx.fillStyle = rgb(col, a); ctx.beginPath(); ctx.moveTo(-20, H);
  for (let x = -20; x <= W + 20; x += 20) ctx.lineTo(x, y - amp * (0.55 * Math.sin(x / 210 + ph[0]) + 0.3 * Math.sin(x / 97 + ph[1]) + 0.15 * Math.sin(x / 41 + ph[2])));
  ctx.lineTo(W + 20, H); ctx.closePath(); ctx.fill();
}
// a quiet robed figure (never a prophet): pose stand | dua | sit | kneel
function person(x, y, s, col, pose = 'stand', a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round';
  if (pose === 'sit' || pose === 'kneel') {
    ctx.beginPath(); ctx.moveTo(-46, 0); ctx.quadraticCurveTo(-50, -70, -18, -96); ctx.lineTo(18, -96); ctx.quadraticCurveTo(44, -60, 50, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -118, 19, 0, Math.PI * 2); ctx.fill();
    if (pose === 'kneel') { ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-16, -84); ctx.lineTo(-30, -118); ctx.moveTo(16, -84); ctx.lineTo(30, -118); ctx.stroke(); }
  } else {
    ctx.beginPath(); ctx.moveTo(-22, -132); ctx.quadraticCurveTo(-30, -60, -40, 0); ctx.lineTo(40, 0); ctx.quadraticCurveTo(30, -60, 22, -132); ctx.quadraticCurveTo(0, -142, -22, -132); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -156, 19, 0, Math.PI * 2); ctx.fill();
    if (pose === 'dua') { ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-20, -118); ctx.lineTo(-34, -150); ctx.moveTo(20, -118); ctx.lineTo(34, -150); ctx.stroke(); }
  }
  ctx.restore();
}
function wrap(text, maxW) {
  const words = text.split(/\s+/), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); return lines;
}
function shadowed(fn, blur = 18, col = 'rgba(0,0,0,0.55)') { ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = blur; fn(); ctx.restore(); }

// ---------- counting clock ----------
const tCount = k => C.intro + (k - 1) * C.dt;          // time of count k (1..N)
function clock(t) {
  const x = (t - C.intro) / C.dt;
  if (x < 0) return { k: 0, kf: 0, age: 99 };
  const k = Math.min(C.N, Math.floor(x) + 1), age = t - tCount(k);
  return { k, kf: k - 1 + easeOut(age / 0.34), age };
}

// ---------- the misbaha ----------
function strand(S, a) {
  const y0 = L.strandY, sag = 58, sp = 60, kf = S.kf;
  const yAt = x => y0 + sag * (1 - Math.pow((x - 540) / 640, 2));
  ctx.save(); ctx.globalAlpha = a;
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 2; ctx.beginPath();
  for (let x = -40; x <= W + 40; x += 16) x === -40 ? ctx.moveTo(x, yAt(x)) : ctx.lineTo(x, yAt(x)); ctx.stroke();
  const pulse = Math.exp(-S.age * 3.2);
  glow(540, yAt(540), 120, TH.lit || '#F3D27A', 0.18 + 0.32 * pulse);
  for (let g = Math.floor(kf) - 11; g <= Math.floor(kf) + 11; g++) {
    if (g < 0) continue;
    const x = 540 + (kf - g) * sp; if (x < -40 || x > W + 40) continue;
    const y = yAt(x), near = Math.exp(-Math.pow((x - 540) / 64, 2));
    let r = 17 + 11 * near;
    const lit = g >= 1 && g <= S.k, head = g === 0, mark = g > 0 && g % 33 === 0 && g < C.N;
    let base = lit ? (TH.lit || '#F3D27A') : (TH.bead || '#B8D4D6');
    if (head || mark) base = TH.mark || '#E07A4F';
    ctx.save(); ctx.translate(x, y);
    if (mark || head) ctx.scale(0.86, 1.25);
    const gr = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
    gr.addColorStop(0, rgb(mixa(base, '#ffffff', 0.7))); gr.addColorStop(0.45, rgba(base, 1)); gr.addColorStop(1, rgb(mixa(base, '#000000', 0.45)));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    if (lit) { ctx.globalCompositeOperation = 'lighter'; glow(0, 0, r * 2.1, TH.lit || '#F3D27A', 0.16 + 0.25 * near); }
    ctx.restore();
    if (head) {   // the tassel hangs under the first bead
      ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = rgba(TH.mark || '#E07A4F', 0.9);
      ctx.beginPath(); ctx.moveTo(x - 5, y + 30); ctx.lineTo(x + 5, y + 30); ctx.lineTo(x + 16, y + 92); ctx.lineTo(x - 16, y + 92); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  if (S.k > 0 && S.age < 0.9) {   // +1
    ctx.font = '500 30px Alexandria'; ctx.textAlign = 'center'; ctx.direction = 'ltr'; ctx.fillStyle = rgba(TH.lit || '#F3D27A', 1 - S.age / 0.9);
    ctx.fillText('+1', 590, yAt(540) - 44 - S.age * 30);
  }
  ctx.restore();
}
function counter(S, t, a) {
  const cx = 540, cy = L.counterY, r = 66, p = S.k / C.N;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = TH.lit || '#F3D27A'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.001, p)); ctx.stroke();
  const done = S.k >= C.N, pop = 1 + 0.12 * Math.exp(-S.age * 7);
  ctx.translate(cx, cy); ctx.scale(pop, pop);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.direction = 'ltr';
  ctx.font = `700 ${S.k >= 100 ? 54 : 62}px Alexandria`; ctx.fillText(String(S.k), 0, -6);
  ctx.font = '300 22px Alexandria'; ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillText('/ ' + C.N, 0, 36);
  ctx.restore();
  if (C.unit) {   // e.g. 1000 حسنة
    ctx.save(); ctx.globalAlpha = a; ctx.font = '500 30px Alexandria'; ctx.textAlign = 'center'; ctx.direction = 'rtl';
    ctx.fillStyle = TH.lit || '#F3D27A'; ctx.fillText(`${S.k * (C.per || 1)} ${C.unit}`, 540, cy + r + 50); ctx.restore();
  }
  if (done) { const g = ss(0, 1, t - tCount(C.N)); glow(cx, cy, 220, TH.lit || '#F3D27A', 0.35 * g * (1 - 0.5 * ss(1, 3, t - tCount(C.N)))); }
}
function header(t) {
  const rev = ss(0.25, 1.9, t), sub = ss(1.4, 2.4, t);
  ctx.save(); ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${L.size}px Amiri`;
  const lines = L.lines, wmax = Math.max(...lines.map(s => ctx.measureText(s).width));
  ctx.beginPath(); ctx.rect(540 + wmax / 2 + 40 - (wmax + 80) * rev, 0, (wmax + 80) * rev + 10, L.phraseBottom + 20); ctx.clip();
  shadowed(() => { ctx.fillStyle = '#fff'; lines.forEach((s, i) => ctx.fillText(s, 540, L.top + L.lh * (i + 0.5))); }, 26, 'rgba(0,0,0,0.6)');
  ctx.restore();
  ctx.save(); ctx.globalAlpha = sub; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
  if (C.sub) { ctx.font = '300 32px Alexandria'; shadowed(() => { ctx.fillStyle = 'rgba(255,255,255,0.86)'; ctx.fillText(C.sub, 540, L.subY); }, 12); }
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(400, L.divY); ctx.lineTo(680, L.divY); ctx.stroke();
  ctx.fillStyle = TH.lit || '#F3D27A'; ctx.save(); ctx.translate(540, L.divY); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  ctx.restore();
}
// a page of Quran / hadith text with its source
function page(text, cite, kicker, y, size, a, maxW = 900) {
  if (a <= 0.002) return 0;
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${size}px Amiri`;
  const lines = wrap(text, maxW), lh = size * 1.62, h = lines.length * lh + (cite ? 56 : 0) + (kicker ? 56 : 0);
  const g = ctx.createLinearGradient(0, y - 70, 0, y + h + 70);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, 'rgba(0,0,0,0.26)'); g.addColorStop(0.7, 'rgba(0,0,0,0.26)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, y - 70, W, h + 140);
  let yy = y;
  if (kicker) { ctx.font = '500 30px Alexandria'; ctx.fillStyle = TH.lit || '#F3D27A'; ctx.fillText(kicker, 540, yy + 14); yy += 56; ctx.font = `700 ${size}px Amiri`; }
  shadowed(() => { ctx.fillStyle = '#fff'; lines.forEach((s, i) => ctx.fillText(s, 540, yy + lh * (i + 0.5))); }, 16);
  yy += lines.length * lh;
  if (cite) { ctx.font = '300 26px Alexandria'; ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillText(cite, 540, yy + 26); }
  ctx.restore(); return h;
}
function stages(S, t, a) {
  const st = C.stages || []; if (!st.length) return;
  const p = S.kf / C.N; let cur = 0;
  st.forEach((s, i) => { if (p >= s.at) cur = i; });
  // time the current page started: the count where p crossed its 'at'
  const kStart = Math.max(1, Math.ceil(st[cur].at * C.N - 1e-6) + 1), t0 = cur === 0 ? 1.6 : tCount(kStart);
  const fin = ss(0, 0.8, t - t0);
  if (cur > 0) page(st[cur - 1].text, st[cur - 1].cite, null, L.stageY, L.stageSize, a * (1 - ss(0, 0.4, t - t0)));
  page(st[cur].text, st[cur].cite, null, L.stageY, L.stageSize, a * (cur > 0 ? ss(0.35, 0.95, t - t0) : fin));
}

// =================== THEMES ===================
const THEMES = {};

// ----- rain: dry land -> clouds -> rain -> green gardens -> rivers (Nuh 10-12) -----
THEMES.rain = {
  bead: '#B9D3D6', lit: '#F3D27A', mark: '#E07A4F',
  init(r) {
    const cracks = [], tufts = [], drops = [], clouds = [];
    for (let i = 0; i < 38; i++) { let x = 30 + r() * 1020, y = 1250 + r() * 640; const pts = [[x, y]]; for (let j = 0; j < 5; j++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 34; pts.push([x, y]); } cracks.push({ pts, w: 1.5 + r() * 2.5 * ((y - 1200) / 700 + 0.4) }); }
    for (let i = 0; i < 170; i++) tufts.push({ x: r() * W, y: 1215 + Math.pow(r(), 0.8) * 690, d: 0.42 + r() * 0.3 });
    tufts.sort((a, b) => a.y - b.y);
    for (let i = 0; i < 330; i++) drops.push({ x: r() * (W + 200) - 100, y: r(), v: 1500 + r() * 900, l: 26 + r() * 44 });
    for (let i = 0; i < 16; i++) clouds.push({ x: r() * 1300 - 110, y: 860 + r() * 280, s: 0.7 + r() * 0.9, v: 6 + r() * 10, upper: i > 11 });
    const trees = [[160, 1330, 0.95], [330, 1262, 0.55], [745, 1282, 0.7], [900, 1238, 0.45], [620, 1236, 0.42], [90, 1480, 1.25], [460, 1300, 0.62], [860, 1560, 1.3]].map(([x, y, s], i) => ({ x, y, s, i }));
    return { cracks, tufts, drops, clouds, trees };
  },
  draw(S, t) {
    const p = S.kf / C.N, g = ss(0.45, 0.8, p), rainA = ss(0.24, 0.34, p) * (1 - ss(0.78, 0.9, p)), cloudA = ss(0.1, 0.3, p) * (1 - ss(0.82, 0.97, p));
    sky(key(p, [[0, '#2a1a12'], [0.3, '#1f262e'], [0.65, '#1d3346'], [1, '#1b3a58']]), key(p, [[0, '#c98a47'], [0.3, '#727676'], [0.65, '#8aa3aa'], [1, '#f2c47e']]), 1240);
    glow(560, 1110, 260, '#FFC56E', 0.55 * (1 - ss(0.08, 0.3, p)));            // the hard sun of the dry land
    glow(540, 1200, 420, '#FFD89A', 0.6 * ss(0.84, 1, p));                       // dawn after the rain
    if (p > 0.86) {   // a faint rainbow
      ctx.save(); ctx.globalAlpha = 0.3 * ss(0.86, 0.97, p); ctx.lineWidth = 14;
      ['#ff8a80', '#ffd180', '#fff59d', '#a5d6a7', '#81d4fa', '#b39ddb'].forEach((c, i) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(540, 1330, 560 - i * 14, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); });
      ctx.restore();
    }
    hills(1196, 46, 7, key(p, [[0, '#8b5a35'], [0.5, '#6a6656'], [0.85, '#4b7a52'], [1, '#4f8a58']]));
    ctx.fillStyle = vgrad(1200, H, rgb(mixa('#a8713f', '#6aa357', g)), rgb(mixa('#6f4426', '#355f33', g))); ctx.fillRect(0, 1205, W, H);
    // cracks fade as the land drinks
    ctx.save(); ctx.strokeStyle = rgba('#5a3519', 1 - ss(0.3, 0.6, p)); ctx.lineCap = 'round';
    for (const c of R.cracks) { ctx.lineWidth = c.w; ctx.beginPath(); c.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }
    ctx.restore();
    // river
    const rv = ss(0.78, 0.97, p);
    if (rv > 0) {
      ctx.save(); ctx.lineCap = 'round';
      const path = () => { ctx.beginPath(); ctx.moveTo(560, 1200); ctx.bezierCurveTo(720, 1390, 250, 1560, 470, 1960); };
      for (const [wd, col, al] of [[150, '#3d8fb8', 0.9], [96, '#62b6dc', 0.95], [26, '#d8f3ff', 0.55]]) {
        ctx.strokeStyle = rgba(col, al * rv); ctx.lineWidth = wd * rv; path(); ctx.stroke();
      }
      ctx.restore();
    }
    // grass and trees
    for (const u of R.tufts) {
      const k = ss(u.d, u.d + 0.12, p); if (k <= 0) continue;
      const sc = 0.4 + (u.y - 1200) / 700 * 1.1;
      ctx.strokeStyle = rgba('#3f7d35', 0.9); ctx.lineWidth = 3 * sc; ctx.lineCap = 'round'; ctx.beginPath();
      for (let j = -1; j <= 1; j++) { ctx.moveTo(u.x + j * 5 * sc, u.y); ctx.quadraticCurveTo(u.x + j * 9 * sc, u.y - 12 * sc * k, u.x + j * 14 * sc + Math.sin(t * 2 + u.x) * 2, u.y - 22 * sc * k); }
      ctx.stroke();
    }
    for (const tr of R.trees) {
      const k = easeBack(ss(0.56 + tr.i * 0.028, 0.66 + tr.i * 0.028, p)); if (k <= 0.01) continue;
      const s = tr.s * k, sway = Math.sin(t * 1.3 + tr.i) * 3 * s;
      ctx.fillStyle = '#5b3d25'; ctx.fillRect(tr.x - 9 * s, tr.y - 120 * s, 18 * s, 120 * s);
      for (const [dx, dy, rr, c] of [[0, -170, 82, '#3f7e3a'], [-50, -138, 60, '#4b8f43'], [52, -140, 58, '#468a40'], [10, -200, 56, '#5aa24e']]) {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(tr.x + (dx + sway) * s, tr.y + dy * s, rr * s, 0, Math.PI * 2); ctx.fill();
      }
      if (p > 0.7) { ctx.fillStyle = rgba('#F2C14E', ss(0.7, 0.85, p)); for (let j = 0; j < 5; j++) { ctx.beginPath(); ctx.arc(tr.x + (Math.cos(j * 2.4) * 46 + sway) * s, tr.y + (-160 + Math.sin(j * 1.7) * 40) * s, 7 * s, 0, Math.PI * 2); ctx.fill(); } }
    }
    // the one who asks forgiveness, kneeling in du'a through the whole change
    glow(270, 1360, 160, '#FFE2A8', 0.35 * ss(0.8, 1, p));
    person(270, 1452, 1.1, rgb(mixa('#2a1a10', '#1d2a1c', g)), 'kneel');
    // clouds
    for (const c of R.clouds) {
      const a = cloudA * (c.upper ? 0.45 : 0.92); if (a <= 0) continue;
      const x = ((c.x + t * c.v) % 1400) - 160, col = mixa('#3a4047', '#a7b3ba', ss(0.6, 0.85, p));
      ctx.fillStyle = rgb(col, a);
      for (const [dx, dy, rr] of [[0, 0, 70], [70, 10, 56], [-66, 14, 52], [30, -34, 54], [-28, -26, 46]]) { ctx.beginPath(); ctx.arc(x + dx * c.s, (c.upper ? c.y - 420 : c.y) + dy * c.s, rr * c.s, 0, Math.PI * 2); ctx.fill(); }
    }
    // rain
    if (rainA > 0) {
      ctx.save(); ctx.strokeStyle = rgba('#d6e6f2', 0.5 * rainA); ctx.lineWidth = 2; ctx.beginPath();
      for (const d of R.drops) { const span = 1400, y = 700 + ((d.y * span + t * d.v) % span); ctx.moveTo(d.x + (y - 700) * 0.12, y); ctx.lineTo(d.x + (y - 700) * 0.12 - d.l * 0.12, y - d.l); }
      ctx.stroke();
      for (let j = 0; j < 3; j++) {   // ripples where drops land, one set per count
        const rr = rng(S.k * 7 + j), x = 120 + rr() * 840, y = 1260 + rr() * 560, age = S.age + j * 0.15;
        if (age < 0.9) { ctx.strokeStyle = rgba('#e8f4ff', rainA * (1 - age / 0.9) * 0.7); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, 10 + age * 60, 3 + age * 16, 0, 0, Math.PI * 2); ctx.stroke(); }
      }
      ctx.restore();
    }
  },
};

// ----- sea: foam (زبد البحر) dissolves one cluster per count; the sun rises -----
THEMES.sea = {
  bead: '#BFD7E6', lit: '#F6D58C', mark: '#E58B6B',
  init(r) {
    const foam = [], order = [...Array(C.N).keys()].sort(() => r() - 0.5);
    for (let i = 0; i < C.N; i++) {
      const y = 1200 + Math.pow(r(), 0.85) * 320, sc = 0.35 + (y - 1190) / 330 * 0.9, bub = [];
      const n = 6 + Math.floor(r() * 7); for (let j = 0; j < n; j++) bub.push([(r() - 0.5) * 120 * sc, (r() - 0.5) * 22 * sc, (8 + r() * 16) * sc]);
      foam.push({ x: 30 + r() * 1020, y, bub, c: order[i] + 1 });
    }
    foam.sort((a, b) => a.y - b.y);
    return { foam };
  },
  draw(S, t) {
    const p = S.kf / C.N, clear = ss(0.15, 1, p), sunY = lerp(1300, 1060, ss(0.12, 1, p));
    sky(key(p, [[0, '#0e1630'], [1, '#203f66']]), key(p, [[0, '#273152'], [0.6, '#5b6c92'], [1, '#f2c48c']]), 1180);
    glow(540, sunY, 380, '#FFD08A', 0.75 * ss(0.12, 0.6, p));
    ctx.fillStyle = rgba('#FFE3B0', ss(0.2, 0.7, p)); ctx.beginPath(); ctx.arc(540, sunY, 62, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = vgrad(1170, 1530, rgb(mixa('#1b2a45', '#2f7f9e', clear)), rgb(mixa('#26385a', '#5ab8c9', clear))); ctx.fillRect(0, 1170, W, 360);
    // sun path on the water
    ctx.save(); ctx.globalAlpha = 0.5 * ss(0.3, 0.8, p);
    for (let y = 1180; y < 1520; y += 14) { const w = 30 + (y - 1180) * 0.5 + Math.sin(t * 2 + y) * 12; ctx.fillStyle = rgba('#FFE1A8', 0.55); ctx.fillRect(540 - w / 2, y, w, 4); }
    ctx.restore();
    // small waves
    ctx.strokeStyle = rgba('#d8ecf4', 0.22); ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) { const y = 1190 + (i * 13.3) % 330, x = (i * 271 + t * 22) % 1200 - 60, w = 30 + (y - 1180) * 0.25; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 4, x + w, y); ctx.stroke(); }
    // foam clusters
    for (const f of R.foam) {
      const tc = tCount(f.c), gone = t >= tc ? ss(0, 0.8, t - tc) : 0; if (gone >= 1 && t - tc > 1.4) continue;
      const bob = Math.sin(t * 1.4 + f.x) * 3;
      for (const [dx, dy, rr] of f.bub) {
        ctx.fillStyle = rgba('#c9c3b6', 0.82 * (1 - gone)); ctx.beginPath(); ctx.arc(f.x + dx, f.y + dy + bob - gone * 26, rr * (1 - 0.4 * gone), 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = rgba('#f4f1ea', 0.6 * (1 - gone)); ctx.beginPath(); ctx.arc(f.x + dx - rr * 0.3, f.y + dy + bob - rr * 0.3 - gone * 26, rr * 0.35, 0, Math.PI * 2); ctx.fill();
      }
      if (t >= tc && t - tc < 1.4) glow(f.x, f.y - 20, 70, '#FFF2C8', 0.55 * (1 - ss(0, 1.4, t - tc)));
    }
    // beach
    const sw = Math.sin(t * 0.9) * 10;
    ctx.fillStyle = vgrad(1510, H, rgb(mixa('#7d6a55', '#d8b98c', clear)), rgb(mixa('#5c4c3c', '#b8956a', clear)));
    ctx.beginPath(); ctx.moveTo(0, 1528 + sw); for (let x = 0; x <= W; x += 30) ctx.lineTo(x, 1522 + sw + Math.sin(x / 90 + t) * 8); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 3; ctx.beginPath(); for (let x = 0; x <= W; x += 30) ctx[x ? 'lineTo' : 'moveTo'](x, 1522 + sw + Math.sin(x / 90 + t) * 8); ctx.stroke();
  },
};

// ----- palms: a palm is planted in Jannah with every count -----
THEMES.palms = {
  bead: '#CFE0C4', lit: '#F3D27A', mark: '#D98B5F',
  init(r) {
    const palms = [], per = Math.max(1, Math.ceil(C.N / 34)), rows = Math.ceil(C.N / (2 * per));
    for (let i = 0; i < C.N; i++) {
      const row = Math.floor(i / (2 * per)), side = i % 2 ? 1 : -1, col = Math.floor((i % (2 * per)) / 2), f = 1 - row / Math.max(1, rows - 1);   // planted far -> near
      const z = Math.pow(1 - f, 1.25), y = lerp(1215, 1490, z), s = lerp(0.2, 1.0, z);
      palms.push({ x: 540 + side * (lerp(70, 390, z) + col * 150 * s + r() * 30 * s), y, s, c: i + 1, lean: (r() - 0.5) * 0.25 });
    }
    palms.sort((a, b) => a.y - b.y);
    const motes = []; for (let i = 0; i < 60; i++) motes.push([r() * W, 900 + r() * 700, r() * 6]);
    return { palms, motes };
  },
  palm(x, y, s, g, lean, t) {
    if (g <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * g, s * g); ctx.rotate(lean * 0.4);
    ctx.strokeStyle = '#6b4a2e'; ctx.lineWidth = 18; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(lean * 120, -150, lean * 60, -300); ctx.stroke();
    ctx.strokeStyle = '#7d5a3a'; ctx.lineWidth = 3; for (let k = 20; k < 290; k += 22) { const yy = -k, xx = lean * 120 * (k / 300) * (1 - k / 600) * 2; ctx.beginPath(); ctx.moveTo(xx - 9, yy); ctx.lineTo(xx + 9, yy - 5); ctx.stroke(); }
    const tx = lean * 60, ty = -300, sway = Math.sin(t * 1.1 + x) * 0.05;
    for (let k = 0; k < 8; k++) {
      const an = -Math.PI / 2 + (k - 3.5) * 0.42 + sway, len = 150 + (k % 2) * 30, ex = tx + Math.cos(an) * len, ey = ty + Math.sin(an) * len * 0.75 + 40;
      ctx.fillStyle = k % 2 ? '#3f8a4a' : '#4fa058';
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(an) * len * 0.6, ty + Math.sin(an) * len * 0.6 - 40, ex, ey);
      ctx.quadraticCurveTo(tx + Math.cos(an) * len * 0.5, ty + Math.sin(an) * len * 0.45 - 10, tx, ty); ctx.fill();
    }
    ctx.fillStyle = '#E2A33C'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(tx - 18 + (k % 4) * 12, ty + 22 + Math.floor(k / 4) * 13, 7, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  },
  draw(S, t) {
    const p = S.kf / C.N;
    sky(key(p, [[0, '#0c1427'], [1, '#253860']]), key(p, [[0, '#1f2b4a'], [1, '#e7b98c']]), 1230);
    glow(540, 1190, 520, '#FFE0A8', 0.25 + 0.4 * p);
    hills(1210, 38, 3, mixa('#1c3427', '#3a6a45', p));
    ctx.fillStyle = vgrad(1205, H, rgb(mixa('#203d2d', '#4a7e50', p)), rgb(mixa('#132719', '#2c5233', p))); ctx.fillRect(0, 1208, W, H);
    ctx.fillStyle = rgba('#e8d6a6', 0.35 + 0.25 * p); ctx.beginPath(); ctx.moveTo(530, 1208); ctx.lineTo(550, 1208); ctx.lineTo(720, H); ctx.lineTo(360, H); ctx.fill();
    for (const m of R.motes) { const a = 0.4 + 0.4 * Math.sin(t * 1.5 + m[2]); glow(m[0] + Math.sin(t * 0.4 + m[2]) * 20, m[1] - (t * 8 % 60), 10, '#FFF0B0', a * 0.6); }
    for (const pm of R.palms) {
      const tc = tCount(pm.c); if (t < tc) continue;
      const g = easeBack((t - tc) / 0.9);
      if (t - tc < 1.2) glow(pm.x, pm.y, 120 * pm.s, '#FFEFB0', 0.7 * (1 - ss(0, 1.2, t - tc)));
      this.palm(pm.x, pm.y, pm.s, g, pm.lean, t);
    }
  },
};

// ----- stars: every tasbih sends lights up; they become stars (1000 hasanat) -----
THEMES.stars = {
  bead: '#C9D2EA', lit: '#F6DA8A', mark: '#E08A6A',
  init(r) {
    const per = C.per || 10, stars = [];
    for (let i = 0; i < C.N * per; i++) stars.push({ x: 30 + r() * 1020, y: 120 + Math.pow(r(), 0.8) * 1080, s: 1.2 + r() * 2.8, ph: r() * 6, c: Math.floor(i / per) + 1, cx: (r() - 0.5) * 500 });
    const bg = []; for (let i = 0; i < 160; i++) bg.push([r() * W, r() * 1250, r() * 1.4 + 0.4, r() * 6]);
    return { stars, bg };
  },
  draw(S, t) {
    const p = S.kf / C.N, fx = 540, fy = 1395;
    sky(key(p, [[0, '#060a18'], [1, '#0c1630']]), key(p, [[0, '#1a2343'], [1, '#2f3c68']]), 1400);
    for (const b of R.bg) { ctx.fillStyle = rgba('#ffffff', 0.25 + 0.2 * Math.sin(t * 2 + b[3])); ctx.fillRect(b[0], b[1], b[2], b[2]); }
    glow(540, 1300, 520, '#9DB4FF', 0.12 + 0.2 * p);
    hills(1330, 40, 11, hex('#2a2342'));
    hills(1420, 30, 5, hex('#1c1730'));
    ctx.fillStyle = '#16122a'; ctx.beginPath(); ctx.ellipse(540, 1430, 380, 60, 0, Math.PI, 0); ctx.fill();
    for (const st of R.stars) {
      const tc = tCount(st.c); if (t < tc) continue;
      const f = easeOut((t - tc) / 1.6), x = lerp(fx, st.x, f) + Math.sin(f * Math.PI) * st.cx * 0.4, y = lerp(fy - 120, st.y, f) - Math.sin(f * Math.PI) * 120;
      const tw = f < 1 ? 1 : 0.65 + 0.35 * Math.sin(t * 2.2 + st.ph);
      glow(x, y, st.s * (f < 1 ? 9 : 5), '#FFE7A8', 0.75 * tw);
      ctx.fillStyle = rgba('#FFF6DA', tw); ctx.beginPath(); ctx.arc(x, y, st.s * 0.8, 0, Math.PI * 2); ctx.fill();
    }
    glow(fx, fy - 100, 140, '#FFE7A8', 0.2 + 0.5 * Math.exp(-S.age * 3) * (S.k > 0 ? 1 : 0));
    person(fx, fy, 1.05, '#0b0918', 'sit');
  },
};

// ----- scale: الحمد لله تملأ الميزان -----
THEMES.scale = {
  bead: '#E3D2B0', lit: '#F3CF6E', mark: '#C9733F',
  init(r) { const orbs = []; let row = 0, inRow = 0, cap = 7; for (let i = 0; i < C.N; i++) { orbs.push({ row, i: inRow, cap }); if (++inRow >= cap) { row++; inRow = 0; cap = Math.max(1, cap - 1); } } return { orbs, rays: [...Array(13)].map(() => r()) }; },
  draw(S, t) {
    const p = S.kf / C.N, ang = 0.2 * easeOut(p), px = 540, py = clamp(L.stageY + 190, 1095, 1190), arm = 300;
    sky(hex('#120d09'), hex('#3a2817'), H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';   // light from above
    R.rays.forEach((v, i) => { const x = 540 + (i - 6) * 34; ctx.strokeStyle = rgba('#F3CF6E', 0.06 + 0.05 * v + 0.08 * p); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(540 + (i - 6) * 6, 880); ctx.lineTo(x * 1.9 - 486, 1460); ctx.stroke(); });
    ctx.restore();
    ctx.fillStyle = vgrad(1450, H, '#2b1d10', '#120c07'); ctx.fillRect(0, 1450, W, H);
    glow(540, 1460, 460, '#F3CF6E', 0.15 + 0.2 * p);
    const gold = '#D9A441', gold2 = '#F3D27A';
    ctx.fillStyle = gold; ctx.fillRect(px - 9, py, 18, 1470 - py); ctx.beginPath(); ctx.ellipse(px, 1472, 120, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gold2; ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.fill();
    const L1 = [px - Math.cos(ang) * arm, py - Math.sin(ang) * arm], R1 = [px + Math.cos(ang) * arm, py + Math.sin(ang) * arm];
    ctx.strokeStyle = gold; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(...L1); ctx.lineTo(...R1); ctx.stroke();
    const pan = ([x, y], fill) => {
      const by = y + 210;
      ctx.strokeStyle = rgba('#E8C676', 0.8); ctx.lineWidth = 2.5; ctx.beginPath();
      for (const dx of [-100, 0, 100]) { ctx.moveTo(x, y); ctx.lineTo(x + dx, by); } ctx.stroke();
      if (fill) {
        R.orbs.forEach((o, i) => {
          if (i >= S.k) return;
          const tc = tCount(i + 1), f = easeOut((t - tc) / 0.55), ox = x + (o.i - (o.cap - 1) / 2) * (C.N < 10 ? 62 : 27), oy = by - 14 * (C.N < 10 ? 2.6 : 1) - o.row * 24;
          const yy = lerp(oy - 520, oy, f);
          const big = C.N < 10 ? 2.6 : 1; glow(ox, yy, 34 * big, '#FFE7A0', 0.55); ctx.fillStyle = '#FFF4CF'; ctx.beginPath(); ctx.arc(ox, yy, 11 * big, 0, Math.PI * 2); ctx.fill();
        });
        glow(x, by - 30, 200, '#FFE7A0', 0.15 + 0.45 * p);
      }
      ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(x - 118, by); ctx.quadraticCurveTo(x, by + 70, x + 118, by); ctx.closePath(); ctx.fill();
      ctx.fillStyle = gold2; ctx.fillRect(x - 118, by - 3, 236, 6);
    };
    pan(L1, false); pan(R1, true);
  },
};

// ----- takbir: worries shrink under a widening sky -----
THEMES.takbir = {
  bead: '#C7D0E6', lit: '#F3D27A', mark: '#E07A4F',
  words: ['همّ', 'دَين', 'خوف', 'قلق', 'حزن', 'تعب', 'وحدة', 'مرض'],
  init(r) {
    const spots = [[250, 1250], [820, 1230], [170, 1390], [880, 1400], [380, 1190], [700, 1180], [330, 1480], [750, 1490]];
    return { tags: this.words.map((w, i) => ({ w, x: spots[i][0], y: spots[i][1], rot: (r() - 0.5) * 0.3, d: i / this.words.length })), st: [...Array(140)].map(() => [r() * W, r() * 1300, r() * 6]) };
  },
  draw(S, t) {
    const p = S.kf / C.N, zoom = lerp(1.18, 1, easeOut(p));
    sky(key(p, [[0, '#090c1c'], [1, '#18264a']]), key(p, [[0, '#1d2340'], [1, '#d9a87c']]), H);
    for (const s of R.st) { ctx.fillStyle = rgba('#fff', (0.3 + 0.3 * Math.sin(t * 2 + s[2])) * (0.4 + 0.6 * p)); ctx.fillRect(s[0], s[1], 2, 2); }
    glow(540, 1250, 700, '#FFD9A0', 0.15 + 0.5 * ss(0.4, 1, p));
    ctx.save(); ctx.translate(540, 1480); ctx.scale(zoom, zoom); ctx.translate(-540, -1480);
    hills(1300, 130, 21, hex('#232846'));
    hills(1420, 60, 9, hex('#151a30'));
    ctx.fillStyle = '#0f1326'; ctx.fillRect(0, 1460, W, H);
    person(540, 1462, 1.0, '#05070f', p > 0.5 ? 'dua' : 'stand');
    for (const g of R.tags) {
      const sh = ss(g.d * 0.55, g.d * 0.55 + 0.4, p), sc = 1 - 0.82 * sh, up = ss(0.75, 1, p);
      const x = lerp(g.x, 540 + (g.x - 540) * 0.6, sh), y = lerp(g.y, g.y - 120, sh) - up * 300, a = 1 - up;
      if (a <= 0) continue;
      ctx.save(); ctx.translate(x, y + Math.sin(t * 1.2 + g.x) * 5); ctx.rotate(g.rot); ctx.scale(sc, sc); ctx.globalAlpha = a;
      ctx.font = '700 56px Amiri'; ctx.direction = 'rtl'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(g.w).width + 60;
      ctx.fillStyle = '#EFE6D2'; ctx.fillRect(-w / 2, -40, w, 80); ctx.fillStyle = '#2b2218'; ctx.fillText(g.w, 0, 2);
      ctx.restore();
    }
    ctx.restore();
  },
};

// ----- fortress: a wall of light is built around the one who says it -----
THEMES.fortress = {
  bead: '#D9D2BE', lit: '#F3D27A', mark: '#D0774A',
  init(r) {
    const per = 20, bricks = [];
    for (let i = 0; i < C.N; i++) { const c = Math.floor(i / per), j = i % per, th = (j / per) * Math.PI * 2 + (c % 2) * (Math.PI / per); bricks.push({ c, th }); }
    const wisps = [...Array(26)].map(() => ({ th: r() * Math.PI * 2, d: 1.15 + r() * 0.6, ph: r() * 6, s: 0.6 + r() * 0.8 }));
    return { bricks, wisps };
  },
  draw(S, t) {
    const p = S.kf / C.N, cx = 540, cy = 1400, rx = 330, ry = 92, bh = 24;
    sky(key(p, [[0, '#07090f'], [1, '#121a2c']]), key(p, [[0, '#191c2a'], [1, '#3a3550']]), H);
    ctx.fillStyle = vgrad(1250, H, '#141621', '#07080d'); ctx.fillRect(0, 1250, W, H);
    for (const w of R.wisps) {   // shadows retreat as the wall rises
      const d = w.d + 0.9 * p, x = cx + Math.cos(w.th + t * 0.05) * rx * d, y = cy + Math.sin(w.th + t * 0.05) * ry * d - 40;
      glow(x, y, 70 * w.s, '#000000', 0.5 * (1 - ss(0.4, 0.95, p)));
    }
    const brick = (b, i) => {
      const tc = tCount(i + 1); if (t < tc) return;
      const f = easeOut((t - tc) / 0.45), x = cx + Math.cos(b.th) * rx, y = cy + Math.sin(b.th) * ry - b.c * bh - (1 - f) * 160;
      const w = 2 * Math.PI * rx / 20 * (0.55 + 0.45 * Math.abs(Math.sin(b.th))) * 0.92;
      const fresh = 1 - ss(0, 1.2, t - tc);
      ctx.fillStyle = rgb(mixa('#c9b98f', '#fff1c4', fresh * 0.7 + 0.2 * p), f); ctx.fillRect(x - w / 2, y - bh, w, bh - 3);
      if (fresh > 0) glow(x, y - bh / 2, 60, '#FFE7A8', 0.6 * fresh);
    };
    const back = [], front = [];
    R.bricks.forEach((b, i) => (Math.sin(b.th) < 0 ? back : front).push([b, i]));
    back.sort((a, b) => Math.sin(a[0].th) - Math.sin(b[0].th)).forEach(([b, i]) => brick(b, i));
    glow(cx, cy - 90, 200, '#FFE7A8', 0.2 + 0.4 * p);
    person(cx, cy, 0.95, '#04050a', 'kneel');
    front.sort((a, b) => Math.sin(a[0].th) - Math.sin(b[0].th)).forEach(([b, i]) => brick(b, i));
    const dome = ss(0.97, 1, p); if (dome > 0) { ctx.save(); ctx.globalAlpha = 0.35 * dome; ctx.strokeStyle = '#FFE7A8'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy - Math.ceil(C.N / 20) * bh, rx, 380, 0, Math.PI, 0); ctx.stroke(); ctx.restore(); glow(cx, cy - 200, 420, '#FFE7A8', 0.25 * dome); }
  },
};

// ----- treasure: a chest of Jannah fills with light -----
THEMES.treasure = {
  bead: '#E2CFA6', lit: '#F6D06A', mark: '#C9673F',
  init(r) { return { coins: [...Array(C.N)].map(() => [(r() - 0.5) * 200, r() * 6]), motes: [...Array(50)].map(() => [r() * W, 700 + r() * 800, r() * 6]) }; },
  draw(S, t) {
    const p = S.kf / C.N, cx = 540, cy = 1390, open = ss(0.985, 1, p) + (S.k >= C.N ? ss(0, 1.2, t - tCount(C.N)) : 0);
    sky(hex('#0d0b14'), hex('#2a1f2c'), H);
    hills(1320, 50, 4, hex('#1b1622'));
    ctx.fillStyle = vgrad(1330, H, '#1a1420', '#0a080d'); ctx.fillRect(0, 1330, W, H);
    for (const m of R.motes) glow(m[0], m[1] - (t * 10 % 80), 10, '#FFE29A', 0.3 + 0.3 * Math.sin(t * 2 + m[2]));
    glow(cx, cy - 60, 330, '#FFD36E', 0.15 + 0.45 * p + 0.3 * clamp(open));
    for (let i = 0; i < S.k; i++) {   // coins of light fall in
      const tc = tCount(i + 1), f = (t - tc) / 0.6; if (f > 1.2) continue;
      const x = cx + R.coins[i][0] * (1 - clamp(f)), y = lerp(860, cy - 70, easeOut(f));
      glow(x, y, 40, '#FFE29A', 0.7 * (1 - ss(0.9, 1.2, f))); ctx.fillStyle = rgba('#FFF2C2', 1 - ss(0.9, 1.2, f)); ctx.beginPath(); ctx.ellipse(x, y, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
    }
    // chest
    ctx.fillStyle = '#6b4224'; ctx.fillRect(cx - 160, cy - 110, 320, 130);
    ctx.fillStyle = '#D9A441'; ctx.fillRect(cx - 160, cy - 110, 320, 12); ctx.fillRect(cx - 160, cy + 8, 320, 12); ctx.fillRect(cx - 14, cy - 80, 28, 40);
    const lift = clamp(open);
    if (lift > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let i = -4; i <= 4; i++) { ctx.fillStyle = rgba('#FFE7A0', 0.08 * lift); ctx.beginPath(); ctx.moveTo(cx + i * 30, cy - 112); ctx.lineTo(cx + i * 150 - 40, 760); ctx.lineTo(cx + i * 150 + 40, 760); ctx.fill(); } ctx.restore(); }
    ctx.save(); ctx.translate(cx - 160, cy - 110); ctx.rotate(-1.1 * lift);
    ctx.fillStyle = '#7c4f2b'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -40); ctx.quadraticCurveTo(160, -110, 320, -40); ctx.lineTo(320, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#D9A441'; ctx.fillRect(0, -6, 320, 8); ctx.restore();
    glow(cx, cy - 120, 120, '#FFE7A0', 0.5 * p);
  },
};

// ----- lanterns: every salah on the Prophet ﷺ sends ten lights up -----
THEMES.lanterns = {
  bead: '#CFD8EE', lit: '#F6CF72', mark: '#5FA37A',
  init(r) {
    const per = C.per || 10, ls = [];
    for (let i = 0; i < C.N * per; i++) ls.push({ x0: 120 + r() * 840, x1: 30 + r() * 1020, y1: 150 + Math.pow(r(), 0.9) * 1000, s: 0.5 + r() * 0.7, ph: r() * 6, c: Math.floor(i / per) + 1, d: r() * 0.5 });
    const city = []; let x = -20; while (x < W + 20) { const w = 40 + r() * 90, h = 50 + r() * 120, dome = r() < 0.35, min = !dome && r() < 0.18; city.push({ x, w, h, dome, min }); x += w; }
    return { ls, city };
  },
  draw(S, t) {
    const p = S.kf / C.N;
    sky(key(p, [[0, '#070b1c'], [1, '#101a3a']]), key(p, [[0, '#1d2448'], [1, '#3a3a68']]), H);
    glow(540, 1400, 600, '#FFC977', 0.12 + 0.25 * p);
    for (const l of R.ls) {
      const tc = tCount(l.c) + l.d * 0.4; if (t < tc) continue;
      const f = easeOut((t - tc) / 3.2), x = lerp(l.x0, l.x1, f) + Math.sin(t * 0.7 + l.ph) * 6, y = lerp(1380, l.y1, f) + Math.sin(t * 1.1 + l.ph) * 4, s = l.s * (1 - 0.35 * f);
      glow(x, y, 30 * s, '#FFC977', 0.55);
      ctx.fillStyle = '#FFD99A'; ctx.beginPath(); ctx.moveTo(x - 7 * s, y - 10 * s); ctx.lineTo(x + 7 * s, y - 10 * s); ctx.lineTo(x + 9 * s, y + 10 * s); ctx.lineTo(x - 9 * s, y + 10 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFF4D6'; ctx.beginPath(); ctx.arc(x, y + 2 * s, 3.5 * s, 0, Math.PI * 2); ctx.fill();
    }
    const base = 1440;
    ctx.fillStyle = '#0a0d1e';
    for (const b of R.city) {
      ctx.fillRect(b.x, base - b.h, b.w + 1, b.h + 600);
      if (b.dome) { ctx.beginPath(); ctx.ellipse(b.x + b.w / 2, base - b.h, b.w * 0.42, b.w * 0.5, 0, Math.PI, 0); ctx.fill(); }
      if (b.min) { ctx.fillRect(b.x + b.w / 2 - 7, base - b.h - 120, 14, 120); ctx.beginPath(); ctx.moveTo(b.x + b.w / 2 - 10, base - b.h - 120); ctx.lineTo(b.x + b.w / 2, base - b.h - 150); ctx.lineTo(b.x + b.w / 2 + 10, base - b.h - 120); ctx.fill(); }
      for (let wy = base - b.h + 18; wy < base - 10; wy += 30) for (let wx = b.x + 10; wx < b.x + b.w - 14; wx += 22) if (((wx * 7 + wy * 3) | 0) % 5 === 0) { ctx.fillStyle = rgba('#FFC977', 0.5); ctx.fillRect(wx, wy, 6, 9); ctx.fillStyle = '#0a0d1e'; }
    }
  },
};

// ----- garden (any other dhikr): a flower opens with every count -----
THEMES.garden = {
  bead: '#D6E4C8', lit: '#F3D27A', mark: '#D9785A',
  init(r) {
    const fl = [], cols = ['#F2B5C4', '#F7D774', '#B9A6F2', '#F49C7A', '#FFFFFF', '#9AD0F5'];
    for (let i = 0; i < C.N; i++) { const z = r(), y = lerp(1240, 1760, Math.pow(z, 1.2)); fl.push({ x: 40 + r() * 1000, y, s: lerp(0.5, 1.9, z), col: cols[Math.floor(r() * cols.length)], c: i + 1 }); }
    fl.sort((a, b) => a.y - b.y); return { fl };
  },
  draw(S, t) {
    const p = S.kf / C.N;
    sky(key(p, [[0, '#121a33'], [1, '#2b5c8a']]), key(p, [[0, '#3a3a5e'], [1, '#f4c99a']]), 1240);
    glow(540, 1220, 500, '#FFE0A8', 0.25 + 0.45 * p);
    hills(1222, 40, 13, mixa('#2b4a35', '#5f9a5a', p));
    ctx.fillStyle = vgrad(1215, H, rgb(mixa('#2f5638', '#6aa35a', p)), rgb(mixa('#1b3322', '#3b6b3a', p))); ctx.fillRect(0, 1220, W, H);
    for (const f of R.fl) {
      const tc = tCount(f.c); if (t < tc) continue;
      const g = easeBack((t - tc) / 0.8), s = f.s, sway = Math.sin(t * 1.4 + f.x) * 3 * s;
      ctx.strokeStyle = '#3e7a3a'; ctx.lineWidth = 4 * s; ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.quadraticCurveTo(f.x + sway, f.y - 30 * s * g, f.x + sway, f.y - 60 * s * g); ctx.stroke();
      const hx = f.x + sway, hy = f.y - 60 * s * g;
      ctx.fillStyle = f.col; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + t * 0.1; ctx.beginPath(); ctx.ellipse(hx + Math.cos(a) * 12 * s * g, hy + Math.sin(a) * 12 * s * g, 11 * s * g, 6 * s * g, a, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ctx.arc(hx, hy, 6 * s * g, 0, Math.PI * 2); ctx.fill();
      if (t - tc < 1) glow(hx, hy, 60 * s, '#FFF2C8', 0.6 * (1 - (t - tc)));
    }
  },
};

// ----- fire: the fire cools into a garden («حسبنا الله ونعم الوكيل», «يا نار كوني بردًا وسلامًا») -----
const toHex = arr => '#' + arr.map(v => v.toString(16).padStart(2, '0')).join('');
THEMES.fire = {
  bead: '#E6D2C0', lit: '#9FE0FF', mark: '#E0784A',
  init(r) {
    return { tongues: [...Array(11)].map((_, i) => ({ x: (i - 5) * 26 + (r() - 0.5) * 12, h: 0.6 + r() * 0.5, ph: r() * 6 })),
      sparks: [...Array(70)].map(() => ({ x: (r() - 0.5) * 300, v: 60 + r() * 120, ph: r(), s: 2 + r() * 3 })),
      flowers: [...Array(46)].map((_, i) => { const a = r() * Math.PI * 2, d = 0.55 + r() * 0.7; return { x: 540 + Math.cos(a) * 330 * d, y: 1440 + Math.sin(a) * 70 * d, s: 0.6 + r() * 0.7, at: 0.45 + r() * 0.5, col: ['#F2B5C4', '#FFFFFF', '#B9E3FF', '#F7D774'][i % 4] }; }) };
  },
  draw(S, t) {
    const p = S.kf / C.N, cool = ss(0.12, 0.9, p), cx = 540, by = 1440;
    sky(key(p, [[0, '#1a0a06'], [0.6, '#0d1a2a'], [1, '#12304a']]), key(p, [[0, '#5a1e0c'], [0.6, '#1f4a5e'], [1, '#6fb2c0']]), H);
    glow(cx, by - 120, 560, toHex(mixa('#FF7A2A', '#9FE0FF', cool)), 0.55 - 0.25 * cool);
    ctx.fillStyle = vgrad(1380, H, rgb(mixa('#2a140c', '#2f5a3a', ss(0.5, 1, p))), rgb(mixa('#120806', '#173322', ss(0.5, 1, p)))); ctx.fillRect(0, 1380, W, H);
    ctx.fillStyle = rgba('#3a2214', 1 - ss(0.5, 0.9, p)); for (const a of [-0.25, 0.25]) { ctx.save(); ctx.translate(cx, by + 10); ctx.rotate(a); ctx.fillRect(-150, -14, 300, 28); ctx.restore(); }
    const hS = lerp(1, 0.32, cool);
    for (const tg of R.tongues) {
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + tg.ph) + 0.08 * Math.sin(t * 23 + tg.ph * 3), h = 360 * tg.h * hS * fl, w = 60 * (0.7 + 0.3 * hS);
      for (const [k, cA, cB] of [[1, '#FF5A1F', '#4FB8F0'], [0.62, '#FFB23A', '#BDEBFF'], [0.32, '#FFF0B0', '#FFFFFF']]) {
        ctx.fillStyle = rgb(mixa(cA, cB, cool), 0.9); const x = cx + tg.x * (0.6 + 0.4 * k), sw = Math.sin(t * 4 + tg.ph) * 14 * k;
        ctx.beginPath(); ctx.moveTo(x - w * k, by); ctx.quadraticCurveTo(x - w * k * 0.9, by - h * k * 0.55, x + sw, by - h * k); ctx.quadraticCurveTo(x + w * k * 0.9, by - h * k * 0.55, x + w * k, by); ctx.closePath(); ctx.fill();
      }
    }
    for (const sp of R.sparks) {
      const life = ((t * 0.4 + sp.ph) % 1), x = cx + sp.x * (1 + life) + Math.sin(t + sp.ph * 9) * 20, y = by - 80 - life * sp.v * 5 * (0.6 + 0.4 * hS);
      glow(x, y, sp.s * 4, toHex(mixa('#FF9A3A', '#CFF2FF', cool)), 0.8 * (1 - life));
    }
    for (const f of R.flowers) {
      const g = easeBack(ss(f.at, f.at + 0.08, p)); if (g <= 0.01) continue;
      const s = f.s * g; ctx.fillStyle = f.col;
      for (let k = 0; k < 5; k++) { const a = k * 1.2566; ctx.beginPath(); ctx.ellipse(f.x + Math.cos(a) * 9 * s, f.y - 14 * s + Math.sin(a) * 9 * s, 8 * s, 5 * s, a, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#F2C14E'; ctx.beginPath(); ctx.arc(f.x, f.y - 14 * s, 4 * s, 0, Math.PI * 2); ctx.fill();
    }
  },
};

// ----- depths: lights rise out of three darknesses to the surface (the du'a of Dhun-Nun) -----
THEMES.depths = {
  bead: '#BFD9E6', lit: '#BFF0FF', mark: '#E39A6B',
  init(r) { return { snow: [...Array(120)].map(() => [r() * W, r() * H, r() * 6, 1 + r() * 2]), orbs: [...Array(C.N)].map(() => [(r() - 0.5) * 260, r() * 6]) }; },
  draw(S, t) {
    const p = S.kf / C.N;
    sky(key(p, [[0, '#010309'], [0.5, '#04182a'], [1, '#2a86ad']]), key(p, [[0, '#000000'], [0.5, '#020a14'], [1, '#0e4a66']]), H);
    const surf = lerp(700, 1030, ss(0.78, 1, p));
    if (p > 0.78) {
      ctx.fillStyle = rgba('#FFE7B0', 0.25 * ss(0.78, 1, p)); ctx.fillRect(0, 0, W, surf);
      ctx.strokeStyle = rgba('#E8FAFF', 0.7 * ss(0.78, 1, p)); ctx.lineWidth = 4; ctx.beginPath();
      for (let x = 0; x <= W; x += 20) ctx[x ? 'lineTo' : 'moveTo'](x, surf + Math.sin(x / 60 + t * 2) * 8); ctx.stroke();
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) { const x = 200 + i * 120 + Math.sin(t * 0.3 + i) * 30; ctx.fillStyle = rgba('#9FE6FF', 0.03 + 0.07 * p); ctx.beginPath(); ctx.moveTo(x - 30, 0); ctx.lineTo(x + 30, 0); ctx.lineTo(x + 140, H); ctx.lineTo(x - 80, H); ctx.fill(); }
    ctx.restore();
    for (const s of R.snow) { let y = (s[1] - t * 12 * s[3]) % H; if (y < 0) y += H; ctx.fillStyle = rgba('#CFEFFF', 0.25 + 0.2 * Math.sin(t + s[2])); ctx.fillRect(s[0] + Math.sin(t * 0.5 + s[2]) * 10, y, s[3], s[3]); }
    [0.25, 0.5, 0.75].forEach(d => { const a = 0.32 * (1 - ss(d - 0.08, d + 0.06, p)); if (a > 0) { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); } });
    ctx.fillStyle = vgrad(1500, H, 'rgba(0,0,0,0)', 'rgba(0,0,0,0.7)'); ctx.fillRect(0, 1500, W, H - 1500);
    for (let i = 0; i < S.k; i++) {
      const tc = tCount(i + 1), f = (t - tc) / 3.2; if (f > 1) continue;
      const x = 540 + R.orbs[i][0] * f + Math.sin(f * 8 + R.orbs[i][1]) * 18, y = lerp(1480, 700, easeOut(f));
      glow(x, y, 46, '#BFF0FF', 0.7 * (1 - f * 0.6)); ctx.fillStyle = rgba('#FFFFFF', 0.9 * (1 - f * 0.5)); ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    }
    glow(540, 1470, 160, '#BFF0FF', 0.25 + 0.5 * Math.exp(-S.age * 3) * (S.k ? 1 : 0));
  },
};

// ----- heart: stains fade and a swaying heart grows steady and bright -----
THEMES.heart = {
  bead: '#E7CFE0', lit: '#FFD6A0', mark: '#D9686B',
  init(r) { const n = Math.min(C.N, 40); return { stains: [...Array(n)].map((_, i) => ({ x: (r() - 0.5) * 220, y: -40 + (r() - 0.5) * 170, rr: 10 + r() * 22, c: Math.round((i + 1) * C.N / n) })) }; },
  shape(s) { ctx.beginPath(); ctx.moveTo(0, 120 * s); ctx.bezierCurveTo(-200 * s, -10 * s, -150 * s, -170 * s, 0, -90 * s); ctx.bezierCurveTo(150 * s, -170 * s, 200 * s, -10 * s, 0, 120 * s); ctx.closePath(); },
  draw(S, t) {
    const p = S.kf / C.N, cx = 540, cy = 1370, steady = ss(0, 1, p), sway = (1 - steady) * 0.16 * Math.sin(t * 1.6) + (1 - steady) * 0.05 * Math.sin(t * 4.1);
    sky(key(p, [[0, '#0e0a1a'], [1, '#2a1f45']]), key(p, [[0, '#1d1430'], [1, '#c98aa0']]), H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = rgba('#FFE3B0', 0.04 + 0.14 * steady); ctx.beginPath(); ctx.moveTo(500, 600); ctx.lineTo(580, 600); ctx.lineTo(700, 1450); ctx.lineTo(380, 1450); ctx.fill(); ctx.restore();
    glow(cx, cy, 380, '#FFC9A8', 0.15 + 0.5 * steady);
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(sway);
    this.shape(1.0); ctx.fillStyle = rgb(mixa('#5a2a3c', '#E2687A', steady)); ctx.fill();
    ctx.save(); this.shape(1.0); ctx.clip();
    for (const st of R.stains) { const tc = tCount(st.c), g = t >= tc ? ss(0, 0.8, t - tc) : 0; if (g >= 1) continue; ctx.fillStyle = rgba('#120a10', 0.85 * (1 - g)); ctx.beginPath(); ctx.arc(st.x, st.y, st.rr * (1 - 0.5 * g), 0, Math.PI * 2); ctx.fill(); if (g > 0) glow(st.x, st.y, 40, '#FFF0D8', 0.6 * (1 - g)); }
    ctx.fillStyle = rgba('#ffffff', 0.18); ctx.beginPath(); ctx.ellipse(-80, -70, 40, 22, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); ctx.restore();
    ctx.fillStyle = vgrad(1480, H, '#140e22', '#07050c'); ctx.fillRect(0, 1480, W, H);
  },
};

// ----- dawn: a figure in du'a through the night; a light comes down with every count -----
THEMES.dawn = {
  bead: '#D6D2EA', lit: '#F6D58C', mark: '#D97A5A',
  init(r) { return { st: [...Array(150)].map(() => [r() * W, r() * 1250, r() * 6]), drops: [...Array(C.N)].map(() => [(r() - 0.5) * 500, r() * 6]) }; },
  draw(S, t) {
    const p = S.kf / C.N, fx = 540, fy = 1450;
    sky(key(p, [[0, '#050816'], [0.7, '#141b3c'], [1, '#3a4a7a']]), key(p, [[0, '#0d1230'], [0.7, '#4a3c62'], [1, '#f0b07a']]), H);
    for (const s of R.st) { ctx.fillStyle = rgba('#ffffff', (0.35 + 0.3 * Math.sin(t * 2 + s[2])) * (1 - ss(0.75, 1, p))); ctx.fillRect(s[0], s[1], 2, 2); }
    const my = lerp(1190, 1330, ss(0, 1, p)); ctx.fillStyle = rgba("#FFF4D6", 0.9 * (1 - ss(0.8, 1, p))); ctx.beginPath(); ctx.arc(880, my, 42, 0, Math.PI * 2); ctx.fill();
    glow(540, 1300, 640, '#FFC58A', 0.5 * ss(0.65, 1, p));
    hills(1330, 70, 17, mixa('#141a33', '#3a3352', p));
    hills(1420, 40, 23, mixa('#0b0f22', '#231f36', p));
    ctx.fillStyle = rgb(mixa('#070a18', '#18142a', p)); ctx.fillRect(0, 1450, W, H);
    ctx.fillStyle = '#7a2e2a'; ctx.fillRect(fx - 90, fy - 4, 180, 10);
    for (let i = 0; i < S.k; i++) {
      const tc = tCount(i + 1), f = (t - tc) / 1.6; if (f > 1.2) continue;
      const x = fx + R.drops[i][0] * (1 - easeOut(f)), y = lerp(700, fy - 120, easeOut(f));
      glow(x, y, 36, '#FFE7A8', 0.75 * (1 - ss(0.9, 1.2, f)));
    }
    glow(fx, fy - 110, 150, '#FFE7A8', 0.2 + 0.35 * p + 0.4 * Math.exp(-S.age * 2.5) * (S.k ? 1 : 0));
    person(fx, fy - 4, 1.0, '#05060e', 'kneel');
  },
};

// ----- door: the one who repents walks the path to a door of light; it opens at the end -----
THEMES.door = {
  bead: '#E6D8C2', lit: '#F3D27A', mark: '#C9673F',
  init(r) { return { motes: [...Array(60)].map(() => [r() * W, 900 + r() * 700, r() * 6]) }; },
  draw(S, t) {
    const p = S.kf / C.N, dx = 540, dy = 1205, open = clamp(ss(0.96, 1, p) + (S.k >= C.N ? ss(0, 1.4, t - tCount(C.N)) : 0));
    sky(hex('#120e0a'), hex('#2e2216'), H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = -6; i <= 6; i++) { ctx.strokeStyle = rgba('#F3CF6E', 0.05 + 0.05 * p); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(dx + i * 5, 860); ctx.lineTo(dx + i * 60, 1220); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = vgrad(1210, H, '#2a1e12', '#0e0a06'); ctx.fillRect(0, 1210, W, H);
    glow(dx, dy - 90, 300 + 300 * open, '#FFDFA0', 0.3 + 0.3 * p + 0.4 * open);
    const aw = 120, ah = 230; ctx.strokeStyle = '#F1E3C4'; ctx.lineWidth = 5;
    ctx.fillStyle = rgba('#FFE7B0', 0.25 + 0.6 * open); ctx.beginPath(); ctx.moveTo(dx - aw / 2, dy); ctx.lineTo(dx - aw / 2, dy - ah + aw / 2); ctx.arc(dx, dy - ah + aw / 2, aw / 2, Math.PI, 0); ctx.lineTo(dx + aw / 2, dy); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (open > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rgba('#FFE7B0', 0.25 * open); ctx.beginPath(); ctx.moveTo(dx - aw / 2, dy); ctx.lineTo(dx + aw / 2, dy); ctx.lineTo(dx + 360, H); ctx.lineTo(dx - 360, H); ctx.fill(); ctx.restore(); }
    ctx.strokeStyle = rgba('#E8D6A6', 0.55); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(dx, dy); ctx.bezierCurveTo(dx + 160, 1300, dx - 260, 1400, dx - 40, 1490); ctx.stroke();
    for (const m of R.motes) glow(m[0], m[1] - (t * 8 % 60), 8, '#FFE29A', 0.25 + 0.25 * Math.sin(t * 2 + m[2]));
    const u = 1 - easeOut(clamp(p * 1.02)), mt = 1 - u;   // walker: from the near end of the path (u=1) to the door (u=0)
    const bx = mt * mt * mt * dx + 3 * mt * mt * u * (dx + 160) + 3 * mt * u * u * (dx - 260) + u * u * u * (dx - 40);
    const by = mt * mt * mt * dy + 3 * mt * mt * u * 1300 + 3 * mt * u * u * 1400 + u * u * u * 1490;
    const sc = lerp(0.42, 1.05, u), step = Math.abs(Math.sin(t * 5)) * 3 * (S.age < 0.6 ? 1 : 0.3);
    glow(bx, by - 8, 40 * sc, '#FFE7A8', 0.5 * Math.exp(-S.age * 3) * (S.k ? 1 : 0));
    person(bx, by - step, sc, '#0a0806', 'stand', 1 - 0.8 * ss(0.3, 1, open));
  },
};

// =================== frame ===================
window.setup = cfg => {
  C = cfg; TH = THEMES[cfg.theme] || THEMES.garden;
  if (cfg.colors) TH = Object.assign(Object.create(TH), cfg.colors);
  R = TH.init(rng(cfg.seed || 7));
  // layout from the phrase size (all inside the Instagram safe zone: nothing key above y 250 or below y 1500)
  const lines = String(cfg.phrase).split('|');
  ctx.font = '700 100px Amiri';
  const widest = Math.max(...lines.map(s => ctx.measureText(s).width));
  let size = Math.min(lines.length > 1 ? 92 : 132, Math.floor(100 * 900 / widest));
  size = Math.max(52, size);
  const top = 262, lh = size * 1.42, phraseBottom = top + lh * lines.length;
  L = { lines, size, top, lh, phraseBottom, subY: phraseBottom + 26, divY: phraseBottom + 70 };
  L.strandY = L.divY + 66; L.counterY = L.strandY + 205; L.stageY = L.counterY + 140 + (cfg.unit ? 56 : 0);
  L.stageSize = cfg.stageSize || 48;
};
window.frame = t => {
  const S = clock(t), end = tCount(C.N), out = ss(end + 0.9, end + 2.2, t);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.save(); TH.draw(S, t); ctx.restore();
  // a soft shade under the header so white text always reads
  ctx.fillStyle = vgrad(0, L.counterY + 140, 'rgba(0,0,0,0.42)', 'rgba(0,0,0,0)'); ctx.fillRect(0, 0, W, L.counterY + 140);
  if (out > 0) { ctx.fillStyle = `rgba(0,0,0,${0.32 * out})`; ctx.fillRect(0, 0, W, H); }
  header(t);
  const ui = ss(0.9, 1.9, t);
  strand(S, ui * (1 - 0.55 * out));
  counter(S, t, ui * (1 - 0.3 * out));
  stages(S, t, ss(1.4, 2.3, t) * (1 - out));
  if (out > 0 && C.outro) page(C.outro.text, C.outro.cite, C.outro.kicker, L.stageY - 10, 52, out);
  if (C.handle) { ctx.save(); ctx.font = '300 26px Alexandria'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillText(C.handle, 540, 1478); ctx.restore(); }
  const fin = 1 - ss(0, 0.9, t), fend = ss(C.total - 0.8, C.total, t);
  if (fin > 0 || fend > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.max(fin, fend)})`; ctx.fillRect(0, 0, W, H); }
};
window.ready = document.fonts.load('700 100px Amiri').then(() => Promise.all(['300 30px Alexandria', '500 30px Alexandria', '700 60px Alexandria', '400 40px Amiri'].map(f => document.fonts.load(f))));
