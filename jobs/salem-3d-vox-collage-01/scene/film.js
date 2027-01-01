// salem-3d-vox-collage-01 — real Three.js documentary collage.
// Engine: scenes/phishing-v2/engine/ (vendor/three.module.min.js + vendor/RoundedBoxGeometry.js)
// Assets: assets/textures/torn-paper-light.png, assets/textures/editorial-grain.png,
// assets/textures/editorial-dark.webp, assets/maps/yemen.geojson,
// assets/maps/arabia-region-countries.geojson, assets/fonts/Alexandria-ExtraBold.ttf,
// assets/fonts/Amiri-Bold.ttf, assets/fonts/IBMPlexSansArabic-Regular.ttf
// SFX mixed locally into audio.wav: paper-05-ripping-paper.wav, ui-pop-sticker-02.wav,
// typewriter-latch-mech-07.wav, tick-05-metal-tick-1.wav, whoosh-fast-thin-03.wav, Key_Lock_Door_01.wav
import { film, E, words, panel, canvasTex, makePal, spring, clamp, lerp, tw, text,
         THREE, gloss, glow, mesh, box, group } from '/engine/index.js';
import { RoundedBoxGeometry } from '/scenes/phishing-v2/engine/vendor/RoundedBoxGeometry.js';

const INK = [.012, .014, .016], CREAM = [.93, .88, .78], AMBER = [.85, .42, .03], CRIMSON = [.72, .08, .08];
const M = {
  cream: gloss('#F1E8D8', { roughness: .42, metalness: .04 }),
  ink: gloss('#111315', { roughness: .34, metalness: .3 }),
  amber: gloss('#D97706', { roughness: .28, metalness: .35, emissive: new THREE.Color('#5a2c00'), emissiveIntensity: .55 }),
  crimson: gloss('#B91C1C', { roughness: .38, metalness: .12 }),
  brass: gloss('#c9973f', { roughness: .18, metalness: .9 }),
  glass: gloss('#cfe4e2', { roughness: .05, metalness: 0, transparent: true, opacity: .28 }),
  tape: gloss('#e8c97a', { roughness: .55, metalness: 0, transparent: true, opacity: .62 }),
};
const tube = (pts, r, m, seg = 90) => mesh(new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), seg, r, 10), m);

function label(lines, { w = 900, h = 300, font = 'Alexandria', size = 92, color = '#111315', weight = 800, lh = 1.45, align = 'center' } = {}) {
  const tex = canvasTex(w, h, (g) => {
    g.clearRect(0, 0, w, h); g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.direction = 'rtl';
    g.font = `${weight} ${size}px "${font}"`;
    const total = lines.length * size * lh;
    lines.forEach((s, i) => g.fillText(s, align === 'center' ? w / 2 : w - 30, h / 2 - total / 2 + size * lh * (i + .5)));
  }, 2);
  return panel(w, h, 4, { map: tex, order: 24, fa: 0 });
}
function anim(G, obj, { x = 0, y = 0, z = 0, at = 0, out = 99, s = 1, ry = 0, rz = 0, rise = 70 } = {}) {
  G.add(obj);
  G.parts.push(t => {
    const u = spring(t - at, 2.1, .55), e = tw(t, out, .3, E.inQ);
    obj.visible = t >= at && e < 1; if (!obj.visible) return;
    obj.position.set(x, y + Math.sin(t * 1.15 + at * 2) * 7 - (1 - clamp(u)) * rise, z);
    obj.rotation.set(.02 * Math.sin(t * .8 + at), ry + Math.sin(t * .7 + at) * .05, rz);
    obj.scale.setScalar(Math.max(.001, s * clamp(u, 0, 1.12) * (1 - e)));
  });
  return obj;
}
function fadePanel(G, p, { x = 0, y = 0, z = 0, at = 0, out = 99, s = 1, rz = 0 } = {}) {
  G.add(p);
  G.parts.push(t => {
    const a = tw(t, at, .45) * (1 - tw(t, out, .3, E.inQ));
    p.set({ x, y: y - (1 - tw(t, at, .6, E.outC)) * 46, z, a, s: s * lerp(.94, 1, tw(t, at, .6, E.outC)), rz, e: 0, g: 0 });
  });
  return p;
}

