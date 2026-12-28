/**
 * Settings' one tasteful illustrated accent (brief: "bring Settings into the same friendly visual identity
 * ... without compromising usability" -- "keep practical settings easy to find"). Unlike My Secret Garden,
 * Daily Faith or the Spiritual Companion sanctuary, Settings stays a plain, fast, scannable list: this banner
 * is the ONLY illustrated surface on the whole screen, a quiet "home" rendered in the same engine (plain
 * Animated + react-native-svg) and the same recurring dove as every other storybook chapter, reusing the PIN
 * garden's own sky/foliage palette (src/pin/garden/palette.ts) rather than inventing a fifth world palette.
 * Everything below it is ordinary rows -- this never becomes a scene or a game.
 */
import React from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { Dove } from '../../pin/garden/Dove';
import { gardenPalette } from '../../pin/garden/palette';
import { getScheme, lazyStyles, radius, space } from '../../theme';
import { useReducedMotion } from '../../ui/motion';

const W = 300;
const H = 96;

export function SettingsHeader({ needsAttention = false }: { needsAttention?: boolean }) {
  const reduced = useReducedMotion();
  const scheme = getScheme();
  const p = gardenPalette(scheme);
  const night = scheme === 'dark';
  // Reacts to one real signal (an unread notification/community item waiting below), not a decorative
  // loop: `point` only ever appears when there is something real to point at, and never at night, when
  // the dove is settled for `sleep` regardless.
  const pose = night ? 'sleep' : needsAttention ? 'point' : 'idle';
  return (
    <View style={h.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="settingsSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={p.skyTop} />
            <Stop offset="1" stopColor={p.skyBottom} />
          </LinearGradient>
        </Defs>
        <Path d={`M0 0 H${W} V${H} H0 Z`} fill="url(#settingsSky)" />
        {night ? (
          [0, 1, 2, 3, 4].map((i) => <Circle key={i} cx={20 + i * 64} cy={14 + (i % 2) * 10} r={1.4} fill={p.star} opacity={0.85} />)
        ) : (
          <Circle cx={W - 46} cy={22} r={16} fill={p.sun} opacity={0.9} />
        )}
        {/* two soft hills — a tiny, specific "home" place, not the full garden/path scenery */}
        <Path d={`M0 ${H} V${H - 30} Q${W * 0.22} ${H - 58} ${W * 0.46} ${H - 30} V${H} Z`} fill={p.foliageDark} opacity={0.9} />
        <Path d={`M${W * 0.3} ${H} V${H - 20} Q${W * 0.62} ${H - 46} ${W} ${H - 24} V${H} Z`} fill={p.foliage} />
        {/* a small roofline — "home" rather than another garden gate */}
        <Path d={`M${W * 0.5} ${H - 28} L${W * 0.58} ${H - 44} L${W * 0.66} ${H - 28} Z`} fill={p.archStone} />
        <Path d={`M${W * 0.53} ${H - 28} H${W * 0.63} V${H - 10} H${W * 0.53} Z`} fill={p.archShadow} />
      </Svg>
      <View style={h.dovePerch} pointerEvents="none">
        <Dove palette={p} pose={pose} x={0} y={0} scale={0.62} reduced={reduced} />
      </View>
    </View>
  );
}

const h = lazyStyles(() => ({
  wrap: { borderRadius: radius.lg, overflow: 'hidden' as const, marginTop: space.sm, position: 'relative' as const },
  // percentage-anchored (not SVG-pixel coordinates) so the dove stays on the roofline regardless of the
  // card's actual rendered width, since the Svg above scales its 300×96 viewBox to fill the card.
  dovePerch: { position: 'absolute' as const, right: '18%', bottom: -6 },
}));
