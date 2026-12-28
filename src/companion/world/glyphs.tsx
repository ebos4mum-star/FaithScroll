import React from 'react';
import { Circle, Path } from 'react-native-svg';

/**
 * The Spiritual Companion's eight real destinations, with a fixed identity color per place — independent of
 * time-of-day — exactly like Daily Faith's `STEP_TINT` (src/daily/path/JourneyScene.tsx). "The prayer place"
 * reads the same gold-rose regardless of whether the sanctuary is lit for morning or night; only the glow and
 * ground around it changes with the hour.
 */
export type LandmarkId = 'capsule' | 'prayers' | 'reflections' | 'daily' | 'scripture' | 'history' | 'passport' | 'achievements';

export const LANDMARK_TINT: Record<LandmarkId, string> = {
  capsule: '#8E6FA0',
  prayers: '#B5705A',
  reflections: '#5E8F64',
  daily: '#D98E3A',
  scripture: '#C7A65E',
  history: '#5E8F9E',
  passport: '#4F7FB0',
  achievements: '#C9A23E',
};

/** One small original hand-drawn glyph per landmark — never the app's generic icon set — so each destination
 *  reads as its own place at a glance: a sealed letter, clasped devotion, a quill, a shrine flame, an open
 *  scroll, an hourglass of past sessions, a compass of places explored, and a five-point star of earned
 *  marks. Every path is centered on (0,0) at the caller's own scale, the same convention as Daily Faith's
 *  `WaypointGlyph`. */
export function LandmarkGlyph({ id, color, size }: { id: LandmarkId; color: string; size: number }) {
  const s = size;
  switch (id) {
    case 'capsule':
      return (
        <>
          <Path d={`M${-s * 0.38} ${-s * 0.26} h${s * 0.76} v${s * 0.52} h${-s * 0.76} Z`} stroke={color} strokeWidth={s * 0.09} fill="none" strokeLinejoin="round" />
          <Path d={`M${-s * 0.38} ${-s * 0.26} L0 ${s * 0.04} L${s * 0.38} ${-s * 0.26}`} stroke={color} strokeWidth={s * 0.09} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <Circle cx={0} cy={s * 0.08} r={s * 0.05} fill={color} />
        </>
      );
    case 'prayers':
      return (
        <>
          <Path d={`M${-s * 0.04} ${-s * 0.34} C${-s * 0.26} ${-s * 0.1} ${-s * 0.18} ${s * 0.2} ${-s * 0.02} ${s * 0.32}`} stroke={color} strokeWidth={s * 0.09} strokeLinecap="round" fill="none" />
          <Path d={`M${s * 0.04} ${-s * 0.34} C${s * 0.26} ${-s * 0.1} ${s * 0.18} ${s * 0.2} ${s * 0.02} ${s * 0.32}`} stroke={color} strokeWidth={s * 0.09} strokeLinecap="round" fill="none" />
        </>
      );
    case 'reflections':
      return (
        <>
          <Path d={`M${-s * 0.28} ${s * 0.32} L${s * 0.26} ${-s * 0.34}`} stroke={color} strokeWidth={s * 0.07} strokeLinecap="round" />
          <Path d={`M${s * 0.26} ${-s * 0.34} C${s * 0.4} ${-s * 0.3} ${s * 0.38} ${-s * 0.12} ${s * 0.2} ${-s * 0.08} C${s * 0.2} ${-s * 0.22} ${s * 0.18} ${-s * 0.3} ${s * 0.26} ${-s * 0.34} Z`} fill={color} />
        </>
      );
    case 'daily':
      return (
        <>
          <Path d={`M0 ${-s * 0.34} C${s * 0.18} ${-s * 0.06} ${s * 0.12} ${s * 0.22} 0 ${s * 0.32} C${-s * 0.12} ${s * 0.22} ${-s * 0.18} ${-s * 0.06} 0 ${-s * 0.34} Z`} fill={color} />
          <Path d={`M${-s * 0.3} ${-s * 0.02} l${-s * 0.1} ${-s * 0.08}`} stroke={color} strokeWidth={s * 0.05} strokeLinecap="round" />
          <Path d={`M${s * 0.3} ${-s * 0.02} l${s * 0.1} ${-s * 0.08}`} stroke={color} strokeWidth={s * 0.05} strokeLinecap="round" />
        </>
      );
    case 'scripture':
      return (
        <Path
          d={`M${-s * 0.32} ${-s * 0.26} h${s * 0.64} v${s * 0.5} h${-s * 0.64} Z M${-s * 0.2} ${-s * 0.1} h${s * 0.4} M${-s * 0.2} ${s * 0.06} h${s * 0.28}`}
          stroke={color} strokeWidth={s * 0.08} strokeLinecap="round" fill="none"
        />
      );
    case 'history':
      return (
        <Path d={`M${-s * 0.26} ${-s * 0.3} h${s * 0.52} L0 0 Z M${-s * 0.26} ${s * 0.3} h${s * 0.52} L0 0 Z`} fill={color} />
      );
    case 'passport':
      return (
        <>
          <Circle cx={0} cy={0} r={s * 0.3} stroke={color} strokeWidth={s * 0.06} fill="none" />
          <Path d={`M0 ${-s * 0.22} L${s * 0.08} 0 L0 ${s * 0.22} L${-s * 0.08} 0 Z`} fill={color} />
        </>
      );
    case 'achievements':
      return <Path d={star(s * 0.32, s * 0.14)} fill={color} />;
  }
}

/** A plain five-point star path, centered at the origin — built once here rather than hand-authored per call. */
function star(outer: number, inner: number): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    d += i === 0 ? `M${x} ${y}` : ` L${x} ${y}`;
  }
  return d + ' Z';
}
