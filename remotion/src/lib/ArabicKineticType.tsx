import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';

// ArabicKineticType — elastic kashida (tatweel U+0640) stretch engine.
// Reference: nitroplugin kashida motion (Visual Taste Bible V2, ch.2).
// Modes: hold | snap-back | wave | breathe | elastic-pull.
// Keyword gets the stretch + colour pop; reveal is blur-to-sharp.

export type KashidaMode = 'hold' | 'snap-back' | 'wave' | 'breathe' | 'elastic-pull';

const TATWEEL = '\u0640';
// Letters that connect to the following letter (tatweel can follow them).
const CONNECTABLE = new Set('بتثجحخسشصضطظعغفقكلمنهيئؤ'.split(''));

export function kashidaCount(mode: KashidaMode, age: number, max = 14): number {
  if (age <= 0) return 0;
  switch (mode) {
    case 'hold': {
      // stretch in, then hold the stretched state
      const k = Math.min(1, age / 0.55);
      return Math.round(max * (1 - Math.pow(1 - k, 3)));
    }
    case 'snap-back': {
      // overshoot stretch then elastic snap back to a short hold
      const s = springLike(age, 0.5);
      return Math.max(0, Math.round(max * s));
    }
    case 'wave': {
      return Math.round(max * (0.45 + 0.55 * Math.abs(Math.sin(age * 3.4))));
    }
    case 'breathe': {
      return Math.round(max * (0.35 + 0.4 * (0.5 + 0.5 * Math.sin(age * 1.9 - 1.2))));
    }
    case 'elastic-pull': {
      // slow pull, sudden release, settle
      if (age < 0.8) return Math.round(max * (age / 0.8) ** 1.6);
      const rel = Math.exp(-(age - 0.8) * 5) * Math.cos((age - 0.8) * 16);
      return Math.max(1, Math.round(max * (0.22 + 0.78 * Math.abs(rel))));
    }
  }
}

function springLike(age: number, settle: number): number {
  // damped oscillation 0 -> overshoot -> settle value
  const w = 11;
  const decay = Math.exp(-age * 3.2);
  return settle + (1 - settle) * (1 - decay * Math.cos(w * age));
}

export function stretchWord(word: string, count: number): string {
  if (count <= 0) return word;
  const chars = [...word];
  // insert tatweel after the first connectable letter that is not word-final
  for (let i = 0; i < chars.length - 1; i++) {
    if (CONNECTABLE.has(chars[i])) {
      return chars.slice(0, i + 1).join('') + TATWEEL.repeat(count) + chars.slice(i + 1).join('');
    }
  }
  return word;
}

export const HandDrawnCircle: React.FC<{
  age: number;
  width: number;
  height: number;
  color?: string;
}> = ({age, width, height, color = '#E4572E'}) => {
  const {fps} = useVideoConfig();
  const draw = spring({frame: Math.max(0, age * fps), fps, config: {damping: 16, stiffness: 90}});
  const rx = width / 2;
  const ry = height / 2;
  const circumference = Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry)));
  return (
    <svg
      width={width + 36}
      height={height + 36}
      viewBox={`0 0 ${width + 36} ${height + 36}`}
      style={{position: 'absolute', left: -18, top: -18, overflow: 'visible', pointerEvents: 'none'}}
    >
      <ellipse
        cx={rx + 18}
        cy={ry + 18}
        rx={rx}
        ry={ry}
        fill="none"
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - Math.min(1, draw))}
        transform={`rotate(-4 ${rx + 18} ${ry + 18})`}
        opacity={0.95}
      />
    </svg>
  );
};

export const ArabicKineticType: React.FC<{
  text: string;
  keyword?: string;
  mode?: KashidaMode;
  age: number; // seconds since this burst started (word-synced by caller)
  fontSize?: number;
  color?: string;
  accent?: string;
  circle?: boolean;
  circleColor?: string;
  maxKashida?: number;
}> = ({
  text,
  keyword,
  mode = 'elastic-pull',
  age,
  fontSize = 84,
  color = '#F8F5EE',
  accent = '#E8A838',
  circle = false,
  circleColor,
  maxKashida = 14,
}) => {
  const {fps} = useVideoConfig();
  const pop = spring({frame: Math.max(0, age * fps), fps, config: {damping: 12, stiffness: 180, mass: 0.8}});
  const blur = interpolate(age, [0, 0.32], [14, 0], {extrapolateRight: 'clamp'});
  const rise = interpolate(pop, [0, 1], [44, 0]);
  const count = kashidaCount(mode, age, maxKashida);
  const words = text.split(' ');
  const kwIndex = keyword ? words.findIndex((w) => w.includes(keyword)) : words.length - 1;
  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: 'Alexandria',
        fontWeight: 800,
        fontSize,
        lineHeight: 1.45,
        direction: 'rtl',
        color,
        opacity: Math.min(1, pop * 1.4),
        filter: `blur(${blur}px)`,
        transform: `translateY(${rise}px) scale(${0.93 + pop * 0.07})`,
        textShadow: '0 6px 34px rgba(0,0,0,.85)',
        whiteSpace: 'nowrap',
      }}
    >
      {words.map((w, i) => {
        const isKw = i === kwIndex;
        const shown = isKw ? stretchWord(w, count) : w;
        return (
          <span
            key={i}
            style={{
              color: isKw ? accent : color,
              display: 'inline-block',
              margin: '0 0.14em',
              transform: isKw ? `scale(${1 + 0.05 * Math.sin(Math.min(age, 1) * Math.PI)})` : undefined,
            }}
          >
            {shown}
          </span>
        );
      })}
      {circle && age > 0.25 && (
        <HandDrawnCircle
          age={age - 0.25}
          width={fontSize * 3.4}
          height={fontSize * 1.35}
          color={circleColor || accent}
        />
      )}
    </div>
  );
};
