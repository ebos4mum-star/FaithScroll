import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Dove, type DovePose } from '../../pin/garden/Dove';
import { radius } from '../../theme';
import { ChapterCurtain, DestinationMark, Hills, Mist, Sky, WindingPath } from '../../worldkit/scenery';
import { discoverDovePalette, discoverPhase, discoverWorldPalette } from './palette';

export type ExpeditionMarkerIcon = 'footprints' | 'life' | 'heritage' | 'geo';

export interface ExpeditionDestination {
  id: string;
  icon: ExpeditionMarkerIcon;
  title: string;
  a11y: string;
  onPress: () => void;
}

/** Each real Discover destination's own signature color -- consistent with how every other flagship world
 *  (`STEP_TINT`, `LANDMARK_TINT`) gives every real place a recognizable identity rather than one repeated
 *  accent color for every marker. */
const ICON_TINT: Record<ExpeditionMarkerIcon, string> = {
  footprints: '#C27B4A', life: '#B08D3E', heritage: '#4C86A0', geo: '#6E8F56',
};

/** One original hand-drawn glyph per real destination (a fanned stack of old photographs, an hourglass, a
 *  globe with two meridians, a map pin) -- carried over from this screen's previous `MarkerGlyph`, just
 *  re-parameterized by a `size` the caller controls (the same convention every other world's glyph function,
 *  e.g. `WaypointGlyph`/`LandmarkGlyph`, already follows) instead of fixed pixel coordinates. */
function DestinationGlyph({ icon, color, size }: { icon: ExpeditionMarkerIcon; color: string; size: number }) {
  const s = size;
  switch (icon) {
    case 'footprints':
      return (
        <>
          <Path d={`M${-s * 0.46} ${-s * 0.3} h${s * 0.92} v${s * 0.62} h${-s * 0.92} Z`} fill={color} opacity={0.5} transform="rotate(-9)" />
          <Path d={`M${-s * 0.4} ${-s * 0.36} h${s * 0.92} v${s * 0.62} h${-s * 0.92} Z`} fill={color} opacity={0.75} transform="rotate(6)" />
          <Path d={`M${-s * 0.44} ${-s * 0.32} h${s * 0.92} v${s * 0.62} h${-s * 0.92} Z`} fill={color} />
        </>
      );
    case 'life':
      return <Path d={`M${-s * 0.38} ${-s * 0.48} h${s * 0.76} L${s * 0.08} 0 L${s * 0.38} ${s * 0.48} h${-s * 0.76} L${-s * 0.08} 0 Z`} fill={color} />;
    case 'heritage':
      return (
        <>
          <Path d={`M0 ${-s * 0.46} A${s * 0.46} ${s * 0.46} 0 1 1 0 ${s * 0.46} A${s * 0.46} ${s * 0.46} 0 1 1 0 ${-s * 0.46} Z`} fill={color} />
          <Path d={`M0 ${-s * 0.46} A${s * 0.2} ${s * 0.46} 0 0 1 0 ${s * 0.46}`} stroke="rgba(0,0,0,0.2)" strokeWidth={s * 0.07} fill="none" />
          <Path d={`M${-s * 0.46} 0 H${s * 0.46}`} stroke="rgba(0,0,0,0.2)" strokeWidth={s * 0.07} />
        </>
      );
    case 'geo':
      return <Path d={`M0 ${-s * 0.48} C${s * 0.3} ${-s * 0.48} ${s * 0.44} ${-s * 0.24} ${s * 0.44} ${-s * 0.04} C${s * 0.44} ${s * 0.22} 0 ${s * 0.54} 0 ${s * 0.54} C0 ${s * 0.54} ${-s * 0.44} ${s * 0.22} ${-s * 0.44} ${-s * 0.04} C${-s * 0.44} ${-s * 0.24} ${-s * 0.3} ${-s * 0.48} 0 ${-s * 0.48} Z`} fill={color} />;
  }
}

/** Discover's own illustrated world has already opened once this app session -- a one-shot "the land opens
 *  before you" curtain reveal, guarded module-scope exactly like every other world's own session flag
 *  (`sanctuaryGreetedThisSession`, `curtainPlayedJourneys`), never replayed on returning to the Discover tab
 *  a second time this session. */
