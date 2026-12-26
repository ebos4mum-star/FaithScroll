import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { BottomSheet, Empty, Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { FadeIn, PressableScale } from '../ui/motion';
import { BibleMap, CERTAINTY_COLOR, CERTAINTY_ICON, CERTAINTY_LABEL, MapLegend } from './Map';
import { allGeoNodes, assetsForGeo, journeysForGeo, mappableGeoNodes, topicsForGeo, type GeoNode } from './registry';
import { ClaimBlock, Para, PrayerBlock, PubSection, ScriptureEntry } from '../feed/Publication';
import { AssetDetail } from '../footprints/AssetDetail';
import { TopicDetail } from '../life/TopicDetail';
import type { HistoricalAsset } from '../types';
import type { LifeTopic } from '../life/topics';

/**
 * Interactive Bible Geography (docs/32): a schematic position map of every place this app has verified
 * geography for, each pin opening a detail view with that place's Scripture, history, related Footprints
 * of History assets, Life in Bible Times topics and Walk Through the Bible journeys -- connecting those
 * four features through the one shared `src/geo/registry.ts` this screen is also a browsable front end for.
 * Reached from Discover, like Footprints/Life/Heritage -- no new bottom tab.
 */
export function GeoMapScreen({ onBack, onOpenScripture, onOpenJourney }: { onBack: () => void; onOpenScripture?: (reference: string) => void; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const { width: winWidth } = useWindowDimensions();
  const [selected, setSelected] = useState<GeoNode | null>(null);
  const [listView, setListView] = useState(false);
  const nodes = mappableGeoNodes();
  const mapWidth = Math.min(winWidth - space.lg * 2, 700);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }}>
        <Pressable onPress={onBack} accessibilityRole="button" accessibilityLabel="Back" style={st.backRow}>
          <Icon name="back" size={18} color={colors.text} /><Text style={st.backText}>Discover</Text>
        </Pressable>
        <FadeIn style={st.hero}>
          <View style={{ flex: 1 }}>
            <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} pointerEvents="none">
              <Defs>
                <LinearGradient id="geoHero" x1="0" y1="0" x2="1" y2="1">
                  <Stop offset="0" stopColor={colors.bannerBg} stopOpacity={1} />
                  <Stop offset="1" stopColor={colors.oliveSoft} stopOpacity={1} />
                </LinearGradient>
              </Defs>
              <Rect x={0} y={0} width="100%" height="100%" fill="url(#geoHero)" />
            </Svg>
            <View style={st.heroInner}>
              <View style={st.heroBadge}><Icon name="discover" size={20} color={colors.gold} /></View>
              <Text style={st.heroTitle} accessibilityRole="header">Interactive Bible Geography</Text>
              <Text style={st.heroSlogan}>The world behind Scripture, real place by real place.</Text>
            </View>
          </View>
        </FadeIn>
        <FadeIn delay={40}>
          <Text style={st.lede}>
            {nodes.length} real places, positioned by their verified coordinates. Confirmed, traditional,
            approximate and disputed sites are shown in different colors below -- this is a schematic position
            plot, not a precise tile map, and no map service or network connection is required. Scripture-only
            events with no real-world site (no coordinates to plot honestly) are not pinned here -- find those
            in Walk Through the Bible instead.
          </Text>
        </FadeIn>
        <FadeIn delay={70} style={st.toggleRow}>
          <Pill label="Map" on={!listView} onPress={() => setListView(false)} />
          <Pill label="List" on={listView} onPress={() => setListView(true)} />
        </FadeIn>
        {!listView && nodes.length > 0 && (
          <FadeIn k="map" delay={90}>
            <BibleMap nodes={nodes} onSelect={setSelected} width={mapWidth} />
            <MapLegend />
          </FadeIn>
        )}
        {listView && (
          <View style={{ marginTop: space.sm }}>
            {allGeoNodes()
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((n, i) => (
                <FadeIn key={n.id} delay={Math.min(i, 14) * 20}>
                  <PressableScale onPress={() => setSelected(n)} accessibilityRole="button" accessibilityLabel={`Open ${n.name}`} style={st.listRow} haptic={null}>
                    <Icon name={CERTAINTY_ICON[n.certainty]} size={16} color={CERTAINTY_COLOR[n.certainty]} />
                    <View style={{ flex: 1 }}>
                      <Text style={st.listName}>{n.name}</Text>
                      <Text style={st.listMeta}>{n.modernSetting} · {CERTAINTY_LABEL[n.certainty]}</Text>
                    </View>
                    <Icon name="next" size={16} color={colors.textFaint} />
                  </PressableScale>
                </FadeIn>
              ))}
          </View>
        )}
        {nodes.length === 0 && <Empty text="No geographical records are available yet." />}
      </ScrollView>
      <BottomSheet visible={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ''} subtitle={selected?.modernSetting} tall>
        {selected && <GeoPlaceDetail node={selected} onOpenScripture={onOpenScripture} onOpenJourney={onOpenJourney} />}
      </BottomSheet>
    </View>
  );
}

