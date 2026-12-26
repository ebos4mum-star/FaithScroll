import React, { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { HistoricalAsset } from '../types';
import { HISTORICAL_ASSETS } from '../data/historicalAssets';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { BackBar, BottomSheet, Card, Eyebrow, Pill, ScreenTitle, Section, StateCard } from '../ui/kit';
import { AssetImage, listThumbnailUrl } from './AssetImage';
import { AssetDetail } from './AssetDetail';
import { isProductionEligible } from './rights';
import { CATEGORY_LABEL, CATEGORY_ORDER, byRegion, countByCategory, type FootprintsCategory } from './categories';

const SOURCING_PROGRESS_NOTE =
  'This collection grows over time: new rights-cleared photographs, artifacts, manuscripts and maps are added ' +
  'incrementally. Every item shown has its own institution, attribution and license, checked individually.';

/**
 * Footprints of History -- landing page. Reached from Discover (not a new bottom tab, per the plan's own
 * "do not add a 4th tab" instruction). Shows a small rotating "featured" strip, category browsing, and
 * geographical browsing; tapping any item opens its full detail in a bottom sheet.
 *
 * Every asset rendered here is first filtered through `isProductionEligible` -- the one gate the whole
 * feature goes through before showing anything (see rights.ts for why this exists even though, today,
 * every sourced asset already passed its own rights check at sourcing time).
 */
export function FootprintsHome({ onBack, onOpenScripture }: { onBack: () => void; onOpenScripture?: (reference: string) => void }) {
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
      <ScreenTitle title="Footprints of History" subtitle="Authentic photographs, artifacts, manuscripts and maps behind the biblical story" />
      <Section title="Featured">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.md }}>
          {featured.map((a) => (
            <Pressable key={a.id} onPress={() => setOpen(a)} accessibilityRole="button" accessibilityLabel={a.title} style={{ width: 200 }}>
              <AssetImage uri={listThumbnailUrl(a.originalAssetUrl)} alt={a.imageAlt} height={130} />
              <Text style={st.featuredTitle} numberOfLines={2}>{a.title}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </Section>

      <Section title="Browse by category">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: space.lg }}>
          <Pill label={`All (${eligible.length})`} on={!category} onPress={() => setCategory(null)} />
          {CATEGORY_ORDER.filter((c) => counts[c] > 0).map((c) => (
            <Pill key={c} label={`${CATEGORY_LABEL[c]} (${counts[c]})`} on={category === c} onPress={() => setCategory(category === c ? null : c)} />
          ))}
        </ScrollView>
      </Section>

      <Section title="Browse by region">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: space.lg }}>
          {regions.map(({ region: r, assets }) => (
            <Pill key={r} label={`${r} (${assets.length})`} on={region === r} onPress={() => setRegion(region === r ? null : r)} />
          ))}
        </ScrollView>
      </Section>

      <Section title={showingAll ? 'All items' : `${filtered.length} ${filtered.length === 1 ? 'item' : 'items'}`}>
        <></>
      </Section>
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <BackBar label="Discover" onPress={onBack} />
      {eligible.length === 0 ? (
        <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} testID="footprints-home">
          <ScreenTitle title="Footprints of History" subtitle="Authentic photographs, artifacts, manuscripts and maps behind the biblical story" />
          <StateCard icon="history" title="Nothing here yet" text="New historical material arrives with catalog updates." />
        </ScrollView>
      ) : (
        // A real windowed list (not every asset mapped into the tree up front): only the rows near the
        // viewport are rendered, which matters once sourcing grows this collection well past today's 60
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
          renderItem={({ item: a }) => (
            <View style={{ width: `${100 / cols}%`, padding: space.xs }}>
              <Pressable onPress={() => setOpen(a)} accessibilityRole="button" accessibilityLabel={a.title}>
                <AssetImage uri={listThumbnailUrl(a.originalAssetUrl)} alt={a.imageAlt} height={cols >= 3 ? 130 : 116} />
                <Eyebrow tone="dim">{CATEGORY_LABEL[a.category]}</Eyebrow>
                <Text style={st.gridTitle} numberOfLines={2}>{a.title}</Text>
              </Pressable>
            </View>
          )}
        />
      )}

      <BottomSheet visible={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} tall>
        {open && <AssetDetail asset={open} onOpenScripture={(ref) => { setOpen(null); onOpenScripture?.(ref); }} />}
      </BottomSheet>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  gridTitle: { color: colors.text, fontSize: type.small, fontWeight: '600', marginTop: 2 },
  featuredTitle: { color: colors.text, fontSize: type.small, fontWeight: '600', marginTop: space.xs },
  note: { color: colors.textDim, fontSize: type.small, lineHeight: 19 },
}));