let discoverOpenedThisSession = false;

/**
 * Discover's flagship illustrated world -- a winding exploration trail across the land of Scripture, built
 * from the same shared `worldkit` primitives (Sky/Hills/Mist/WindingPath/DestinationMark/ChapterCurtain)
 * every other flagship experience's hero scene composes from, replacing the earlier tent-and-map-table set
 * piece. The four real destinations this tab already routed to (Footprints of History, Life in Bible Times,
 * Christianity Around the World, Interactive Bible Geography) are each their own illustrated, dimensional
 * `DestinationMark` with an original hand-drawn glyph -- never a flat rectangular card -- strung along the
 * trail instead of sitting in a two-column grid. `destinations` is exactly what the caller already builds
 * (DiscoverScreen.tsx) and invents nothing of its own; there is no fabricated "progress" here (these four
 * destinations have no real visited/done state in this app), so every `DestinationMark` below is honestly
 * drawn `done={false}` rather than faking a checkmark.
 */
export function ExpeditionScene({ width, height, destinations, reduced }: {
  width: number; height: number; destinations: ExpeditionDestination[]; reduced: boolean; running?: boolean;
}) {
  const phase = useMemo(() => discoverPhase(), []);
  const palette = useMemo(() => discoverWorldPalette(phase), [phase]);
  const dovePalette = useMemo(() => discoverDovePalette(), []);
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const groundY = h * 0.6;
  const n = Math.max(1, destinations.length);

  const points = useMemo(() => destinations.map((_, i) => ({
    x: w * 0.13 + i * ((w * 0.74) / Math.max(1, n - 1)),
    y: groundY + Math.sin(i * 1.9) * (h * 0.07),
  })), [w, groundY, h, n, destinations.length]);
  const pathD = points.reduce((d, pt, i) => (i === 0 ? `M${pt.x} ${pt.y}` : `${d} Q${(points[i - 1].x + pt.x) / 2} ${pt.y + (i % 2 === 0 ? 14 : -14)} ${pt.x} ${pt.y}`), '');

  const [shouldPlayCurtain] = useState(() => {
    if (reduced || discoverOpenedThisSession) return false;
    discoverOpenedThisSession = true;
    return true;
  });

  const doveTarget = points[Math.floor((points.length - 1) / 2)] ?? { x: w * 0.5, y: groundY };
  const pose: DovePose = 'greet';

  return (
    <View style={{ width: w, height: h, borderRadius: radius.lg, overflow: 'hidden' }} accessibilityLabel="Discover, an illustrated exploration trail">
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Sky w={w} h={h} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={w} h={h} palette={palette} />
        <WindingPath d={pathD} palette={palette} />
      </Svg>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={StyleSheet.absoluteFill}>
        <Mist w={w} baseY={groundY + h * 0.16} palette={palette} reduced={reduced} />
      </Svg>

      <View style={StyleSheet.absoluteFill} pointerEvents="box-none" accessibilityRole="tablist">
        {points.map((pt, i) => {
          const dest = destinations[i];
          const size = Math.min(w, h) * 0.3;
          return (
            <Pressable
              key={dest.id}
              onPress={dest.onPress}
              accessibilityRole="button"
              accessibilityLabel={`${dest.title}. ${dest.a11y}`}
              hitSlop={10}
              style={[st.hit, { left: pt.x - size / 2, top: pt.y - size / 2, width: size, height: size }]}
            >
              <DestinationMark
                size={size} done={false} active={false}
                glowColor={palette.accentGlow} baseColor={ICON_TINT[dest.icon]} ringColor={ICON_TINT[dest.icon]}
                glyph={<DestinationGlyph icon={dest.icon} color="#FFFFFF" size={size * 0.34} />}
              />
            </Pressable>
          );
        })}
      </View>

      <Dove palette={dovePalette} pose={pose} x={doveTarget.x} y={doveTarget.y - 30} scale={0.82} reduced={reduced} />
      <ChapterCurtain play={shouldPlayCurtain} color={palette.skyTop} />
    </View>
  );
}

const st = StyleSheet.create({
  hit: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
});
