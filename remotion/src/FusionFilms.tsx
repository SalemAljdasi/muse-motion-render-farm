import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Img, Sequence, delayRender, continueRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {GuidingHeroDot, LiquidCounter} from './lib/GuidingHeroDot';
import {MarkerSwipe, MaskingTape, TornPaperCaption, LateStamp, TypedForm} from './lib/VoxEffects';
import {StickmanPro} from './Stickman';
import {ShieldCheck, Link2, Smartphone, Lock, KeyRound, BellRing} from 'lucide-react';

// SMART_FUSION_DIRECTOR films. Real assets referenced literally:
// assets/maps/yemen.geojson assets/maps/arabia-region-countries.geojson
// assets/textures/editorial-grain.png assets/textures/torn-paper-light.png
// assets/fonts/Alexandria-ExtraBold.ttf assets/fonts/IBMPlexSansArabic-Bold.ttf
// assets/fonts/Amiri-Bold.ttf
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ss = (t: number, a: number, b: number) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const fade = (t: number, a: number, b: number) => ss(t, a, a + 0.45) * (1 - ss(t, b - 0.45, b));

function useFonts() {
  const [h] = useState(() => delayRender('fonts'));
  useEffect(() => {
    const fs = [
      new FontFace('Alexandria', `url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})`, {weight: '800'}),
      new FontFace('Alexandria', `url(${staticFile('fonts/Alexandria-Medium.ttf')})`, {weight: '500'}),
      new FontFace('IBMPlexSansArabic', `url(${staticFile('fonts/IBMPlexSansArabic-Bold.ttf')})`, {weight: '700'}),
      new FontFace('Amiri', `url(${staticFile('fonts/Amiri-Bold.ttf')})`, {weight: '700'}),
    ];
    Promise.all(fs.map((f) => f.load().then((x) => document.fonts.add(x)))).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
}

const Grain: React.FC<{opacity?: number}> = ({opacity = 0.14}) => (
  <Img src={staticFile('textures/editorial-grain.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity, mixBlendMode: 'screen', pointerEvents: 'none'}} />
);

type Line = [number, string];
const Captions: React.FC<{t: number; lines: Line[]; color?: string; accent?: string; bottom?: number}> = ({t, lines, color = '#F8F5EE', accent = '#E8A838', bottom = 150}) => {
  let li = 0;
  lines.forEach((l, i) => { if (t >= l[0]) li = i; });
  const [start, text] = lines[li];
  const end = li + 1 < lines.length ? lines[li + 1][0] : start + 5;
  const words = text.split(' ');
  const prog = clamp((t - start) / Math.max(0.5, end - start));
  const active = Math.floor(prog * words.length);
  return (
    <div style={{position: 'absolute', bottom, left: 76, right: 76, textAlign: 'center', fontFamily: 'Alexandria', fontSize: 54, fontWeight: 800, lineHeight: 1.5, direction: 'rtl', textShadow: '0 5px 28px rgba(0,0,0,.85)', zIndex: 9}}>
      {words.map((w, i) => (
        <span key={i} style={{opacity: i <= active ? 1 : 0.28, color: i === active ? accent : color, transition: 'none'}}>{w} </span>
      ))}
    </div>
  );
};

const Sfx: React.FC<{cues: [number, string, number?][]}> = ({cues}) => {
  const {fps} = useVideoConfig();
  return <>{cues.map(([at, file, vol], i) => (
    <Sequence key={i} from={Math.round(at * fps)} durationInFrames={Math.round(2.5 * fps)}>
      <Audio src={staticFile(file)} volume={vol ?? 0.07} />
    </Sequence>
  ))}</>;
};

// Real GeoJSON parsed at runtime, projected with safe margins (no clipping).
const GeoMap: React.FC<{file: string; t: number; start: number; stroke: string; fill: string; arcs?: boolean; top?: number}> = ({file, t, start, stroke, fill, arcs, top = 330}) => {
  const [paths, setPaths] = useState<string[]>([]);
  const [h] = useState(() => delayRender('geojson'));
  useEffect(() => {
    fetch(staticFile(file)).then((r) => r.json()).then((gj) => {
      const polys: number[][][] = [];
      const walk = (g: any) => {
        if (!g) return;
        if (g.type === 'Polygon') polys.push(g.coordinates[0]);
        else if (g.type === 'MultiPolygon') g.coordinates.forEach((p: any) => polys.push(p[0]));
        else if (g.type === 'Feature') walk(g.geometry);
        else if (g.type === 'FeatureCollection') g.features.forEach(walk);
      };
      walk(gj);
      let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      polys.flat().forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
      const W = 880, H = 600, pad = 70;
      const sx = (W - pad * 2) / (maxX - minX), sy = (H - pad * 2) / (maxY - minY), s = Math.min(sx, sy);
      const ox = (W - (maxX - minX) * s) / 2, oy = (H - (maxY - minY) * s) / 2;
      setPaths(polys.map((ring) => ring.map(([x, y], i) => `${i ? 'L' : 'M'}${(ox + (x - minX) * s).toFixed(1)} ${(oy + (maxY - y) * s).toFixed(1)}`).join(' ') + ' Z'));
      continueRender(h);
    }).catch(() => continueRender(h));
  }, [file, h]);
  const draw = ss(t, start, start + 4.5);
  const nodes: [number, number][] = [[250, 430], [430, 330], [610, 400], [720, 250], [520, 180]];
  return (
    <svg viewBox="0 0 880 600" style={{position: 'absolute', top, left: 100, width: 880, height: 600, overflow: 'visible'}}>
      {paths.map((d, i) => (
        <path key={i} d={d} fill={fill} stroke={stroke} strokeWidth={i === 0 ? 5 : 2.5} strokeLinejoin="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - draw)} opacity={0.95} />
      ))}
      {arcs && nodes.slice(1).map(([x, y], i) => {
        const [x0, y0] = nodes[i];
        const k = ss(t, start + 1 + i * 1.1, start + 2.4 + i * 1.1);
        return <path key={'a' + i} d={`M${x0} ${y0} Q${(x0 + x) / 2} ${Math.min(y0, y) - 130} ${x} ${y}`} fill="none" stroke="#FFD23F" strokeWidth={5} strokeLinecap="round" pathLength={100} strokeDasharray={100} strokeDashoffset={100 * (1 - k)} />;
      })}
      {arcs && nodes.map(([x, y], i) => {
        const k = ss(t, start + 0.6 + i * 1.1, start + 1.2 + i * 1.1);
        return <circle key={'n' + i} cx={x} cy={y} r={10 + 16 * k * (1 - k)} fill="#E63946" stroke="#fff" strokeWidth={4} opacity={k} />;
      })}
    </svg>
  );
};

const Slice: React.FC<{t: number; at: number; color?: string}> = ({t, at, color = '#E8A838'}) => {
  const k = ss(t, at, at + 0.55);
  if (k <= 0 || k >= 1) return null;
  return <div style={{position: 'absolute', inset: -200, background: `linear-gradient(115deg, transparent ${k * 130 - 18}%, ${color} ${k * 130 - 9}%, #fff ${k * 130 - 6}%, transparent ${k * 130}%)`, opacity: 0.85, zIndex: 8, pointerEvents: 'none'}} />;
};

const Hero: React.FC<{t: number; text: string; sub?: string; color?: string; accent?: string; top?: number; size?: number}> = ({t, text, sub, color = '#F8F5EE', accent = '#E8A838', top = 300, size = 96}) => {
  const {fps} = useVideoConfig();
  const k = spring({frame: Math.max(0, t * fps), fps, config: {damping: 15, stiffness: 120}});
  return (
    <div style={{position: 'absolute', top, left: 80, right: 80, textAlign: 'center', direction: 'rtl', zIndex: 7, opacity: clamp(k * 1.5), transform: `translateY(${(1 - k) * 70}px) scale(${0.92 + k * 0.08})`, filter: `blur(${(1 - k) * 10}px)`}}>
      <div style={{fontFamily: 'IBMPlexSansArabic', fontSize: size, fontWeight: 700, lineHeight: 1.45, color, textShadow: '0 8px 40px rgba(0,0,0,.7)'}}>{text}</div>
      {sub && <div style={{fontFamily: 'Alexandria', fontSize: 40, fontWeight: 500, lineHeight: 1.5, color: accent, marginTop: 22}}>{sub}</div>}
    </div>
  );
};

/* ================= FILM 1 — hybrid-signature-01 ================= */
export const HybridSignature01: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const scene = t < 11.8 ? 0 : t < 21.2 ? 1 : t < 29.3 ? 2 : t < 38.9 ? 3 : 4;
  const zoom = interpolate(t, [0, 45], [1, 1.06]);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(1000px 760px at 50% 30%, #22352a, #0B1410 72%)', overflow: 'hidden', fontFamily: 'Alexandria'}}>
      <Grain />
      <Sfx cues={[[0.4, 'sfx/whoosh_soft_air_01.wav'], [11.9, 'sfx/paper-05-ripping-paper.wav', 0.1], [15.3, 'sfx/ui-pop-sticker-02.wav'], [21.3, 'sfx/tick-05-metal-tick-1.wav'], [29.4, 'sfx/whoosh-fast-thin-03.wav'], [38.9, 'sfx/notification-02-chime-notification.wav', 0.06], [43.5, 'sfx/Key_Lock_Door_01.wav', 0.06]]} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`}}>
        {scene === 0 && <>
          <Hero t={t} text="الضوء والورق والخريطة" sub="هكذا تُصنع أدوات سالم" top={360} />
          <div style={{position: 'absolute', top: 760, left: 90, right: 90, display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'center', direction: 'ltr'}}>
            {Array.from({length: 36}).map((_, i) => <div key={i} style={{width: 11, height: 26 + Math.abs(Math.sin(t * 5 + i * 0.7)) * 130 * ss(t, 4.9, 6.5), borderRadius: 6, background: i % 5 ? '#E8A838' : '#F6F0E4', opacity: 0.9}} />)}
          </div>
        </>}
        {scene === 1 && <div style={{position: 'absolute', top: 330, left: 105, opacity: fade(t, 11.8, 21.4)}}>
          <TornPaperCaption age={t - 11.8} startFrame={Math.round(11.8 * fps)} title="قصاصات حقيقية" lines={['ورق يتمزق أمامك', 'شريط يلتصق بالطبقة', 'عمق وثائقي حي']} width={870} height={600} sfx="sfx/paper-sheet-flip-01.wav" />
          <div style={{position: 'absolute', top: -34, right: 60}}><MaskingTape age={t - 15.2} label="طبقة فوق طبقة" /></div>
        </div>}
        {scene === 2 && <>
          <Hero t={t - 21.2} text="حدود اليمن الحقيقية" sub="من خريطة جغرافية موثقة" top={190} size={78} />
          <GeoMap file="maps/yemen.geojson" t={t} start={21.4} stroke="#E8A838" fill="rgba(232,168,56,.16)" top={430} />
        </>}
        {scene === 3 && <div style={{position: 'absolute', top: 380, left: 80, right: 80, textAlign: 'center', direction: 'rtl'}}>
          {['ضوء يقود', 'ورق يروي', 'خريطة تثبت'].map((s, i) => {
            const k = spring({frame: Math.max(0, (t - 34.6 - i * 1.5) * fps), fps, config: {damping: 13, stiffness: 150}});
            return <div key={s} style={{fontFamily: 'IBMPlexSansArabic', fontSize: 104, fontWeight: 700, lineHeight: 1.55, color: i === 1 ? '#E8A838' : '#F6F0E4', opacity: clamp(k * 1.6), transform: `translateX(${(1 - k) * (i % 2 ? -160 : 160)}px) rotate(${(1 - k) * (i % 2 ? 4 : -4)}deg)`}}>{s}</div>;
          })}
          <div style={{marginTop: 30}}><MarkerSwipe age={t - 37.6} width={620} /></div>
        </div>}
        {scene === 4 && <div style={{position: 'absolute', top: 560, left: 110, right: 110, textAlign: 'center', direction: 'rtl', padding: '70px 50px', borderRadius: 36, background: 'linear-gradient(150deg, rgba(246,240,228,.16), rgba(232,168,56,.08))', border: '2px solid rgba(232,168,56,.65)', boxShadow: '0 50px 110px rgba(0,0,0,.6), inset 0 1px 0 rgba(255,255,255,.5)', opacity: ss(t, 39.2, 40), transform: `translateY(${(1 - ss(t, 39.2, 40.2)) * 80}px)`}}>
          <div style={{fontFamily: 'IBMPlexSansArabic', fontSize: 92, fontWeight: 700, lineHeight: 1.45, color: '#F6F0E4'}}>سالم الجداسي</div>
          <div style={{fontSize: 42, lineHeight: 1.5, color: '#E8A838', marginTop: 18}}>الأمن الرقمي والذكاء الاصطناعي</div>
          <div style={{fontSize: 38, lineHeight: 1.5, color: '#F6F0E4', marginTop: 34, opacity: ss(t, 41, 41.8)}}>موشن له هوية ويصنع الفرق</div>
        </div>}
      </div>
      <GuidingHeroDot t={t} color="#E8A838" size={30} waypoints={[{t: 0, x: 540, y: 300}, {t: 5, x: 820, y: 700}, {t: 11.8, x: 260, y: 520}, {t: 21.2, x: 760, y: 640}, {t: 29.3, x: 300, y: 900}, {t: 38.9, x: 540, y: 520}, {t: 45, x: 540, y: 880}]} />
      <Slice t={t} at={11.7} /><Slice t={t} at={21.1} /><Slice t={t} at={29.2} /><Slice t={t} at={38.8} />
      <Captions t={t} lines={[[0, 'عندما يلتقي الضوء بالورق والخريطة هكذا تُصنع أدوات سالم'], [4.9, 'نقطة ضوء واحدة تبدأ الرحلة وتقود عينك من فكرة إلى فكرة'], [11.8, 'ثم يتمزق الورق فتخرج القصاصات الحقيقية ويلتصق الشريط'], [21.2, 'وبعدها تُرسم حدود اليمن من خريطة حقيقية بلا قص ولا تشويه'], [29.3, 'هنا ندمج ثلاث مهارات في مشهد واحد'], [34.8, 'ضوء يقود وورق يروي وخريطة تثبت'], [38.9, 'والنتيجة أداة لها هوية وموشن يصنع الفرق']]} />
    </AbsoluteFill>
  );
};

/* ================= FILM 2 — hybrid-vox-doc-02 ================= */
export const HybridVoxDoc02: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const scene = t < 7.6 ? 0 : t < 16.1 ? 1 : t < 23.2 ? 2 : t < 32.8 ? 3 : 4;
  const push = scene === 1 ? interpolate(t, [7.6, 16.1], [1, 1.14]) : 1;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#17130C,#241A0E 60%,#120D07)', overflow: 'hidden', fontFamily: 'Alexandria'}}>
      <Img src={staticFile('textures/torn-paper-light.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.16, mixBlendMode: 'screen'}} />
      <Grain opacity={0.18} />
      <Sfx cues={[[0.3, 'sfx/paper-05-ripping-paper.wav', 0.09], [7.7, 'sfx/whoosh-fast-thin-03.wav'], [12.3, 'sfx/tick-05-metal-tick-1.wav'], [20.7, 'sfx/ui-pop-sticker-02.wav'], [23.3, 'sfx/typewriter-latch-mech-07.wav', 0.08], [28, 'sfx/ui_click_mechanical_soft_01.wav'], [36.6, 'sfx/Key_Lock_Door_01.wav', 0.06]]} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, filter: scene === 1 ? `blur(${Math.max(0, 3 - (t - 7.6) * 2)}px)` : 'none'}}>
        {scene === 0 && <div style={{position: 'absolute', top: 300, left: 105, opacity: fade(t, 0, 7.8)}}>
          <TornPaperCaption age={t} startFrame={0} title="شائعة رقمية" lines={['عنوان مثير بلا مصدر', 'قصاصة واحدة تبدأ كل شيء']} width={870} height={540} sfx="sfx/paper-sheet-flip-01.wav" />
          <div style={{position: 'absolute', top: -36, left: 70}}><MaskingTape age={t - 1.2} label="بلا مصدر" rotate={5} /></div>
          <div style={{position: 'absolute', bottom: 70, right: 60}}><LateStamp age={t - 5.6} startFrame={Math.round(5.6 * fps)} text="غير مؤكد" /></div>
        </div>}
        {(scene === 1 || scene === 2) && <>
          <Hero t={t - 7.6} text={scene === 1 ? 'من مدينة إلى مدينة' : 'كل قوس يعني مشاركة'} sub="أسرع من التحقق" top={180} size={76} accent="#FFD23F" />
          <GeoMap file="maps/arabia-region-countries.geojson" t={t} start={8} stroke="#F6F0E4" fill="rgba(246,240,228,.10)" arcs top={420} />
          {scene === 2 && <div style={{position: 'absolute', top: 1080, left: 0, right: 0, textAlign: 'center'}}><MarkerSwipe age={t - 19.8} width={560} color="#FFD23F" /></div>}
        </>}
        {scene === 3 && <div style={{position: 'absolute', top: 360, left: 130, opacity: fade(t, 23.2, 33)}}>
          <TypedForm age={t - 23.2} startFrame={Math.round(23.2 * fps)} rows={[{label: 'من كتب هذا؟', value: 'ابحث عن المصدر الأصلي'}, {label: 'متى نُشر؟', value: 'تحقق من التاريخ'}, {label: 'أين الدليل؟', value: 'قارن خبرين مستقلين'}]} sfx="sfx/typewriter-latch-mech-07.wav" />
        </div>}
        {scene === 4 && <div style={{position: 'absolute', top: 520, left: 90, right: 90, textAlign: 'center', direction: 'rtl'}}>
          <Hero t={t - 32.8} text="تموت عند أول تحقق" sub="الشائعة تعيش على سرعتك" top={0} size={92} accent="#FFD23F" />
          <div style={{marginTop: 330}}><LateStamp age={t - 36.4} startFrame={Math.round(36.4 * fps)} text="تحقق أولاً" color="#2E9E5B" sfx="sfx/Key_Lock_Door_01.wav" /></div>
        </div>}
      </div>
      <GuidingHeroDot t={t} color="#FFD23F" size={26} waypoints={[{t: 0, x: 300, y: 420}, {t: 7.6, x: 760, y: 700}, {t: 16.1, x: 430, y: 760}, {t: 23.2, x: 700, y: 520}, {t: 32.8, x: 540, y: 640}, {t: 42, x: 540, y: 900}]} />
      <Slice t={t} at={7.5} color="#FFD23F" /><Slice t={t} at={23.1} color="#FFD23F" /><Slice t={t} at={32.7} color="#FFD23F" />
      <Captions t={t} accent="#FFD23F" lines={[[0, 'كيف تنتشر الشائعة الرقمية عبر الشبكات في دقائق؟'], [3.8, 'تبدأ بقصاصة واحدة عنوان مثير بلا مصدر'], [7.6, 'ثم تنتقل من مجموعة إلى أخرى وتتحرك الأقواس من مدينة إلى مدينة'], [16.1, 'كل قوس يعني مشاركة وكل دائرة حمراء تعني سؤالاً لم يُسأل'], [23.2, 'من كتب هذا ومتى وأين الدليل؟'], [26, 'قبل أن تضغط مشاركة توقف وابحث عن المصدر الأصلي'], [32.8, 'الشائعة تعيش على سرعتك وتموت عند أول تحقق']]} />
    </AbsoluteFill>
  );
};

/* ================= FILM 3 — hybrid-3d-stickman-03 ================= */
const Prop3D: React.FC<{t: number; kind: number; active: boolean}> = ({t, kind, active}) => {
  const rot = Math.sin(t * 1.6 + kind * 2) * 16;
  const bob = Math.sin(t * 2.2 + kind) * 14;
  const base: React.CSSProperties = {width: 250, height: 300, transform: `perspective(900px) rotateY(${rot}deg) rotateX(${Math.cos(t * 1.3 + kind) * 8}deg) translateY(${bob}px) scale(${active ? 1.12 : 0.92})`, opacity: active ? 1 : 0.45, transition: 'none', display: 'grid', placeItems: 'center', filter: 'drop-shadow(0 34px 34px rgba(0,0,0,.55))'};
  if (kind === 0) return <div style={base}><div style={{width: 210, height: 260, background: 'linear-gradient(150deg,#7DF0E2,#0E7C86 55%,#083B4C)', clipPath: 'polygon(50% 0,100% 14%,100% 55%,50% 100%,0 55%,0 14%)', display: 'grid', placeItems: 'center', boxShadow: 'inset 0 0 60px rgba(255,255,255,.5)'}}><KeyRound size={96} color="#EFFFFC" strokeWidth={2.4} /></div></div>;
  if (kind === 1) return <div style={base}><div style={{width: 150, height: 280, borderRadius: 28, background: 'linear-gradient(160deg,#2B3A55,#0B1220)', border: '6px solid #8FE3FF', display: 'grid', placeItems: 'center', boxShadow: 'inset 0 0 44px rgba(143,227,255,.45)'}}><Link2 size={92} color="#FFD23F" strokeWidth={2.4} /></div></div>;
  return <div style={base}><div style={{width: 230, height: 170, borderRadius: 26, background: 'linear-gradient(150deg,#C9D6E8,#5B6B82 60%,#232E42)', display: 'grid', placeItems: 'center', boxShadow: 'inset 0 2px 0 #fff, inset 0 -18px 30px rgba(0,0,0,.45)'}}><Smartphone size={92} color="#0B1220" strokeWidth={2.4} /></div></div>;
};

export const Hybrid3dStickman03: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const progress = t < 27.3 ? 0 : t < 29 ? 1 : t < 30.5 ? 2 : 3;
  const activeProp = t < 12.2 ? 0 : t < 19.1 ? 1 : 2;
  const showStick = t >= 24.5 && t < 38.5;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(980px 760px at 50% 26%, #12314A, #07101D 74%)', overflow: 'hidden', fontFamily: 'Alexandria'}}>
      <Grain opacity={0.1} />
      <Sfx cues={[[4.6, 'sfx/ui_click_mechanical_soft_01.wav'], [12.2, 'sfx/ui_click_mechanical_soft_01.wav'], [19.1, 'sfx/ui_click_mechanical_soft_01.wav'], [25.5, 'sfx/tick-05-metal-tick-1.wav', 0.05], [32.9, 'sfx/whoosh-fast-thin-03.wav'], [38.8, 'sfx/Key_Lock_Door_01.wav', 0.06]]} />
      <Hero t={t} text="3 ثغرات تسرق حسابك" sub="وأنت لا تشعر" top={150} size={82} accent="#1AD1C5" />
      <div style={{position: 'absolute', top: 470, left: 70, right: 70, display: 'flex', justifyContent: 'space-between', direction: 'ltr'}}>
        {[0, 1, 2].map((i) => <Prop3D key={i} t={t} kind={i} active={i === activeProp || progress > i} />)}
      </div>
      <div style={{position: 'absolute', top: 850, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 120, direction: 'rtl', fontSize: 40, fontWeight: 800, color: '#DFF7F3'}}>
        {['كلمة واحدة', 'رابط مزيف', 'جهاز غريب'].map((s, i) => <span key={s} style={{opacity: i === activeProp ? 1 : 0.45, color: i === activeProp ? '#1AD1C5' : '#DFF7F3'}}>{s}</span>)}
      </div>
      {showStick && <div style={{position: 'absolute', left: -190, bottom: -330, width: 1080, height: 1920, transform: 'scale(0.52)', transformOrigin: 'bottom left', opacity: ss(t, 24.5, 25.2) * (1 - ss(t, 37.8, 38.5))}}>
        <StickmanPro progress={progress} hideCounter />
      </div>}
      <div style={{position: 'absolute', top: 1010, right: 90, textAlign: 'center', zIndex: 8}}>
        <LiquidCounter value={progress} total={3} age={t - [25.5, 27.3, 29, 30.5][progress]} fontSize={92} color="#1AD1C5" />
        <div style={{fontSize: 34, fontWeight: 800, color: '#DFF7F3', marginTop: 6}}>حركات تغلق الثغرات</div>
      </div>
      <div style={{position: 'absolute', top: 1240, right: 110, display: 'flex', gap: 26, direction: 'ltr', zIndex: 8}}>
        {[Lock, ShieldCheck, BellRing].map((Icon, i) => {
          const k = spring({frame: Math.max(0, (t - 27.3 - i * 1.6) * fps), fps, config: {damping: 11, stiffness: 180}});
          return <div key={i} style={{width: 104, height: 104, borderRadius: 28, background: progress > i ? '#123B35' : 'rgba(255,255,255,.08)', border: '3px solid #1AD1C5', display: 'grid', placeItems: 'center', transform: `scale(${0.6 + k * 0.4}) translateY(${(1 - k) * 40}px)`, opacity: clamp(k * 1.6)}}><Icon size={56} color="#1AD1C5" /></div>;
        })}
      </div>
      <GuidingHeroDot t={t} color="#1AD1C5" size={26} waypoints={[{t: 0, x: 240, y: 620}, {t: 12.2, x: 540, y: 560}, {t: 19.1, x: 830, y: 620}, {t: 25.5, x: 760, y: 1040}, {t: 32.9, x: 540, y: 760}, {t: 42, x: 540, y: 900}]} />
      <Slice t={t} at={32.8} color="#1AD1C5" />
      <Captions t={t} accent="#1AD1C5" bottom={120} lines={[[0, 'ثلاث ثغرات يومية تسرق حسابك وأنت لا تشعر'], [4.6, 'الأولى كلمة مرور واحدة تفتح كل أبوابك'], [12.2, 'الثانية رابط يشبه الحقيقي يطلب رمزك'], [19.1, 'والثالثة جهاز غريب ما زال داخل حسابك'], [25.5, 'الحل كلمات مختلفة وتحقق بخطوتين ومراجعة للأجهزة'], [32.9, 'ثلاث حركات صغيرة تغلق ثلاث ثغرات كبيرة']]} />
    </AbsoluteFill>
  );
};

/* ================= FILM 4 — hybrid-islamic-story-04 ================= */
export const HybridIslamicStory04: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  const scene = t < 15.8 ? 0 : t < 22.7 ? 1 : t < 28.9 ? 2 : 3;
  const dawn = ss(t, 28.9, 40);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #0A1428 0%, #10233B ${45 - dawn * 20}%, ${dawn > 0.4 ? '#8A5A1E' : '#1B2F4A'} 125%)`, overflow: 'hidden', fontFamily: 'Alexandria'}}>
      <Grain opacity={0.1} />
      <Sfx cues={[[0.5, 'sfx/whoosh_soft_air_01.wav', 0.05], [15.9, 'sfx/chime_warm_01.wav', 0.05], [22.8, 'sfx/paper-sheet-flip-01.wav', 0.06], [34, 'sfx/chime_warm_01.wav', 0.05]]} />
      {Array.from({length: 42}).map((_, i) => {
        const x = (i * 173) % 1040 + 20, y = (i * 251) % 1100 + 60;
        return <div key={i} style={{position: 'absolute', left: x, top: y + Math.sin(t * 0.7 + i) * 12, width: 4, height: 4, borderRadius: '50%', background: '#FFE9B8', opacity: (0.25 + 0.55 * Math.abs(Math.sin(t + i))) * (1 - dawn * 0.7)}} />;
      })}
      <div style={{position: 'absolute', left: 760, top: 210 - dawn * 60, width: 150, height: 150, borderRadius: '50%', background: 'radial-gradient(circle,#FFF6DE,#E8C87A 55%,transparent 74%)', boxShadow: '0 0 120px 50px rgba(232,200,122,.45)', opacity: 1 - dawn * 0.35}} />
      {scene === 0 && <>
        <div style={{position: 'absolute', left: -160, bottom: 330, width: 900, height: 420, borderRadius: '50%', background: 'linear-gradient(180deg,#2A3D5E,#16263F)', transform: `translateX(${Math.sin(t * 0.4) * 18}px)`}} />
        <div style={{position: 'absolute', right: -220, bottom: 250, width: 980, height: 470, borderRadius: '50%', background: 'linear-gradient(180deg,#1E3050,#101E33)'}} />
        <Hero t={t} text="سَكينة القلب" sub="عند اشتداد الكرب" top={430} size={118} accent="#E8C87A" />
      </>}
      {scene === 1 && <div style={{position: 'absolute', left: 170, right: 170, top: 300, bottom: 420, border: '6px solid rgba(232,200,122,.75)', borderBottom: 'none', borderRadius: '400px 400px 0 0', boxShadow: '0 0 130px rgba(232,200,122,.28) inset', opacity: fade(t, 15.8, 22.9), display: 'grid', placeItems: 'center'}}>
        <div style={{fontFamily: 'Amiri', fontSize: 96, fontWeight: 700, lineHeight: 1.6, color: '#F7EFDD', textAlign: 'center', direction: 'rtl', padding: 40}}>يهدأ النفس<br />ويقترب الفرج</div>
      </div>}
      {scene === 2 && <div style={{position: 'absolute', top: 520, left: 150, right: 150, height: 560, perspective: 1200, opacity: fade(t, 22.7, 29.1)}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: '50%', height: '100%', background: 'linear-gradient(90deg,#E9DCC0,#F7EFDD)', borderRadius: '18px 4px 4px 18px', transform: `rotateY(${28 - ss(t, 22.7, 24.5) * 20}deg)`, transformOrigin: 'right', boxShadow: '0 44px 90px rgba(0,0,0,.55)', display: 'grid', placeItems: 'center'}}>
          <div style={{fontFamily: 'Amiri', fontSize: 64, lineHeight: 1.7, color: '#5A4318', textAlign: 'center', direction: 'rtl'}}>بذكر الله</div>
        </div>
        <div style={{position: 'absolute', right: 0, top: 0, width: '50%', height: '100%', background: 'linear-gradient(270deg,#E9DCC0,#FFF8E8)', borderRadius: '4px 18px 18px 4px', transform: `rotateY(${-28 + ss(t, 22.7, 24.5) * 20}deg)`, transformOrigin: 'left', boxShadow: '0 44px 90px rgba(0,0,0,.55), 0 0 110px rgba(255,217,122,.5)', display: 'grid', placeItems: 'center'}}>
          <div style={{fontFamily: 'Amiri', fontSize: 64, lineHeight: 1.7, color: '#5A4318', textAlign: 'center', direction: 'rtl'}}>تطمئن القلوب</div>
        </div>
      </div>}
      {scene === 3 && <>
        <div style={{position: 'absolute', left: 290, bottom: 520 + dawn * 260, width: 500, height: 500, borderRadius: '50%', background: 'radial-gradient(circle,#FFF3D6,#F0B95A 52%,transparent 72%)', boxShadow: '0 0 180px 90px rgba(240,185,90,.5)'}} />
        <div style={{position: 'absolute', left: -160, bottom: 300, width: 900, height: 400, borderRadius: '50%', background: 'linear-gradient(180deg,#3A2E22,#1C1710)'}} />
        <div style={{position: 'absolute', right: -220, bottom: 220, width: 980, height: 450, borderRadius: '50%', background: 'linear-gradient(180deg,#2C2318,#14100B)'}} />
        <Hero t={t - 28.9} text="ومع أول الفجر" sub="تبدأ الحكاية بالأمل واليقين" top={330} size={104} accent="#FFD97A" />
      </>}
      <GuidingHeroDot t={t} color="#E8C87A" size={24} trail={9} waypoints={[{t: 0, x: 240, y: 980}, {t: 9.1, x: 540, y: 860}, {t: 15.8, x: 540, y: 620}, {t: 22.7, x: 540, y: 780}, {t: 28.9, x: 540, y: 700}, {t: 46, x: 540, y: 560}]} />
      <Captions t={t} accent="#E8C87A" lines={[[0, 'سكينة القلب عند اشتداد الكرب لا تعني أن الألم اختفى'], [9.1, 'في ليل الصحراء يبقى نور صغير يهدي الخطوة التالية'], [15.8, 'وتحت قوس المسجد يهدأ النفس ويتذكر الإنسان أن الفرج أقرب'], [22.7, 'ثم يفتح الكتاب فتضيء الكلمات ويطمئن القلب بذكر الله'], [28.9, 'ومع أول الفجر تبدأ الحكاية من جديد بالأمل واليقين']]} />
    </AbsoluteFill>
  );
};

