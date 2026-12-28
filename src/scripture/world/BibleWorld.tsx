/**
 * The Bible tab's own illustrated identity -- a quiet "library at dusk" scene reused as a compact banner
 * across the landing screen, book/chapter picker and Notes (the "Bible discovery" surfaces the owner asked
 * to become a storybook library). The actual Scripture reading layout and Home Bible Reels are deliberately
 * left untouched per explicit scope -- this file is never imported by `ChapterView`'s normal read mode.
 * Built on the shared worldkit (`Sky`/`Hills`), the real device-clock time of day (`ritualPhase`, the same
 * helper every other flagship reuses), and the recurring `Dove`, never a fifth bespoke palette system.
 */
import React from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Dove, type DovePalette, type DovePose } from '../../pin/garden/Dove';
import { Sky, Hills, StorybookBanner } from '../../worldkit/scenery';
import { worldPalette } from '../../worldkit/palette';
import { ritualPhase } from '../../companion/timeOfDay';
import { lazyStyles, radius, space } from '../../theme';
import { useReducedMotion } from '../../ui/motion';

const W = 320;
const H = 108;

/** A warm parchment/gold tint (distinct from Daily Faith's path, Discover's trail, etc.) so the Bible's own
 *  "place" reads as a library, not a re-skin of another world. */
const LIBRARY_TINT = { path: '#D8C190', pathEdge: '#A88A54', ground: '#C7AE78', groundShadow: '#3A2E18', accent: '#E3C25B', accentGlow: 'rgba(227,194,91,0.5)' };

function bibleDovePalette(): DovePalette {
  return { dove: '#FFFFFF', doveWing: '#EDE6D6', doveBeak: '#E3C25B', key: '#E3C25B' };
}

export function BibleHero({ pose }: { pose: DovePose }) {
  const reduced = useReducedMotion();
  const phase = ritualPhase();
  const palette = worldPalette(phase, LIBRARY_TINT);
  const p = bibleDovePalette();
  return (
    <View style={h.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <Sky w={W} h={H} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={W} h={H} palette={palette} />
        {/* a small open-scroll silhouette standing in for the library's one "book", echoing the destination
            glyphs used throughout the rest of the app rather than a generic icon */}
        <Path d={`M${W * 0.46} ${H - 34} Q${W * 0.5} ${H - 42} ${W * 0.54} ${H - 34} V${H - 16} Q${W * 0.5} ${H - 22} ${W * 0.46} ${H - 16} Z`} fill={palette.accent} opacity={0.9} />
        <Path d={`M${W * 0.47} ${H - 32} V${H - 18} M${W * 0.5} ${H - 33} V${H - 17} M${W * 0.53} ${H - 32} V${H - 18}`} stroke={palette.groundShadow} strokeWidth={0.6} opacity={0.5} />
      </Svg>
      <View style={h.dovePerch} pointerEvents="none">
        <Dove palette={p} pose={pose} x={0} y={0} scale={0.6} reduced={reduced} />
      </View>
    </View>
  );
}

/** A themed frame (colored border + corner watermark) around real Bible content -- the same "destination
 *  frame" pattern used throughout the app: decoration wraps real functionality, it never replaces it. */
export function LibraryFrame({ color, children, style }: { color: string; children: React.ReactNode; style?: object }) {
  return <View style={[h.frame, { borderColor: color }, style]}>{children}</View>;
}

export { StorybookBanner };

const h = lazyStyles(() => ({
  wrap: { borderRadius: radius.lg, overflow: 'hidden' as const, position: 'relative' as const, marginBottom: space.md },
  dovePerch: { position: 'absolute' as const, left: '46%', bottom: 6 },
  frame: { borderWidth: 1.5, borderRadius: radius.lg, padding: space.md, marginBottom: space.md },
}));
