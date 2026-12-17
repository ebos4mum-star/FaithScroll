import React, { useRef, useState } from 'react';
import { AppState, FlatList, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { LocationPack, Post } from '../types';
import { PostPage } from '../feed/PostPage';
import { POSTS } from '../data/posts';
import { NATIVE_VIDEO_PROBE } from '../data/posts';
import { colors, radius, space, type } from '../theme';
import { record } from '../diagnostics';

/**
 * Developer-only diagnostic pack for the native-player probe `Post` below. Every field is honest placeholder
 * text describing what this actually is \u2014 a technical test, not a biblical place \u2014 so it can never be mistaken
 * for real teaching content if it were ever logged or inspected. It has no `id` in `LOCATIONS` and is never added
 * to any catalog, so it cannot surface in Discover, a chronological journey or a geographical collection.
 */
const DEV_PACK: LocationPack = {
  id: 'dev-reel-probe', name: 'Developer Reel Test (not biblical)', region: 'N/A', modernSetting: 'N/A \u2014 engineering diagnostics only',
  story: ['This page exists only to test FaithScroll\u2019s own native video player inside the real Home Reel layout: full-bleed 9:16 presentation, swipe paging, mute and active/inactive pausing.'],
  heritage: [{ basis: 'account', text: 'Not a historical claim: this is a technical diagnostics screen.' }],
  historicalContext: [{ basis: 'evidence', text: 'Not applicable: no historical content is asserted here.' }],
  spiritual: 'This screen carries no spiritual teaching. It exists solely to verify playback mechanics (autoplay, loop, mute, pause, swipe) for FaithScroll\u2019s own native video player, using a royalty-free sample clip, outside any published or discoverable catalog.',
  application: ['Not applicable: this is an engineering test screen, not teaching content.'],
  topics: ['diagnostics'], category: 'Diagnostics', characters: [], miracles: [], events: [], language: 'en',
  prayerAnchors: ['diagnostics'],
  scripture: [],
  prayer: 'Not applicable: this screen is a technical diagnostics tool and carries no prayer content of its own, only placeholder text long enough to satisfy the data shape every real location pack uses.',
};

function probePost(): Post {
  const v = NATIVE_VIDEO_PROBE!;
  return {
    id: 'dev-reel-probe-native-video', title: 'Native player probe (not biblical footage)',
    media: { provider: 'authorized', format: 'video', id: 'dev-reel-probe-native-video', url: v.url },
    video: v,
    creator: { name: 'FaithScroll (technical reference)' }, sourcePlatform: 'Authorized native file',
    verification: { status: 'unverified', checkedOn: v.confirmedOn, method: 'Not third-party content; no oEmbed applies.' },
    biblicalLocation: null, pack: DEV_PACK, devOnly: true,
  };
}

const noop = () => {};

/**
 * Developer-only immersive Reel test (item 2 of the resume brief): reuses the SAME paging FlatList + PostPage
 * presentation Home itself uses (src/feed/FeedScreen.tsx), so autoplay, full-bleed 9:16 cover, vertical swipe,
 * active/inactive pausing and mute all run through the real production code path \u2014 not a simplified stand-in.
 * The native-player probe post above is constructed in memory here, never added to `POSTS` or any catalog, so it
 * cannot reach Discover, a chronological journey or a geographical collection. A real catalog post (the first
 * `devOnly` location video already in the feed) is included second, purely so swiping between a third-party embed
 * and the native player can be exercised in one place.
 */
export function ReelProbeScreen({ visible, onClose, muted, onMutedChange }: { visible: boolean; onClose: () => void; muted: boolean; onMutedChange: (m: boolean) => void }) {
  const { width, height } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [appActive, setAppActive] = useState(true);
  const items = useRef<Post[]>([]).current;
  if (items.length === 0) {
    items.push(probePost());
    const contrast = POSTS.find((p) => p.media.provider !== 'authorized');
    if (contrast) items.push(contrast);
  }
  React.useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);
  const onViewable = useRef(({ viewableItems }: { viewableItems: { index?: number | null; isViewable: boolean }[] }) => {
    const first = viewableItems.find((v) => v.isViewable && v.index != null);
    if (first?.index != null) setActiveIndex(first.index);
  }).current;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} presentationStyle="fullScreen">
      <View style={{ flex: 1, backgroundColor: '#000000' }}>
        {height > 0 && (
          <FlatList
            data={items}
            keyExtractor={(p) => p.id}
            pagingEnabled
            snapToInterval={height}
            snapToAlignment="start"
            decelerationRate="fast"
            disableIntervalMomentum
            showsVerticalScrollIndicator={false}
            getItemLayout={(_, i) => ({ length: height, offset: height * i, index: i })}
            onViewableItemsChanged={onViewable}
            viewabilityConfig={{ itemVisiblePercentThreshold: 60 }}
            renderItem={({ item, index }) => (
              <View style={{ width, height }}>
                <PostPage
                  post={item} width={width} height={height}
                  mounted={Math.abs(index - activeIndex) <= 1}
                  active={index === activeIndex && appActive}
                  muted={muted} liked={false} saved={false} noteCount={0}
                  onMutedChange={onMutedChange} onLike={noop} onSave={noop} onComment={noop} onShare={noop}
                  onNote={noop} onOpenSheet={noop} onMetric={record} onMore={noop}
                />
              </View>
            )}
          />
        )}
        <Pressable onPress={onClose} style={st.close} accessibilityRole="button" accessibilityLabel="Close Reel test">
          <Text style={st.closeT}>Close Reel test</Text>
        </Pressable>
        <View style={st.badge} pointerEvents="none"><Text style={st.badgeT}>DEV REEL TEST \u00b7 {activeIndex + 1}/{items.length} \u00b7 not in any catalog</Text></View>
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  close: { position: 'absolute', top: 54, left: space.md, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: radius.lg, paddingHorizontal: space.md, paddingVertical: space.sm, zIndex: 10 },
  closeT: { color: colors.gold, fontWeight: '700', fontSize: type.caption },
  badge: { position: 'absolute', bottom: 40, alignSelf: 'center', backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: radius.md, paddingHorizontal: space.sm, paddingVertical: space.xs, zIndex: 10 },
  badgeT: { color: '#FFD76A', fontSize: 11, fontWeight: '700' },
});
