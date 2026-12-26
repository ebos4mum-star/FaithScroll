import React, { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { HistoricalAsset } from '../types';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { FadeIn, PressableScale, useReducedMotion } from '../ui/motion';
import { AssetImage, AttributionLine } from './AssetImage';
import { ZoomViewer } from './ZoomViewer';
import { attributionLine } from './rights';
import { resolveRelatedLocation } from './relatedLocation';
import { CATEGORY_ICON, CATEGORY_LABEL } from './categories';
import { journeysForGeo } from '../geo/registry';

/**
 * Full detail view for one historical asset: image (tap for full-screen pinch-zoom), dates/location/
 * institution, the required attribution line, why it matters to the biblical story, related Scripture,
 * a related-location chip and the journeys that stop there -- each shown only when it actually resolves to
 * something real (`resolveRelatedLocation`/`journeysForGeo`, both reading the one shared, production-safe
 * `src/geo/registry.ts`; see that module's own comment for why a `dev-*` id never reaches this screen).
 */
export function AssetDetail({ asset, onOpenScripture, onOpenJourney }: { asset: HistoricalAsset; onOpenScripture?: (reference: string) => void; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const [zoom, setZoom] = useState(false);
  const attr = attributionLine(asset);
  const location = resolveRelatedLocation(asset.relatedLocationIds);
  const journeys = location?.kind === 'pack' ? journeysForGeo(location.id) : [];

  // "Smooth image-to-detail expansion": the image scales up from a slightly-smaller rest state as this
  // detail view opens (paired with the sheet's own entrance), reading as the tapped card expanding into
  // full detail rather than an abrupt swap. `asset.id` in the deps restarts it per asset, matching this
  // screen's own `FadeIn k={asset.id}` convention below. Instant (no scale-up) under Reduce Motion.
  const reduced = useReducedMotion();
  const expand = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { expand.setValue(1); return; }
    expand.setValue(0);
    const a = Animated.spring(expand, { toValue: 1, friction: 9, tension: 70, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [asset.id, reduced, expand]);
  const imageScale = expand.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });

  return (
    <FadeIn k={asset.id}>
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }} keyboardShouldPersistTaps="handled">
      <Animated.View style={{ opacity: expand, transform: [{ scale: imageScale }] }}>
        <Pressable onPress={() => setZoom(true)} accessibilityRole="button" accessibilityLabel={`View ${asset.title} full-screen`} style={st.imageWrap}>
          <AssetImage uri={asset.originalAssetUrl} alt={asset.imageAlt} height={260} />
          <View style={st.expandBadge} pointerEvents="none"><Icon name="expand" size={14} color="#fff" /></View>
        </Pressable>
        <AttributionLine text={attr.text} onPress={() => Linking.openURL(attr.href).catch(() => {})} />
      </Animated.View>

      {/* Layered museum-style reveal: image+attribution above arrive first (the expansion itself), this
          identity block settles in just after, then the body -- a quick, tasteful stagger, not a dramatic
          effect. */}
      <FadeIn k={asset.id} delay={90} duration={260} rise={10}>
        <View style={st.eyebrowRow}>
          <Icon name={CATEGORY_ICON[asset.category]} size={13} color={colors.gold} />
          <Text style={st.eyebrow}>{CATEGORY_LABEL[asset.category]}{asset.period ? ` · ${asset.period}` : ''}</Text>
        </View>
        <Text style={st.title} accessibilityRole="header">{asset.title}</Text>
        {(asset.modernLocation || asset.ancientRegion) && (
          <Text style={st.meta}>{[asset.ancientRegion, asset.modernLocation].filter(Boolean).join(' · ')}</Text>
        )}
      </FadeIn>

      <FadeIn k={asset.id} delay={150} duration={260} rise={10}>
        <Text style={st.body}>{asset.description}</Text>
      </FadeIn>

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
          <PressableScale
            onPress={onOpenJourney && location.kind === 'pack' ? () => onOpenJourney(location.id) : undefined}
            disabled={!onOpenJourney || location.kind !== 'pack'}
            accessibilityRole="button"
            accessibilityLabel={`${location.name}, ${location.region}`}
            style={st.locationRow}
            haptic={null}
          >
            <Icon name="pin" size={16} color={colors.gold} />
            <View style={{ flex: 1 }}>
              <Text style={st.locationName}>{location.name}</Text>
              <Text style={st.locationMeta}>{location.region}{location.kind === 'place' ? ' · ' + location.modernSetting : ''}</Text>
            </View>
            {onOpenJourney && location.kind === 'pack' && <Icon name="next" size={16} color={colors.textDim} />}
          </PressableScale>
        </View>
      )}

      {journeys.length > 0 && (
        <View style={st.block}>
          <Text style={st.blockTitle}>Related journeys</Text>
          {journeys.map((j) => (
            <PressableScale
              key={j.id}
              onPress={onOpenJourney ? () => onOpenJourney(j.id) : undefined}
              disabled={!onOpenJourney}
              accessibilityRole="button"
              accessibilityLabel={`Open ${j.title}`}
              style={st.locationRow}
              haptic={null}
            >
              <Icon name="footprints" size={16} color={colors.gold} />
              <View style={{ flex: 1 }}>
                <Text style={st.locationName}>{j.title}</Text>
              </View>
              {onOpenJourney && <Icon name="next" size={16} color={colors.textDim} />}
            </PressableScale>
          ))}
        </View>
      )}

      <View style={st.block}>
        <Text style={st.blockTitle}>Source</Text>
        <Text style={st.body}>{asset.institution}{asset.accessionId ? ` · ${asset.accessionId}` : ''}</Text>
        <PressableScale onPress={() => Linking.openURL(asset.collectionUrl).catch(() => {})} accessibilityRole="link" accessibilityLabel={`Open ${asset.institution}'s collection page for this item`} style={st.linkRow} haptic={null}>
          <Text style={st.link}>View on {asset.institution}</Text>
          <Icon name="external" size={13} color={colors.gold} />
        </PressableScale>
      </View>

      <ZoomViewer visible={zoom} uri={asset.originalAssetUrl} alt={asset.imageAlt} attribution={attr.text} onClose={() => setZoom(false)} />
    </ScrollView>
    </FadeIn>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  imageWrap: { position: 'relative' },
  expandBadge: { position: 'absolute', right: space.sm, bottom: space.sm, width: 28, height: 28, borderRadius: radius.pill, backgroundColor: 'rgba(0,0,0,0.45)', alignItems: 'center', justifyContent: 'center' },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.md },
  eyebrow: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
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
