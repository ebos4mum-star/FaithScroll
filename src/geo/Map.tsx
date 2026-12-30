import React, { useMemo, useRef, useState } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { FadeIn, useReducedMotion } from '../ui/motion';
import { Icon, type IconName } from '../ui/Icon';
import type { GeoCertainty, GeoNode } from './registry';

/**
 * Interactive Bible Geography map (docs/32). A deliberately *schematic* position plot, not a tile-based
 * basemap: every pin sits at its place's real, verified latitude/longitude (`GeoNode.coordinates`),
 * projected with a plain equirectangular (x = longitude, y = -latitude) transform -- a real, standard
 * projection, not an invented one -- onto a faint longitude/latitude grid. No map tile service, no API key,
 * no network request and no new paid dependency: everything here is drawn locally from data already in the
 * app, so there is nothing that can be "offline or unavailable" the way a tile-based map could be -- the
 * map always renders, and the existing card/list views (Discover's own Locations facet, and this screen's
 * own list fallback below) remain available as an alternative to anyone who prefers them.
 *
 * Pan and pinch-zoom reuse the same dependency-free `PanResponder` + `Animated` technique already proven in
 * `src/footprints/ZoomViewer.tsx` (no react-native-gesture-handler/reanimated gesture dependency added).
 */

export const CERTAINTY_COLOR: Record<GeoCertainty, string> = {
  confirmed: colors.gold,
  traditional: '#8E7CC3',
  approximate: '#6FA8DC',
  disputed: '#E06666',
};

export const CERTAINTY_LABEL: Record<GeoCertainty, string> = {
  confirmed: 'Confirmed site',
  traditional: 'Traditional site',
  approximate: 'General area only',
  disputed: 'Disputed — multiple candidates',
};

/** One glyph per certainty, shared everywhere a place's identification status is shown -- this map's own
 * legend/pins, and a journey stop's "Explore the place" marker (src/pilgrimage/WalkThrough.tsx) -- so the
 * same four categories never read as two different visual languages depending on which screen shows them. */
export const CERTAINTY_ICON: Record<GeoCertainty, IconName> = { confirmed: 'shield', traditional: 'heritage', approximate: 'discover', disputed: 'alert' };

function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

const PAD = 36;

