// line-height: 1.4; open full-bleed Three.js canvas; word-by-word golden spark reveal
// Phishing 2026-12-31 — privacy engine adapted, NO repeat: mint paper +
// deep-green ink + orange stamp. Meaning solids only: envelope, link-warning,
// message card that flips to reveal a fake link, official app door.
import { film, E, words, panel, canvasTex, makePal, spring, clamp, lerp, tw, text,
         THREE, gloss, mesh, box, group } from '/engine/index.js';

const INK = [.001, .038, .020], ORANGE = [.88, .30, .015], WHITE = [.96, .98, .96];
const M = {
  cream:  gloss('#fff6e3', { roughness: .38, metalness: .05 }),
  paper:  gloss('#f2dfba', { roughness: .45, metalness: .02 }),
  green:  gloss('#07573c', { roughness: .3, metalness: .25, emissive: new THREE.Color('#03271b'), emissiveIntensity: .45 }),
  deep:   gloss('#063d2a', { roughness: .34, metalness: .2 }),
  orange: gloss('#f06414', { roughness: .3, metalness: .15, emissive: new THREE.Color('#5c1e02'), emissiveIntensity: .5 }),
  mint:   gloss('#9fe3bb', { roughness: .35, metalness: .1 }),
  white:  gloss('#ffffff', { roughness: .25, metalness: .1 }),
};
const tube = (pts, r, m) => mesh(new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), 40, r, 12), m);

function makeEnvelope() {
  const body = box(560, 380, 34, M.cream, 26);
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-272, 182); flapShape.lineTo(272, 182); flapShape.lineTo(0, -30); flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, { depth: 16, bevelEnabled: true, bevelThickness: 5, bevelSize: 5, bevelSegments: 2 });
  const flap = mesh(flapGeo, M.paper); flap.position.z = 18;
  const stamp = box(104, 124, 14, M.orange, 10); stamp.position.set(196, 108, 42); stamp.rotation.z = -.06;
  const stampIn = box(76, 92, 6, M.cream, 6); stampIn.position.set(196, 108, 50); stampIn.rotation.z = -.06;
  const seal = mesh(new THREE.CylinderGeometry(46, 46, 18, 40), M.orange, 0, -34, 44);
  seal.rotation.x = Math.PI / 2;
  const bang = tube([[0, 14, 56], [0, -22, 56]], 9, M.white);
  const dot = mesh(new THREE.SphereGeometry(11, 20, 16), M.white, 0, -52, 56);
  const lines = [-118, -152].map(y => { const l = box(330, 17, 8, M.mint, 8); l.position.set(-70, y, 24); return l; });
  return group(body, flap, stamp, stampIn, seal, bang, dot, ...lines);
}
function makeLinkWarn(broken = false) {
  const a = mesh(new THREE.TorusGeometry(105, 30, 20, 56), M.green, broken ? -150 : -92, broken ? 40 : 30, 0);
  a.rotation.z = .7; a.scale.set(1.35, 1, 1);
  const b = mesh(new THREE.TorusGeometry(105, 30, 20, 56), M.orange, broken ? 155 : 92, broken ? -55 : -30, 10);
  b.rotation.z = .7; b.scale.set(1.35, 1, 1);
  const parts = [a, b];
  if (!broken) {
    const slash = box(430, 44, 30, M.orange, 18); slash.rotation.z = -.72; slash.position.z = 46;
    const ring = mesh(new THREE.TorusGeometry(215, 17, 18, 72), M.orange, 0, 0, 30);
    parts.push(ring, slash);
  } else {
    const crack = tube([[-30, 130, 40], [8, 40, 40], [-22, -30, 40], [26, -135, 40]], 13, M.deep);
    parts.push(crack);
  }
  return group(...parts);
}
function makeCard(fakeLabel) {
  const body = box(640, 400, 26, M.white, 30);
  const frontTex = canvasTex(640, 400, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#063d2a'; g.beginPath(); g.arc(64, 62, 34, 0, 7); g.fill();
    g.fillStyle = '#dff3e4'; g.fillRect(120, 42, 240, 20); g.fillRect(120, 78, 160, 16);
    g.fillStyle = '#cfe8d6'; g.fillRect(48, 138, 544, 22); g.fillRect(48, 180, 470, 22);
    g.fillStyle = '#f06414'; g.beginPath(); g.roundRect(48, 238, 544, 92, 46); g.fill();
    g.fillStyle = '#ffffff'; g.font = '700 44px "Film Latin","Film Arabic"';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(fakeLabel, w / 2, 286);
  }, 1.6);
  const front = panel(640, 400, 30, { map: frontTex, order: 6, fa: 0 });
  const backTex = canvasTex(640, 400, (g, w, h) => {
    g.fillStyle = '#07573c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9fe3bb'; g.lineWidth = 10; g.beginPath(); g.roundRect(26, 26, w - 52, h - 52, 26); g.stroke();
    g.fillStyle = '#f06414'; g.beginPath(); g.arc(w / 2, h / 2, 62, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '900 84px "Film Latin"'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('!', w / 2, h / 2 + 4);
  }, 1.6);
  const back = panel(640, 400, 30, { map: backTex, order: 6, fa: 0 });
  return { g: group(body, front, back), front, back };
}
function makeDoor() {
  const frameL = box(46, 520, 60, M.deep, 14); frameL.position.set(-205, 0, 0);
  const frameR = box(46, 520, 60, M.deep, 14); frameR.position.set(205, 0, 0);
  const frameT = box(456, 46, 60, M.deep, 14); frameT.position.set(0, 262, 0);
  const glowPanel = box(368, 500, 10, M.mint, 8); glowPanel.position.z = -34;
  const check = tube([[-105, -6, -18], [-34, -82, -18], [118, 96, -18]], 24, M.green);
  const doorPivot = group();
  const door = box(368, 500, 30, M.green, 16); door.position.set(184, 0, 0);
  const knob = mesh(new THREE.SphereGeometry(24, 24, 18), M.orange, 322, 0, 34);
  const win = box(220, 150, 10, M.mint, 14); win.position.set(184, 118, 18);
  doorPivot.add(door, knob, win); doorPivot.position.set(-184, 0, 16);
  return { g: group(frameL, frameR, frameT, glowPanel, check, doorPivot), doorPivot };
}

