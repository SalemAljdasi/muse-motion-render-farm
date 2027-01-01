import React from 'react';
import {interpolate, spring, useVideoConfig} from 'remotion';

// GuidingHeroDot — one continuous glowing orb that leads the eye across
// scenes (nitroplugin guiding-dot reference, Taste Bible V2 ch.2), plus a
// liquid-fill counter whose fill level rises inside the digits.

export type Waypoint = {t: number; x: number; y: number};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (x: number) => {
  const k = clamp(x);
  return k * k * (3 - 2 * k);
};

export function dotPosition(waypoints: Waypoint[], t: number): {x: number; y: number} {
  if (waypoints.length === 0) return {x: 540, y: 700};
  if (t <= waypoints[0].t) return {x: waypoints[0].x, y: waypoints[0].y};
  for (let i = 1; i < waypoints.length; i++) {
    const a = waypoints[i - 1];
    const b = waypoints[i];
    if (t <= b.t) {
      const k = smooth((t - a.t) / Math.max(0.001, b.t - a.t));
      // slight arc lift mid-flight so the dot travels, not slides
      const lift = Math.sin(k * Math.PI) * -46;
      return {x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k + lift};
    }
  }
  const last = waypoints[waypoints.length - 1];
  return {x: last.x, y: last.y};
}

export const GuidingHeroDot: React.FC<{
  waypoints: Waypoint[];
  t: number;
  color?: string;
  size?: number;
  trail?: number;
}> = ({waypoints, t, color = '#E8A838', size = 30, trail = 7}) => {
  const pos = dotPosition(waypoints, t);
  const pulse = 1 + 0.16 * Math.sin(t * 5.2);
  return (
    <>
      {Array.from({length: trail}).map((_, i) => {
        const back = dotPosition(waypoints, Math.max(0, t - (i + 1) * 0.055));
        const s = size * (0.72 - i * 0.085);
        if (s <= 2) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: back.x - s / 2,
              top: back.y - s / 2,
              width: s,
              height: s,
              borderRadius: '50%',
              background: color,
              opacity: 0.34 - i * 0.04,
              zIndex: 5,
              pointerEvents: 'none',
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: pos.x - size * 1.5,
          top: pos.y - size * 1.5,
          width: size * 3,
          height: size * 3,
          borderRadius: '50%',
          border: `2px solid ${color}`,
          opacity: 0.35 + 0.2 * Math.sin(t * 5.2),
          transform: `scale(${pulse})`,
          zIndex: 5,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: pos.x - size / 2,
          top: pos.y - size / 2,
          width: size,
          height: size,
          borderRadius: '50%',
          background: `radial-gradient(circle,#fff,${color} 45%,transparent 74%)`,
          boxShadow: `0 0 70px 26px ${color}b3`,
          transform: `scale(${pulse})`,
          zIndex: 6,
          pointerEvents: 'none',
        }}
      />
    </>
  );
};

// Liquid-fill counter: digits fill from the bottom like liquid as value rises.
// dir="ltr" always (0/3 -> 3/3 reads left-to-right inside RTL scenes).
export const LiquidCounter: React.FC<{
  value: number;
  total: number;
  age: number; // seconds since value last changed (drives the fill spring)
  fontSize?: number;
  color?: string;
  trackColor?: string;
}> = ({value, total, age, fontSize = 64, color = '#E8A838', trackColor = 'rgba(248,245,238,.28)'}) => {
  const {fps} = useVideoConfig();
  const fillSpring = spring({
    frame: Math.max(0, age * fps),
    fps,
    config: {damping: 13, stiffness: 110},
  });
  const prev = Math.max(0, value - 1) / total;
  const target = value / total;
  const fill = interpolate(fillSpring, [0, 1], [prev, target]);
  const label = `${value}/${total}`;
  const waveY = Math.sin(age * 9) * 3;
  return (
    <div
      dir="ltr"
      style={{
        position: 'relative',
        display: 'inline-block',
        fontFamily: 'Alexandria',
        fontWeight: 800,
        fontSize,
        lineHeight: 1.2,
        direction: 'ltr',
        unicodeBidi: 'isolate',
      }}
    >
      <span style={{color: trackColor}}>{label}</span>
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: `${clamp(fill) * 100}%`,
          overflow: 'hidden',
          color,
        }}
      >
        <span
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: waveY,
            textShadow: `0 0 26px ${color}88`,
          }}
        >
          {label}
        </span>
      </span>
    </div>
  );
};
