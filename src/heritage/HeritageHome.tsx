import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { BackBar, BottomSheet, Pill, ScreenTitle, Section } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { HERITAGE_REGIONS, type HeritageRegionId } from './regions';
import { HERITAGE_SITES, type HeritageSite } from './sites';
import { SiteDetail } from './SiteDetail';

const SOURCING_NOTE =
  'This collection grows over time, like Footprints of History. Some entries already have a matched, ' +
  'rights-cleared photograph; others are text-first for now, honestly, rather than delayed waiting for one.';

/** Christianity Around the World (docs/32 Phase 5): browse Christian heritage by world region, reached from
 * Discover like Footprints of History and Life in Bible Times -- no new bottom tab, same pattern. */
export function HeritageHome({ onBack, onOpenScripture }: { onBack: () => void; onOpenScripture?: (reference: string) => void }) {
  const [region, setRegion] = useState<HeritageRegionId | null>(null);
  const [open, setOpen] = useState<HeritageSite | null>(null);

  const counts = useMemo(() => {
    const c: Record<HeritageRegionId, number> = { 'middle-east': 0, europe: 0, africa: 0, asia: 0, americas: 0 };
    for (const s of HERITAGE_SITES) c[s.region]++;
    return c;
  }, []);
  const filtered = useMemo(() => (region ? HERITAGE_SITES.filter((s) => s.region === region) : HERITAGE_SITES), [region]);

  return (
    <View style={{ flex: 1 }}>
      <BackBar label="Discover" onPress={onBack} />
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} testID="heritage-home">
        <ScreenTitle title="Christianity Around the World" subtitle="How the church spread, region by region, from the first century to today" />

        <Section title="Browse by region">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: space.lg }}>
            <Pill label={`All (${HERITAGE_SITES.length})`} on={!region} onPress={() => setRegion(null)} />
            {HERITAGE_REGIONS.map((r) => (
              <Pill key={r.id} label={`${r.name} (${counts[r.id]})`} on={region === r.id} onPress={() => setRegion(region === r.id ? null : r.id)} />
            ))}
          </ScrollView>
        </Section>

        {!region && (
          <Section title="Regions">
            <View style={st.grid}>
              {HERITAGE_REGIONS.map((r) => (
                <Pressable key={r.id} onPress={() => setRegion(r.id)} accessibilityRole="button" accessibilityLabel={r.name} style={st.regionCard}>
                  <View style={st.iconWrap}><Icon name="globe" size={22} color={colors.gold} /></View>
                  <Text style={st.regionTitle}>{r.name}</Text>
                  <Text style={st.regionSummary} numberOfLines={3}>{r.summary}</Text>
                </Pressable>
              ))}
            </View>
          </Section>
        )}

        <Section title={region ? `${HERITAGE_REGIONS.find((r) => r.id === region)?.name} (${filtered.length})` : `All entries (${filtered.length})`}>
          {filtered.map((s) => (
            <Pressable key={s.id} onPress={() => setOpen(s)} accessibilityRole="button" accessibilityLabel={s.title} style={st.row}>
              <Icon name="heritage" size={18} color={colors.gold} />
              <View style={{ flex: 1, marginLeft: space.sm }}>
                <Text style={st.rowTitle}>{s.title}</Text>
                <Text style={st.rowMeta}>{s.era}</Text>
              </View>
              <Icon name="next" size={16} color={colors.textDim} />
            </Pressable>
          ))}
        </Section>

        <Text style={st.note}>{SOURCING_NOTE}</Text>
      </ScrollView>

      <BottomSheet visible={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} tall>
        {open && <SiteDetail site={open} onOpenScripture={(ref) => { setOpen(null); onOpenScripture?.(ref); }} />}
      </BottomSheet>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  regionCard: { width: '50%', padding: space.xs },
  iconWrap: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  regionTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  regionSummary: { color: colors.textDim, fontSize: type.small, marginTop: 2, lineHeight: 17 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  rowTitle: { color: colors.text, fontWeight: '600', fontSize: type.body },
  rowMeta: { color: colors.textDim, fontSize: type.small, marginTop: 2 },
  note: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginTop: space.lg },
}));
