import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove } from '../../pin/garden/Dove';
import { expeditionPalette } from './palette';
import { radius } from '../../theme';

export type ExpeditionMarkerIcon = 'footprints' | 'life' | 'heritage' | 'geo';

export interface ExpeditionDestination {
  id: string;
  icon: ExpeditionMarkerIcon;
  title: string;
  a11y: string;
  onPress: () => void;
}

/** A hand-drawn silhouette per real Discover destination — never a generic icon glyph swapped in per category,
 *  so each of the four doorways reads as its own small landmark on the map (brief §1D's "recognizable
 *  interactive landmarks for existing destinations"). */
function MarkerGlyph({ icon, fg }: { icon: ExpeditionMarkerIcon; fg: string }) {
  switch (icon) {
    case 'footprints':
      // A small fanned stack of old photographs.
      return (
        <>
          <Rect x={-9} y={-5} width={16} height={12} rx={2} fill={fg} opacity={0.55} transform="rotate(-10)" />
          <Rect x={-7} y={-7} width={16} height={12} rx={2} fill={fg} opacity={0.8} transform="rotate(6)" />
          <Rect x={-8} y={-6} width={16} height={12} rx={2} fill={fg} />
        </>
      );
    case 'life':
      // An hourglass: everyday life, measured in ordinary hours.
      return (
        <Path d="M-7 -9 H7 L1 0 L7 9 H-7 L-1 0 Z" fill={fg} />
      );
    case 'heritage':
      // A small globe with two meridians, the faith that spread across continents.
      return (
        <>
          <Circle cx={0} cy={0} r={9} fill={fg} />
          <Ellipse cx={0} cy={0} rx={4} ry={9} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={1.4} />
          <Path d="M-9 0 H9" stroke="rgba(0,0,0,0.18)" strokeWidth={1.4} />
        </>
      );
    case 'geo':
      // A map pin: real places, plotted.
      return (
        <Path d="M0 -10 C6 -10 9 -6 9 -2 C9 4 0 11 0 11 C0 11 -9 4 -9 -2 C-9 -6 -6 -10 0 -10 Z" fill={fg} />
      );
  }
}

/** One tappable landmark on the map, with its own small "discovery" ripple burst on touch — a meaningful,
 *  immediate reaction before the real navigation it triggers (`onPress`, the same handler Discover's own
 *  state setters already used), never a generic press opacity change. */
function ExpeditionMarker({
  x, y, size, icon, title, a11y, onPress, bg, fg, glow, reduced,
}: {
  x: number; y: number; size: number; icon: ExpeditionMarkerIcon; title: string; a11y: string; onPress: () => void;
  bg: string; fg: string; glow: string; reduced: boolean;
}) {
  const ripple = useRef(new Animated.Value(0)).current;
  const onPressIn = () => {
    if (reduced) return;
    ripple.setValue(0);
    Animated.timing(ripple, { toValue: 1, duration: 480, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };
  const rippleScale = ripple.interpolate({ inputRange: [0, 1], outputRange: [0.5, 2.1] });
  const rippleOpacity = ripple.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] });
  const r = size / 2;
  return (
    <View style={{ position: 'absolute', left: x - size, top: y - size, width: size * 2, height: size * 2, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size * 1.6, height: size * 1.6, borderRadius: radius.pill, backgroundColor: glow, opacity: rippleOpacity, transform: [{ scale: rippleScale }] }} />
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        accessibilityRole="button"
        accessibilityLabel={a11y}
        hitSlop={12}
        style={({ pressed }) => [{ width: size * 1.5, height: size * 1.5, borderRadius: radius.pill, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }, pressed && { opacity: 0.85 }]}
      >
        <Svg width={r * 1.4} height={r * 1.4} viewBox="-12 -12 24 24">
          <MarkerGlyph icon={icon} fg={fg} />
        </Svg>
      </Pressable>
    </View>
  );
}

/** Builds a gently scalloped tent-canvas edge instead of a straight line, so the canopy reads as draped fabric
 *  rather than a flat rectangle. Purely a static decorative path (no animation), kept out of the main render
 *  function so it isn't recomputed on every frame of the lanterns' own glow loop below. */
function scallopPath(w: number, topY: number, bottomY: number, bumps: number): string {
  const step = w / bumps;
  let d = `M0 ${topY} L${w} ${topY} L${w} ${bottomY}`;
  for (let i = bumps; i >= 1; i--) {
    const x1 = i * step;
    const x0 = x1 - step;
    const midX = (x0 + x1) / 2;
    d += ` Q${midX} ${bottomY + 10} ${x0} ${bottomY}`;
  }
  return `${d} Z`;
}

/**
 * Discover's illustrated landing environment: an expedition tent over a map table — the "map-table /
 * exploration-tent" world the final-review brief asks for, distinct from the garden (PIN), the winding path
 * (Daily Faith) and the sanctuary (Spiritual Companion). It frames the four real destinations Discover's
 * landing view already routed to (Footprints of History, Life in Bible Times, Christianity Around the World,
 * Interactive Bible Geography) as landmarks plotted on a hand-drawn map, connected by a dotted trail, instead
 * of a plain two-column card grid. Every destination shown is one already passed in by the caller — this
 * component invents nothing and calls nothing but the exact `onPress` it was given.
 */
