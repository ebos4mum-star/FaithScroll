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