function GeoPlaceDetail({ node, onOpenScripture, onOpenJourney }: { node: GeoNode; onOpenScripture?: (reference: string) => void; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  const [openAsset, setOpenAsset] = useState<HistoricalAsset | null>(null);
  const [openTopic, setOpenTopic] = useState<LifeTopic | null>(null);
  const assets = assetsForGeo(node.id);
  const topics = topicsForGeo(node.id);
  const journeys = journeysForGeo(node.id);
  const pack = node.pack;
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
      <FadeIn k={node.id}>
        <View style={st.certaintyBadge}>
          <Icon name={CERTAINTY_ICON[node.certainty]} size={14} color={CERTAINTY_COLOR[node.certainty]} />
          <Text style={[st.certaintyBadgeText, { color: CERTAINTY_COLOR[node.certainty] }]}>{CERTAINTY_LABEL[node.certainty]}</Text>
        </View>
        {node.coordinates && <Text style={st.coords}>{node.coordinates.lat.toFixed(4)}, {node.coordinates.lng.toFixed(4)}</Text>}
        {pack?.scripture?.length ? (
          <PubSection title="Scripture" first>
            {pack.scripture.map((r) => <ScriptureEntry key={r.reference} reference={r.reference} summary={r.summary} passage={r.passage} />)}
          </PubSection>
        ) : null}
        {pack?.historicalContext?.length ? <PubSection title="Historical context"><ClaimBlock claims={pack.historicalContext} /></PubSection> : null}
        {pack?.reflection ? <PubSection title="Reflect"><Para italic>{pack.reflection}</Para></PubSection> : null}
        {assets.length > 0 && (
          <PubSection title="Footprints of History here">
            {assets.map((a) => (
              <PressableScale key={a.id} onPress={() => setOpenAsset(a)} accessibilityRole="button" accessibilityLabel={`Open historical asset: ${a.title}`} style={st.crossLinkRow} haptic={null}>
                <Icon name="pin" size={14} color={colors.gold} /><Text style={st.crossLinkText}>{a.title}</Text>
              </PressableScale>
            ))}
          </PubSection>
        )}
        {topics.length > 0 && (
          <PubSection title="Life in Bible Times here">
            {topics.map((t) => (
              <PressableScale key={t.id} onPress={() => setOpenTopic(t)} accessibilityRole="button" accessibilityLabel={`Open Life in Bible Times topic: ${t.title}`} style={st.crossLinkRow} haptic={null}>
                <Icon name={t.icon} size={14} color={colors.gold} /><Text style={st.crossLinkText}>{t.title}</Text>
              </PressableScale>
            ))}
          </PubSection>
        )}
        {journeys.length > 0 && (
          <PubSection title="Walk Through the Bible"><Text style={st.crossLinkText}>Visited in: {journeys.map((j) => j.title).join(', ')}.</Text></PubSection>
        )}
        {pack?.prayer && <PrayerBlock title={`A prayer for ${pack.name}`} text={pack.prayer} anchors={pack.prayerAnchors} />}
        {!pack && (
          <PubSection title="About this place" first={!pack}>
            <Para>This place has verified geography and real cross-links above, but no full narrative pack (Scripture retelling, prayer) of its own yet.</Para>
          </PubSection>
        )}
      </FadeIn>
      <BottomSheet visible={!!openAsset} onClose={() => setOpenAsset(null)} title={openAsset?.title ?? ''} tall>
        {openAsset && <AssetDetail asset={openAsset} onOpenScripture={onOpenScripture} onOpenJourney={onOpenJourney} />}
      </BottomSheet>
      <BottomSheet visible={!!openTopic} onClose={() => setOpenTopic(null)} title={openTopic?.title ?? ''} tall>
        {openTopic && <TopicDetail topic={openTopic} onOpenScripture={onOpenScripture} />}
      </BottomSheet>
    </ScrollView>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  backRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginBottom: space.sm },
  backText: { color: colors.text, fontSize: type.body },
  hero: { height: 128, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.lg },
  heroInner: { flex: 1, padding: space.lg, justifyContent: 'center' },
  heroBadge: { width: 40, height: 40, borderRadius: radius.pill, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', marginBottom: space.sm },
  heroTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700' },
  heroSlogan: { color: colors.olive, fontFamily: serif, fontStyle: 'italic', fontSize: type.small, marginTop: 2 },
  lede: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginBottom: space.md },
  toggleRow: { flexDirection: 'row', gap: space.sm, marginBottom: space.md },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  listName: { color: colors.text, fontSize: type.body, fontWeight: '600' },
  listMeta: { color: colors.textDim, fontSize: type.caption },
  certaintyBadge: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginBottom: space.xs },
  certaintyBadgeText: { fontWeight: '700', fontSize: type.small },
  coords: { color: colors.textFaint, fontSize: type.caption, marginBottom: space.md },
  crossLinkRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.xs },
  crossLinkText: { color: colors.text, fontSize: type.small, textDecorationLine: 'underline' },
}));
