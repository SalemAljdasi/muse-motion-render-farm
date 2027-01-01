import React from 'react';
import {Audio, Img, Sequence, interpolate, spring, staticFile, useVideoConfig} from 'remotion';

// VoxEffects — reusable VOX editorial moves (alexmediacrafts / winkguys
// references, Taste Bible V2 ch.2): MarkerSwipe, TornPaperCaption,
// MaskingTape, LateStamp, TypedForm. Real textures from assets/textures/
// (served via remotion/public/textures/) and real <Audio> GOLDEN_SFX cues
// from assets/sfx/ (remotion/public/sfx/). Zero music, tactile foley only.

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

export const MarkerSwipe: React.FC<{
  age: number;
  width: number;
  height?: number;
  color?: string;
  children?: React.ReactNode;
}> = ({age, width, height = 26, color = '#E8A838', children}) => {
  const {fps} = useVideoConfig();
  const k = spring({frame: Math.max(0, age * fps), fps, config: {damping: 17, stiffness: 130}});
  return (
    <div style={{position: 'relative', display: 'inline-block', width}}>
      {children}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: -height * 0.35,
          height,
          width: `${clamp(k) * 100}%`,
          background: `linear-gradient(90deg, ${color}00, ${color}cc 12%, ${color} 88%, ${color}00)`,
          borderRadius: height / 2,
          transform: 'rotate(-1.2deg)',
          mixBlendMode: 'screen',
          opacity: 0.9,
        }}
      />
    </div>
  );
};

export const MaskingTape: React.FC<{
  age: number;
  width?: number;
  rotate?: number;
  label?: string;
}> = ({age, width = 340, rotate = -4, label}) => {
  const {fps} = useVideoConfig();
  const k = spring({frame: Math.max(0, age * fps), fps, config: {damping: 12, stiffness: 170}});
  return (
    <div
      style={{
        position: 'relative',
        width,
        height: 74,
        transform: `rotate(${rotate}deg) scale(${0.7 + k * 0.3})`,
        opacity: clamp(k * 1.5),
        overflow: 'hidden',
        boxShadow: '0 14px 30px rgba(0,0,0,.35)',
      }}
    >
      <Img
        src={staticFile('textures/torn-paper-light.png')}
        style={{width: '100%', height: '100%', objectFit: 'cover', opacity: 0.92}}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(232,197,140,.55)',
          display: 'grid',
          placeItems: 'center',
          fontFamily: 'Alexandria',
          fontWeight: 800,
          fontSize: 34,
          color: '#4a3410',
          direction: 'rtl',
        }}
      >
        {label}
      </div>
    </div>
  );
};

export const TornPaperCaption: React.FC<{
  age: number;
  startFrame: number;
  title: string;
  lines: string[];
  width?: number;
  height?: number;
  sfx?: string;
}> = ({age, startFrame, title, lines, width = 870, height = 560, sfx = 'sfx/comic-pop-click-05.wav'}) => {
  const {fps} = useVideoConfig();
  const k = spring({frame: Math.max(0, age * fps), fps, config: {damping: 14, stiffness: 120}});
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        opacity: clamp(k * 1.6),
        transform: `rotate(${-3 + k * 3}deg) translateY(${(1 - k) * 90}px)`,
      }}
    >
      <Sequence from={startFrame}>
        <Audio src={staticFile(sfx)} volume={0.09} />
      </Sequence>
      <Img
        src={staticFile('textures/torn-paper-light.png')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: 10,
          boxShadow: '0 44px 90px rgba(0,0,0,.62)',
        }}
      />
      <div style={{position: 'absolute', inset: 58, color: '#241A0E', direction: 'rtl'}}>
        <div style={{fontFamily: 'Alexandria', fontSize: 74, fontWeight: 800, lineHeight: 1.4}}>{title}</div>
        <div
          style={{
            height: 16,
            background: '#E8A838',
            width: `${clamp((age - 0.2) / 1.4) * 76}%`,
            marginTop: 26,
          }}
        />
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: 'Alexandria',
              fontSize: 42,
              fontWeight: 500,
              lineHeight: 1.55,
              marginTop: i === 0 ? 34 : 8,
              opacity: clamp((age - 0.35 - i * 0.3) * 3),
              transform: `translateX(${(1 - clamp((age - 0.35 - i * 0.3) * 3)) * 40}px)`,
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