export default film({
  size: [1080, 1920], duration: 28.5, fps: 30, shutter: .32, dot: 11,
  async build(F) {
    makePal('voxdoc', '#D97706'); makePal('amber', '#D97706');
    for (const [name, url, weight] of [
      ['Alexandria', '/assets/fonts/Alexandria-ExtraBold.ttf', '800'],
      ['Amiri', '/assets/fonts/Amiri-Bold.ttf', '700'],
      ['IBMPlexSansArabic', '/assets/fonts/IBMPlexSansArabic-Regular.ttf', '400'],
    ]) document.fonts.add(await new FontFace(name, `url("${url}")`, { weight }).load());
    const [tornTex, grainTex, darkTex, yemen, region] = await Promise.all([
      F.tex('assets/textures/torn-paper-light.png'),
      F.tex('assets/textures/editorial-grain.png'),
      F.tex('assets/textures/editorial-dark.webp'),
      fetch('/assets/maps/yemen.geojson').then(r => r.json()),
      fetch('/assets/maps/arabia-region-countries.geojson').then(r => r.json()),
    ]);
    F.world(0, { pal: 'voxdoc', dots: .25, silk: .12, gain: 1 }, .01);
    F.cam(0, { at: [0, 0], yaw: .05, pitch: .02, dist: 1.04 });
    F.cam(7.4, { at: [0, 40], yaw: -.03, dist: .97, ease: E.ioC });
    F.cam(15.8, { at: [0, 0], yaw: .04, dist: .94, ease: E.ioC });
    F.cam(23.8, { at: [0, -30], yaw: 0, dist: 1.0, ease: E.ioC });
    F.cam(28.5, { at: [0, 0], yaw: 0, dist: 1.02, ease: E.ioC });

    const backdrop = G => {
      const bg = panel(1350, 2400, 0, { map: darkTex, order: 1, fa: .96 });
      const grain = panel(1200, 2133, 0, { map: grainTex, order: 40, fa: .16 });
      G.add(bg, grain);
      G.parts.push(t => { bg.set({ x: 0, y: 0, z: -340, a: 1, e: 0, g: 0 }); grain.set({ x: 0, y: 0, z: 260, a: .5, e: 0, g: 0 }); });
    };
    const captions = (G, list, at, y, out) => words(G, list, 54, { at, mode: 'pop', y, max: 920, out, color: CREAM, dim: 1, heat: .25 });

    // ---------- Scene 1: VOX torn-paper opening (0–7.4s) ----------
    F.scene([0, 0], [0, 7.55], G => {
      backdrop(G);
      const sheet = panel(920, 1280, 6, { map: tornTex, order: 6, fa: .98 });
      G.add(sheet);
      G.parts.push(t => {
        const u = spring(t - .15, 1.7, .6);
        sheet.set({ x: -18, y: 150 - (1 - clamp(u)) * 130, z: -60, a: tw(t, .1, .4) * (1 - tw(t, 7.15, .3)), s: lerp(.9, 1, clamp(u)), rz: -.028, ry: .06, e: .22, g: .2 });
      });
      const tape1 = box(380, 92, 10, M.tape, 6), tape2 = box(330, 84, 10, M.tape, 6);
      anim(G, tape1, { x: -285, y: 760, z: 10, at: .55, out: 7.2, rz: -.5 });
      anim(G, tape2, { x: 300, y: -430, z: 10, at: .8, out: 7.2, rz: .42 });
      fadePanel(G, label(['مختبر التوثيق البصري'], { w: 760, h: 110, font: 'IBMPlexSansArabic', size: 46, color: '#B91C1C', weight: 400 }),
        { x: 0, y: 690, z: 30, at: .7, out: 7.1 });
      // yellow marker swipe behind key word
      const markerTex = canvasTex(760, 150, g => {
        g.clearRect(0, 0, 760, 150); g.fillStyle = 'rgba(250,204,21,.78)';
        g.beginPath(); g.moveTo(18, 96); g.quadraticCurveTo(380, 30, 742, 74); g.lineTo(738, 122); g.quadraticCurveTo(380, 84, 22, 132); g.closePath(); g.fill();
      }, 2);
      const marker = panel(760, 150, 4, { map: markerTex, order: 10, fa: 0 });
      G.add(marker);
      G.parts.push(t => {
        const p = tw(t, 2.5, .55, E.outC);
        marker.set({ x: -380 * (1 - p), y: 368, z: 18, a: p * (1 - tw(t, 7.1, .3)), sx: Math.max(.01, p), sy: 1, rz: -.015, e: 0, g: .1 });
      });
      fadePanel(G, label(['كيف تُغيّر خريطة واحدة', 'قراءة الخبر؟'], { w: 940, h: 430, font: 'Alexandria', size: 80, color: '#111315' }),
        { x: 0, y: 300, z: 34, at: 1.0, out: 7.1 });
      const ring = mesh(new THREE.TorusGeometry(215, 13, 16, 90), M.crimson);
      ring.scale.set(1.28, .62, 1);
      anim(G, ring, { x: 55, y: 218, z: 52, s: .82, at: 3.1, out: 7.15, rz: -.04 });
      fadePanel(G, label(['لا نبدأ بالعنوان… بل بالمكان'], { w: 860, h: 150, font: 'Amiri', size: 66, color: '#7c2d12', weight: 700 }),
        { x: 0, y: -250, z: 34, at: 4.5, out: 7.1 });
      captions(G, ['خريطة', 'واحدة', 'قد', 'تغيّر', 'قراءة', 'الخبر', 'كله'], [0, .84, 1.48, 1.94, 2.32, 2.96, 3.36], -690, 7.15);
      F.dot(0, [330, 690]); F.dot(3.1, [-105, 330], { arc: 120 }); F.dot(7.3, [0, -250], { arc: 90 });
      F.hit(3.1, { R: 300, n: 22, p: .5 });
    });

    // ---------- Scene 2: real GeoJSON documentary map (7.4–15.8s) ----------
    F.scene([0, 0], [7.4, 15.95], G => {
      backdrop(G);
      const sheet = panel(960, 1180, 6, { map: tornTex, order: 5, fa: .94 });
      G.add(sheet);
      G.parts.push(t => sheet.set({ x: 0, y: 275, z: -120, a: tw(t, 7.45, .45) * (1 - tw(t, 15.55, .3)), rz: .018, e: .18, g: .16 }));
      const polys = gj => {
        const out = [];
        const walk = c => { if (typeof c[0] === 'number') return; if (typeof c[0][0] === 'number') out.push(c); else c.forEach(walk); };
        (gj.features ?? [gj]).forEach(f => walk(f.geometry.coordinates));
        return out;
      };
      const yPolys = polys(yemen), rPolys = polys(region);
      const all = [...yPolys.flat(), ...rPolys.flat()];
      const lons = all.map(p => p[0]), lats = all.map(p => p[1]);
      const [lo0, lo1, la0, la1] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];
      const proj = ([lon, lat], z = 0) => [((lon - lo0) / (lo1 - lo0) - .5) * 820, ((lat - la0) / (la1 - la0) - .5) * 700 + 230, z];
      const mapG = group(); G.add(mapG);
      for (const ringPts of rPolys) {
        const pts = ringPts.filter((_, i) => i % 3 === 0).map(p => new THREE.Vector3(...proj(p, -40)));
        if (pts.length < 3) continue;
        const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({ color: 0x8a6a45, transparent: true, opacity: .5 }));
        mapG.add(line);
      }
      for (const ringPts of yPolys) {
        const pts = ringPts.filter((_, i) => i % 2 === 0).map(p => proj(p, 0));
        if (pts.length < 4) continue;
        const shape = new THREE.Shape(pts.map(p => new THREE.Vector2(p[0], p[1])));
        const fill = mesh(new THREE.ShapeGeometry(shape),
          gloss('#B91C1C', { roughness: .5, transparent: true, opacity: .20 }));
        fill.position.z = -18; mapG.add(fill);
        mapG.add(tube([...pts, pts[0]], 5.5, M.amber, 220));
      }
      // arched route lines + nodes (Marib → Aden → Sanaa, projected from real lon/lat)
      const city = { marib: proj([45.32, 15.47], 30), aden: proj([45.03, 12.79], 30), sanaa: proj([44.21, 15.37], 30) };
      const arc = (a, b) => tube([a, [(a[0] + b[0]) / 2, Math.max(a[1], b[1]) + 65, 90], b], 4, M.crimson, 60);
      mapG.add(arc(city.marib, city.aden), arc(city.marib, city.sanaa));
      for (const c of Object.values(city)) mapG.add(mesh(new THREE.SphereGeometry(17, 24, 18), M.crimson, ...c));
      G.parts.push(t => {
        const u = spring(t - 7.7, 1.8, .6), zoom = lerp(.82, 1.06, tw(t, 8.2, 6.8, E.ioC));
        mapG.visible = t >= 7.55;
        mapG.scale.setScalar(Math.max(.01, clamp(u, 0, 1.08) * zoom * (1 - tw(t, 15.55, .3))));
        mapG.rotation.set(.05 * Math.sin(t * .6), .1 * Math.sin(t * .45), -.01);
        mapG.position.y = Math.sin(t * .9) * 8;
      });
      fadePanel(G, label(['اليمن — حدود حقيقية من GeoJSON'], { w: 820, h: 105, font: 'IBMPlexSansArabic', size: 42, color: '#F1E8D8', weight: 400 }),
        { x: 0, y: 790, z: 40, at: 8.0, out: 15.5 });
      fadePanel(G, label(['«نتتبع الطريق، ونقارن', 'التاريخ بالمصدر»'], { w: 900, h: 330, font: 'Amiri', size: 74, color: '#F1E8D8', weight: 700 }),
        { x: 0, y: -535, z: 40, at: 9.4, out: 15.5 });
      captions(G, ['نرسم', 'الحدود', 'كما', 'هي', 'نتتبع', 'الطريق'], [7.61, 8.14, 8.58, 8.94, 9.16, 10.14], -710, 15.55);
      F.dot(7.6, city.marib); F.dot(10.2, city.aden, { arc: 160 }); F.dot(12.2, city.sanaa, { arc: 140 }); F.dot(15.6, [0, -430], { arc: 80 });
      F.hit(10.2, { R: 260, n: 20, p: .5 }); F.hit(12.2, { R: 260, n: 20, p: .5 });
    });

    // ---------- Scene 3: real Three.js dossier + magnifier + stamp (15.8–28.5s) ----------
    F.scene([0, 0], [15.8, 28.6], G => {
      backdrop(G);
      const sheet = panel(940, 1220, 6, { map: tornTex, order: 5, fa: .9 });
      G.add(sheet);
      G.parts.push(t => sheet.set({ x: 24, y: 160, z: -170, a: tw(t, 15.85, .45), rz: -.035, e: .16, g: .14 }));
      // archival dossier: RoundedBoxGeometry body + canvas front
      const dossier = group();
      const body = mesh(new RoundedBoxGeometry(620, 800, 54, 6, 26), M.cream);
      const frontTex = canvasTex(620, 800, g => {
        g.fillStyle = '#F1E8D8'; g.fillRect(0, 0, 620, 800);
        g.strokeStyle = '#B91C1C'; g.lineWidth = 7; g.strokeRect(34, 34, 552, 732);
        g.fillStyle = '#111315'; g.direction = 'rtl'; g.textAlign = 'center';
        g.font = '800 74px "Alexandria"'; g.fillText('ملف التوثيق', 310, 150);
        g.font = '700 52px "Amiri"'; g.fillStyle = '#7c2d12'; g.fillText('الخريطة · التاريخ · المصدر', 310, 245);
        g.fillStyle = 'rgba(17,19,21,.55)';
        for (let i = 0; i < 6; i++) g.fillRect(90, 330 + i * 62, 440 - (i % 3) * 70, 20);
        g.font = '400 38px "IBMPlexSansArabic"'; g.fillStyle = '#B91C1C'; g.fillText('مختبر التوثيق البصري', 310, 730);
      }, 2);
      const front = panel(620, 800, 20, { map: frontTex, order: 8, fa: .98 });
      front.position.z = 30;
      const spine = mesh(new RoundedBoxGeometry(56, 800, 70, 5, 18), M.crimson, -300, 0, 0);
      dossier.add(body, front, spine);
      anim(G, dossier, { x: -155, y: 250, z: 0, at: 16.0, out: 99, s: .92, ry: .22, rz: -.03 });
      // magnifying glass: torus rim + glass disc + cylinder handle
      const mag = group(
        mesh(new THREE.TorusGeometry(205, 26, 22, 90), M.brass),
        mesh(new THREE.CircleGeometry(198, 64), M.glass, 0, 0, -4),
      );
      const handle = mesh(new THREE.CylinderGeometry(30, 36, 360, 28), M.ink, 205, -300, 0);
      handle.rotation.z = .72; mag.add(handle);
      anim(G, mag, { x: 285, y: 405, z: 150, at: 17.4, out: 99, s: .88, ry: -.18, rz: .1 });
      // shield: extruded shape
      const sh = new THREE.Shape();
      sh.moveTo(0, 190); sh.quadraticCurveTo(150, 150, 165, 60); sh.quadraticCurveTo(160, -110, 0, -210);
      sh.quadraticCurveTo(-160, -110, -165, 60); sh.quadraticCurveTo(-150, 150, 0, 190);
      const shield = mesh(new THREE.ExtrudeGeometry(sh, { depth: 42, bevelEnabled: true, bevelThickness: 10, bevelSize: 10, bevelSegments: 3 }), M.amber);
      const check = tube([[-78, -8, 62], [-24, -72, 62], [92, 82, 62]], 17, M.cream, 40);
      anim(G, group(shield, check), { x: 300, y: -235, z: 60, at: 19.2, out: 99, ry: -.25, s: .92 });
      fadePanel(G, label(['من انطباع سريع… إلى دليل يُفحص'], { w: 920, h: 150, font: 'Alexandria', size: 50, color: '#F1E8D8' }),
        { x: 0, y: -560, z: 60, at: 20.4, out: 99 });
      // crimson stamp slam
      const stamp = group(
        mesh(new RoundedBoxGeometry(430, 210, 36, 5, 22), M.crimson),
        label(['مُوثّق'], { w: 430, h: 210, font: 'Alexandria', size: 118, color: '#F1E8D8' }),
      );
      stamp.children[1].position.z = 24;
      G.add(stamp);
      G.parts.push(t => {
        const u = spring(t - 23.8, 3.2, .42);
        stamp.visible = t >= 23.8; if (!stamp.visible) return;
        stamp.position.set(-215, -255, 190);
        stamp.rotation.set(0, .12, -.14);
        stamp.scale.setScalar(Math.max(.01, lerp(2.1, 1, clamp(u, 0, 1.15))));
      });
      fadePanel(G, label(['سالم الجداسي'], { w: 760, h: 170, font: 'Alexandria', size: 96, color: '#F1E8D8' }),
        { x: 0, y: -745, z: 60, at: 24.0, out: 99 });
      captions(G, ['هكذا', 'يتحول', 'الخبر', 'إلى', 'دليل', 'يمكن', 'فحصه'], [18.76, 19.36, 19.92, 22.1, 22.6, 23.0, 23.0], -880, 28.4);
      F.dot(15.9, [235, 560]); F.dot(19.4, [300, -40], { arc: 130 }); F.dot(23.8, [-215, -255], { arc: 60 }); F.dot(26.5, [0, -745], { arc: 70 });
      F.slam(23.8, { R: 620, n: 90, p: .9, shake: .5 });
    });
  },
});
