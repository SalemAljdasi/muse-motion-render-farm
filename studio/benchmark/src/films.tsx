import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import yemen from './yemen.json';

const FONT = `@font-face{font-family:Alex;src:url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})} @font-face{font-family:Amiri;src:url(${staticFile('fonts/Amiri-Bold.ttf')})}`;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const Sfx: React.FC<{at: number; file: string; vol?: number}> = ({at, file, vol = 0.5}) => (
  <Sequence from={at}><Audio src={staticFile(`sfx/${file}`)} volume={vol} /></Sequence>
);
const Voice: React.FC<{from: number}> = ({from}) => <Audio src={staticFile('audio/voice.wav')} startFrom={from} volume={0.95} />;
const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return <Img src={staticFile('textures/editorial-grain.png')} style={{position: 'absolute', inset: -40, width: '110%', height: '110%', objectFit: 'cover', opacity: 0.16, mixBlendMode: 'multiply', transform: `translate(${(f % 3) * 4 - 4}px,${(f % 4) * 3 - 4}px)`}} />;
};
const Caption: React.FC<{words: string[]}> = ({words}) => {
  const f = useCurrentFrame();
  const idx = Math.min(words.length - 1, Math.floor(f / 36));
  const chunk = words.slice(Math.floor(idx / 4) * 4, Math.floor(idx / 4) * 4 + 4);
  return (
    <div dir="rtl" style={{position: 'absolute', bottom: 64, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{background: 'rgba(12,10,8,.82)', borderRadius: 22, padding: '14px 30px', display: 'flex', gap: 14, fontFamily: 'Alex', fontSize: 40, color: '#fff', lineHeight: 1.45}}>
        {chunk.map((w, i) => <span key={i} style={{color: Math.floor(idx / 4) * 4 + i === idx ? '#f4c542' : '#fff'}}>{w}</span>)}
      </div>
    </div>
  );
};
const WORDS = ['من', 'مأرب', 'تبدأ', 'الحكاية', 'خريطة', 'حقيقية', 'وذاكرة', 'لا', 'تنكسر', 'سالم'];

/* A — Paper Collage */
export const Collage: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const cam = interpolate(f, [0, 360], [1.12, 1.0], clamp);
  const cards = [
    {t: 'مأرب', x: 90, y: 300, r: -6, d: 10, c: '#b8292f'},
    {t: 'الذاكرة', x: 520, y: 560, r: 5, d: 70, c: '#14532d'},
    {t: 'الأرشيف', x: 140, y: 920, r: -3, d: 140, c: '#1e3a5f'},
    {t: 'الحكاية', x: 500, y: 1240, r: 7, d: 210, c: '#7c2d12'},
  ];
  return (
    <AbsoluteFill style={{background: '#ece5d3', overflow: 'hidden', fontFamily: 'Alex'}}>
      <style>{FONT}</style><Voice from={0} />
      <Sfx at={8} file="paper-sheet-flip-01.wav" /><Sfx at={68} file="ui-pop-sticker-02.wav" /><Sfx at={138} file="paper-sheet-flip-01.wav" /><Sfx at={208} file="whoosh_soft_air_01.wav" /><Sfx at={300} file="chime_warm_01.wav" vol={0.35} />
      <Img src={staticFile('textures/torn-paper-light.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85, transform: `scale(${cam})`}} />
      <div dir="rtl" style={{position: 'absolute', top: 110, right: 80, fontFamily: 'Amiri', fontSize: 120, color: '#161616', transform: `translateY(${interpolate(f, [0, 40], [-160, 0], clamp)}px)`}}>قصاصاتٌ تحكي</div>
      <div style={{position: 'absolute', top: 270, right: 86, width: interpolate(f, [20, 80], [0, 520], clamp), height: 14, background: '#f4d03f', mixBlendMode: 'multiply'}} />
      {cards.map((c, i) => {
        const s = spring({frame: f - c.d, fps, config: {damping: 11, stiffness: 120, mass: 0.8}});
        const wig = Math.sin((f - c.d) / 9) * 1.2;
        return (
          <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: 500, height: 360, background: '#f7f2e4', clipPath: 'polygon(2% 6%,97% 0,100% 92%,94% 100%,4% 97%,0 88%)', boxShadow: '0 34px 60px rgba(0,0,0,.35)', transform: `translateY(${(1 - s) * 700}px) rotate(${c.r + wig}deg) scale(${0.7 + s * 0.3})`, padding: 36}}>
            <div style={{width: 120, height: 34, background: 'rgba(244,208,63,.75)', transform: 'rotate(-4deg)', margin: '0 auto'}} />
            <div dir="rtl" style={{fontFamily: 'Amiri', fontSize: 110, color: c.c, textAlign: 'center', marginTop: 34}}>{c.t}</div>
            <div style={{height: 8, background: '#161616', opacity: 0.18, margin: '18px 30px'}} /><div style={{height: 8, background: '#161616', opacity: 0.12, margin: '10px 60px'}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', bottom: 230, left: 90, border: '6px solid #b8292f', color: '#b8292f', fontSize: 54, padding: '8px 30px', transform: `rotate(-9deg) scale(${spring({frame: f - 280, fps, config: {damping: 8, stiffness: 200}})})`, opacity: f > 280 ? 1 : 0}}>موثّق</div>
      <Grain /><Caption words={WORDS} />
    </AbsoluteFill>
  );
};

/* Yemen GeoJSON -> SVG path */
function yemenPath(w: number, h: number): string {
  const coords: number[][][] = [];
  const geom = (yemen as any).features[0].geometry;
  for (const poly of geom.coordinates) for (const ring of poly) coords.push(ring);
  let minX = 180, maxX = -180, minY = 90, maxY = -90;
  coords.flat().forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
  const px = (x: number) => ((x - minX) / (maxX - minX)) * w;
  const py = (y: number) => h - ((y - minY) / (maxY - minY)) * h;
  return coords.map((ring) => ring.map(([x, y], i) => `${i ? 'L' : 'M'}${px(x).toFixed(1)},${py(y).toFixed(1)}`).join('') + 'Z').join('');
}
const CITIES = [
  {n: 'صنعاء', x: 0.27, y: 0.46, d: 60}, {n: 'مأرب', x: 0.47, y: 0.36, d: 130}, {n: 'عدن', x: 0.34, y: 0.86, d: 200}, {n: 'حضرموت', x: 0.68, y: 0.55, d: 260},
];

/* B — Documentary */
export const Documentary: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const zoom = interpolate(f, [0, 180, 360], [1.0, 1.35, 1.12], clamp);
  const panX = interpolate(f, [0, 360], [60, -60], clamp);
  const draw = interpolate(f, [90, 300], [0, 1], clamp);
  return (
    <AbsoluteFill style={{background: '#14100c', overflow: 'hidden', fontFamily: 'Alex'}}>
      <style>{FONT}</style><Voice from={90} />
      <Sfx at={10} file="whoosh_soft_air_01.wav" /><Sfx at={58} file="tick-05-metal-tick-1.wav" /><Sfx at={128} file="tick-05-metal-tick-1.wav" /><Sfx at={198} file="tick-05-metal-tick-1.wav" /><Sfx at={310} file="chime_warm_01.wav" vol={0.3} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom}) translateX(${panX}px)`, transformOrigin: '45% 45%'}}>
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {Array.from({length: 13}).map((_, i) => <line key={'v' + i} x1={i * 160} y1={0} x2={i * 160} y2={1080} stroke="#3a2f22" strokeWidth={1} />)}
          {Array.from({length: 8}).map((_, i) => <line key={'h' + i} x1={0} y1={i * 154} x2={1920} y2={i * 154} stroke="#3a2f22" strokeWidth={1} />)}
          <g transform="translate(260,90)"><path d={yemenPath(1400, 900)} fill="#2e4a3a" stroke="#d9933b" strokeWidth={5} strokeLinejoin="round" /></g>
          <path d="M680,470 Q860,380 890,450 T760,860" fill="none" stroke="#f4c542" strokeWidth={7} strokeDasharray="1400" strokeDashoffset={1400 * (1 - draw)} strokeLinecap="round" />
          {CITIES.map((c, i) => {
            const cx = 260 + c.x * 1400, cy = 90 + c.y * 900;
            const s = spring({frame: f - c.d, fps, config: {damping: 9, stiffness: 160}});
            const pulse = ((f - c.d) % 45) / 45;
            return (
              <g key={i} opacity={f > c.d ? 1 : 0}>
                <circle cx={cx} cy={cy} r={20 + pulse * 70} fill="none" stroke="#f4c542" strokeWidth={3} opacity={1 - pulse} />
                <circle cx={cx} cy={cy} r={16 * s} fill="#b8292f" stroke="#fff" strokeWidth={5} />
                <text x={cx} y={cy - 44} textAnchor="middle" fontFamily="Alex" fontSize={58} fill="#fdf6e3" stroke="#14100c" strokeWidth={8} paintOrder="stroke">{c.n}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div dir="rtl" style={{position: 'absolute', top: 54, right: 70, fontFamily: 'Amiri', fontSize: 72, color: '#fdf6e3', textShadow: '0 6px 30px #000', transform: `translateX(${interpolate(f, [0, 45], [500, 0], {easing: Easing.out(Easing.cubic), ...clamp})}px)`}}>اليمن… خريطةٌ تتكلّم</div>
      <div style={{position: 'absolute', left: 80, bottom: 170, display: 'flex', gap: 18, alignItems: 'flex-end'}}>
        {[0.45, 0.7, 1].map((v, i) => <div key={i} style={{width: 64, height: 220 * v * interpolate(f, [220 + i * 18, 290 + i * 18], [0, 1], clamp), background: i === 2 ? '#f4c542' : '#d9933b', borderRadius: '10px 10px 0 0'}} />)}
      </div>
      <div dir="rtl" style={{position: 'absolute', left: 80, bottom: 190, color: '#fdf6e3', fontSize: 34}}>بيانات موثّقة • Natural Earth</div>
      <Grain /><Caption words={WORDS} />
    </AbsoluteFill>
  );
};

/* C — Kinetic Typography */
export const Kinetic: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const lines = [['الكلمة', 'حين', 'تتحرّك'], ['تصبح', 'مشهداً', 'حيّاً'], ['سالم', 'يُبدع', 'بالحرف']];
  const li = Math.min(2, Math.floor(f / 120)); const lf = f - li * 120;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(1200px 800px at 50% 30%, #123b3a, #07101d 70%)', overflow: 'hidden', fontFamily: 'Alex', perspective: 1200}}>
      <style>{FONT}</style><Voice from={180} />
      {[0, 40, 80, 120, 160, 200, 240, 280].map((t) => <Sfx key={t} at={t} file="ui-pop-sticker-02.wav" vol={0.4} />)}
      <Sfx at={330} file="chime_warm_01.wav" vol={0.35} />
      {Array.from({length: 40}).map((_, i) => {
        const x = (i * 271) % 1080, y = ((i * 389 + f * (1 + (i % 3))) % 1920);
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 6, height: 6, borderRadius: 3, background: '#1ad1c5', opacity: 0.35}} />;
      })}
      <div dir="rtl" style={{position: 'absolute', top: 520, left: 0, right: 0, textAlign: 'center'}}>
        {lines[li].map((w, i) => {
          const s = spring({frame: lf - i * 22, fps, config: {damping: 10, stiffness: 140, mass: 0.7}});
          const blur = interpolate(s, [0, 1], [26, 0], clamp);
          return (
            <div key={li + '-' + i} style={{fontSize: i === 1 ? 190 : 150, lineHeight: 1.35, color: i === 1 ? '#f4c542' : '#ffffff', transform: `translateY(${(1 - s) * 260}px) rotateX(${(1 - s) * 70}deg) scale(${0.6 + s * 0.4})`, filter: `blur(${blur}px)`, opacity: s, textShadow: '0 18px 60px rgba(0,0,0,.55)'}}>{w}</div>
          );
        })}
        <div style={{height: 12, width: interpolate(lf, [66, 110], [0, 620], clamp), background: '#1ad1c5', margin: '36px auto 0', borderRadius: 6}} />
        <div dir="ltr" style={{marginTop: 40, display: 'inline-block', background: '#1ad1c5', color: '#07101d', fontSize: 44, padding: '10px 34px', borderRadius: 999, transform: `scale(${spring({frame: lf - 80, fps, config: {damping: 9, stiffness: 180}})})`}}>KINETIC TYPE</div>
      </div>
      <Caption words={WORDS} />
    </AbsoluteFill>
  );
};

/* D — Motion Graphics physics (RK4 spring integrator, baked per frame) */
function rk4Spring(frame: number, target: number, k: number, c: number): number {
  let x = 0, v = 0; const dt = 1 / 240;
  const steps = Math.max(0, frame) * 8;
  for (let i = 0; i < steps; i++) {
    const a = (xx: number, vv: number) => k * (target - xx) - c * vv;
    const k1x = v, k1v = a(x, v);
    const k2x = v + dt / 2 * k1v, k2v = a(x + dt / 2 * k1x, v + dt / 2 * k1v);
    const k3x = v + dt / 2 * k2v, k3v = a(x + dt / 2 * k2x, v + dt / 2 * k2v);
    const k4x = v + dt * k3v, k4v = a(x + dt * k3x, v + dt * k3v);
    x += dt / 6 * (k1x + 2 * k2x + 2 * k3x + k4x);
    v += dt / 6 * (k1v + 2 * k2v + 2 * k3v + k4v);
  }
  return x;
}
export const Motion: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const balls = Array.from({length: 7}).map((_, i) => {
    const y = rk4Spring(f - i * 14, 1250 - i * 90, 26, 3.2);
    const x = 140 + i * 135 + Math.sin(f / 22 + i) * 26;
    return {x, y, r: 62 - i * 4, c: ['#f4c542', '#1ad1c5', '#b8292f', '#fdf6e3', '#d9933b', '#7dd3fc', '#f472b6'][i]};
  });
  const morph = interpolate(f, [200, 300], [0, 1], {easing: Easing.inOut(Easing.cubic), ...clamp});
  const counter = Math.round(interpolate(f, [240, 340], [0, 100], clamp));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(160deg,#0b1226,#1a1033 60%,#2b0f1e)', overflow: 'hidden', fontFamily: 'Alex'}}>
      <style>{FONT}</style><Voice from={270} />
      {[6, 34, 62, 90, 118, 146, 174].map((t) => <Sfx key={t} at={t} file="ui-pop-sticker-02.wav" vol={0.38} />)}
      <Sfx at={205} file="whoosh_soft_air_01.wav" /><Sfx at={320} file="chime_warm_01.wav" vol={0.35} />
      {Array.from({length: 60}).map((_, i) => <div key={i} style={{position: 'absolute', left: (i * 173) % 1080, top: (i * 311 + f * 2) % 1920, width: 5, height: 5, borderRadius: 3, background: '#fff', opacity: 0.3}} />)}
      <div dir="rtl" style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center', fontSize: 118, color: '#fff', transform: `translateY(${interpolate(f, [0, 40], [-220, 0], clamp)}px)`}}>حركةٌ لها <span style={{color: '#f4c542'}}>فيزياء</span></div>
      <svg width="1080" height="1920" style={{position: 'absolute', inset: 0}}>
        <path d={`M140,1420 Q540,${1420 - morph * 520} 940,1420`} fill="none" stroke="#1ad1c5" strokeWidth={10} strokeLinecap="round" />
        {balls.map((b, i) => (
          <g key={i}>
            <ellipse cx={b.x} cy={1445} rx={b.r * 0.9} ry={16} fill="#000" opacity={0.35} />
            <circle cx={b.x} cy={260 + b.y} r={b.r} fill={b.c} />
            <circle cx={b.x - b.r * 0.35} cy={260 + b.y - b.r * 0.35} r={b.r * 0.28} fill="#fff" opacity={0.75} />
          </g>
        ))}
      </svg>
      <div style={{position: 'absolute', bottom: 300, left: 0, right: 0, textAlign: 'center', color: '#fff', fontSize: 92, opacity: f > 235 ? 1 : 0}}><span dir="ltr">{counter}</span><span style={{color: '#f4c542'}}>/100</span></div>
      <div dir="rtl" style={{position: 'absolute', bottom: 215, left: 0, right: 0, textAlign: 'center', color: '#cbd5e1', fontSize: 42}}>نابض RK4 • قصور ذاتي • ارتداد حقيقي</div>
      <Caption words={WORDS} />
    </AbsoluteFill>
  );
};