export const LateStamp: React.FC<{
  age: number;
  startFrame: number;
  text: string;
  color?: string;
  sfx?: string;
}> = ({age, startFrame, text, color = '#C0392B', sfx = 'sfx/ui-click-02-sfx-ui-button-click.wav'}) => {
  const {fps} = useVideoConfig();
  const k = spring({frame: Math.max(0, age * fps), fps, config: {damping: 9, stiffness: 240}});
  const scale = interpolate(k, [0, 0.7, 1], [2.1, 0.94, 1]);
  return (
    <div
      style={{
        display: 'inline-block',
        border: `7px solid ${color}`,
        borderRadius: 18,
        padding: '10px 44px',
        fontFamily: 'Alexandria',
        fontWeight: 800,
        fontSize: 62,
        lineHeight: 1.4,
        color,
        direction: 'rtl',
        transform: `rotate(-8deg) scale(${scale})`,
        opacity: clamp(age * 8),
        background: 'rgba(248,245,238,.08)',
        textShadow: `0 0 22px ${color}55`,
      }}
    >
      <Sequence from={startFrame}>
        <Audio src={staticFile(sfx)} volume={0.1} />
      </Sequence>
      {text}
    </div>
  );
};

export const TypedForm: React.FC<{
  age: number;
  startFrame: number;
  rows: {label: string; value: string}[];
  charsPerSecond?: number;
  sfx?: string;
}> = ({age, startFrame, rows, charsPerSecond = 22, sfx = 'sfx/ui-click-02-sfx-ui-button-click.wav'}) => {
  const totalChars = rows.reduce((n, r) => n + r.value.length, 0);
  const typed = Math.floor(Math.max(0, age) * charsPerSecond);
  let consumed = 0;
  return (
    <div
      style={{
        position: 'relative',
        width: 820,
        background: 'rgba(248,245,238,.96)',
        borderRadius: 22,
        padding: '40px 48px',
        boxShadow: '0 36px 80px rgba(0,0,0,.55)',
        direction: 'rtl',
        overflow: 'hidden',
      }}
    >
      <Sequence from={startFrame}>
        <Audio src={staticFile(sfx)} volume={0.07} />
      </Sequence>
      <Img
        src={staticFile('textures/editorial-grain.png')}
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.14, mixBlendMode: 'multiply'}}
      />
      {rows.map((row, i) => {
        const start = consumed;
        consumed += row.value.length;
        const shown = row.value.slice(0, clamp(typed - start, 0, row.value.length));
        const done = typed >= start + row.value.length;
        return (
          <div
            key={i}
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 22,
              padding: '18px 0',
              borderBottom: i < rows.length - 1 ? '2px dashed rgba(36,26,14,.3)' : 'none',
              fontFamily: 'Alexandria',
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                flex: '0 0 46px',
                border: '4px solid #241A0E',
                borderRadius: 10,
                display: 'grid',
                placeItems: 'center',
                fontSize: 36,
                fontWeight: 800,
                color: '#12a150',
                background: done ? '#dcf5e6' : 'transparent',
              }}
            >
              {done ? '✓' : ''}
            </div>
            <div style={{fontSize: 38, fontWeight: 800, color: '#6b5320', minWidth: 210}}>{row.label}</div>
            <div style={{fontSize: 44, fontWeight: 800, color: '#17130C'}}>
              {shown}
              {!done && typed >= start && <span style={{opacity: Math.sin(age * 10) > 0 ? 1 : 0.15}}>|</span>}
            </div>
          </div>
        );
      })}
      <div style={{position: 'relative', marginTop: 14, fontSize: 26, color: '#6b5320', fontFamily: 'Alexandria'}}>
        {typed >= totalChars ? 'اكتمل النموذج' : 'جارٍ الكتابة…'}
      </div>
    </div>
  );
};
