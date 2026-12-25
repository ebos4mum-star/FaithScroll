import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { assetsForGeo } from '../geo/registry';
import { attributionLine } from '../footprints/rights';
import { AssetImage, AttributionLine } from '../footprints/AssetImage';
import { ClaimBlock } from '../feed/Publication';
import { colors, lazyStyles, space, type } from '../theme';
import { Pill } from '../ui/kit';
import type { HeritageSite } from './sites';

/** Reuses Phase 2's `assetsForGeo` reverse lookup (already production-eligible-filtered) -- the same
 * cross-feature link Footprints-of-History-in-a-heritage-sheet already uses (src/feed/Sheets.tsx), not a
 * new lookup built for this feature. */
function assetsFor(site: HeritageSite) {
  if (!site.relatedGeoId) return [];
  return assetsForGeo(site.relatedGeoId);
}

export function SiteDetail({ site, onOpenScripture }: { site: HeritageSite; onOpenScripture?: (reference: string) => void }) {
  const assets = assetsFor(site);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
      <Text style={st.era}>{site.era}</Text>
      <Text style={st.summary}>{site.summary}</Text>

      <View style={st.block}>
        <Text style={st.blockTitle}>What is documented</Text>
        <ClaimBlock claims={site.claims} />
      </View>

      {!!site.relatedScripture?.length && (
        <View style={st.block}>
          <Text style={st.blockTitle}>Related Scripture</Text>
          <View style={st.pillRow}>
            {site.relatedScripture.map((ref) => (
              <Pill key={ref} label={ref} icon="scripture" onPress={onOpenScripture ? () => onOpenScripture(ref) : undefined} />
            ))}
          </View>
        </View>
      )}

      {assets.length > 0 && (
        <View style={st.block}>
          <Text style={st.blockTitle}>Footprints of History</Text>
          {assets.map((a) => (
            <View key={a.id} style={st.assetCard}>
              <AssetImage uri={a.originalAssetUrl} alt={a.imageAlt} height={150} />
              <Text style={st.assetTitle}>{a.title}</Text>
              <AttributionLine text={attributionLine(a).text} />
            </View>
          ))}
        </View>
      )}

      {assets.length === 0 && (
        <Text style={st.note}>No authentic historical photograph is matched to this entry yet -- this is a
          text-first explanation, not delayed waiting for one.</Text>
      )}

      <Text style={st.disclaimer}>Educational text is original to FaithScroll and has not yet had expert
        historical or theological review. No claim here ranks one Christian tradition above another --
        each is described by what is documented or held as its own tradition.</Text>
    </ScrollView>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  era: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.xs },
  summary: { color: colors.textDim, fontSize: type.body, fontStyle: 'italic', marginBottom: space.md },
  block: { marginTop: space.lg },
  blockTitle: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.xs },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
  assetCard: { marginBottom: space.md },
  assetTitle: { color: colors.text, fontWeight: '600', fontSize: type.small, marginTop: space.xs },
  note: { color: colors.textDim, fontSize: type.small, marginTop: space.lg, fontStyle: 'italic' },
  disclaimer: { color: colors.textFaint, fontSize: type.caption, marginTop: space.lg, lineHeight: 16 },
}));
