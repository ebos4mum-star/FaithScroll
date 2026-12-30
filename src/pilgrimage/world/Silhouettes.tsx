import React from 'react';
import { Circle, Ellipse, Path, Polygon } from 'react-native-svg';
import type { EnvironmentFamily, EnvironmentPalette } from './environments';

/**
 * One or two hand-drawn silhouette shapes per environment family -- the thing that keeps seven reusable
 * palettes from reading as seven reskins of the same hills. Pure decoration, driven by nothing but `w`/`h`
 * (the scene's own size), so it is safe to drop into any journey cover or adventure scene for that family.
 */
export function FamilySilhouettes({ family, p, w, h, groundY }: { family: EnvironmentFamily; p: EnvironmentPalette; w: number; h: number; groundY: number }) {
  switch (family) {
    case 'olive-hills':
      return (
        <>
          {[0.14, 0.3, 0.46].map((fx, i) => (
            <Polygon key={i} points={`${w * fx - 10},${groundY - 6} ${w * fx},${groundY - 20} ${w * fx + 10},${groundY - 6}`} fill={p.silhouette} opacity={0.9} />
          ))}
          <Path d={`M${w * 0.7} ${groundY - 4} v-16 M${w * 0.7} ${groundY - 16} q-6 -8 0 -16 q6 8 0 16`} fill={p.silhouetteDark} stroke={p.silhouetteDark} strokeWidth={2} />
        </>
      );
    case 'desert-wilderness':
      return (
        <>
          <Polygon points={`${w * 0.78},${groundY} ${w * 0.86},${groundY - 24} ${w * 0.94},${groundY}`} fill={p.silhouette} opacity={0.95} />
          <Path d={`M${w * 0.86} ${groundY - 24} l-4 10 h8 Z`} fill={p.accent} opacity={0.8} />
          <Path d={`M${w * 0.1} ${groundY - 2} q6 -10 12 0 q6 -10 12 0`} stroke={p.silhouetteDark} strokeWidth={3} fill="none" strokeLinecap="round" />
        </>
      );
    case 'mountains':
      return (
        <Polygon
          points={`0,${groundY} ${w * 0.18},${groundY - 40} ${w * 0.3},${groundY - 16} ${w * 0.46},${groundY - 52} ${w * 0.6},${groundY - 20} ${w * 0.78},${groundY - 44} ${w},${groundY - 12} ${w},${h} 0,${h}`}
          fill={p.silhouette}
        />
      );
    case 'coastal-sailing':
      return (
        <>
          <Path d={`M${w * 0.62} ${groundY - 2} L${w * 0.62} ${groundY - 30} L${w * 0.78} ${groundY - 2} Z`} fill={p.silhouette} opacity={0.95} />
          <Path d={`M${w * 0.6} ${groundY} h${w * 0.2}`} stroke={p.silhouetteDark} strokeWidth={3} strokeLinecap="round" />
          <Path d={`M0 ${groundY + 6} q${w * 0.1} -6 ${w * 0.2} 0 q${w * 0.1} -6 ${w * 0.2} 0 q${w * 0.1} -6 ${w * 0.2} 0 q${w * 0.1} -6 ${w * 0.2} 0 q${w * 0.1} -6 ${w * 0.2} 0`} stroke={p.groundNear} strokeWidth={2} fill="none" opacity={0.7} />
        </>
      );
    case 'starry-tents':
      return (
        <>
          {[0.12, 0.3].map((fx, i) => (
            <Polygon key={i} points={`${w * fx - 16},${groundY} ${w * fx},${groundY - 26} ${w * fx + 16},${groundY}`} fill={p.silhouette} opacity={0.95} />
          ))}
          <Path d={`M${w * 0.12} ${groundY - 26} v6`} stroke={p.accent} strokeWidth={2} />
        </>
      );
    case 'egyptian':
      return (
        <>
          <Polygon points={`${w * 0.76},${groundY} ${w * 0.86},${groundY - 30} ${w * 0.96},${groundY}`} fill={p.silhouette} />
          <Path d={`M${w * 0.12} ${groundY} v-26 M${w * 0.12} ${groundY - 26} q-8 -4 -10 2 M${w * 0.12} ${groundY - 24} q8 -6 10 0 M${w * 0.12} ${groundY - 20} q-8 2 -12 8`} stroke={p.silhouetteDark} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </>
      );
    case 'pastures-shepherd':
      return (
        <>
          {[0.2, 0.3, 0.4].map((fx, i) => (
            <React.Fragment key={i}>
              <Ellipse cx={w * fx} cy={groundY - 4} rx={9} ry={6} fill={p.silhouette} />
              <Circle cx={w * fx - 6} cy={groundY - 9} r={4} fill={p.silhouette} />
            </React.Fragment>
          ))}
          <Path d={`M${w * 0.84} ${groundY} v-22 q6 -4 0 -8`} stroke={p.silhouetteDark} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </>
      );
  }
}

/**
 * One small, original, hand-drawn glyph per environment family -- the thing that makes each family's
 * illustrated destinations (`DestinationMark`, worldkit/scenery.tsx) and journey portals read as their own
 * place rather than a reskinned generic marker, same intent as Daily Faith's own `WaypointGlyph`
 * (src/daily/path/JourneyScene.tsx). Every path is centered on (0,0) at the given `size`, the same contract
 * `DestinationMark`'s own `glyph` render prop expects, so callers can drop this straight into one without any
 * extra transform.
 */
