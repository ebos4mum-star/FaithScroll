import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { BottomSheet, Button, Empty, Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, space, type } from '../theme';
import { BibleMap, CERTAINTY_LABEL, MapLegend } from './Map';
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
export function GeoMapScreen({ onBack, onOpenScripture }: { onBack: () => void; onOpenScripture?: (reference: string) => void }) {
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
        <Text style={st.title}>Interactive Bible Geography</Text>
        <Text style={st.lede}>
          {nodes.length} real places, positioned by their verified coordinates. Confirmed, traditional,
          approximate and disputed sites are shown in different colors below -- this is a schematic position
          plot, not a precise tile map, and no map service or network connection is required.
        </Text>
        <View style={st.toggleRow}>
          <Pill label="Map" on={!listView} onPress={() => setListView(false)} />
          <Pill label="List" on={listView} onPress={() => setListView(true)} />
        </View>
        {!listView && nodes.length > 0 && (
          <>
            <BibleMap nodes={nodes} onSelect={setSelected} width={mapWidth} />
            <MapLegend />
          </>
        )}
        {listView && (
          <View style={{ marginTop: space.sm }}>
            {allGeoNodes()
              .slice()
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((n) => (
                <Pressable key={n.id} onPress={() => setSelected(n)} accessibilityRole="button" accessibilityLabel={`Open ${n.name}`} style={st.listRow}>
                  <Icon name="pin" size={16} color={colors.gold} />
                  <View style={{ flex: 1 }}>
                    <Text style={st.listName}>{n.name}</Text>
                    <Text style={st.listMeta}>{n.modernSetting} · {CERTAINTY_LABEL[n.certainty]}</Text>
                  </View>
                </Pressable>
              ))}
          </View>
        )}
        {nodes.length === 0 && <Empty text="No geographical records are available yet." />}
      </ScrollView>
      <BottomSheet visible={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? ''} subtitle={selected?.modernSetting} tall>
        {selected && <GeoPlaceDetail node={selected} onOpenScripture={onOpenScripture} />}
      </BottomSheet>
    </View>
  );
}

function GeoPlaceDetail({ node, onOpenScripture }: { node: GeoNode; onOpenScripture?: (reference: string) => void }) {
  const [openAsset, setOpenAsset] = useState<HistoricalAsset | null>(null);
  const [openTopic, setOpenTopic] = useState<LifeTopic | null>(null);
  const assets = assetsForGeo(node.id);
  const topics = topicsForGeo(node.id);
  const journeys = journeysForGeo(node.id);
  const pack = node.pack;
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: space.xl }}>
      <Text style={st.certaintyBadge}>{CERTAINTY_LABEL[node.certainty]}</Text>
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
            <Pressable key={a.id} onPress={() => setOpenAsset(a)} accessibilityRole="button" accessibilityLabel={`Open historical asset: ${a.title}`} style={st.crossLinkRow}>
              <Icon name="pin" size={14} color={colors.gold} /><Text style={st.crossLinkText}>{a.title}</Text>
            </Pressable>
          ))}
        </PubSection>
      )}
      {topics.length > 0 && (
        <PubSection title="Life in Bible Times here">
          {topics.map((t) => (
            <Pressable key={t.id} onPress={() => setOpenTopic(t)} accessibilityRole="button" accessibilityLabel={`Open Life in Bible Times topic: ${t.title}`} style={st.crossLinkRow}>
              <Icon name={t.icon} size={14} color={colors.gold} /><Text style={st.crossLinkText}>{t.title}</Text>
            </Pressable>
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
      <BottomSheet visible={!!openAsset} onClose={() => setOpenAsset(null)} title={openAsset?.title ?? ''} tall>
        {openAsset && <AssetDetail asset={openAsset} onOpenScripture={onOpenScripture} />}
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
  title: { color: colors.text, fontSize: type.title, fontWeight: '700', marginBottom: space.xs },
  lede: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginBottom: space.md },
  toggleRow: { flexDirection: 'row', gap: space.sm, marginBottom: space.md },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  listName: { color: colors.text, fontSize: type.body, fontWeight: '600' },
  listMeta: { color: colors.textDim, fontSize: type.caption },
  certaintyBadge: { color: colors.gold, fontWeight: '700', fontSize: type.small, marginBottom: space.xs },
  coords: { color: colors.textFaint, fontSize: type.caption, marginBottom: space.md },
  crossLinkRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.xs },
  crossLinkText: { color: colors.text, fontSize: type.small, textDecorationLine: 'underline' },
}));
