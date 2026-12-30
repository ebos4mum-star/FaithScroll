import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { HistoricalAsset } from '../types';
import { HISTORICAL_ASSETS } from '../data/historicalAssets';
import { isProductionEligible, attributionLine } from '../footprints/rights';
import { AssetImage, AttributionLine, listThumbnailUrl } from '../footprints/AssetImage';
import { CATEGORY_ICON } from '../footprints/categories';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { FadeIn } from '../ui/motion';
import type { LifeTopic } from './topics';
import { CultureBand } from './world/CultureScene';

function assetsFor(topic: LifeTopic): HistoricalAsset[] {
  if (!topic.relatedHistoricalAssetIds?.length) return [];
  const byId = new Map(HISTORICAL_ASSETS.map((a) => [a.id, a]));
  return topic.relatedHistoricalAssetIds.map((id) => byId.get(id)).filter((a): a is HistoricalAsset => !!a && isProductionEligible(a));
}

export function TopicDetail({ topic, onOpenScripture }: { topic: LifeTopic; onOpenScripture?: (reference: string) => void }) {
  const assets = assetsFor(topic);
  return (
    <FadeIn k={topic.id}>
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
      {/* Coordinated topic-opening transition: the icon settles first, the italic summary just after --
          a quick, layered reveal. The body paragraphs below are left to the outer `FadeIn` only (no extra
          per-paragraph motion), so once the reading content is on screen it stays still. */}
      <View style={st.band}><CultureBand /></View>
      <FadeIn k={topic.id} duration={240}>
        <View style={st.header}>
          <View style={st.iconWrap}><Icon name={topic.icon} size={22} color={colors.gold} /></View>
        </View>
      </FadeIn>
      <FadeIn k={topic.id} delay={70} duration={240} rise={8}>
        <Text style={st.summary}>{topic.summary}</Text>
      </FadeIn>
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
          {assets.map((a, i) => (
            <FadeIn key={a.id} delay={i * 40} style={st.assetCard}>
              {/* Same thumbnail-derivative helper FootprintsHome's grid uses: this is a 150px stacked card,
                  not a full-resolution detail view, so the institution's lighter derivative is enough. */}
              <AssetImage uri={listThumbnailUrl(a.originalAssetUrl)} alt={a.imageAlt} height={150} />
              <View style={st.assetEyebrowRow}><Icon name={CATEGORY_ICON[a.category]} size={11} color={colors.textDim} /><Text style={st.assetTitle}>{a.title}</Text></View>
              <AttributionLine text={attributionLine(a).text} />
            </FadeIn>
          ))}
        </View>
      )}

      {assets.length === 0 && (
        <Text style={st.note}>No authentic historical photograph is matched to this topic yet -- this is a
          text-first explanation, not delayed waiting for one.</Text>
      )}

      <Text style={st.disclaimer}>Educational text is original to FaithScroll and has not yet had expert historical or theological review.</Text>
    </ScrollView>
    </FadeIn>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  band: { borderRadius: radius.md, overflow: 'hidden', marginBottom: space.sm },
  header: { flexDirection: 'row', marginBottom: space.sm },
  iconWrap: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  summary: { color: colors.textDim, fontSize: type.body, fontStyle: 'italic', marginBottom: space.md },
  para: { color: colors.text, fontSize: type.body, lineHeight: 23, marginBottom: space.md },
  block: { marginTop: space.lg },
  blockTitle: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.xs },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
  assetCard: { marginBottom: space.md },
  assetEyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.xs },
  assetTitle: { color: colors.text, fontWeight: '600', fontSize: type.small },
  note: { color: colors.textDim, fontSize: type.small, marginTop: space.lg, fontStyle: 'italic' },
  disclaimer: { color: colors.textFaint, fontSize: type.caption, marginTop: space.lg, lineHeight: 16 },
}));
