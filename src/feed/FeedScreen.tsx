import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shareLink } from '../web/share';
import { Button, StateCard } from '../ui/kit';
import type { Post } from '../types';
import { getStores } from '../db/open';
import type { LibraryStore } from '../db/library';
import type { Repository, UserState } from '../db/repository';
import { POSTS } from '../data/posts';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { DEFAULT_WINDOW, shouldMount } from '../media/windowing';
import { record } from '../diagnostics';
import { PostPage } from './PostPage';
import { isRevealed, type PlayerStatus } from '../media/playerState';
import { CommentSheet, InfoSheet, type SheetKind } from './Sheets';
import { NoteSheet } from '../notes/NoteSheet';

import { rankPosts, emptySignals } from '../reco/engine';
import { interleaveTrivia, type FeedItem } from '../daily/trivia';
import { chronologicalOrder, eventById, type CanonicalEvent } from '../pilgrimage/events';
import { adjacentEvents, journeysForEvent, type JourneyDef } from '../pilgrimage/journeys';
import { Icon } from '../ui/Icon';
import { loadPrefs } from '../state/prefs';
import { haptic } from '../ui/motion';
import { TriviaPage } from './TriviaPage';
import { ViewTracker } from './viewTracker';
import { session } from '../state/session';
import { useCommunity } from '../community/context';
import { creatorKey } from '../community/creator';
import type { Engagement } from '../community/types';
import { MoreSheet, RemoteCommentSheet } from './SocialSheets';
import { savePrefs } from '../state/prefs';
import { withoutHeld } from '../catalog/holds';
import { preconnectHosts } from '../media/support';
import { hasEmbedConsent } from '../media/embedConsent';

import { loadPosition, savePosition, loadFeedMode, saveFeedMode, SWIPE_HINT_PREF } from './position';
import { DailyHero } from './DailyEntry';
import { HomeActions } from './HomeActions';
import { useCollapsibleNavScroll } from '../nav/scrollNav';

interface ViewToken {
  index?: number | null;
  isViewable: boolean;
}

const VIEWABILITY = { itemVisiblePercentThreshold: 60 }; // YouTube policy: autoplay only when >50% visible

/**
 * §10's "discreet contextual information" for Chronological mode: era, event title, Scripture reference, journey
 * name, previous/next, "Study This Event". A thin bar under the existing header — it never touches PostPage or its
 * own caption, so Discover mode and every existing Reel interaction (swipe, playback, Note/Heritage/Scripture/
 * Prayer/Save/Share) are completely unaffected.
 */