export function ExpeditionScene({ width, height, destinations, reduced, running }: { width: number; height: number; destinations: ExpeditionDestination[]; reduced: boolean; running: boolean }) {
  const palette = useMemo(() => expeditionPalette(), []);
  const w = Math.max(width, 1), h = Math.max(height, 1);
  const canopyTopY = 0;
  const canopyBottomY = h * 0.32;
  const tableTopY = canopyBottomY + h * 0.06;
  const compassCx = w * 0.5, compassCy = tableTopY + h * 0.08;
  const compassR = Math.min(w, h) * 0.1;
  const markerY = h * 0.82;
  const markerXs = [0.13, 0.38, 0.63, 0.88].map((f) => w * f);

  const [needleDeg, setNeedleDeg] = useState(0);
  const needle = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced || !running) return;
    const sub = needle.addListener(({ value }) => setNeedleDeg(value * 360));
    const loop = Animated.loop(Animated.timing(needle, { toValue: 1, duration: 42000, easing: Easing.linear, useNativeDriver: false }));
    loop.start();
    return () => { loop.stop(); needle.removeListener(sub); };
  }, [reduced, running, needle]);

  const glow = useRef(new Animated.Value(0.65)).current;
  useEffect(() => {
    if (!running || reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
      Animated.timing(glow, { toValue: 0.65, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: false }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [running, reduced, glow]);
  const [glowOpacity, setGlowOpacity] = useState(0.65);
  useEffect(() => {
    const sub = glow.addListener(({ value }) => setGlowOpacity(value));
    return () => glow.removeListener(sub);
  }, [glow]);

  const canopyPath = useMemo(() => scallopPath(w, canopyTopY, canopyBottomY, 8), [w, canopyTopY, canopyBottomY]);
  const trailD = markerXs.reduce((d, x, i) => (i === 0 ? `M${x} ${markerY}` : `${d} Q${(markerXs[i - 1] + x) / 2} ${markerY + (i % 2 === 0 ? 10 : -10)} ${x} ${markerY}`), '');
  const lanternXs = [w * 0.15, w * 0.85];

  return (
    <View style={{ width: w, height: h }} accessibilityLabel="Discover, an illustrated expedition map">
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Defs>
          <LinearGradient id="expeditionCanopy" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={palette.canopyTop} />
            <Stop offset="1" stopColor={palette.canopyBottom} />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} rx={22} fill={palette.tableTop} />
        <Path d={canopyPath} fill="url(#expeditionCanopy)" />
        {Array.from({ length: 8 }, (_, i) => (
          <Rect key={i} x={(i * w) / 8} y={canopyTopY} width={w / 16} height={canopyBottomY - canopyTopY} fill={i % 2 === 0 ? palette.canopyTrim : palette.canopyTrimAlt} opacity={0.16} />
        ))}
        <Rect x={0} y={canopyBottomY - 2} width={w} height={4} fill={palette.canopyTrim} opacity={0.5} />

        {lanternXs.map((lx, i) => (
          <React.Fragment key={i}>
            <Path d={`M${lx} ${canopyBottomY} v${h * 0.1}`} stroke={palette.canopyTrimAlt} strokeWidth={2} />
            <Circle cx={lx} cy={canopyBottomY + h * 0.1} r={14} fill={palette.lanternGlow} opacity={glowOpacity} />
            <Ellipse cx={lx} cy={canopyBottomY + h * 0.1} rx={6} ry={8} fill={palette.lanternLit} />
          </React.Fragment>
        ))}

        {/* map table and parchment */}
        <Rect x={w * 0.04} y={tableTopY} width={w * 0.92} height={h - tableTopY - 10} rx={14} fill={palette.tableEdge} opacity={0.6} />
        <Rect x={w * 0.06} y={tableTopY + 6} width={w * 0.88} height={h - tableTopY - 24} rx={12} fill={palette.parchment} />
        <Path d={`M${w * 0.1} ${tableTopY + 24} H${w * 0.9}`} stroke={palette.parchmentLine} strokeWidth={1} opacity={0.4} />
        <Path d={`M${w * 0.1} ${h - 30} H${w * 0.9}`} stroke={palette.parchmentLine} strokeWidth={1} opacity={0.4} />

        {/* compass rose */}
        <Circle cx={compassCx} cy={compassCy} r={compassR} fill={palette.compassFace} stroke={palette.compassRing} strokeWidth={1.5} />
        <Circle cx={compassCx} cy={compassCy} r={compassR * 0.6} fill="none" stroke={palette.compassRing} strokeWidth={1} opacity={0.6} />
        <Path d={`M${compassCx} ${compassCy - compassR} L${compassCx + 4} ${compassCy} L${compassCx} ${compassCy + compassR} L${compassCx - 4} ${compassCy} Z`} fill={palette.compassNeedle} transform={`rotate(${needleDeg} ${compassCx} ${compassCy})`} />

        {/* dotted exploration trail linking every real destination below */}
        <Path d={trailD} stroke={palette.trailDot} strokeWidth={2} strokeDasharray="1 7" fill="none" strokeLinecap="round" opacity={0.7} />
      </Svg>

      {destinations.map((dest, i) => (
        <ExpeditionMarker
          key={dest.id}
          x={markerXs[i]}
          y={markerY}
          size={Math.min(w, h) * 0.11}
          icon={dest.icon}
          title={dest.title}
          a11y={dest.a11y}
          onPress={dest.onPress}
          bg={palette.markerBg}
          fg={palette.markerFg}
          glow={palette.markerGlow}
          reduced={reduced}
        />
      ))}

      <Dove palette={palette} pose="idle" x={w * 0.5 - 20} y={canopyTopY + h * 0.02} scale={0.78} reduced={reduced} />
    </View>
  );
}
