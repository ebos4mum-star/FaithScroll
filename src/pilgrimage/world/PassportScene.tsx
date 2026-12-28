import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove } from '../../pin/garden/Dove';
import type { Scheme } from '../../theme';
import { colors } from '../../theme';
import { environmentPaletteFor } from './environments';

const COVER_VB_W = 400, COVER_VB_H = 260;

/**
 * The passport's own illustrated cover face (docs: "animated book opening... beautiful illustrated
 * adventure journal"): a tooled-leather cover with a gold emblem ring and the recurring dove companion
 * perched at its center, replacing the flat tonal block `PassportCoverReveal` used before this redesign.
 * My Biblical Passport collects stamps across every journey (never just one), so this intentionally does
 * NOT use any single `EnvironmentFamily`'s palette -- it draws from the app's own base theme colors, which
 * already carry the warm, leather-and-gold feel the rest of the storybook world shares. The one exception is
 * the dove: its four colors are constant across every environment family (see `EnvironmentPalette`'s own
 * doc comment), so borrowing one family's dove colors here keeps this one recurring character visually
 * identical to every other world it appears in, with no new palette invented just for this screen.
 */
export function PassportCoverArt({ scheme }: { scheme: Scheme }) {
  const dove = environmentPaletteFor('olive-hills', scheme);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${COVER_VB_W} ${COVER_VB_H}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="passportLeather" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors.oliveSoft} />
            <Stop offset="1" stopColor={colors.olive} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={COVER_VB_W} height={COVER_VB_H} fill="url(#passportLeather)" />
        <Rect x={14} y={14} width={COVER_VB_W - 28} height={COVER_VB_H - 28} rx={10} fill="none" stroke={colors.gold} strokeWidth={2} opacity={0.5} />
        <Circle cx={COVER_VB_W / 2} cy={COVER_VB_H * 0.42} r={58} fill="none" stroke={colors.gold} strokeWidth={2} opacity={0.45} />
        <Circle cx={COVER_VB_W / 2} cy={COVER_VB_H * 0.42} r={70} fill="none" stroke={colors.gold} strokeWidth={1} opacity={0.25} />
      </Svg>
      <Dove palette={dove} pose="idle" x={COVER_VB_W / 2 - 32} y={COVER_VB_H * 0.42 - 28} scale={1.1} reduced={false} />
    </View>
  );
}

/**
 * The passport's open page: a soft parchment backdrop with ruled guide lines and a small ribbon bookmark,
 * sitting behind the real stamp grid/progress bar `Passport` already renders -- so flipping the cover open
 * (`PassportCoverReveal`) feels like it reveals an actual written-in page, not just a plain list on a
 * surface-colored box. Purely decorative: every number, stamp and count drawn on top of it is still the
 * same real `firstExploredAt`-derived data the caller already computed.
 */
export function PassportPageArt() {
  const w = 400, h = 320;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="passportPage" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={colors.surfaceHi} />
            <Stop offset="1" stopColor={colors.surface} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill="url(#passportPage)" />
        {[0.18, 0.3, 0.42].map((fy, i) => (
          <Path key={i} d={`M24 ${h * fy} H${w - 24}`} stroke={colors.line} strokeWidth={1} strokeDasharray="2,6" opacity={0.6} />
        ))}
        <Path d={`M${w - 40} 0 L${w - 10} 0 L${w - 10} 34 L${w - 25} 22 L${w - 40} 34 Z`} fill={colors.gold} opacity={0.85} />
      </Svg>
    </View>
  );
}

/** Which illustrated medallion shape an achievement gets, grouped by what kind of real progress it tracks --
 *  never a new category of its own, just a visual grouping of the ids `computeAchievements` already defines. */
function medallionKind(id: string): 'compass' | 'flame' | 'wing' {
  if (id === 'faithful-explorer' || id === 'month-of-faith' || id === 'year-of-faith') return 'flame';
  if (id === 'in-his-footsteps' || id === 'following-paul') return 'wing';
  return 'compass';
}

/**
 * One collectible illustrated milestone badge (docs: "collectible illustrated milestones"): a small laurel
 * medallion whose glyph and finish (bright gold ring + warm fill vs. a flat, muted outline) are driven
 * entirely by the real `earned` flag `computeAchievements` already returns -- never a decorative "locked"
 * placeholder invented for screens that were never actually earned.
 */
export function AchievementMedallion({ id, earned }: { id: string; earned: boolean }) {
  const kind = medallionKind(id);
  const ring = earned ? colors.gold : colors.line;
  const fill = earned ? colors.gold : colors.surfaceHi;
  const glyph = earned ? colors.onGold : colors.textFaint;
  return (
    <Svg width={36} height={36} viewBox="0 0 36 36">
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2;
        const cx = 18 + Math.cos(angle) * 15.5, cy = 18 + Math.sin(angle) * 15.5;
        return <Ellipse key={i} cx={cx} cy={cy} rx={2.4} ry={1.5} fill={ring} opacity={earned ? 0.55 : 0.35} transform={`rotate(${(angle * 180) / Math.PI} ${cx} ${cy})`} />;
      })}
      <Circle cx={18} cy={18} r={12.5} fill={fill} stroke={ring} strokeWidth={1.5} />
      {kind === 'compass' && (
        <Path d="M18 10 L21 18 L18 26 L15 18 Z" fill={glyph} />
      )}
      {kind === 'flame' && (
        <Path d="M18 9 Q23 16 19 20 Q22 21 19 26 Q13 25 14 19 Q15 21 16 19 Q14 13 18 9 Z" fill={glyph} />
      )}
      {kind === 'wing' && (
        <Path d="M9 20 Q16 11 18 18 Q20 11 27 20 Q20 18 18 24 Q16 18 9 20 Z" fill={glyph} />
      )}
    </Svg>
  );
}