function ChronoCaption({ locationId, selectedEventId, onOpenJourney, onAdjacentEvent }: {
  locationId: string;
  /** The specific event currently being viewed at this post, if it differs from the location's own general event
   * (item 2: Jericho's Joshua-era wall collapse and its Jesus-era Zacchaeus/Bartimaeus stories share one Reel but
   * must never be conflated — navigating to a specific sub-event must show THAT event, not silently fall back to
   * the location's default). Absent = the location's general event, exactly as before. */
  selectedEventId?: string;
  onOpenJourney?: (journeyId: string, eventId?: string) => void;
  /** item 5: previous/next must be functional navigation, not decorative text — the parent decides whether the
   * adjacent event has an approved Reel in the current feed (jump there) or should open its study lesson instead. */
  onAdjacentEvent?: (event: CanonicalEvent, journey: JourneyDef) => void;
}) {
  const event = eventById(selectedEventId ?? locationId);
  const journey = journeysForEvent(selectedEventId ?? locationId)[0];
  // §2: an unclassified Reel appearing at the tail of chronological order is NOT part of the timeline — say so
  // plainly rather than silently showing nothing, which could read as "this is simply the last event".
  if (!event?.era || !journey) {
    return (
      <View style={cc.wrap} pointerEvents="none">
        <View style={cc.pill}><Text style={cc.era}>NOT YET IN THE TIMELINE</Text></View>
      </View>
    );
  }
  const { previous, next } = adjacentEvents(journey, event.id);
  // Immersive Reel Video Standard, Home presentation: a compact floating journey label + Study button, not an
  // oversized panel — the event's own title, Scripture reference and location already show in PostPage's bottom
  // caption, so repeating them here would only duplicate text and take up extra screen over the video. Previous
  // /Next are small, accessible icon-only buttons flanking the pill rather than full-width text rows.
  return (
    <View style={cc.wrap} pointerEvents="box-none">
      <Pressable onPress={() => previous && onAdjacentEvent?.(previous, journey)} disabled={!previous} accessibilityRole="button" accessibilityLabel={previous ? `Previous event: ${previous.title}` : 'No previous event'} style={[cc.navBtn, !previous && cc.navBtnHidden]} hitSlop={8}>
        <Icon name="back" size={15} color="#FFFFFF" />
      </Pressable>
      <View style={cc.pill}>
        <Text style={cc.era} numberOfLines={1}>{event.era.title.toUpperCase()} · {journey.title}</Text>
        {onOpenJourney && (
          <Pressable onPress={() => onOpenJourney(journey.id, event.id)} accessibilityRole="button" accessibilityLabel="Study this event" style={cc.studyBtn} hitSlop={6}>
            <Icon name="route" size={12} color={colors.onGold} /><Text style={cc.studyText}>Study This Event</Text>
          </Pressable>
        )}
      </View>
      <Pressable onPress={() => next && onAdjacentEvent?.(next, journey)} disabled={!next} accessibilityRole="button" accessibilityLabel={next ? `Next event: ${next.title}` : 'No next event'} style={[cc.navBtn, !next && cc.navBtnHidden]} hitSlop={8}>
        <Icon name="next" size={15} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}
const cc = StyleSheet.create({
  wrap: { position: 'absolute', top: 54, left: space.sm, right: space.sm, flexDirection: 'row', alignItems: 'center', gap: space.xs },
  pill: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.xs, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: 6 },
  era: { flex: 1, fontSize: 10.5, color: colors.gold, letterSpacing: 0.6, fontWeight: '700' },
  navBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  navBtnHidden: { opacity: 0.25 },
  studyBtn: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: colors.gold, borderRadius: radius.sm, paddingHorizontal: space.sm, paddingVertical: space.xs, flexShrink: 0 },
  studyText: { fontSize: 10.5, color: colors.onGold, fontWeight: '700' },
});

