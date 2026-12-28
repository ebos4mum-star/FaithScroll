import React from 'react';
import { Path } from 'react-native-svg';
import { colors } from '../../theme';
import type { PrayerCategory } from '../contracts';

/**
 * One small original hand-drawn glyph per `PrayerCategory` (never a generic icon) plus its own signature
 * tint, drawn from the app's already contrast-tested palette tokens (never a new, untested hex) — the same
 * "distinctive visual character per category" idea the worldkit's `WaypointGlyph`/`STEP_TINT` already use for
 * Daily Faith's journey steps and For Your Heart's topic families, applied here to the private prayer list.
 */
export const CATEGORY_TINT: Record<PrayerCategory, string> = {
  Healing: colors.evidence,
  Family: colors.application,
  Guidance: colors.account,
  Grief: colors.textDim,
  Peace: colors.olive,
  Gratitude: colors.gold,
  Other: colors.dawn,
};

export function categoryTint(category: string): string {
  return (CATEGORY_TINT as Record<string, string>)[category] ?? colors.gold;
}

export function PrayerGlyph({ category, color, size }: { category: string; color: string; size: number }) {
  const s = size;
  switch (category as PrayerCategory) {
    case 'Healing': // a single rising leaf, reaching upward
      return <Path d={`M0 ${s * 0.4} C${-s * 0.3} ${s * 0.1} ${-s * 0.22} ${-s * 0.3} 0 ${-s * 0.42} C${s * 0.22} ${-s * 0.3} ${s * 0.3} ${s * 0.1} 0 ${s * 0.4} Z M0 ${s * 0.3} L0 ${-s * 0.3}`} stroke={color} strokeWidth={s * 0.09} fill={color} fillOpacity={0.2} strokeLinecap="round" />;
    case 'Family': // two softly overlapping circles, held together
      return (
        <>
          <Path d={`M${-s * 0.15} 0 a${s * 0.26} ${s * 0.26} 0 1 0 0.001 0`} stroke={color} strokeWidth={s * 0.08} fill="none" opacity={0.9} />
          <Path d={`M${s * 0.15} 0 a${s * 0.26} ${s * 0.26} 0 1 0 0.001 0`} stroke={color} strokeWidth={s * 0.08} fill="none" opacity={0.6} />
        </>
      );
    case 'Guidance': // a small compass star
      return <Path d={`M0 ${-s * 0.42} L${s * 0.1} ${-s * 0.08} L${s * 0.42} 0 L${s * 0.1} ${s * 0.08} L0 ${s * 0.42} L${-s * 0.1} ${s * 0.08} L${-s * 0.42} 0 L${-s * 0.1} ${-s * 0.08} Z`} fill={color} opacity={0.85} />;
    case 'Grief': // a single quiet teardrop
      return <Path d={`M0 ${-s * 0.4} C${s * 0.26} ${-s * 0.05} ${s * 0.2} ${s * 0.3} 0 ${s * 0.4} C${-s * 0.2} ${s * 0.3} ${-s * 0.26} ${-s * 0.05} 0 ${-s * 0.4} Z`} fill={color} opacity={0.85} />;
    case 'Peace': // an olive branch: a curved stem with two small leaves
      return (
        <>
          <Path d={`M${-s * 0.3} ${s * 0.3} Q0 0 ${s * 0.3} ${-s * 0.3}`} stroke={color} strokeWidth={s * 0.07} fill="none" strokeLinecap="round" />
          <Path d={`M${-s * 0.1} ${s * 0.12} q${-s * 0.14} ${-s * 0.02} ${-s * 0.12} ${-s * 0.16}`} stroke={color} strokeWidth={s * 0.06} fill="none" strokeLinecap="round" />
          <Path d={`M${s * 0.1} ${-s * 0.12} q${s * 0.14} ${s * 0.02} ${s * 0.12} ${s * 0.16}`} stroke={color} strokeWidth={s * 0.06} fill="none" strokeLinecap="round" />
        </>
      );
    case 'Gratitude': // a small sunburst of eight rays
      return (
        <>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <Path key={i} d={`M${Math.cos(a) * s * 0.16} ${Math.sin(a) * s * 0.16} L${Math.cos(a) * s * 0.4} ${Math.sin(a) * s * 0.4}`} stroke={color} strokeWidth={s * 0.07} strokeLinecap="round" />;
          })}
        </>
      );
    case 'Other':
    default: // a quiet, steady flame
      return <Path d={`M0 ${s * 0.4} C${-s * 0.22} ${s * 0.3} ${-s * 0.22} ${s * 0.02} 0 ${-s * 0.42} C${s * 0.22} ${s * 0.02} ${s * 0.22} ${s * 0.3} 0 ${s * 0.4} Z`} fill={color} opacity={0.88} />;
  }
}