/* ================= FILM 5 — hybrid-quran-sync-05 ================= */
const QURAN_LINES: {word: string; start: number; end: number}[][] = [
  [{word: 'بِسْمِ', start: 0.37, end: 1.833}, {word: 'اللَّهِ', start: 1.833, end: 3.295}, {word: 'الرَّحْمَٰنِ', start: 3.295, end: 4.757}, {word: 'الرَّحِيمِ', start: 4.757, end: 6.22}],
  [{word: 'أَلَمْ', start: 7.71, end: 8.62}, {word: 'نَشْرَحْ', start: 8.62, end: 9.53}, {word: 'لَكَ', start: 9.53, end: 10.44}, {word: 'صَدْرَكَ', start: 10.44, end: 11.35}],
  [{word: 'وَوَضَعْنَا', start: 12.02, end: 13.463}, {word: 'عَنكَ', start: 13.463, end: 14.907}, {word: 'وِزْرَكَ', start: 14.907, end: 16.35}],
  [{word: 'الَّذِي', start: 17.22, end: 18.977}, {word: 'أَنقَضَ', start: 18.977, end: 20.733}, {word: 'ظَهْرَكَ', start: 20.733, end: 22.49}],
  [{word: 'وَرَفَعْنَا', start: 24.02, end: 25.203}, {word: 'لَكَ', start: 25.203, end: 26.387}, {word: 'ذِكْرَكَ', start: 26.387, end: 27.57}],
  [{word: 'فَإِنَّ', start: 28.61, end: 29.905}, {word: 'مَعَ', start: 29.905, end: 31.2}, {word: 'الْعُسْرِ', start: 31.2, end: 32.495}, {word: 'يُسْرًا', start: 32.495, end: 33.79}],
  [{word: 'إِنَّ', start: 34.41, end: 35.627}, {word: 'مَعَ', start: 35.627, end: 36.845}, {word: 'الْعُسْرِ', start: 36.845, end: 38.062}, {word: 'يُسْرًا', start: 38.062, end: 39.28}],
  [{word: 'فَإِذَا', start: 40.56, end: 41.963}, {word: 'فَرَغْتَ', start: 41.963, end: 43.367}, {word: 'فَانصَبْ', start: 43.367, end: 44.77}],
  [{word: 'وَإِلَىٰ', start: 45.69, end: 46.987}, {word: 'رَبِّكَ', start: 46.987, end: 48.283}, {word: 'فَارْغَبْ', start: 48.283, end: 49.58}],
];

