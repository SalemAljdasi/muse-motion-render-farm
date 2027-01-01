import React, {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// ONE hero ball. No paper, no checklist, no kashida stretch, no icon boxes.
// Mechanics studied from Salem's 15 references: glowing leading dot (ref 1/9),
// squash-and-stretch 3D object on a studio floor (ref 2), red glass orbs and
// light trails (ref 11), orange ball leading a 3D camera move (ref 14).

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const easeOutBack = (x: number) => {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
const lerp = (a: number, b: number, x: number) => a + (b - a) * x;

// Cubic bezier point + tangent (for velocity-aligned squash and trail).
type Pt = {x: number; y: number};
const cubic = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, u: number): Pt => {
  const v = 1 - u;
  return {
    x:
      v * v * v * p0.x +
      3 * v * v * u * p1.x +
      3 * v * u * u * p2.x +
      u * u * u * p3.x,
    y:
      v * v * v * p0.y +
      3 * v * v * u * p1.y +
      3 * v * u * u * p2.y +
      u * u * u * p3.y,
  };
};

// The ball's single continuous journey. Every scene is the SAME ball:
// dot -> falling sphere -> rolling orange -> split trio -> glass eye-orb ->
// liquid wave -> orbiting sun -> final punctuation dot.
const PATH: {t0: number; t1: number; pts: [Pt, Pt, Pt, Pt]}[] = [
  // 0-2.2s: tiny glowing dot drifts in darkness, hunting for attention
  {t0: 0, t1: 2.2, pts: [{x: 200, y: 700}, {x: 700, y: 560}, {x: 330, y: 980}, {x: 540, y: 820}]},
  // 2.2-4.6s: grows, drops, bounces on the studio floor
  {t0: 2.2, t1: 4.6, pts: [{x: 540, y: 820}, {x: 540, y: 1180}, {x: 540, y: 1290}, {x: 540, y: 1245}]},
  // 4.6-7.4s: rolls right, camera pans with it across the grid floor
  {t0: 4.6, t1: 7.4, pts: [{x: 540, y: 1245}, {x: 760, y: 1245}, {x: 900, y: 1180}, {x: 820, y: 980}]},
  // 7.4-10.2s: launches up-left, splits mid-flight, orbits, re-merges
  {t0: 7.4, t1: 10.2, pts: [{x: 820, y: 980}, {x: 760, y: 620}, {x: 420, y: 560}, {x: 540, y: 860}]},
  // 10.2-13s: glass orb, camera pushes THROUGH it into cream world
  {t0: 10.2, t1: 13, pts: [{x: 540, y: 860}, {x: 540, y: 860}, {x: 540, y: 880}, {x: 540, y: 900}]},
  // 13-15.6s: liquid ball stretches into a travelling wave, reforms
  {t0: 13, t1: 15.6, pts: [{x: 540, y: 900}, {x: 240, y: 900}, {x: 840, y: 900}, {x: 540, y: 900}]},
  // 15.6-18s: rises, orbits the word, lands as the final dot
  {t0: 15.6, t1: 18, pts: [{x: 540, y: 900}, {x: 900, y: 700}, {x: 760, y: 1080}, {x: 300, y: 1128}]},
];

const ballAt = (t: number): Pt => {
  const s = PATH.find((p) => t >= p.t0 && t < p.t1) ?? PATH[PATH.length - 1];
  const u = easeInOut(seg(t, s.t0, s.t1));
  return cubic(s.pts[0], s.pts[1], s.pts[2], s.pts[3], u);
};

const Bounce: React.FC<{t: number}> = ({t}) => {
  // Real bounce physics 2.2-4.6s: gravity falls, squash on impact,
  // stretch on rebound, each bounce lower (restitution 0.62).
  const impacts = [3.05, 3.72, 4.18, 4.48];
  let squash = 0;
  for (const hit of impacts) {
    const d = Math.abs(t - hit);
    if (d < 0.14) squash = Math.max(squash, (1 - d / 0.14) * 0.42);
  }
  const stretch =
    t > 3.05 && t < 4.6 ? Math.sin(seg(t, 3.05, 4.6) * Math.PI * 3) * 0.12 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `scale(${1 + squash} , ${1 - squash + stretch})`,
        transformOrigin: '540px 1400px',
      }}
    />
  );
};

