import React, { useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { HistoricalAsset } from '../types';
import { HISTORICAL_ASSETS } from '../data/historicalAssets';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { BackBar, BottomSheet, Card, Pill, StateCard } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { FadeIn, PressableScale, useReducedMotion } from '../ui/motion';
import { AssetImage, listThumbnailUrl } from './AssetImage';
import { AssetDetail } from './AssetDetail';
import { isProductionEligible } from './rights';
import { CATEGORY_ICON, CATEGORY_LABEL, CATEGORY_ORDER, byRegion, countByCategory, type FootprintsCategory } from './categories';

/**
 * A larger, "gesture-responsive" press feedback for the full-bleed featured strip cards -- a touch deeper
 * than `PressableScale`'s default (which suits small rows/pills), reading as the card lifting toward the
 * viewer on press. Its own small `Animated.Value` (not `PressableScale`'s) so the depth -- a combined
 * scale + lift, not just scale -- can be tuned for this one larger card shape. One-shot, press-driven only;
 * no continuous loop. Instant under Reduce Motion (the tap itself still fires).
 */
function FeaturedCard({ asset: a, onPress }: { asset: HistoricalAsset; onPress: () => void }) {
  const reduced = useReducedMotion();
  const depth = useRef(new Animated.Value(0)).current;
  const animateTo = (toValue: number) => {
    if (reduced) return;
    Animated.spring(depth, { toValue, friction: 8, tension: 90, useNativeDriver: true }).start();
  };
  const scale = depth.interpolate({ inputRange: [0, 1], outputRange: [1, 0.95] });
  const translateY = depth.interpolate({ inputRange: [0, 1], outputRange: [0, 3] });
  return (
    <Pressable
      onPressIn={() => animateTo(1)}
      onPressOut={() => animateTo(0)}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={a.title}
    >
      <Animated.View style={[st.featuredCard, { transform: [{ scale }, { translateY }] }]}>
        <AssetImage uri={listThumbnailUrl(a.originalAssetUrl)} alt={a.imageAlt} height={260} rounded={false} />
        <View style={st.featuredScrim} pointerEvents="none" />
        <View style={st.featuredCaption} pointerEvents="none">
          <View style={st.featuredBadge}><Icon name={CATEGORY_ICON[a.category]} size={12} color={colors.gold} /><Text style={st.featuredBadgeText}>{CATEGORY_LABEL[a.category]}</Text></View>
          <Text style={st.featuredTitle} numberOfLines={2}>{a.title}</Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const SOURCING_PROGRESS_NOTE =
  'This collection grows over time: new rights-cleared photographs, artifacts, manuscripts and maps are added ' +
  'incrementally. Every item shown has its own institution, attribution and license, checked individually.';

/**
 * Footprints of History -- landing page. Reached from Discover (not a new bottom tab, per the plan's own
 * "do not add a 4th tab" instruction). A small rotating "featured" strip of immersive, full-bleed cards,
 * category and region browsing (each with its own icon -- `CATEGORY_ICON`, already defined in categories.ts
 * but, until this pass, never actually wired into a Pill), and a windowed grid; tapping any item opens its
 * full detail in a bottom sheet.
 *
 * Every asset rendered here is first filtered through `isProductionEligible` -- the one gate the whole
 * feature goes through before showing anything (see rights.ts for why this exists even though, today,
 * every sourced asset already passed its own rights check at sourcing time).
 */
export function FootprintsHome({ onBack, onOpenScripture, onOpenJourney }: { onBack: () => void; onOpenScripture?: (reference: string) => void; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const eligible = useMemo(() => HISTORICAL_ASSETS.filter(isProductionEligible), []);
  const [category, setCategory] = useState<FootprintsCategory | null>(null);
  const [region, setRegion] = useState<string | null>(null);
  const [open, setOpen] = useState<HistoricalAsset | null>(null);
  const { width } = useWindowDimensions();
  const cols = width >= 1000 ? 4 : width >= 640 ? 3 : 2;

  const counts = useMemo(() => countByCategory(eligible), [eligible]);
  const regions = useMemo(() => byRegion(eligible), [eligible]);
  const featured = useMemo(() => eligible.slice(0, 6), [eligible]);

  const filtered = useMemo(() => {
    let list = eligible;
    if (category) list = list.filter((a) => a.category === category);
    if (region) list = list.filter((a) => (a.ancientRegion ?? 'Unspecified region') === region);
    return list;
  }, [eligible, category, region]);

  const showingAll = !category && !region;

  const header = (
    <>
      <FadeIn style={st.hero}>
        <View style={{ flex: 1 }}>
          <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
            <Defs>
              <LinearGradient id="footprintsHero" x1="0" y1="1" x2="1" y2="0">
                <Stop offset="0" stopColor={colors.surfaceHi} stopOpacity={1} />
                <Stop offset="1" stopColor={colors.bannerBg} stopOpacity={1} />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width="100%" height="100%" fill="url(#footprintsHero)" />
          </Svg>
          <View style={st.heroInner}>
            <View style={st.heroBadge}><Icon name="history" size={20} color={colors.gold} /></View>
            <Text style={st.heroTitle} accessibilityRole="header">Footprints of History</Text>
            <Text style={st.heroSlogan}>Authentic photographs, artifacts, manuscripts and maps behind the biblical story.</Text>
          </View>
        </View>
      </FadeIn>

      <Text style={st.sectionLabel}>Featured</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md, paddingBottom: space.xs }}>
        {featured.map((a, i) => (
          <FadeIn key={a.id} delay={i * 50} style={{ width: 220 }}>
            <FeaturedCard asset={a} onPress={() => setOpen(a)} />
          </FadeIn>
        ))}
      </ScrollView>

      <Text style={st.sectionLabel}>Browse by category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: space.lg, gap: space.xs }}>
        <Pill label={`All (${eligible.length})`} on={!category} onPress={() => setCategory(null)} />
        {CATEGORY_ORDER.filter((c) => counts[c] > 0).map((c) => (
          <Pill key={c} label={`${CATEGORY_LABEL[c]} (${counts[c]})`} icon={CATEGORY_ICON[c]} on={category === c} onPress={() => setCategory(category === c ? null : c)} />
        ))}
      </ScrollView>

      <Text style={st.sectionLabel}>Browse by region</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: space.lg, gap: space.xs }}>
        {regions.map(({ region: r, assets }) => (
          <Pill key={r} label={`${r} (${assets.length})`} icon="pin" on={region === r} onPress={() => setRegion(region === r ? null : r)} />
        ))}
      </ScrollView>

      <Text style={[st.sectionLabel, { marginBottom: 0 }]}>{showingAll ? 'All items' : `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`}</Text>
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <BackBar label="Discover" onPress={onBack} />
      {eligible.length === 0 ? (
        <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} testID="footprints-home">
          <StateCard icon="history" title="Nothing here yet" text="New historical material arrives with catalog updates." />
        </ScrollView>
      ) : (
        // A real windowed list (not every asset mapped into the tree up front): only the rows near the
        // viewport are rendered, which matters once sourcing grows this collection well past today's 70
        // assets toward the plan's 220-asset goal. `key={cols}` forces a clean remount when the column
        // count itself changes (FlatList's own requirement for changing numColumns at runtime).
        <FlatList
          key={cols}
          testID="footprints-home"
          data={filtered}
          numColumns={cols}
          keyExtractor={(a) => a.id}
          contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }}
          ListHeaderComponent={header}
          ListEmptyComponent={<StateCard icon="history" title="Nothing in this filter yet" text="Try a different category or region." />}
          ListFooterComponent={<Card style={{ marginTop: space.md }}><Text style={st.note}>{SOURCING_PROGRESS_NOTE}</Text></Card>}
          renderItem={({ item: a, index }) => (
            <View style={{ width: `${100 / cols}%`, padding: space.xs }}>
              {/* `k` ties the fade+rise to the current category/region filter (not just the item's own id),
                  so switching tabs restarts a staggered re-entrance of the newly-visible cards -- an
                  "elegant collection transition" instead of an instant re-render. */}
              <FadeIn k={`${category ?? 'all'}:${region ?? 'all'}:${a.id}`} delay={Math.min(index, 11) * 25}>
                <PressableScale onPress={() => setOpen(a)} accessibilityRole="button" accessibilityLabel={a.title} haptic={null}>
                  <AssetImage uri={listThumbnailUrl(a.originalAssetUrl)} alt={a.imageAlt} height={cols >= 3 ? 130 : 116} />
                  <View style={st.gridEyebrowRow}><Icon name={CATEGORY_ICON[a.category]} size={11} color={colors.textDim} /><Text style={st.gridEyebrow}>{CATEGORY_LABEL[a.category]}</Text></View>
                  <Text style={st.gridTitle} numberOfLines={2}>{a.title}</Text>
                </PressableScale>
              </FadeIn>
            </View>
          )}
        />
      )}

      <BottomSheet visible={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} tall>
        {open && <AssetDetail asset={open} onOpenScripture={(ref) => { setOpen(null); onOpenScripture?.(ref); }} onOpenJourney={onOpenJourney} />}
      </BottomSheet>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  hero: { height: 136, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.lg },
  heroInner: { flex: 1, padding: space.lg, justifyContent: 'center' },
  heroBadge: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  heroTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700' },
  heroSlogan: { color: colors.olive, fontFamily: serif, fontStyle: 'italic', fontSize: type.small, marginTop: 2 },
  sectionLabel: { color: colors.text, fontWeight: '700', fontSize: type.body, marginTop: space.lg, marginBottom: space.sm },
  featuredCard: { borderRadius: radius.lg, overflow: 'hidden' },
  featuredScrim: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '60%', backgroundColor: colors.scrim },
  featuredCaption: { position: 'absolute', left: space.sm, right: space.sm, bottom: space.sm },
  featuredBadge: { flexDirection: 'row', alignItems: 'center', gap: space.xs, alignSelf: 'flex-start', backgroundColor: colors.surface, borderRadius: radius.sm, paddingHorizontal: space.xs, paddingVertical: 2, marginBottom: space.xs },
  featuredBadgeText: { color: colors.gold, fontSize: type.caption, fontWeight: '700' },
  featuredTitle: { color: '#fff', fontWeight: '700', fontSize: type.small, lineHeight: 18 },
  gridEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.xs },
  gridEyebrow: { color: colors.textDim, fontSize: type.caption, textTransform: 'uppercase', letterSpacing: 0.5 },
  gridTitle: { color: colors.text, fontSize: type.small, fontWeight: '600', marginTop: 2 },
  note: { color: colors.textDim, fontSize: type.small, lineHeight: 19 },
}));