export function FamilyGlyph({ family, color, size }: { family: EnvironmentFamily; color: string; size: number }) {
  const s = size;
  switch (family) {
    case 'olive-hills': // a single olive branch, two leaves either side of a short stem
      return (
        <>
          <Path d={`M0 ${s * 0.32} V${-s * 0.3}`} stroke={color} strokeWidth={s * 0.08} strokeLinecap="round" />
          <Path d={`M0 ${-s * 0.06} C${s * 0.3} ${-s * 0.2} ${s * 0.3} ${s * 0.1} 0 ${s * 0.14} C${-s * 0.3} ${s * 0.1} ${-s * 0.3} ${-s * 0.2} 0 ${-s * 0.06} Z`} fill={color} />
          <Path d={`M0 ${-s * 0.32} C${s * 0.22} ${-s * 0.42} ${s * 0.2} ${-s * 0.14} 0 ${-s * 0.1} C${-s * 0.2} ${-s * 0.14} ${-s * 0.22} ${-s * 0.42} 0 ${-s * 0.32} Z`} fill={color} opacity={0.85} />
        </>
      );
    case 'desert-wilderness': // a low dune curve beneath a small rising sun
      return (
        <>
          <Circle cx={0} cy={-s * 0.28} r={s * 0.14} fill={color} />
          <Path d={`M${-s * 0.38} ${s * 0.2} Q0 ${-s * 0.1} ${s * 0.38} ${s * 0.2}`} stroke={color} strokeWidth={s * 0.1} strokeLinecap="round" fill="none" />
        </>
      );
    case 'mountains': // a jagged twin peak with a snow cap
      return (
        <>
          <Path d={`M${-s * 0.36} ${s * 0.3} L${-s * 0.06} ${-s * 0.34} L${s * 0.14} ${-s * 0.04} L${s * 0.36} ${s * 0.3} Z`} fill={color} />
          <Path d={`M${-s * 0.14} ${-s * 0.14} L${-s * 0.06} ${-s * 0.34} L${s * 0.02} ${-s * 0.16} Z`} fill={color} opacity={0.5} />
        </>
      );
    case 'coastal-sailing': // a single sail over a hull line
      return (
        <>
          <Path d={`M${-s * 0.02} ${-s * 0.36} L${-s * 0.02} ${s * 0.2} L${s * 0.3} ${s * 0.12} Z`} fill={color} />
          <Path d={`M${-s * 0.34} ${s * 0.26} Q0 ${s * 0.4} ${s * 0.34} ${s * 0.26}`} stroke={color} strokeWidth={s * 0.09} strokeLinecap="round" fill="none" />
        </>
      );
    case 'starry-tents': // a nomad tent beneath a single star
      return (
        <>
          <Path d={`M${-s * 0.3} ${s * 0.3} L0 ${-s * 0.3} L${s * 0.3} ${s * 0.3} Z`} fill={color} />
          <Path d={`M0 ${-s * 0.3} V${s * 0.3}`} stroke={color} strokeWidth={s * 0.04} opacity={0.6} />
          <Path d={`M${s * 0.3} ${-s * 0.42} l${s * 0.07} ${s * 0.16} ${s * 0.16} ${s * 0.07} -${s * 0.16} ${s * 0.07} -${s * 0.07} ${s * 0.16} -${s * 0.07} -${s * 0.16} -${s * 0.16} -${s * 0.07} ${s * 0.16} -${s * 0.07} Z`} fill={color} opacity={0.9} />
        </>
      );
    case 'egyptian': // a small pyramid beside an ankh loop
      return (
        <>
          <Path d={`M${-s * 0.08} ${s * 0.3} L${s * 0.22} ${s * 0.3} L${s * 0.07} ${-s * 0.3} Z`} fill={color} />
          <Path d={`M${-s * 0.3} ${-s * 0.04} V${s * 0.26}`} stroke={color} strokeWidth={s * 0.08} strokeLinecap="round" />
          <Path d={`M${-s * 0.3} ${-s * 0.16} h0`} stroke={color} strokeWidth={s * 0.08} />
          <Path d={`M${-s * 0.4} ${-s * 0.06} h${s * 0.2}`} stroke={color} strokeWidth={s * 0.07} strokeLinecap="round" />
          <Circle cx={-s * 0.3} cy={-s * 0.2} r={s * 0.12} fill="none" stroke={color} strokeWidth={s * 0.07} />
        </>
      );
    case 'pastures-shepherd': // a shepherd's crook
      return (
        <Path d={`M${s * 0.1} ${s * 0.34} V${-s * 0.14} Q${s * 0.1} ${-s * 0.38} ${-s * 0.14} ${-s * 0.34} Q${-s * 0.3} ${-s * 0.3} ${-s * 0.18} ${-s * 0.14} Q${-s * 0.08} ${-s * 0.02} ${s * 0.1} ${-s * 0.14}`} stroke={color} strokeWidth={s * 0.09} strokeLinecap="round" fill="none" />
      );
  }
}