export const BallMorph: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const [handle] = useState(() => delayRender());
  useEffect(() => {
    const fonts = [
      new FontFace(
        'Alexandria',
        `url(${staticFile('fonts/Alexandria-ExtraBold.ttf')})`,
        {weight: '800'},
      ),
      new FontFace(
        'Alexandria',
        `url(${staticFile('fonts/Alexandria-Medium.ttf')})`,
        {weight: '500'},
      ),
    ];
    Promise.all(
      fonts.map((f) => f.load().then((x) => document.fonts.add(x))),
    )
      .then(() => continueRender(handle))
      .catch(() => continueRender(handle));
  }, [handle]);

  const pos = ballAt(t);
  const prev = ballAt(Math.max(0, t - 0.045));
  const vx = pos.x - prev.x;
  const vy = pos.y - prev.y;
  const speed = Math.hypot(vx, vy);
  const angle = (Math.atan2(vy, vx) * 180) / Math.PI;

  // Size journey: dot 26 -> sphere 300 -> orange 340 -> orb 460 -> dot 54
  const size =
    t < 2.2
      ? lerp(26, 54, easeOut(seg(t, 0, 2.2))) * (1 + Math.sin(t * 7) * 0.08)
      : t < 4.6
        ? lerp(54, 300, easeOutBack(seg(t, 2.2, 3.05)))
        : t < 7.4
          ? lerp(300, 340, seg(t, 4.6, 7.4))
          : t < 10.2
            ? lerp(340, 300, seg(t, 7.4, 10.2))
            : t < 13
              ? lerp(300, 520, easeInOut(seg(t, 10.2, 12.2)))
              : t < 15.6
                ? lerp(520, 280, easeOut(seg(t, 13, 13.7)))
                : lerp(280, 54, easeInOut(seg(t, 15.6, 17.4)));

  // Velocity squash: stretch along travel direction, squeeze across it.
  const stretchAmt = Math.min(0.34, speed / 260);
  const bounceSquash =
    t > 2.9 && t < 4.7
      ? Math.max(
          ...[3.05, 3.72, 4.18, 4.48].map((h) =>
            Math.abs(t - h) < 0.13 ? (1 - Math.abs(t - h) / 0.13) * 0.4 : 0,
          ),
        )
      : 0;

  // Colour journey: signal red -> orange fruit -> glass -> red sun
  const hue =
    t < 4.6 ? '#ff2e4d' : t < 10.2 ? '#f4631e' : t < 13 ? '#ffd9e2' : '#ff2e4d';
  const glassy = seg(t, 10.2, 11) * (1 - seg(t, 12.6, 13.2));

  // World: dark studio -> cream inversion as camera passes through orb
  const cream = seg(t, 12.1, 12.9);
  const bg =
    cream > 0.5
      ? 'linear-gradient(180deg,#f4efe6,#e9e1d2)'
      : 'radial-gradient(1000px 760px at 50% 38%,#2a0a12,#0b0508 72%)';
  const ink = cream > 0.5 ? '#17110c' : '#f8f5ee';

  // Camera: follows ball x during roll, pushes through orb, settles finale
  const camX = interpolate(t, [4.6, 7.4], [0, -190], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camScale =
    1 +
    interpolate(t, [10.2, 12.4], [0, 0.55], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) -
    interpolate(t, [12.4, 13.4], [0, 0.55], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }) +
    Math.sin(t * 0.9) * 0.008;

  const pop = (at: number) =>
    spring({frame: frame - at * fps, fps, config: {damping: 11, stiffness: 160, mass: 0.7}});
  const word = (text: string, at: number, style: React.CSSProperties, until = 99) => {
    const s = t < at ? 0 : pop(at) * (1 - seg(t, until, until + 0.35));
    return (
      <div
        style={{
          position: 'absolute',
          fontWeight: 800,
          color: ink,
          opacity: clamp01(s * 1.6),
          transform: `translateY(${(1 - s) * 46}px) scale(${0.82 + s * 0.18})`,
          filter: `blur(${(1 - clamp01(s)) * 10}px)`,
          ...style,
        }}
      >
        {text}
      </div>
    );
  };

  // Split trio 7.8-9.8s: two satellites orbit the hero, then re-merge.
  const split = seg(t, 7.8, 8.4) * (1 - seg(t, 9.3, 9.9));
  const satellites = [0, 1].map((i) => {
    const a = t * 4.4 + i * Math.PI;
    const r = 250 * easeOut(split);
    return {
      x: pos.x + Math.cos(a) * r,
      y: pos.y + Math.sin(a) * r * 0.62,
      s: size * 0.42 * split,
    };
  });

  // Liquid wave 13.2-15.4s: ball flattens into a travelling ribbon.
  const wave = seg(t, 13.2, 13.8) * (1 - seg(t, 14.8, 15.4));
  const ballW = size * (1 + stretchAmt + bounceSquash + wave * 1.9);
  const ballH = size * (1 - stretchAmt * 0.55 - bounceSquash - wave * 0.62);

  const trail = Array.from({length: 14}, (_, i) => {
    const p = ballAt(Math.max(0, t - (i + 1) * 0.035));
    return {p, o: (1 - i / 14) * Math.min(0.5, speed / 90), s: size * (1 - i / 22)};
  });

  return (
    <AbsoluteFill
      style={{background: bg, fontFamily: 'Alexandria', direction: 'rtl', overflow: 'hidden'}}
    >
      <Img
        src={staticFile('textures/editorial-grain.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: cream > 0.5 ? 0.07 : 0.15,
          mixBlendMode: cream > 0.5 ? 'multiply' : 'screen',
        }}
      />
      <Sequence from={0}>
        <Audio src={staticFile('sfx/whoosh-fast-thin-03.wav')} volume={0.5} />
      </Sequence>
      <Sequence from={Math.round(3.05 * fps)}>
        <Audio src={staticFile('sfx/comic-pop-click-05.wav')} volume={0.65} />
      </Sequence>
      <Sequence from={Math.round(7.8 * fps)}>
        <Audio src={staticFile('sfx/ui-click-02-sfx-ui-button-click.wav')} volume={0.55} />
      </Sequence>
      <Sequence from={Math.round(12.4 * fps)}>
        <Audio src={staticFile('sfx/whoosh-fast-thin-03.wav')} volume={0.45} />
      </Sequence>
      <Sequence from={Math.round(17.35 * fps)}>
        <Audio src={staticFile('sfx/comic-pop-click-05.wav')} volume={0.7} />
      </Sequence>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${camX}px) scale(${camScale})`,
          transformOrigin: '540px 900px',
        }}
      >
        {/* perspective grid floor (ref 14) */}
        <div
          style={{
            position: 'absolute',
            left: -400,
            right: -400,
            top: 1395,
            height: 620,
            backgroundImage: `linear-gradient(${cream > 0.5 ? 'rgba(23,17,12,.20)' : 'rgba(255,90,120,.22)'} 2px, transparent 2px), linear-gradient(90deg, ${cream > 0.5 ? 'rgba(23,17,12,.20)' : 'rgba(255,90,120,.22)'} 2px, transparent 2px)`,
            backgroundSize: '92px 92px',
            transform: 'perspective(700px) rotateX(58deg)',
            transformOrigin: 'top',
            opacity: seg(t, 2.4, 3.2),
          }}
        />
        {/* floor shadow tracks ball height */}
        <div
          style={{
            position: 'absolute',
            left: pos.x - size * 0.42,
            top: 1392,
            width: size * 0.84,
            height: 34,
            borderRadius: '50%',
            background: 'rgba(0,0,0,.55)',
            filter: 'blur(16px)',
            opacity: t < 2.2 ? 0 : clamp01(1.25 - (1395 - pos.y) / 900),
            transform: `scaleX(${1 + bounceSquash})`,
          }}
        />
        {/* motion trail */}
        {trail.map((g, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: g.p.x - g.s / 2,
              top: g.p.y - g.s / 2,
              width: g.s,
              height: g.s,
              borderRadius: '50%',
              background: hue,
              opacity: g.o * 0.35,
              filter: 'blur(6px)',
            }}
          />
        ))}
        {/* split satellites */}
        {satellites.map((s, i) =>
          s.s > 4 ? (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: s.x - s.s / 2,
                top: s.y - s.s / 2,
                width: s.s,
                height: s.s,
                borderRadius: '50%',
                background: `radial-gradient(circle at 32% 28%, #ffd9a8, ${i ? '#ff2e4d' : '#f4631e'} 55%, #7a1408)`,
                boxShadow: '0 24px 50px rgba(0,0,0,.45)',
              }}
            />
          ) : null,
        )}
        {/* THE BALL */}
        <div
          style={{
            position: 'absolute',
            left: pos.x - ballW / 2,
            top: pos.y - ballH / 2,
            width: ballW,
            height: ballH,
            borderRadius: wave > 0.4 ? '50% 50% 50% 50% / 62% 62% 38% 38%' : '50%',
            transform: `rotate(${speed > 4 ? angle : 0}deg)`,
            background:
              glassy > 0.4
                ? 'radial-gradient(circle at 34% 28%, rgba(255,255,255,.95), rgba(255,150,175,.55) 38%, rgba(160,10,45,.85) 78%)'
                : `radial-gradient(circle at 32% 26%, #ffe3c2, ${hue} 52%, #6d0d1d 96%)`,
            boxShadow: `0 0 ${60 + speed}px rgba(255,46,77,.55), inset -30px -40px 70px rgba(0,0,0,.35)`,
          }}
        >
          {/* specular highlight travels as ball rolls */}
          <div
            style={{
              position: 'absolute',
              left: '18%',
              top: '12%',
              width: '30%',
              height: '20%',
              borderRadius: '50%',
              background: 'rgba(255,255,255,.9)',
              filter: 'blur(7px)',
              transform: `translateX(${Math.sin(t * 2.2) * 14}px)`,
            }}
          />
          {/* glass eye-ring inside orb phase */}
          {glassy > 0.05 && (
            <div
              style={{
                position: 'absolute',
                inset: '24%',
                borderRadius: '50%',
                border: '10px solid rgba(255,255,255,.85)',
                opacity: glassy,
                transform: `scale(${1 + Math.sin(t * 3) * 0.05})`,
              }}
            />
          )}
          {/* orange leaf appears only in fruit phase */}
          {t > 5 && t < 7.6 && (
            <div
              style={{
                position: 'absolute',
                left: '52%',
                top: '-7%',
                width: 92,
                height: 46,
                borderRadius: '0 60px 0 60px',
                background: '#1fae6b',
                transform: `rotate(${-18 + Math.sin(t * 5) * 9}deg)`,
                opacity: seg(t, 5, 5.5) * (1 - seg(t, 7.1, 7.6)),
              }}
            />
          )}
        </div>

        {word('لا تنظر', 0.7, {top: 430, right: 110, fontSize: 96}, 4.4)}
        {word('إلى النقطة', 1.25, {top: 560, right: 110, fontSize: 96, color: '#ff2e4d'}, 4.4)}
        {word('انظر ماذا تفعل', 4.9, {top: 360, right: 110, fontSize: 84}, 7.7)}
        {word('تتحرك…', 8.1, {top: 330, right: 110, fontSize: 92}, 10.3)}
        {word('تتغيّر…', 10.6, {top: 330, right: 110, fontSize: 92}, 13.3)}
        {word('وتقود عينك', 13.6, {top: 420, right: 110, fontSize: 92}, 15.8)}
        {t > 15.9 &&
          word('هذه هي الحركة', 16.1, {
            top: 1010,
            right: 150,
            fontSize: 88,
            opacity: undefined,
          })}
      </div>
      <Bounce t={t} />
    </AbsoluteFill>
  );
};