export function BibleMap({ nodes, onSelect, width, height = 420 }: { nodes: (GeoNode & { coordinates: { lat: number; lng: number } })[]; onSelect: (node: GeoNode) => void; width: number; height?: number }) {
  const bounds = useMemo(() => {
    const lats = nodes.map((n) => n.coordinates.lat);
    const lngs = nodes.map((n) => n.coordinates.lng);
    return { minLat: Math.min(...lats), maxLat: Math.max(...lats), minLng: Math.min(...lngs), maxLng: Math.max(...lngs) };
  }, [nodes]);

  const project = (lat: number, lng: number) => {
    const spanLat = Math.max(bounds.maxLat - bounds.minLat, 1);
    const spanLng = Math.max(bounds.maxLng - bounds.minLng, 1);
    const x = PAD + ((lng - bounds.minLng) / spanLng) * (width - PAD * 2);
    const y = PAD + ((bounds.maxLat - lat) / spanLat) * (height - PAD * 2);
    return { x, y };
  };

  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const pulse = useRef(new Animated.Value(1)).current;
  const selectNode = (n: GeoNode) => {
    setSelectedId(n.id);
    if (!reduced) {
      pulse.setValue(1);
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.4, duration: 130, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.spring(pulse, { toValue: 1, friction: 4, useNativeDriver: true }),
      ]).start();
    }
    onSelect(n);
  };

  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scaleVal = useRef(1);
  const txVal = useRef(0);
  const tyVal = useRef(0);
  const startDist = useRef(0);
  const startScale = useRef(1);
  const startTx = useRef(0);
  const startTy = useRef(0);
  const lastTap = useRef(0);

  const reset = () => {
    scaleVal.current = 1; txVal.current = 0; tyVal.current = 0;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
    ]).start();
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      // Non-capturing, and gated on being zoomed in already: a one-finger drag over an unzoomed map is
      // someone scrolling the page past it, not panning it, so it is left alone and bubbles up to the
      // surrounding ScrollView (matching src/footprints/ZoomViewer.tsx's own zoomed-only pan rule). Two
      // fingers still always claim the gesture, so pinch-to-zoom works from any zoom level.
      onMoveShouldSetPanResponder: (_, g) => g.numberActiveTouches === 2 || scaleVal.current > 1.02,
      onPanResponderGrant: (e) => {
        if (e.nativeEvent.touches.length === 2) {
          const [a, b] = e.nativeEvent.touches;
          startDist.current = dist({ x: a.pageX, y: a.pageY }, { x: b.pageX, y: b.pageY });
          startScale.current = scaleVal.current;
        } else {
          const now = Date.now();
          if (now - lastTap.current < 300) reset();
          lastTap.current = now;
        }
        startTx.current = txVal.current;
        startTy.current = tyVal.current;
      },
      onPanResponderMove: (e, g) => {
        if (e.nativeEvent.touches.length === 2) {
          const [a, b] = e.nativeEvent.touches;
          const d = dist({ x: a.pageX, y: a.pageY }, { x: b.pageX, y: b.pageY });
          if (startDist.current > 0) {
            const next = Math.max(1, Math.min(4, (startScale.current * d) / startDist.current));
            scaleVal.current = next;
            scale.setValue(next);
          }
        } else {
          const nx = startTx.current + g.dx;
          const ny = startTy.current + g.dy;
          txVal.current = nx; tyVal.current = ny;
          translateX.setValue(nx);
          translateY.setValue(ny);
        }
      },
      onPanResponderRelease: () => {
        if (scaleVal.current <= 1.02 && Math.abs(txVal.current) < 2 && Math.abs(tyVal.current) < 2) reset();
      },
    })
  ).current;

  const grid: number[] = [];
  for (let i = 0; i <= 6; i++) grid.push(i / 6);

  return (
    <View style={[s.box, { width, height }]} {...responder.panHandlers} accessibilityRole="none">
      <Animated.View style={{ width, height, transform: [{ scale }, { translateX }, { translateY }] }}>
        <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
          {grid.map((f) => (
            <Line key={`v${f}`} x1={PAD + f * (width - PAD * 2)} y1={0} x2={PAD + f * (width - PAD * 2)} y2={height} stroke={colors.line} strokeWidth={1} opacity={0.3} />
          ))}
          {grid.map((f) => (
            <Line key={`h${f}`} x1={0} y1={PAD + f * (height - PAD * 2)} x2={width} y2={PAD + f * (height - PAD * 2)} stroke={colors.line} strokeWidth={1} opacity={0.3} />
          ))}
        </Svg>
        <FadeIn k="map-pins" duration={360} style={{ width, height }}>
          {nodes.map((n) => {
            const { x, y } = project(n.coordinates.lat, n.coordinates.lng);
            const isSelected = n.id === selectedId;
            return (
              <Pressable
                key={n.id}
                onPress={() => selectNode(n)}
                accessibilityRole="button"
                accessibilityLabel={`${n.name}, ${CERTAINTY_LABEL[n.certainty]}`}
                hitSlop={10}
                style={[s.pinWrap, { left: x - 14, top: y - 14 }]}
              >
                {isSelected ? (
                  <Animated.View style={[s.pinRing, { borderColor: CERTAINTY_COLOR[n.certainty], transform: [{ scale: pulse }] }]}>
                    <View style={[s.pinDot, { backgroundColor: CERTAINTY_COLOR[n.certainty] }]} />
                  </Animated.View>
                ) : (
                  <View style={s.pinRing}><View style={[s.pinDot, { backgroundColor: CERTAINTY_COLOR[n.certainty] }]} /></View>
                )}
                <Text numberOfLines={1} style={[s.pinLabel, isSelected && s.pinLabelOn]}>{n.name}</Text>
              </Pressable>
            );
          })}
        </FadeIn>
      </Animated.View>
      <Text style={s.hint}>Pinch to zoom · drag to pan · double-tap to reset</Text>
    </View>
  );
}

export function MapLegend() {
  return (
    <View style={s.legend}>
      {(Object.keys(CERTAINTY_LABEL) as GeoCertainty[]).map((c) => (
        <View key={c} style={s.legendItem}>
          <Icon name={CERTAINTY_ICON[c]} size={12} color={CERTAINTY_COLOR[c]} />
          <Text style={s.legendLabel}>{CERTAINTY_LABEL[c]}</Text>
        </View>
      ))}
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  box: { backgroundColor: colors.surface, borderRadius: radius.lg, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  pinWrap: { position: 'absolute', alignItems: 'center', width: 96 },
  pinRing: { width: 28, height: 28, borderRadius: radius.md, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  pinDot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: '#fff' },
  pinLabel: { fontSize: 10, color: colors.text, marginTop: 1, textAlign: 'center', backgroundColor: colors.surface, paddingHorizontal: space.xs, borderRadius: radius.sm, overflow: 'hidden' },
  pinLabelOn: { color: colors.gold, fontWeight: '700' },
  hint: { position: 'absolute', bottom: space.xs, alignSelf: 'center', color: colors.textDim, fontSize: type.caption },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, paddingVertical: space.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  legendLabel: { fontSize: type.caption, color: colors.textDim },
}));
