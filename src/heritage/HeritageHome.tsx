import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, NativeScrollEvent, NativeSyntheticEvent, ScrollView, StyleSheet, Text, View, type ScrollViewInstance, type ViewInstance } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { BackBar, BottomSheet, Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { FadeIn, PressableScale, useReducedMotion } from '../ui/motion';
import { HERITAGE_REGIONS, type HeritageRegionId } from './regions';
import { HERITAGE_SITES, type HeritageSite } from './sites';
import { SiteDetail } from './SiteDetail';
import { assetsForGeo } from '../geo/registry';
import { AssetImage } from '../footprints/AssetImage';

const SOURCING_NOTE =
  'This collection grows over time, like Footprints of History. Some entries already have a matched, ' +
  'rights-cleared photograph; others are text-first for now, honestly, rather than delayed waiting for one.';

const HERO_HEIGHT = 230;
const CARD_W = 168;
const CARD_GAP = 12;
/** A node is considered "reached" a little before it hits the very top, so the timeline feels alive rather
 * than literal -- the same kind of generous threshold a reading-progress indicator uses. */
const REVEAL_OFFSET = 160;

/**
 * Approximate chronological sort anchor, parsed only from each site's own existing `era` text -- never a
 * new historical claim or date, just a sortable number so sites within a region can be shown in a real
 * reading order (docs/32 batch 6: "interactive historical timelines where existing content supports them").
 * An era this can't parse sorts last rather than guessing at a year.
 */
export function eraYear(era: string): number {
  const explicit = era.match(/\((\d{3,4})\s*AD\)/);
  if (explicit) return Number(explicit[1]);
  const century = era.match(/(\d{1,2})(?:st|nd|rd|th)\s+century/);
  if (century) return Number(century[1]) * 100 - 50;
  if (/present/i.test(era)) return 1975;
  return 9999;
}

/** The first rights-cleared photograph already linked to a site in this region, via the same `assetsForGeo`
 * reverse lookup every other cross-feature link already uses -- never a new or approximate image mapping. */
function regionHeroAsset(regionId: HeritageRegionId): { uri: string; alt: string } | null {
  for (const s of HERITAGE_SITES) {
    if (s.region !== regionId || !s.relatedGeoId) continue;
    const asset = assetsForGeo(s.relatedGeoId)[0];
    if (asset) return { uri: asset.originalAssetUrl, alt: asset.imageAlt };
  }
  return null;
}

/** Christianity Around the World (docs/32 Phase 5, redesigned in batch 6): browse Christian heritage by
 * world region. Distinctive from Footprints/Life/Discover's own hero-and-grid formula on purpose (batch 6's
 * own correction: "do not repeat the same formula... major experiences should also have their own meaningful
 * motion identity") -- a swipeable region carousel whose hero photograph cross-fades per region, and, once a
 * region is chosen, a scroll-driven chronological timeline instead of a flat list. */
export function HeritageHome({ onBack, onOpenScripture }: { onBack: () => void; onOpenScripture?: (reference: string) => void }) {
  const reduced = useReducedMotion();
  const [region, setRegion] = useState<HeritageRegionId | null>(null);
  const [open, setOpen] = useState<HeritageSite | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  // The anchor `measureLayout` measures each timeline node against. On this RN version `measureLayout`'s
  // first argument must itself be a ref to a native component (a `ReactNativeElement`) -- the older
  // `ScrollView.getInnerViewNode()` numeric-tag handle it also still types as accepted is rejected at
  // runtime ("ref.measureLayout must be called with a ref to a native component"), confirmed live in the
  // simulator. A plain ref'd `View` wrapping the whole scrollable body sits at the same vertical origin as
  // the content, so it works as that anchor.
  const scrollContentRef = useRef<ViewInstance>(null);

  const counts = useMemo(() => {
    const c: Record<HeritageRegionId, number> = { 'middle-east': 0, europe: 0, africa: 0, asia: 0, americas: 0 };
    for (const s of HERITAGE_SITES) c[s.region]++;
    return c;
  }, []);
  const sorted = useMemo(() => (region ? HERITAGE_SITES.filter((s) => s.region === region).slice().sort((a, b) => eraYear(a.era) - eraYear(b.era)) : []), [region]);
  const grouped = useMemo(() => HERITAGE_REGIONS.map((r) => ({ region: r, sites: HERITAGE_SITES.filter((s) => s.region === r.id) })), []);

  // Cross-fading hero: the previous region's photo (or the plain gradient) fades out while the newly chosen
  // one fades in -- real "fluid transitions between regions", not an instant swap.
  const heroAsset = useMemo(() => (region ? regionHeroAsset(region) : null), [region]);
  const [heroShown, setHeroShown] = useState(heroAsset);
  const heroFade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (reduced) { setHeroShown(heroAsset); return; }
    heroFade.setValue(0);
    setHeroShown(heroAsset);
    Animated.timing(heroFade, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroAsset]);

  // Per-region carousel card "focus pop": the selected card springs slightly larger than its neighbours.
  const cardScale = useRef<Record<HeritageRegionId, Animated.Value>>(
    Object.fromEntries(HERITAGE_REGIONS.map((r) => [r.id, new Animated.Value(1)])) as Record<HeritageRegionId, Animated.Value>
  ).current;
  useEffect(() => {
    if (reduced) return;
    for (const r of HERITAGE_REGIONS) {
      Animated.spring(cardScale[r.id], { toValue: r.id === region ? 1.06 : 1, friction: 7, tension: 80, useNativeDriver: true }).start();
    }
  }, [region, reduced, cardScale]);

  const selectRegion = (id: HeritageRegionId | null) => setRegion((cur) => (cur === id ? null : id));
  const onCarouselEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / (CARD_W + CARD_GAP));
    const r = HERITAGE_REGIONS[Math.max(0, Math.min(HERITAGE_REGIONS.length - 1, i))];
    if (r && r.id !== region) setRegion(r.id);
  };

  // Scroll-responsive hero parallax and the timeline's own "ink" reveal line -- one JS-thread scroll
  // listener driving both, cheap at this throttle for a single page (no native-driver Animated.Value, since
  // both the header's drift and the timeline rail's fill need plain numeric interpolation, not transforms
  // alone).
  const [scrollY, setScrollY] = useState(0);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => setScrollY(e.nativeEvent.contentOffset.y);
  const parallax = reduced ? 0 : Math.max(-36, Math.min(36, -scrollY * 0.25));
  const parallaxScale = reduced || scrollY >= 0 ? 1 : 1 + Math.min(0.25, -scrollY / 260);

  // Each timeline node's own position is measured once (relative to the ScrollView's scrollable content, so
  // it lives in the same coordinate space as `scrollY`), then just compared on every scroll tick -- no
  // re-measuring per frame.
  const nodeY = useRef<Record<string, number>>({});
  const nodeRefs = useRef<Record<string, ViewInstance | null>>({});
  const [, bump] = useState(0);
  const measureNode = (id: string) => () => {
    const node = nodeRefs.current[id];
    const anchor = scrollContentRef.current;
    if (!node || !anchor) return;
    node.measureLayout(anchor, (_x, y) => { nodeY.current[id] = y; bump((n) => n + 1); }, () => {});
  };
  const ys = Object.values(nodeY.current);
  const firstY = ys.length ? Math.min(...ys) : 0;
  const lastY = ys.length ? Math.max(...ys) : 1;
  const fillFrac = lastY > firstY ? Math.max(0, Math.min(1, (scrollY + REVEAL_OFFSET - firstY) / (lastY - firstY + 40))) : 0;

  return (
    <View style={{ flex: 1 }}>
      <BackBar label="Discover" onPress={onBack} />
      <ScrollView ref={scrollRef} onScroll={onScroll} scrollEventThrottle={16} testID="heritage-home">
      <View ref={scrollContentRef} style={{ paddingBottom: space.xxl }}>
        <View style={[st.hero, { transform: [{ translateY: parallax }, { scale: parallaxScale }] }]}>
          {heroShown ? (
            <Animated.View style={[StyleSheet.absoluteFill, { opacity: heroFade }]}>
              <AssetImage uri={heroShown.uri} alt={heroShown.alt} height={HERO_HEIGHT} rounded={false} />
            </Animated.View>
          ) : (
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
              <Defs>
                <LinearGradient id="heritageHero" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor={colors.oliveSoft} stopOpacity={1} />
                  <Stop offset="1" stopColor={colors.bannerBg} stopOpacity={1} />
                </LinearGradient>
              </Defs>
              <Rect x={0} y={0} width="100%" height="100%" fill="url(#heritageHero)" />
            </Svg>
          )}
          <View pointerEvents="none" style={st.heroScrim} />
          <View style={st.heroInner} pointerEvents="none">
            <View style={st.heroBadge}><Icon name="globe" size={20} color={colors.gold} /></View>
            <Text style={st.heroTitle} accessibilityRole="header">Christianity Around the World</Text>
            <Text style={st.heroSub}>{region ? HERITAGE_REGIONS.find((r) => r.id === region)?.summary : 'How the church spread, region by region, from the first century to today'}</Text>
          </View>
        </View>

        <View style={st.body}>
          <Text style={st.sectionLabel}>Explore a region</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={CARD_W + CARD_GAP} decelerationRate="fast"
            onMomentumScrollEnd={onCarouselEnd} contentContainerStyle={{ paddingHorizontal: space.lg, gap: CARD_GAP }}>
            {HERITAGE_REGIONS.map((r, i) => (
              <FadeIn key={r.id} delay={i * 40}>
                <Animated.View style={{ transform: [{ scale: cardScale[r.id] }] }}>
                  <PressableScale onPress={() => selectRegion(r.id)} accessibilityRole="button" accessibilityLabel={r.name}
                    haptic={null} style={[st.regionCard, region === r.id && st.regionCardOn]} scale={0.97}>
                    <View style={st.regionIconWrap}><Icon name="globe" size={20} color={colors.gold} /></View>
                    <Text style={st.regionTitle}>{r.name}</Text>
                    <Text style={st.regionCount}>{counts[r.id]} {counts[r.id] === 1 ? 'entry' : 'entries'}</Text>
                  </PressableScale>
                </Animated.View>
              </FadeIn>
            ))}
          </ScrollView>
          <View style={st.allRow}>
            <Pill label={`All regions (${HERITAGE_SITES.length})`} on={!region} onPress={() => selectRegion(null)} />
          </View>

          {region ? (
            <View style={{ marginTop: space.xl }}>
              <Text style={st.sectionLabel}>Timeline</Text>
              <Text style={st.timelineNote}>In chronological order, earliest first.</Text>
              <View style={st.timeline}>
                <View style={st.timelineRail} />
                <View style={[st.timelineRailFill, { height: `${Math.round(fillFrac * 100)}%` }]} />
                {sorted.map((s, i) => (
                  <View key={s.id} ref={(r) => { nodeRefs.current[s.id] = r; }} onLayout={measureNode(s.id)}>
                    <FadeIn delay={Math.min(i, 8) * 55}>
                      <PressableScale onPress={() => setOpen(s)} accessibilityRole="button" accessibilityLabel={s.title} haptic={null} style={st.timelineRow}>
                        <View style={[st.timelineDot, (nodeY.current[s.id] ?? 0) <= scrollY + REVEAL_OFFSET && st.timelineDotOn]} />
                        <View style={{ flex: 1 }}>
                          <Text style={st.timelineEra}>{s.era}</Text>
                          <Text style={st.timelineTitle}>{s.title}</Text>
                          <Text numberOfLines={2} style={st.timelineSummary}>{s.summary}</Text>
                        </View>
                      </PressableScale>
                    </FadeIn>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View style={{ marginTop: space.xl }}>
              {grouped.map(({ region: r, sites }) => (
                <View key={r.id} style={{ marginBottom: space.lg }}>
                  <Text style={st.sectionLabel}>{r.name}</Text>
                  {sites.map((s, i) => (
                    <FadeIn key={s.id} delay={Math.min(i, 6) * 35}>
                      <PressableScale onPress={() => setOpen(s)} accessibilityRole="button" accessibilityLabel={s.title} haptic={null} style={st.row}>
                        <Icon name="heritage" size={18} color={colors.gold} />
                        <View style={{ flex: 1, marginLeft: space.sm }}>
                          <Text style={st.rowTitle}>{s.title}</Text>
                          <Text style={st.rowMeta}>{s.era}</Text>
                        </View>
                        <Icon name="next" size={16} color={colors.textDim} />
                      </PressableScale>
                    </FadeIn>
                  ))}
                </View>
              ))}
            </View>
          )}

          <Text style={st.note}>{SOURCING_NOTE}</Text>
        </View>
      </View>
      </ScrollView>

      <BottomSheet visible={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} tall>
        {open && <SiteDetail site={open} onOpenScripture={(ref) => { setOpen(null); onOpenScripture?.(ref); }} />}
      </BottomSheet>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  hero: { height: HERO_HEIGHT, overflow: 'hidden' },
  heroScrim: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '70%', backgroundColor: colors.scrim },
  heroInner: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: space.lg },
  heroBadge: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  heroTitle: { color: '#fff', fontFamily: serif, fontSize: type.title, fontWeight: '700' },
  heroSub: { color: 'rgba(255,255,255,0.85)', fontSize: type.small, marginTop: space.xs, lineHeight: 18 },
  body: { paddingTop: space.lg },
  sectionLabel: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: space.sm, marginLeft: space.lg },
  regionCard: { width: CARD_W, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.md },
  regionCardOn: { borderColor: colors.gold },
  regionIconWrap: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  regionTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  regionCount: { color: colors.textDim, fontSize: type.caption, marginTop: 2 },
  allRow: { paddingHorizontal: space.lg, marginTop: space.md },
  timelineNote: { color: colors.textFaint, fontSize: type.caption, fontStyle: 'italic', marginLeft: space.lg, marginBottom: space.sm },
  timeline: { paddingHorizontal: space.lg },
  timelineRail: { position: 'absolute', left: space.lg + 5, top: 6, bottom: 6, width: 2, backgroundColor: colors.line },
  timelineRailFill: { position: 'absolute', left: space.lg + 5, top: 6, width: 2, backgroundColor: colors.gold },
  timelineRow: { flexDirection: 'row', gap: space.md, paddingBottom: space.lg },
  timelineDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.line, marginTop: space.xs },
  timelineDotOn: { backgroundColor: colors.gold },
  timelineEra: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase' },
  timelineTitle: { color: colors.text, fontWeight: '700', fontSize: type.body, marginTop: 2 },
  timelineSummary: { color: colors.textDim, fontSize: type.small, lineHeight: 18, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, marginHorizontal: space.lg, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowTitle: { color: colors.text, fontWeight: '600', fontSize: type.body },
  rowMeta: { color: colors.textDim, fontSize: type.small, marginTop: 2 },
  note: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginTop: space.lg, marginHorizontal: space.lg },
}));
