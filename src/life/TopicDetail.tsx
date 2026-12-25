import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { HistoricalAsset } from '../types';
import { HISTORICAL_ASSETS } from '../data/historicalAssets';
import { isProductionEligible, attributionLine } from '../footprints/rights';
import { AssetImage, AttributionLine } from '../footprints/AssetImage';
import { colors, lazyStyles, space, type } from '../theme';
import { Pill } from '../ui/kit';
import type { LifeTopic } from './topics';

function assetsFor(topic: LifeTopic): HistoricalAsset[] {
  if (!topic.relatedHistoricalAssetIds?.length) return [];
  const byId = new Map(HISTORICAL_ASSETS.map((a) => [a.id, a]));
  return topic.relatedHistoricalAssetIds.map((id) => byId.get(id)).filter((a): a is HistoricalAsset => !!a && isProductionEligible(a));
}

export function TopicDetail({ topic, onOpenScripture }: { topic: LifeTopic; onOpenScripture?: (reference: string) => void }) {
  const assets = assetsFor(topic);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
      <Text style={st.summary}>{topic.summary}</Text>
      {topic.body.map((para, i) => <Text key={i} style={st.para}>{para}</Text>)}

      {!!topic.relatedScripture.length && (
        <View style={st.block}>
          <Text style={st.blockTitle}>Related Scripture</Text>
          <View style={st.pillRow}>
            {topic.relatedScripture.map((ref) => (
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
        <Text style={st.note}>No authentic historical photograph is matched to this topic yet -- this is a
          text-first explanation, not delayed waiting for one.</Text>
      )}

      <Text style={st.disclaimer}>Educational text is original to FaithScroll and has not yet had expert historical or theological review.</Text>
    </ScrollView>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  summary: { color: colors.textDim, fontSize: type.body, fontStyle: 'italic', marginBottom: space.md },
  para: { color: colors.text, fontSize: type.body, lineHeight: 23, marginBottom: space.md },
  block: { marginTop: space.lg },
  blockTitle: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.xs },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
  assetCard: { marginBottom: space.md },
  assetTitle: { color: colors.text, fontWeight: '600', fontSize: type.small, marginTop: space.xs },
  note: { color: colors.textDim, fontSize: type.small, marginTop: space.lg, fontStyle: 'italic' },
  disclaimer: { color: colors.textFaint, fontSize: type.caption, marginTop: space.lg, lineHeight: 16 },
}));