export function makeFilm(L) {
  return film({
    size: [1080, 1920], duration: L.end, fps: 30, shutter: .3, samplesCap: 3, dot: 10,
    build(F) {
      makePal('amber', '#f06414');           // kill black-gold default
      makePal('phishing', '#f06414');
      F.world(0, { pal: 'phishing', dots: 0, silk: 0, gain: 1 }, .01);
      F.cam(0, { at: [0, 0], yaw: .04, pitch: .015, dist: 1.03 });
      F.cam(L.q, { at: [0, 0], yaw: -.035, dist: .98, ease: E.ioC });
      F.cam(L.open, { at: [0, 0], yaw: .03, dist: 1.0, ease: E.ioC });
      F.cam(L.urgent, { at: [0, 0], yaw: -.025, dist: .97, ease: E.ioC });
      F.cam(L.end, { at: [0, 0], yaw: 0, dist: 1.0, ease: E.ioC });

      F.scene([0, 0], [0, L.end + .1], G => {
        const boardTex = canvasTex(540, 960, (g, w, h) => {
          const grad = g.createRadialGradient(w / 2, h * .36, 60, w / 2, h * .52, h * .78);
          grad.addColorStop(0, '#e2f6e6'); grad.addColorStop(.55, '#c2ecd0'); grad.addColorStop(1, '#93d8ab');
          g.fillStyle = grad; g.fillRect(0, 0, w, h);
          g.strokeStyle = 'rgba(7,87,60,.10)'; g.lineWidth = 1.4;
          for (let y = 34; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
          g.fillStyle = 'rgba(240,100,20,.20)';
          for (let y = 22; y < h; y += 68) for (let x = 22; x < w; x += 68) {
            g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill();
          }
        }, 1);
        const board = panel(1260, 2240, 0, { map: boardTex, order: 1, fa: 0 });
        G.add(board);
        G.parts.push(t => board.set({ x: 0, y: 0, z: -280, a: 1, e: 0, g: 0 }));
        const line = panel(640, 7, 3, { order: 3, fa: .9, fill: [.75, .22, .01], fill2: [.75, .22, .01] });
        G.add(line);
        G.parts.push(t => line.set({ x: 0, y: -715, z: -40, a: .9, e: .15, g: .2 }));

        const anim = (obj, { x = 0, y = 470, z = 60, at, out, s = 1, ry = .14, rz = 0 }) => {
          G.add(obj);
          G.parts.push(t => {
            const u = spring(t - at, 2, .55), e = tw(t, out, .28, E.inQ);
            obj.visible = t >= at && e < 1;
            if (!obj.visible) return;
            obj.position.set(x, y + Math.sin(t * 1.25 + at * 2) * 9 - (1 - clamp(u)) * 64, z);
            obj.rotation.set(.035 * Math.sin(t * .9 + at), Math.sin(t * .8 + at) * ry, rz + .02 * Math.sin(t + at));
            obj.scale.setScalar(Math.max(.001, s * clamp(u, 0, 1.14) * (1 - e)));
          });
          return obj;
        };
        const chip = (txt, { y = -430, size = 62, at, out, orange = false }) => {
          const m = text(txt, size, { order: 18, color: WHITE });
          const w = m.w + size * 1.5, h = size * 1.66;
          const q = panel(w, h, h / 2, { order: 14, fa: .94,
            fill: orange ? [.62, .16, .008] : [.002, .045, .026],
            fill2: orange ? [.78, .22, .012] : [.005, .075, .042] });
          const g = group(q, m); G.add(g);
          G.parts.push(t => {
            const u = spring(t - at, 2.1, .5), e = tw(t, out, .24, E.inQ), a = tw(t, at, .16) * (1 - e);
            g.visible = a > .003; if (!g.visible) return;
            g.position.set(0, y - (1 - clamp(u)) * 52, 20);
            g.rotation.z = orange ? -.045 * clamp(u) : 0;
            g.scale.setScalar(lerp(.6, 1, clamp(u, 0, 1.12)));
            q.set({ a, e: .12, g: .05, tint: .2 });
            m.set({ x: 0, y: 0, z: 14, a, dim: 1, heat: Math.exp(-Math.max(0, t - at) * 2.4) * .4 });
          });
        };

        // A — envelope hero + hook + orange stamp «لا تضغط»
        anim(makeEnvelope(), { at: -.35, out: L.q - .05, s: 1.28 });
        words(G, L.title1, L.ts1, { at: L.title1At, mode: 'pop', y: 92, max: 920, out: L.q - .05, color: INK, dim: 1, heat: .18 });
        words(G, L.title2, L.ts2, { at: L.title2At, mode: 'pop', y: -78, max: 920, out: L.q - .05, color: INK, dim: 1, heat: .18 });
        chip(L.dont, { at: L.dontAt, out: L.q - .05, size: 76, orange: true });
        F.dot(0, [0, 470]); F.hit(.55, { R: 250, n: 16, p: .4 });
        F.dot(L.dontAt, [300, -430], { arc: 80, ease: E.inC }); F.hit(L.dontAt, { R: 210, n: 18, p: .55 });

        // B — link-warning hero + comment question
        anim(makeLinkWarn(false), { at: L.q, out: L.open - .05, s: 1.3 });
        words(G, L.question, L.qs, { at: L.questionAt, mode: 'pop', y: 40, max: 940, out: L.open - .05, color: INK, dim: 1, heat: .185 });
        chip(L.checkChip, { at: L.q + .55, out: L.open - .05, size: 60 });
        F.dot(L.q + .1, [0, 690], { arc: 90, ease: E.inC }); F.hit(L.q + .1, { R: 240, n: 18, p: .5 });

        // C1 — message card flips, revealing the fake link
        const card = makeCard(L.fakeLabel);
        G.add(card.g);
        const flipAt = L.open + .25, cardOut = L.open + 1.75;
        G.parts.push(t => {
          const u = spring(t - L.open, 2, .55), e = tw(t, cardOut, .26, E.inQ);
          card.g.visible = t >= L.open && e < 1;
          if (!card.g.visible) return;
          const flip = tw(t, flipAt, .85, E.ioC);
          card.g.position.set(0, 470 + Math.sin(t * 1.2) * 8 - (1 - clamp(u)) * 60, 70);
          card.g.rotation.set(.03, lerp(Math.PI, -.07, flip), .015 * Math.sin(t));
          card.g.scale.setScalar(Math.max(.001, 1.18 * clamp(u, 0, 1.12) * (1 - e)));
          card.front.set({ x: 0, y: 0, z: 15, a: 1, e: .04, g: .03 });
          card.back.set({ x: 0, y: 0, z: -15, ry: Math.PI, a: 1, e: .04, g: .03 });
        });
        words(G, L.openLine, L.os, { at: L.openAt, mode: 'pop', y: 30, max: 950, out: L.urgent - .05, color: INK, dim: 1, heat: .18 });
        chip(L.insideChip, { at: L.insideAt, out: L.urgent - .05, size: 58 });
        F.dot(flipAt, [330, 470], { arc: 90, ease: E.inC }); F.hit(flipAt + .8, { R: 230, n: 18, p: .5 });

        // C2 — official app door opens, check inside
        const door = makeDoor();
        G.add(door.g);
        const doorAt = cardOut + .05;
        G.parts.push(t => {
          const u = spring(t - doorAt, 2, .55), e = tw(t, L.urgent - .05, .28, E.inQ);
          door.g.visible = t >= doorAt && e < 1;
          if (!door.g.visible) return;
          door.g.position.set(0, 465 + Math.sin(t * 1.15 + 2) * 8 - (1 - clamp(u)) * 64, 60);
          door.g.rotation.set(.03 * Math.sin(t), Math.sin(t * .75) * .1, 0);
          door.g.scale.setScalar(Math.max(.001, 1.12 * clamp(u, 0, 1.12) * (1 - e)));
          door.doorPivot.rotation.y = -1.85 * tw(t, doorAt + .45, .8, E.ioC);
        });
        F.dot(doorAt + .45, [-330, 465], { arc: 80, ease: E.inC });
        F.hit(doorAt + 1.2, { R: 220, n: 16, p: .45 });

        // D — broken link + urgent-trick line
        anim(makeLinkWarn(true), { at: L.urgent, out: L.close - .05, s: 1.3, rz: -.04 });
        words(G, L.urgentLine, L.us, { at: L.urgentAt, mode: 'pop', y: 30, max: 950, out: L.close - .05, color: INK, dim: 1, heat: .185 });
        chip(L.stampChip, { at: L.urgent + .8, out: L.close - .05, size: 60, orange: true });
        F.dot(L.urgent + .1, [0, 690], { arc: 90, ease: E.inC }); F.hit(L.urgent + .1, { R: 240, n: 18, p: .55 });

        // E — envelope + door-check emblem, final claim held
        anim(makeEnvelope(), { at: L.close, out: L.end + .1, s: 1.24 });
        words(G, L.closeLine, L.cs, { at: L.closeAt, mode: 'pop', y: 40, max: 940, keep: .45, out: L.end, color: INK, dim: 1, heat: .2 });
        chip(L.finalChip, { at: L.close + .75, out: L.end, size: 62 });
        F.dot(L.close + .1, [0, 690], { arc: 100, ease: E.inC }); F.hit(L.close + .1, { R: 250, n: 18, p: .5 });
      });
    }
  });
}
