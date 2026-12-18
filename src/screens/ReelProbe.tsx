import React, { useRef, useState } from 'react';
import { AppState, FlatList, Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { LocationPack, MediaRef, Post } from '../types';
import { PostPage } from '../feed/PostPage';
import { POSTS } from '../data/posts';
import { NATIVE_VIDEO_PROBE } from '../data/posts';
import { parseMediaUrl } from '../media/registry';
import { LOCATIONS } from '../data/locations';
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
 * Minimal, honest LocationPack shape for a dev-only post whose event has no modeled LocationPack
 * (sodom.destruction, great-commission-ascension, samaritan-woman-jacobs-well). Real scripture/summary
 * text from the actual canonical event, not invented \u2014 only the unused LocationPack fields (heritage,
 * application, etc.) are honest placeholders. Never added to LOCATIONS, so it cannot enter a catalog.
 */
function devEventPack(opts: { id: string; name: string; summary: string; scriptureRef: string; historicalContext: string }): LocationPack {
  return {
    id: opts.id, name: opts.name, region: 'N/A \u2014 dev-only probe, not a modeled LocationPack', modernSetting: 'Not modeled',
    story: [opts.summary],
    heritage: [{ basis: 'account', text: opts.summary }],
    historicalContext: [{ basis: 'account', text: opts.historicalContext }],
    spiritual: opts.summary,
    application: ['Dev playback probe only \u2014 not reviewed teaching content.'],
    topics: ['diagnostics'], category: 'Diagnostics', characters: [], miracles: [], events: [opts.name], language: 'en',
    prayerAnchors: ['diagnostics'],
    scripture: [{ reference: opts.scriptureRef, summary: opts.summary }],
    prayer: 'Dev playback probe only \u2014 not reviewed teaching content.',
  };
}

interface FbReelRow { id: string; title: string; url: string; creator: string; profile: string; eventTitle: string; scriptureRef: string; summary: string; historicalContext: string; pack?: keyof typeof LOCATIONS; }

/**
 * Priority 1 (owner-supplied-Facebook-Reel playback brief): the 6 of the owner's 7 Reels that actually
 * played during this session's diagnostic-screen testing (reel #1 fails on Facebook's own side \u2014
 * "Video Unavailable" \u2014 and is deliberately left out here). Media refs point at the real, owner-supplied
 * canonical URLs from content/sourcing/owner-7-reels.md; nothing synthetic. devOnly: true keeps every one
 * of these out of any published catalog regardless of this screen.
 */
const FB_REEL_ROWS: FbReelRow[] = [
  {
    id: 'dev-fb-owner-2-crucifixion', title: 'Golgotha, also known as Calvary',
    url: 'https://www.facebook.com/61588860488184/posts/122123188725295349/', creator: 'Timeless Travels', profile: 'https://www.facebook.com/61588860488184',
    eventTitle: 'The Crucifixion', scriptureRef: 'Luke 23:26-49',
    summary: 'Golgotha, also known as Calvary \u2014 where Jesus Christ was crucified.',
    historicalContext: 'The temple curtain tearing "from top to bottom" at the moment of Jesus\u2019s death is widely read as symbolizing newly opened access to God\u2019s presence.',
  },
  {
    id: 'dev-fb-owner-3-sodom', title: 'Gomorrah, by the Dead Sea',
    url: 'https://www.facebook.com/reel/2050358702333009/', creator: 'Walk with Grace', profile: 'https://www.facebook.com/',
    eventTitle: 'The Destruction of Sodom and Gomorrah', scriptureRef: 'Genesis 19:1-29',
    summary: 'Gomorrah, located in the region of the Dead Sea, destroyed by God with fire and sulfur.',
    historicalContext: 'The exact location of Sodom and Gomorrah is genuinely debated among archaeologists and historians, with proposed sites both north and south of the Dead Sea.',
  },
  {
    id: 'dev-fb-owner-4-sodom', title: 'Sodom and Gomorrah',
    url: 'https://www.facebook.com/reel/4300926116831998/', creator: 'Dimitris.Tours Holy Land', profile: 'https://www.facebook.com/',
    eventTitle: 'The Destruction of Sodom and Gomorrah', scriptureRef: 'Genesis 18-19',
    summary: 'Sodom and Gomorrah were two ancient cities destroyed by God with fire and brimstone.',
    historicalContext: 'The exact location of Sodom and Gomorrah is genuinely debated among archaeologists and historians, with proposed sites both north and south of the Dead Sea.',
  },
  {
    id: 'dev-fb-owner-5-jacobswell', title: 'Jacob\u2019s Well, Sychar',
    url: 'https://www.facebook.com/reel/1434884874952368/', creator: 'Dimitris.Tours Holy Land', profile: 'https://www.facebook.com/',
    eventTitle: 'Jesus and the Samaritan Woman at Jacob\u2019s Well', scriptureRef: 'John 4:1-42',
    summary: 'Later became the meeting point between Jesus and the Samaritan woman.',
    historicalContext: 'Jews and Samaritans of this period shared a common ancestry through Jacob but had been estranged for centuries over rival claims to true worship.',
  },
  {
    id: 'dev-fb-owner-6-gethsemane', title: 'The Garden of Gethsemane',
    url: 'https://www.facebook.com/reel/1670572740769505/', creator: 'Dimitris.Tours Holy Land', profile: 'https://www.facebook.com/',
    eventTitle: 'Gethsemane', scriptureRef: 'Matthew 26:36-46', pack: 'gethsemane',
    summary: 'In the quiet olive groves of the Garden of Gethsemane, at the foot of the Mount of Olives.',
    historicalContext: 'Gethsemane means "oil press" \u2014 a working olive grove at the base of the Mount of Olives, consistent with the garden setting all four Gospels describe.',
  },
  {
    id: 'dev-fb-owner-7-ascension', title: 'Chapel of the Ascension',
    url: 'https://www.facebook.com/reel/1841841017217239/', creator: 'Visit Israel From Your Home', profile: 'https://www.facebook.com/',
    eventTitle: 'The Great Commission and the Ascension', scriptureRef: 'Acts 1:6-11',
    summary: 'Footprint of Jesus, Chapel of the Ascension, Mount of Olives, Jerusalem \u2014 where Jesus stood before ascending to Heaven.',
    historicalContext: 'The promise in Acts 1:11 that Jesus "will come in the same way as you saw him go into heaven" sets up the New Testament\u2019s wider expectation of his return.',
  },
];

function facebookOwnerReelPosts(): Post[] {
  return FB_REEL_ROWS.map((row) => {
    const parsed = parseMediaUrl(row.url);
    const media: MediaRef = parsed ?? { provider: 'facebook', format: 'video', id: row.id, url: row.url };
    const pack = row.pack ? LOCATIONS[row.pack] : devEventPack({ id: row.id, name: row.eventTitle, summary: row.summary, scriptureRef: row.scriptureRef, historicalContext: row.historicalContext });
    return {
      id: row.id, title: row.title, media,
      creator: { name: row.creator, profileUrl: row.profile }, sourcePlatform: 'Facebook (owner-supplied, dev playback probe)',
      verification: { status: 'unverified', checkedOn: '2026-12-18', method: 'oEmbed 200 confirmed; in-app playback verified in this probe; engagement metrics unavailable on /reel/ pages.' },
      biblicalLocation: row.eventTitle, pack, devOnly: true,
    };
  });
}

/** Representative existing, already-working YouTube Shorts, reused from the real dev catalog (devContent.ts) so this test also exercises a provider other than Facebook within the same swipeable feed. */
function youtubeContrastPosts(): Post[] {
  return POSTS.filter((p) => p.id === 'capernaum' || p.id === 'gethsemane').slice(0, 2);
}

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

/**
 * Priority 1: isolated, development-only Home Reel feed \u2014 same swipeable FlatList + PostPage
 * presentation as the real Home feed, populated with the 6 owner Facebook Reels that actually played
 * in this session's diagnostic testing, plus 2 representative working YouTube Shorts, so vertical
 * swipe, full-screen framing, the milky nav areas, attribution and scripture/event info can all be
 * exercised together rather than one URL at a time. devOnly on every post keeps all of this out of
 * any published catalog; none of these ids exist in LOCATIONS or POSTS' own published set.
 */
export function FacebookReelsHomeFeedProbe({ visible, onClose, muted, onMutedChange }: { visible: boolean; onClose: () => void; muted: boolean; onMutedChange: (m: boolean) => void }) {
  const { width, height } = useWindowDimensions();
  const [activeIndex, setActiveIndex] = useState(0);
  const [appActive, setAppActive] = useState(true);
  const items = useRef<Post[]>([]).current;
  if (items.length === 0) {
    items.push(...facebookOwnerReelPosts());
    items.push(...youtubeContrastPosts());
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
        <Pressable onPress={onClose} style={st.close} accessibilityRole="button" accessibilityLabel="Close Facebook Reels feed test">
          <Text style={st.closeT}>Close Reel test</Text>
        </Pressable>
        <View style={st.badge} pointerEvents="none"><Text style={st.badgeT}>DEV FB REEL FEED \u00b7 {activeIndex + 1}/{items.length} \u00b7 not in any catalog</Text></View>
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
