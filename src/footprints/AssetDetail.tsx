import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { HistoricalAsset } from '../types';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { Eyebrow, Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { AssetImage, AttributionLine } from './AssetImage';
import { ZoomViewer } from './ZoomViewer';
import { attributionLine } from './rights';
import { resolveRelatedLocation } from './relatedLocation';
import { CATEGORY_LABEL } from './categories';

/**
 * Full detail view for one historical asset: image (tap for full-screen pinch-zoom), dates/location/
 * institution, the required attribution line, why it matters to the biblical story, related Scripture,
 * and a related-location chip -- shown only when `resolveRelatedLocation` actually resolves one (see that
 * module's own comment for why a `dev-*` id never reaches this screen).
 */
export function AssetDetail({ asset, onOpenScripture, onOpenJourney }: { asset: HistoricalAsset; onOpenScripture?: (reference: string) => void; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const [zoom, setZoom] = useState(false);
  const attr = attributionLine(asset);
  const location = resolveRelatedLocation(asset.relatedLocationIds);
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }} keyboardShouldPersistTaps="handled">
      <Pressable onPress={() => setZoom(true)} accessibilityRole="button" accessibilityLabel={`View ${asset.title} full-screen`}>
        <AssetImage uri={asset.originalAssetUrl} alt={asset.imageAlt} height={260} />
      </Pressable>
      <AttributionLine text={attr.text} onPress={() => Linking.openURL(attr.href).catch(() => {})} />

      <Eyebrow>{CATEGORY_LABEL[asset.category]}{asset.period ? ` · ${asset.period}` : ''}</Eyebrow>
      <Text style={st.title} accessibilityRole="header">{asset.title}</Text>
      {(asset.modernLocation || asset.ancientRegion) && (
        <Text style={st.meta}>{[asset.ancientRegion, asset.modernLocation].filter(Boolean).join(' · ')}</Text>
      )}

      <Text style={st.body}>{asset.description}</Text>

      <View style={st.block}>
        <Text style={st.blockTitle}>Why this matters</Text>
        <Text style={st.body}>{asset.relevance}</Text>
      </View>

      {asset.uncertainties && (
        <View style={st.block}>
          <Text style={st.blockTitle}>What's uncertain</Text>
          <Text style={st.body}>{asset.uncertainties}</Text>
        </View>
      )}

      {!!asset.relatedScripture?.length && (
        <View style={st.block}>
          <Text style={st.blockTitle}>Related Scripture</Text>
          <View style={st.pillRow}>
            {asset.relatedScripture.map((ref) => (
              <Pill key={ref} label={ref} icon="scripture" onPress={onOpenScripture ? () => onOpenScripture(ref) : undefined} />
            ))}
          </View>
        </View>
      )}

      {location && (
        <View style={st.block}>
          <Text style={st.blockTitle}>Related location</Text>
          <Pressable
            onPress={onOpenJourney && location.kind === 'pack' ? () => onOpenJourney(location.id) : undefined}
            disabled={!onOpenJourney || location.kind !== 'pack'}
            accessibilityRole="button"
            accessibilityLabel={`${location.name}, ${location.region}`}
            style={st.locationRow}
          >
            <Icon name="pin" size={16} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <Text style={st.locationName}>{location.name}</Text>
              <Text style={st.locationMeta}>{location.region}{location.kind === 'place' ? ' · ' + location.modernSetting : ''}</Text>
            </View>
            {onOpenJourney && location.kind === 'pack' && <Icon name="next" size={16} color={colors.textDim} />}
          </Pressable>
        </View>
      )}

      <View style={st.block}>
        <Text style={st.blockTitle}>Source</Text>
        <Text style={st.body}>{asset.institution}{asset.accessionId ? ` · ${asset.accessionId}` : ''}</Text>
        <Pressable onPress={() => Linking.openURL(asset.collectionUrl).catch(() => {})} accessibilityRole="link" accessibilityLabel={`Open ${asset.institution}'s collection page for this item`} style={st.linkRow}>
          <Text style={st.link}>View on {asset.institution}</Text>
          <Icon name="external" size={13} color={colors.gold} />
        </Pressable>
      </View>

      <ZoomViewer visible={zoom} uri={asset.originalAssetUrl} alt={asset.imageAlt} attribution={attr.text} onClose={() => setZoom(false)} />
    </ScrollView>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  title: { color: colors.text, fontSize: type.title, fontWeight: '700', marginTop: space.sm },
  meta: { color: colors.textDim, fontSize: type.small, marginTop: 2 },
  body: { color: colors.text, fontSize: type.body, lineHeight: 22, marginTop: space.sm },
  block: { marginTop: space.lg },
  blockTitle: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.xs },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.surfaceHi, borderRadius: radius.md, padding: space.md, minHeight: 48 },
  locationName: { color: colors.text, fontWeight: '700', fontSize: type.body },
  locationMeta: { color: colors.textDim, fontSize: type.small },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.sm, minHeight: 32 },
  link: { color: colors.gold, fontWeight: '600', fontSize: type.small },
}));
