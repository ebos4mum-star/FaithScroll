import React, { useEffect, useRef } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { assetsForGeo } from '../geo/registry';
import { attributionLine } from '../footprints/rights';
import { AssetImage, AttributionLine, listThumbnailUrl } from '../footprints/AssetImage';
import { ClaimBlock } from '../feed/Publication';
import { colors, lazyStyles, space, type } from '../theme';
import { Pill } from '../ui/kit';
import { FadeIn, useReducedMotion } from '../ui/motion';
import type { HeritageSite } from './sites';

/** A slightly stronger entrance than the shared `FadeIn` (which only fades+rises) -- scale is added so a
 * site's own hero photograph visibly expands into place rather than merely fading in, satisfying batch 6's
 * "smooth image expansion" for Christianity Around the World's own detail view. Skipped under Reduce Motion. */
function ImageReveal({ children }: { children: React.ReactNode }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(1); return; }
    Animated.timing(v, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [reduced, v]);
  return <Animated.View style={{ opacity: v, transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>{children}</Animated.View>;
}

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
      {assets[0] && (
        <>
          <Text style={st.heroLabel}>Footprints of History</Text>
          <ImageReveal key={site.id}>
            <View style={st.heroCard}>
              <AssetImage uri={assets[0].originalAssetUrl} alt={assets[0].imageAlt} height={160} />
              <Text style={st.assetTitle}>{assets[0].title}</Text>
              <AttributionLine text={attributionLine(assets[0]).text} />
            </View>
          </ImageReveal>
        </>
      )}
      <FadeIn k={site.id}>
      <Text style={st.era}>{site.era}</Text>
      <Text style={st.summary}>{site.summary}</Text>
      </FadeIn>

      <FadeIn k={site.id} delay={40}>
      <View style={st.block}>
        <Text style={st.blockTitle}>What is documented</Text>
        <ClaimBlock claims={site.claims} />
      </View>
      </FadeIn>

      {!!site.relatedScripture?.length && (
        <FadeIn k={site.id} delay={80}>
        <View style={st.block}>
          <Text style={st.blockTitle}>Related Scripture</Text>
          <View style={st.pillRow}>
            {site.relatedScripture.map((ref) => (
              <Pill key={ref} label={ref} icon="scripture" onPress={onOpenScripture ? () => onOpenScripture(ref) : undefined} />
            ))}
          </View>
        </View>
        </FadeIn>
      )}

      {assets.length > 1 && (
        <FadeIn k={site.id} delay={120}>
        <View style={st.block}>
          {assets.slice(1).map((a) => (
            <View key={a.id} style={st.assetCard}>
              {/* A small gallery card (150px), not the hero asset above it: the lighter institutional
                  derivative (same helper FootprintsHome's grid already uses) is plenty of resolution here
                  and avoids pulling the full original image over the network for a thumbnail-sized card. */}
              <AssetImage uri={listThumbnailUrl(a.originalAssetUrl)} alt={a.imageAlt} height={150} />
              <Text style={st.assetTitle}>{a.title}</Text>
              <AttributionLine text={attributionLine(a).text} />
            </View>
          ))}
        </View>
        </FadeIn>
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
  heroLabel: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', marginBottom: space.xs },
  heroCard: { marginBottom: space.lg },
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