export const HybridQuranSync05: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame(); const {fps} = useVideoConfig(); const t = frame / fps;
  let li = 0;
  QURAN_LINES.forEach((l, i) => { if (t >= l[0].start - 0.4) li = i; });
  const line = QURAN_LINES[li];
  const breathe = 0.5 + 0.5 * Math.sin(t * 0.55);
  const dawn = clamp(t / 52);
  return (
    <AbsoluteFill dir="rtl" style={{background: `linear-gradient(180deg,#08131F 0%,#0E2A24 ${38 + dawn * 26}%,#6E4712 132%)`, color: '#F7EFDD', fontFamily: 'Amiri', overflow: 'hidden'}}>
      <Grain opacity={0.1} />
      <div style={{position: 'absolute', left: 240, top: 430 - breathe * 26, width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,217,122,.5), rgba(217,164,65,.16) 48%, transparent 72%)', transform: `scale(${0.94 + breathe * 0.12})`}} />
      {Array.from({length: 30}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: (i * 197) % 1020 + 30, top: ((i * 283) % 1500) + 120 - ((t * 14 + i * 37) % 160), width: 5, height: 5, borderRadius: '50%', background: '#FFE9B8', opacity: 0.18 + 0.4 * Math.abs(Math.sin(t * 0.8 + i))}} />
      ))}
      <div style={{position: 'absolute', left: 150, right: 150, top: 170, bottom: 300, border: '5px solid rgba(217,164,65,.6)', borderBottom: 'none', borderRadius: '420px 420px 0 0', boxShadow: `0 0 ${90 + breathe * 70}px rgba(217,164,65,.3) inset`}} />
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontSize: 58, color: '#D9A441', fontWeight: 700, lineHeight: 1.55}}>سورة الشرح</div>
      <div style={{position: 'absolute', top: 720, left: 70, right: 70, textAlign: 'center', fontSize: 98, lineHeight: 1.65, fontWeight: 700}}>
        {line.map((w, i) => {
          const on = t >= w.start;
          const glow = on && t < w.end + 0.4;
          const k = spring({frame: Math.max(0, (t - w.start) * fps), fps, config: {damping: 18, stiffness: 90}});
          return <span key={i} style={{display: 'inline-block', opacity: on ? 0.35 + k * 0.65 : 0.15, color: glow ? '#FFD97A' : '#F7EFDD', textShadow: glow ? '0 0 38px rgba(217,164,65,.95)' : 'none', transform: `translateY(${(1 - k) * 16}px) scale(${0.97 + k * 0.03})`}}>{w.word}&nbsp;</span>;
        })}
      </div>
      <div style={{position: 'absolute', bottom: 380, left: 0, right: 0, textAlign: 'center', fontSize: 46, color: '#D9A441', lineHeight: 1.55}}>{li === 0 ? 'البسملة' : `الشرح 94 : ${li}`}</div>
      <div dir="ltr" style={{position: 'absolute', bottom: 110, left: 0, right: 0, textAlign: 'center', fontSize: 36, fontFamily: 'Alexandria', opacity: 0.85}}>@mishkat.aldhikr</div>
    </AbsoluteFill>
  );
};