const ENGAGEMENT_TTL_MS = 5 * 60_000;
export function FeedScreen({ muted, onMutedChange, paused, jumpTo, onJumpConsumed, suspended = false, onNotesChanged, prefsVersion = 0, onOpenDaily, dailyVersion = 0, onOpenDiscover, onOpenSaved, onOpenSettings, onOpenJourney }: { onOpenDiscover?: () => void; onOpenSaved?: () => void; onOpenSettings?: () => void; onOpenDaily?: () => void; dailyVersion?: number; onJumpConsumed?: () => void; /** Unmounts the player entirely (another tab owns the only WebView). */ suspended?: boolean; prefsVersion?: number; muted: boolean; onMutedChange: (m: boolean) => void; paused: boolean; jumpTo: { postId: string; nonce: number } | null; onNotesChanged: () => void; onOpenJourney?: (journeyId: string, eventId?: string) => void }) {
  // Added when the phone layout stopped reserving the bottom safe-area inset for the floating glass tab bar
  // (see App.tsx): keeps this transient toast clear of the physical home indicator and the tab bar, not a
  // change to the toast itself.
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState<FeedItem<Post>[]>([]);
  // §10 Discover/Chronological Reel mode: discoverItemsRef holds the normal personalised+trivia order so toggling
  // back from chronological never needs to recompute it; chronological mode itself is a pure reorder of allPosts
  // (src/pilgrimage/events.ts chronologicalOrder) fed through the exact same FlatList/viewability/engagement
  // pipeline as discover mode, so it inherits every existing playback and scroll behavior unchanged.
  const discoverItemsRef = useRef<FeedItem<Post>[]>([]);
  const [mode, setMode] = useState<'discover' | 'chronological'>(() => session.feedMode ?? 'discover');
  // Independent remembered positions per mode (§4), by stable post id, never a list index.
  const positionRef = useRef<{ discover: string | null; chronological: string | null }>({ discover: null, chronological: null });
  const [savedPrayers, setSavedPrayers] = useState<Set<string>>(new Set());
  const [states, setStates] = useState<Record<string, UserState>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [appActive, setAppActive] = useState(true);
  const [sheet, setSheet] = useState<{ post: Post; kind: SheetKind } | null>(null);
  const [commentPost, setCommentPost] = useState<Post | null>(null);
  const [notePost, setNotePost] = useState<Post | null>(null);
  const [passageNote, setPassageNote] = useState<{ reference: string; post?: Post | null } | null>(null);
  const [morePost, setMorePost] = useState<Post | null>(null);
  const [allPosts, setAllPosts] = useState<Post[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [engagement, setEngagement] = useState<Record<string, Engagement>>({});
  const { community, session: account } = useCommunity();
  const [noteCounts, setNoteCounts] = useState<Record<string, number>>({});
  const engagementAt = useRef(new Map<string, number>());
  // Counts which like toggle is the latest in flight for a given post, so that if a user taps like/unlike
  // again before the first request settles, a late-arriving failure from the SUPERSEDED request cannot roll
  // back state that a newer, already-resolved request made correct (out-of-order network responses).
  const likeSeq = useRef(new Map<string, number>());
  const [dbError, setDbError] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [reload, setReload] = useState(0);
  const repo = useRef<Repository | null>(null);
  const lib = useRef<LibraryStore | null>(null);
  const listRef = useRef<FlatList<FeedItem<Post>>>(null);
  const navScroll = useCollapsibleNavScroll();
  const tracker = useRef(new ViewTracker({ record: (id, now) => void lib.current?.recordView(id, now).catch(() => {}), dwell: (id, ms) => void lib.current?.addDwell(id, ms).catch(() => {}) })).current;
  const refreshCounts = useCallback(async () => {
    if (repo.current) setNoteCounts(await repo.current.noteCountsByPost());
  }, []);

  const toggleMode = useCallback(() => {
    setMode((m) => {
      const next = m === 'discover' ? 'chronological' : 'discover';
      session.feedMode = next;
      session.feedModeExplicit = true;
      void saveFeedMode(repo.current, next);
      const nextItems = next === 'chronological' ? chronologicalOrder(allPosts).map((post) => ({ kind: 'post' as const, post })) : discoverItemsRef.current;
      setItems(nextItems);
      // Restore this mode's own remembered position instead of always jumping to the start.
      const rememberedId = positionRef.current[next];
      const i = rememberedId ? nextItems.findIndex((it) => it.kind === 'post' && it.post.id === rememberedId) : -1;
      listRef.current?.scrollToOffset({ offset: i >= 0 ? i * size.h : 0, animated: false });
      setActiveIndex(i >= 0 ? i : 0);
      return next;
    });
  }, [allPosts, size.h]);

  // Personalised order is computed on this device from local signals only, and recomputed when preferences change.
  useEffect(() => {
    let alive = true;
    getStores()
      .then(async ({ repo: r, library }) => {
        repo.current = r;
        lib.current = library;
        const [all, st, nc, prefs, views, answers, sp, trivia] = await Promise.all([r.loadPosts().then((ps) => withoutHeld(ps, community)), r.getUserStates(), r.noteCountsByPost(), loadPrefs(r), library.viewStats(), library.triviaAnswers(), library.savedPrayers(), r.loadTrivia()]);
        const sig = {
          ...emptySignals(Date.now()), interests: prefs.interests, language: prefs.language,
          liked: new Set(Object.entries(st).filter(([, v]) => v.liked).map(([k]) => k)),
          saved: new Set(Object.entries(st).filter(([, v]) => v.saved).map(([k]) => k)),
          dismissed: new Set(prefs.notInterested), following: new Set(prefs.following),
          notedPosts: new Set(Object.keys(nc)),
          views: Object.fromEntries(Object.entries(views).map(([k, v]) => [k, { viewCount: v.viewCount, lastViewedAt: v.lastViewedAt, totalMs: v.totalMs }])),
        };
        // Viewing progress: reopen the app where the viewer left off (kept on this device only), per mode (§4).
        positionRef.current.discover = await loadPosition(r, 'discover');
        positionRef.current.chronological = await loadPosition(r, 'chronological');
        if (!session.feedModeExplicit) {
          const persistedMode = await loadFeedMode(r);
          if (persistedMode !== session.feedMode) { session.feedMode = persistedMode; if (alive) setMode(persistedMode); }
        }
        const activeMode = session.feedMode;
        if (!session.feedPostId) session.feedPostId = positionRef.current[activeMode];
        if (alive) {
          discoverItemsRef.current = interleaveTrivia(rankPosts(all, sig), trivia, new Set(Object.keys(answers)), prefs.triviaEnabled);
          setItems(activeMode === 'chronological' ? chronologicalOrder(all).map((post) => ({ kind: 'post' as const, post })) : discoverItemsRef.current);
          setStates(st);
          setAllPosts(all);
          setFollowing(prefs.following);
          setDismissed(prefs.notInterested);
          setNoteCounts(nc);
          setSavedPrayers(new Set(sp.map((x) => x.packId)));
          setDbError(null);
          setLoaded(true);
        }
      })
      .catch((e) => {
        // Fall back to the in-memory catalog so playback testing never depends on SQLite.
        setDbError(String(e?.message ?? e));
        if (alive) { setItems(POSTS.map((post) => ({ kind: 'post' as const, post }))); setLoaded(true); }
      });
    return () => { alive = false; };
  }, [prefsVersion, reload]); // eslint-disable-line react-hooks/exhaustive-deps

  // Pause everything when the app leaves the foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);

  // After a palette change the shell remounts: return to the page the user was on.
  const restored = useRef(false);
  // Viewing progress: the list MOUNTS at the saved post (initialScrollIndex), so there is no scroll-then-correct race while pages are measured.
  const initialIndex = useRef<number | null>(null);
  if (initialIndex.current === null && size.h > 0 && items.length > 0 && !jumpTo) {
    const i = session.feedPostId ? items.findIndex((it) => it.kind === 'post' && it.post.id === session.feedPostId) : -1;
    initialIndex.current = Math.max(0, i);
  }
  useEffect(() => {
    if (restored.current || jumpTo || size.h === 0 || items.length === 0) return;
    restored.current = true; // from here on the position may be saved
    if (initialIndex.current) setActiveIndex(initialIndex.current);
  }, [items, size.h, jumpTo]);

  // One quiet cue per visit: where you left off, or (the first time ever) how to reach the next story.
  const cued = useRef(false);
  useEffect(() => {
    if (cued.current || !restored.current || items.length < 2 || paused) return;
    cued.current = true;
    let msg: string | null = null;
    const show = () => { if (!msg) return; setShareNote(msg); const m = msg; setTimeout(() => setShareNote((n) => (n === m ? null : n)), 3500); };
    if (initialIndex.current) { msg = 'Continuing where you left off'; show(); }
    else if (repo.current) {
      void repo.current.getPref(SWIPE_HINT_PREF).then((v) => { if (v) return; msg = 'Swipe up for the next story'; show(); void repo.current?.setPref(SWIPE_HINT_PREF, '1').catch(() => {}); }).catch(() => {});
    }
  }, [items, size.h, paused, activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const it = items[activeIndex];
    if (it?.kind !== 'post') return;
    if (!restored.current && !jumpTo) return; // never overwrite the saved position with the first page before it has been restored
    session.feedPostId = it.post.id;
    positionRef.current[mode] = it.post.id;
    const t = setTimeout(() => savePosition(repo.current, it.post.id, mode), 250);
    return () => clearTimeout(t);
  }, [items, activeIndex, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Lightweight preloading: warm the connection to the NEXT post's provider (web, and only after the viewer consented to that provider).
  // Nothing is mounted or played ahead of time, so there is never a second audio source.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const next = items[activeIndex + 1];
    if (next?.kind !== 'post' || !hasEmbedConsent(next.post.media.provider)) return;
    for (const href of preconnectHosts(next.post.media)) {
      if (document.head.querySelector(`link[rel="preconnect"][href="${href}"]`)) continue;
      const l = document.createElement('link'); l.rel = 'preconnect'; l.href = href; document.head.appendChild(l);
    }
  }, [items, activeIndex]);

  useEffect(() => {
    if (!jumpTo || size.h === 0 || items.length === 0) return;
    const i = items.findIndex((it) => it.kind === 'post' && it.post.id === jumpTo.postId);
    if (i >= 0) {
      listRef.current?.scrollToIndex({ index: i, animated: false });
      setActiveIndex(i);
    }
    onJumpConsumed?.(); // audit PR-03: a jump is applied once; later list changes must not scroll back to it
  }, [jumpTo, items, size.h]); // eslint-disable-line react-hooks/exhaustive-deps

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems.find((v) => v.isViewable && v.index != null);
    if (first?.index != null) setActiveIndex(first.index);
  }).current;

  // View history: a post counts as viewed after ~1.5 s on screen while the Home tab is visible. This is
  // screen-dwell time only -- it says nothing about whether the embedded player ever actually played, so it
  // must never be shown to the person as "Watched" (see playStatusRef / confirmed dwell below, and the
  // Viewed/Watched split in DiscoverScreen).
  const playStatusRef = useRef<PlayerStatus>('idle');
  useEffect(() => {
    const it = items[activeIndex];
    playStatusRef.current = 'idle';
    if (!it || it.kind !== 'post' || paused || !appActive) { tracker.leave(Date.now()); return; }
    tracker.enter(it.post.id, Date.now());
    let lastConfirmedTick = Date.now();
    const t = setInterval(() => {
      const now = Date.now();
      tracker.tick(now);
      // Only counts toward "Watched" while the provider's own player confirmed a genuine playback status
      // (ready/playing/paused/buffering/ended) -- never while idle, loading, erroring or unavailable, so a
      // post stuck on a provider error card the whole time can never be marked Watched.
      if (isRevealed(playStatusRef.current)) void lib.current?.addConfirmedDwell(it.post.id, now - lastConfirmedTick).catch(() => {});
      lastConfirmedTick = now;
    }, 500);
    return () => { clearInterval(t); tracker.leave(Date.now()); };
  }, [items, activeIndex, paused, appActive, tracker]);

  const togglePrayer = useCallback(async (packId: string) => {
    const on = savedPrayers.has(packId);
    setSavedPrayers((s) => { const n = new Set(s); if (on) n.delete(packId); else n.add(packId); return n; });
    await (on ? lib.current?.unsavePrayer(packId) : lib.current?.savePrayer(packId))?.catch?.(() => {});
  }, [savedPrayers]);

  // Genuine community counts for the posts near the current page (never invented; empty when the service is off).
  useEffect(() => {
    if (community.status !== 'ready') { setEngagement({}); return; }
    const now = Date.now();
    const ids = items.slice(Math.max(0, activeIndex - 1), activeIndex + 4).flatMap((it) => (it.kind === 'post' && now - (engagementAt.current.get(it.post.id) ?? 0) > ENGAGEMENT_TTL_MS ? [it.post.id] : []));
    if (ids.length === 0) return;
    ids.forEach((id) => engagementAt.current.set(id, now)); // audit SEC-12: swiping must not tell the server about every post, again and again
    let alive = true;
    community.engagement(ids).then((e) => alive && setEngagement((old) => ({ ...old, ...e }))).catch(() => { ids.forEach((id) => engagementAt.current.delete(id)); });
    return () => { alive = false; };
  }, [community, items, activeIndex, account?.userId]);

  const goTo = useCallback((postId: string) => {
    const i = items.findIndex((it) => it.kind === 'post' && it.post.id === postId);
    if (i >= 0) { listRef.current?.scrollToIndex({ index: i, animated: false }); setActiveIndex(i); }
  }, [items]);

  // item 5: the adjacent event's own location's Reel, if the current chronological feed actually has one —
  // jump the Reel feed there (preserving everything else about the viewing position); otherwise there is no
  // footage to pretend exists, so open that event's study lesson instead, never silently doing nothing.
  // item 2: a location's Reel can be shared by several distinct events (Jericho's wall collapse vs. Zacchaeus vs.
  // Bartimaeus) — eventOverride records which SPECIFIC event is being viewed at that post, so its caption never
  // silently reverts to the location's unrelated general/default event once you land there.
  const [eventOverride, setEventOverride] = useState<Record<string, string>>({});
  const onAdjacentEvent = useCallback((event: CanonicalEvent, journey: JourneyDef) => {
    const locId = event.locationIds[0];
    const targetPost = locId ? allPosts.find((p) => p.pack.id === locId) : undefined;
    if (targetPost) { setEventOverride((prev) => ({ ...prev, [targetPost.id]: event.id })); goTo(targetPost.id); }
    else onOpenJourney?.(journey.id, event.id);
  }, [allPosts, goTo, onOpenJourney]);

  const toggleFollow = useCallback(async (post: Post) => {
    const key = creatorKey(post);
    const on = following.includes(key);
    const next = on ? following.filter((k) => k !== key) : [...following, key];
    setFollowing(next);
    if (repo.current) await savePrefs(repo.current, { following: next }).catch(() => {});
    if (community.status === 'ready') await (on ? community.unfollow({ type: 'creator', key }) : community.follow({ type: 'creator', key })).catch(() => {});
  }, [following, community]);

  const notInterested = useCallback(async (post: Post) => {
    const next = [...new Set([...dismissed, post.id])];
    setDismissed(next);
    if (repo.current) await savePrefs(repo.current, { notInterested: next }).catch(() => {});
    // Remove it from the current feed immediately without moving the viewer: step to the next page.
    setItems((cur) => cur.filter((it) => !(it.kind === 'post' && it.post.id === post.id)));
  }, [dismissed]);

  const patchState = useCallback(async (post: Post, patch: Partial<UserState>) => {
    setStates((s) => ({ ...s, [post.id]: { ...{ liked: false, saved: false }, ...s[post.id], ...patch } }));
    // A like syncs to the community backend whenever it is configured; praying for someone, posting, liking,
    // commenting or following quietly establishes a private anonymous identity on its own (no sign-in needed).
    if (patch.liked !== undefined && community.status === 'ready') {
      const liked = !!patch.liked;
      setEngagement((e) => { const cur = e[post.id]; return cur ? { ...e, [post.id]: { ...cur, likedByMe: liked, likes: Math.max(0, cur.likes + (liked ? 1 : -1)) } } : e; });
      const mySeq = (likeSeq.current.get(post.id) ?? 0) + 1;
      likeSeq.current.set(post.id, mySeq);
      community.setLike(post.id, liked).catch(() => {
        // The backend write failed (offline, rejected, etc.): undo the optimistic count/flag so the displayed
        // total never claims a like that was not actually saved, and tell the person so they can retry. But
        // only if no newer toggle on this same post has been issued since -- otherwise a late failure from
        // THIS superseded request would corrupt the state a more recent, already-resolved request made correct.
        if (likeSeq.current.get(post.id) !== mySeq) return;
        setEngagement((e) => { const cur = e[post.id]; return cur ? { ...e, [post.id]: { ...cur, likedByMe: !liked, likes: Math.max(0, cur.likes + (liked ? -1 : 1)) } } : e; });
        setShareNote("Couldn't save your like. Check your connection and try again.");
        setTimeout(() => setShareNote(null), 2500);
      });
    }
    await repo.current?.setUserState(post.id, patch).catch(() => {});
  }, [community]);

  const [shareNote, setShareNote] = useState<string | null>(null);
  const share = (post: Post) => {
    if (Platform.OS === 'web') {
      void shareLink(location.origin, post.id, post.title).then((r) => {
        if (r === 'shared') return;
        setShareNote(r === 'copied' ? 'Link copied.' : 'Sharing is not available in this browser.');
        setTimeout(() => setShareNote(null), 2500);
      });
      return;
    }
    Share.share({ message: `${post.title}\n${post.media.url}`, url: post.media.url }).catch(() => {});
  };

  const sheetOpen = !!sheet || !!commentPost || !!notePost || !!morePost || !!passageNote;

  return (
    <View style={styles.root} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      <HomeActions onDiscover={onOpenDiscover} onSaved={onOpenSaved} onSettings={onOpenSettings} mode={mode} onToggleMode={toggleMode} />
      {size.h > 0 && items.length > 0 ? (
        <>
        <FlatList
          ref={listRef}
          data={items}
          keyExtractor={(it) => (it.kind === 'post' ? it.post.id : `q-${it.question.id}`)}
          pagingEnabled
          snapToInterval={size.h}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: size.h, offset: size.h * i, index: i })}
          initialScrollIndex={initialIndex.current || undefined}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={VIEWABILITY}
          windowSize={3}
          maxToRenderPerBatch={2}
          initialNumToRender={1}
          removeClippedSubviews
          onScroll={navScroll.onScroll}
          onScrollEndDrag={navScroll.onScrollEndDrag}
          onMomentumScrollEnd={navScroll.onMomentumScrollEnd}
          scrollEventThrottle={navScroll.scrollEventThrottle}
          extraData={{ engagement, following, savedPrayers, activeIndex, muted, appActive, sheetOpen, states, noteCounts, paused }}
          renderItem={({ item: entry, index }) => {
            if (entry.kind === 'trivia') {
              return (
                <TriviaPage q={entry.question} width={size.w} height={size.h}
                  onAnswer={(c, ok) => void lib.current?.recordTrivia(entry.question.id, c, ok).catch(() => {})}
                  onSkip={() => listRef.current?.scrollToIndex({ index: Math.min(items.length - 1, index + 1), animated: true })} />
              );
            }
            const item = entry.post;
            return (
            <View style={{ width: size.w, height: size.h }}>
              <PostPage
                post={item}
                width={size.w}
                height={size.h}
                mounted={!suspended && shouldMount(index, activeIndex, DEFAULT_WINDOW)}
                active={index === activeIndex && appActive && !sheetOpen && !paused && !suspended}
                muted={muted}
                liked={!!states[item.id]?.liked}
                saved={!!states[item.id]?.saved}
                noteCount={noteCounts[item.id] ?? 0}
                onNote={() => setNotePost(item)}
                onMutedChange={onMutedChange}
                onLike={() => { haptic('tap'); patchState(item, { liked: !states[item.id]?.liked }); }}
                onSave={() => { haptic('tap'); patchState(item, { saved: !states[item.id]?.saved }); }}
                onComment={() => setCommentPost(item)}
                onShare={() => share(item)}
                onOpenSheet={(kind) => setSheet({ post: item, kind })}
                onMetric={record}
                onPlayStatus={index === activeIndex ? (st) => { playStatusRef.current = st; } : undefined}
                onMore={() => setMorePost(item)}
                likeCount={engagement[item.id]?.likes}
                commentCount={engagement[item.id]?.comments}
                onSkipNext={index < items.length - 1 ? () => listRef.current?.scrollToIndex({ index: index + 1, animated: true }) : undefined}
              />
              {mode === 'chronological' && <ChronoCaption locationId={item.pack.id} selectedEventId={eventOverride[item.id]} onOpenJourney={onOpenJourney} onAdjacentEvent={onAdjacentEvent} />}
            </View>
            );
          }}
        />
        </>
      ) : (
        <View style={styles.center}>
          {loaded && size.h > 0 && allPosts.length === 0 && !dbError ? (
            <View style={{ padding: space.xl, alignItems: 'center', maxWidth: 420 }}>
              <Text style={styles.brandMark} accessibilityElementsHidden>FaithScroll</Text>
              <StateCard icon="sparkle" title="New stories are on their way"
                text="FaithScroll is preparing its first Bible-place videos. Each one is reviewed before it appears here. Meanwhile, today’s Scripture reading and the whole Bible are ready for you." />
              {onOpenDaily && <DailyHero onPress={onOpenDaily} version={dailyVersion} />}
              <Button label="Check again" kind="ghost" onPress={() => setReload((n) => n + 1)} />
            </View>
          ) : loaded && size.h > 0 ? (
            <View style={{ padding: space.xl, alignItems: 'center' }}>
              <Text style={styles.emptyT} accessibilityRole="header">Nothing left to show</Text>
              <Text style={styles.emptyP}>You have hidden every post, or the catalog is empty. You can bring your suggestions back at any time.</Text>
              <Button label="Reset my suggestions" onPress={() => { void getStores().then((st) => savePrefs(st.repo, { notInterested: [] })).then(() => setReload((n) => n + 1)).catch(() => setReload((n) => n + 1)); }} />
            </View>
          ) : (
            <View style={{ alignItems: 'center' }} accessibilityLabel="Loading your feed" accessibilityRole="progressbar">
              <Text style={styles.brandMark} accessibilityElementsHidden>FaithScroll</Text>
              <ActivityIndicator color={colors.gold} accessibilityElementsHidden />
            </View>
          )}
        </View>
      )}
      {shareNote && <View style={[styles.toast, { bottom: 24 + insets.bottom }]} pointerEvents="none" accessibilityRole="alert"><Text style={styles.dbErr}>{shareNote}</Text></View>}
      {dbError && (
        <View style={styles.dbBar} accessibilityRole="alert">
          <Text style={styles.dbErr}>Your library could not be opened, so Home is showing the built-in catalog. Notes and saved items are unavailable until it opens.</Text>
          <Pressable onPress={() => setReload((n) => n + 1)} accessibilityRole="button" accessibilityLabel="Try again"><Text style={styles.dbRetry}>Try again</Text></Pressable>
        </View>
      )}
      <InfoSheet allPosts={allPosts} onOpenPost={goTo} onPassageNote={(reference, post) => { setSheet(null); setPassageNote({ reference, post }); }} prayerSaved={!!sheet && savedPrayers.has(sheet.post.pack.id)} onTogglePrayer={() => sheet && void togglePrayer(sheet.post.pack.id)} post={sheet?.post ?? null} kind={sheet?.kind ?? 'heritage'} onClose={() => setSheet(null)} onKind={(kind) => setSheet((s) => (s ? { ...s, kind } : s))} onNote={() => { const p = sheet?.post ?? null; setSheet(null); setNotePost(p); }} onOpenJourney={onOpenJourney} />
      <NoteSheet post={null} passage={passageNote} repo={repo.current} onClose={() => setPassageNote(null)} onChanged={() => { void refreshCounts(); onNotesChanged(); }} />
      <NoteSheet post={notePost} repo={repo.current} onClose={() => setNotePost(null)} onChanged={() => { void refreshCounts(); onNotesChanged(); }} />
      {community.status === 'ready'
        ? <RemoteCommentSheet post={commentPost} community={community} onClose={() => setCommentPost(null)} onChanged={() => { if (commentPost) community.engagement([commentPost.id]).then((e) => setEngagement((o) => ({ ...o, ...e }))).catch(() => {}); }} />
        : <CommentSheet post={commentPost} repo={repo.current} onClose={() => setCommentPost(null)} />}
      <MoreSheet post={morePost} all={allPosts} following={!!morePost && following.includes(creatorKey(morePost))} community={community}
        onClose={() => setMorePost(null)} onFollow={() => morePost && void toggleFollow(morePost)} onNotInterested={() => morePost && void notInterested(morePost)} onOpenPost={goTo} />
    </View>
  );
}

const styles = lazyStyles(() => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dbBar: { position: 'absolute', top: 8, left: 8, right: 8, backgroundColor: colors.bannerBg, borderRadius: radius.md, padding: space.sm },
  toast: { position: 'absolute', bottom: 24, alignSelf: 'center', backgroundColor: colors.bannerBg, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.sm },
  dbErr: { color: colors.text, fontSize: type.caption, lineHeight: 17 },
  dbRetry: { color: colors.gold, fontWeight: '700', fontSize: type.small, marginTop: space.xs },
  brandMark: { color: colors.gold, fontSize: type.caption ?? 12, fontWeight: '700', letterSpacing: 2.4, textTransform: 'uppercase', marginBottom: space.md },
  emptyT: { color: colors.text, fontSize: type.bodyLg, fontWeight: '700', marginBottom: space.xs, textAlign: 'center' },
  emptyP: { color: colors.textDim, fontSize: type.body, lineHeight: 20, textAlign: 'center', marginBottom: space.md },
}));
