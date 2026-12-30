import React, { memo, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { openExternal } from '../web/openExternal';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';
import { PressableScale, haptic, useReducedMotion } from '../ui/motion';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { capsuleClearance } from '../ui/FloatingTabBar';
import type { Post } from '../types';
import { EmbedPlayer, type PlayerMetric } from '../media/EmbedPlayer';
import type { PlayerStatus } from '../media/playerState';
import { Icon, type IconName } from '../ui/Icon';
import { lazyStyles, radius, serif, space, stage, type } from '../theme';
import { MediaLoading } from '../media/MediaCard';
import { Slideshow } from '../media/Slideshow';
import { NativeVideo } from '../media/NativeVideo';
import { adapterFor } from '../media/registry';
import { pageLayout, pageLayoutCover } from './layout';
import { isFullViewportEligible } from '../media/classification';
import { Scrim } from './Scrim';
import type { SheetKind } from './Sheets';
import { safeExternalUrl } from '../community/guard';
import { playbackSupport } from '../media/support';

const open = (u: string | undefined) => { const safe = u ? safeExternalUrl(u) : null; if (safe) openExternal(safe); };

/** Kept clear at the very bottom edge of every page, over every content type, so a tapped-open native player
 *  control (a YouTube/TikTok progress bar, play/pause, volume or fullscreen button, always drawn at the extreme
 *  edge) is never covered by FaithScroll's own floating chrome, which otherwise overlays the video exactly like
 *  Instagram Reels or TikTok. */
const PLAYER_SAFE_EDGE = 24;

/** A brighter, fixed gold \u2014 independent of light/dark system appearance, since this page always renders over a
 *  dark video background \u2014 used for accents that must read clearly over any footage. */
const BRIGHT_GOLD = '#E8C468';

interface Props {
  post: Post;
  width: number;
  height: number;
  mounted: boolean;
  active: boolean;
  muted: boolean;
  liked: boolean;
  saved: boolean;
  noteCount: number;
  onMutedChange: (m: boolean) => void;
  onLike: () => void;
  onSave: () => void;
  onComment: () => void;
  onShare: () => void;
  onNote: () => void;
  onOpenSheet: (k: SheetKind) => void;
  onMetric: (m: PlayerMetric) => void;
  onMore: () => void;
  /** Reports the embed's own player status (ready/playing/paused/buffering/ended/error/unavailable/...), so a
   *  caller can tell genuinely confirmed playback apart from a post that was merely open on screen. */
  onPlayStatus?: (st: PlayerStatus) => void;
  /** Real community counts; undefined when the community service is not live (nothing is invented). */
  likeCount?: number;
  commentCount?: number;
  /** Advances the outer pager to the next post. Only passed when a next post actually exists, so the embed's
   *  own unavailable/error state can offer "Continue to the next video" exclusively where it is genuinely supported. */
  onSkipNext?: () => void;
}

/**
 * One full-screen, immersive Reels-style page (FaithScroll Home redesign).
 *
 * The video is the background of the page, not a rectangle inside it: it is fit edge to edge to its own aspect
 * ratio (src/feed/layout.ts), never stretched or cropped, and FaithScroll's own chrome \u2014 header, right-side
 * action rail, bottom caption, action toolbar \u2014 floats directly on top of it for every content type, exactly
 * like Instagram Reels or TikTok.
 *
 * The one real, disclosed constraint: every third-party provider integrated here (YouTube, TikTok, Instagram,
 * Facebook; see src/media/providers/*.ts) declares `noOverlay: true` because its embedding terms require that
 * player's OWN controls, progress bar and branding stay fully visible and reachable. Those always render at the
 * extreme bottom edge of the player, so PLAYER_SAFE_EDGE keeps that edge clear on every page, for every content
 * type \u2014 FaithScroll's own chrome sits above it, never across it. That is the only accommodation embeds get;
 * nothing else is held back, repositioned or hidden for them.
 */
function PostPageImpl(p: Props) {
  // The phone layout's SafeAreaView no longer reserves the bottom safe-area inset (the floating glass tab
  // bar needs genuine full-bleed content behind it, see App.tsx) -- added here so these actions still clear
  // the physical home indicator and the floating tab bar exactly as before, not the row's own design/position.
  // Reads the context directly (not the `useSafeAreaInsets` hook, which throws without a provider) so this
  // page still renders standalone, insets defaulting to zero, wherever it is used or tested without one.
  const insets = useContext(SafeAreaInsetsContext);
  const bottomSafeEdge = PLAYER_SAFE_EDGE + (insets?.bottom ?? 0);
  // Content collision fix: the story info + "Note / Heritage / Scripture / Prayer" toolbar below it used to sit
  // at a fixed height that put it directly behind the floating tab bar's capsule.
  // The morphing bottom capsule (`src/nav/scrollNav.ts`'s `navMorph`) keeps a constant vertical footprint at
  // every point of its own collapse -- only its WIDTH changes, never its height or bottom position -- so this
  // toolbar's own clearance above it is a fixed offset now, not an animated one tied to the capsule appearing
  // or disappearing (it never does either).
  const navClearance = capsuleClearance(insets?.bottom ?? 0, 10);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const m = p.post.media;
  const support = playbackSupport(m);
  const overlay = m.provider === 'authorized';
  const aspect = overlay ? 9 / 16 : adapterFor(m).aspectRatio(m);
  // Immersive Reel Video Standard, Home presentation §1: FaithScroll's own eligible vertical footage fills the
  // entire viewport (pageLayoutCover), cropping only the sliver a phone's own aspect ratio differs from 9:16 by.
  // A third-party embed is never eligible (isFullViewportEligible) and always keeps the letterboxed, uncropped
  // `pageLayout`, since its embedding terms govern its own presentation and this app never crops it to fit.
  const fillViewport = isFullViewportEligible(p.post);
  const laid = fillViewport ? pageLayoutCover(p.width, p.height, aspect) : pageLayout(p.width, p.height, aspect);
  const onPlayStatus = p.onPlayStatus;
  const onStatus = useCallback((st: PlayerStatus) => { setStatus(st); onPlayStatus?.(st); }, [onPlayStatus]);
  const description = p.post.pack.story?.[0] ?? null;
  const narrow = p.width <= 340;

  // Gentle active-reel emphasis (brief §3D): a subtle, spring-eased fade/scale on the chrome only, never the
  // video itself, and never tied to the pager's own scroll position (that stays native and un-shared, so
  // paging performance and playback are never put at risk, per brief §4's explicit caution).
  const reducedMotion = useReducedMotion();
  const emphasis = useRef(new Animated.Value(p.active ? 1 : 0)).current;
  useEffect(() => {
    if (reducedMotion) { emphasis.setValue(p.active ? 1 : 0); return; }
    Animated.spring(emphasis, { toValue: p.active ? 1 : 0, friction: 9, tension: 50, useNativeDriver: true }).start();
  }, [p.active, emphasis, reducedMotion]);
  const emphasisStyle = { opacity: emphasis.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1] }), transform: [{ scale: emphasis.interpolate({ inputRange: [0, 1], outputRange: [0.985, 1] }) }] };

  return (
    <View style={{ width: p.width, height: p.height, backgroundColor: stage.bg, overflow: 'hidden' }}>
      <View style={[styles.mediaWrap, { left: laid.mediaX, top: laid.mediaY, width: laid.mediaW, height: laid.mediaH }]}>
        {p.mounted && p.post.video ? (
          <NativeVideo video={p.post.video} width={laid.mediaW} height={laid.mediaH} active={p.active} muted={p.muted} onMutedChange={p.onMutedChange} onStatus={onStatus} onMetric={p.onMetric} onProgress={setProgress} />
        ) : p.mounted && p.post.slides?.length ? (
          <Slideshow slides={p.post.slides} width={laid.mediaW} height={laid.mediaH} active={p.active} title={p.post.title} />
        ) : p.mounted ? (
          <EmbedPlayer media={m} width={laid.mediaW} height={laid.mediaH} active={p.active} muted={p.muted} onMutedChange={p.onMutedChange} onStatus={onStatus} onMetric={p.onMetric} onProgress={setProgress} onSkipNext={p.onSkipNext} />
        ) : (
          <View style={{ width: laid.mediaW, height: laid.mediaH }}><MediaLoading label="Getting ready\u2026" /></View>
        )}
      </View>

      {/* Right-side Reels action rail: a true floating overlay, kept clear of the bottom safe edge. */}
      <Animated.View style={[styles.rail, { bottom: bottomSafeEdge + 130 }, emphasisStyle]} pointerEvents="box-none">
        <Action icon="like" filled={p.liked} on={p.liked} count={p.likeCount} label="Like" onPress={p.onLike} hint="Liking quietly establishes a private, anonymous community identity on first use" />
        <Action icon="comment" count={p.commentCount} label="Comment" onPress={p.onComment} hint="Open comments" />
        <Action icon="save" filled={p.saved} on={p.saved} label={p.saved ? 'Saved' : 'Save'} onPress={p.onSave} hint="Stored on this device only" />
        <Action icon="share" label="Share" onPress={p.onShare} />
        <Action icon="more" label="More" onPress={p.onMore} />
      </Animated.View>

      {/* Floating story information + the four distinctive FaithScroll actions, over the lower-left of the video. */}
      <Animated.View style={[styles.bottomWrap, { width: p.width, bottom: bottomSafeEdge + navClearance }, emphasisStyle]} pointerEvents="box-none">
        <Scrim from="bottom" height={280} />
        <View style={styles.bottomContent} pointerEvents="box-none">
          <View style={styles.attrRow} pointerEvents="box-none">
            <Pressable onPress={() => open(m.url)} accessibilityRole="link" accessibilityLabel={overlay ? 'Open the first photo' : `Open original ${m.format} on ${p.post.sourcePlatform}`} hitSlop={8} style={styles.platformBtn}>
              <Text style={styles.platform}>{p.post.sourcePlatform}</Text>
              <Icon name="external" size={11} color={stage.text} />
            </Pressable>
            <Text style={styles.dot}>·</Text>
            <Pressable onPress={() => open(p.post.creator.profileUrl)} accessibilityRole="link" accessibilityLabel={`Creator ${p.post.creator.name}`} style={styles.creatorBtn} hitSlop={6}>
              <Text style={styles.creator} numberOfLines={1}>by {p.post.creator.name}</Text>
            </Pressable>
            <Text style={styles.dot}>·</Text>
            <Text style={styles.fmt} numberOfLines={1}>{status === 'buffering' ? 'Buffering\u2026' : FORMAT_LABEL[m.format]}</Text>
            {support.remoteMute && !overlay ? (
              <Pressable onPress={() => p.onMutedChange(!p.muted)} accessibilityRole="button" accessibilityLabel={p.muted ? 'Unmute' : 'Mute'} accessibilityState={{ selected: !p.muted }} style={styles.mute} hitSlop={8}>
                <Icon name={p.muted ? 'soundOff' : 'soundOn'} size={14} color={stage.text} />
              </Pressable>
            ) : null}
          </View>
          {support.note && p.active ? <Text style={styles.note} numberOfLines={2}>{support.note}</Text> : null}
          <Text style={styles.title} numberOfLines={2}>{p.post.title}</Text>
          {p.post.biblicalLocation ? (
            <Text style={styles.loc}>
              {p.post.biblicalLocation}
              {p.post.pack.region ? <Text style={styles.locDim}> · {p.post.pack.region}</Text> : null}
              {p.post.pack.scripture?.length ? <Text style={styles.locDim}> · {p.post.pack.scripture.map((r) => r.reference).join(' · ')}</Text> : null}
            </Text>
          ) : null}
          {description ? (
            <Pressable onPress={() => setExpanded((e) => !e)} accessibilityRole="button" accessibilityLabel={expanded ? 'Show less' : 'Show more'} hitSlop={4}>
              <Text style={styles.desc} numberOfLines={expanded ? undefined : 2}>
                {description}
                <Text style={styles.more}> {expanded ? 'Less' : 'More'}</Text>
              </Text>
            </Pressable>
          ) : null}
          <View style={styles.toolbar}>
            <ToolbarAction icon="note" label="Note" badge={p.noteCount} onPress={p.onNote} hint="Write a private Bible note about this post" narrow={narrow} />
            <ToolbarAction icon="heritage" label="Heritage" onPress={() => p.onOpenSheet('heritage')} narrow={narrow} />
            <ToolbarAction icon="scripture" label="Scripture" onPress={() => p.onOpenSheet('scripture')} narrow={narrow} />
            <ToolbarAction icon="prayer" label="Prayer" onPress={() => p.onOpenSheet('prayer')} narrow={narrow} />
          </View>
        </View>
        {progress !== null && (
          <View style={styles.progressTrack} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}>
            <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
        )}
      </Animated.View>
    </View>
  );
}
export const PostPage = memo(PostPageImpl);

/**
 * A short radiating burst of small dots, mounted only for the instant after a genuine false->true "on"
 * transition (never on unlike, so it can never read as a fabricated engagement count going up on its own --
 * brief §3A "never fabricate likes or engagement counts"). Purely decorative and native-driver-safe
 * (translateX/Y, scale and opacity only).
 */
function Burst({ color }: { color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start(); }, [v]);
  const DOTS: Array<[number, number]> = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.4], [0, 1.4]];
  const opacity = v.interpolate({ inputRange: [0, 0.6, 1], outputRange: [1, 1, 0] });
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {DOTS.map(([dx, dy], i) => {
        const translateX = v.interpolate({ inputRange: [0, 1], outputRange: [0, dx * 18] });
        const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [0, dy * 18] });
        return <Animated.View key={i} style={[styles.burstDot, { backgroundColor: color, opacity, transform: [{ translateX }, { translateY }, { scale }] }]} />;
      })}
    </View>
  );
}

/** Spring-pops the icon on a genuine false->true "on" transition (never on the reverse, same guard as `Burst`
 *  above), and adds a brief particle burst for the Like action specifically -- Save gets the pop alone, read as
 *  its own "ribbon" motion since a bookmark filling in doesn't carry the same "count went up" implication a
 *  heart does. */
/** 1,200 → "1.2K", 12,500 → "12.5K", 1,000,000 → "1M" — truncates (not rounds) to match common feed conventions. */
export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  const [div, suffix] = n < 1_000_000 ? [1000, 'K'] : [1_000_000, 'M'];
  const v = Math.floor((n / div) * 10) / 10;
  return (Number.isInteger(v) ? String(v) : v.toFixed(1)) + suffix;
}

function Action(a: { count?: number; icon: IconName; filled?: boolean; label: string; on?: boolean; hint?: string; onPress: () => void }) {
  const reduced = useReducedMotion();
  const wasOn = useRef(a.on);
  const pop = useRef(new Animated.Value(1)).current;
  const [burstKey, setBurstKey] = useState(0);
  useEffect(() => {
    if (a.on && !wasOn.current) {
      haptic('success');
      if (!reduced) {
        Animated.sequence([
          Animated.spring(pop, { toValue: 1.3, friction: 3, tension: 220, useNativeDriver: true }),
          Animated.spring(pop, { toValue: 1, friction: 4, tension: 220, useNativeDriver: true }),
        ]).start();
        if (a.icon === 'like') setBurstKey((k) => k + 1);
      }
    }
    wasOn.current = a.on;
  }, [a.on, a.icon, pop, reduced]);
  return (
    <PressableScale onPress={a.onPress} haptic={null} style={styles.railAction} accessibilityRole="button" accessibilityLabel={a.label} accessibilityHint={a.hint} accessibilityState={{ selected: !!a.on }} hitSlop={4}>
      <View style={styles.railIconWrap}>
        {burstKey > 0 && <Burst key={burstKey} color={BRIGHT_GOLD} />}
        <Animated.View style={{ transform: [{ scale: pop }] }}>
          <Icon name={a.icon} size={26} color={a.on ? BRIGHT_GOLD : '#FFFFFF'} filled={a.filled} />
        </Animated.View>
      </View>
      <Text style={styles.railCap} numberOfLines={1}>{a.count !== undefined && a.count > 0 ? formatCount(a.count) : a.label}</Text>
    </PressableScale>
  );
}

function ToolbarAction(a: { icon: IconName; label: string; badge?: number; hint?: string; narrow?: boolean; onPress: () => void }) {
  return (
    <PressableScale onPress={a.onPress} haptic="tap" scale={0.92} style={styles.toolbarAction} accessibilityRole="button" accessibilityLabel={a.label} accessibilityHint={a.hint} hitSlop={4}>
      <View>
        <Icon name={a.icon} size={18} color={BRIGHT_GOLD} />
        {!!a.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{a.badge > 9 ? '9+' : a.badge}</Text>
          </View>
        )}
      </View>
      {!a.narrow && <Text style={styles.toolbarCap} numberOfLines={1}>{a.label}</Text>}
    </PressableScale>
  );
}

const FORMAT_LABEL = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

const SHADOW = { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.5, shadowRadius: 3, elevation: 4 } as const;

const styles = lazyStyles(() => StyleSheet.create({
  mediaWrap: { position: 'absolute', backgroundColor: stage.bg },
  rail: { position: 'absolute', right: space.sm, alignItems: 'center', gap: space.md, zIndex: 5 },
  railAction: { alignItems: 'center', minWidth: 44, minHeight: 44, justifyContent: 'center', ...SHADOW },
  railIconWrap: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  burstDot: { position: 'absolute', left: '50%', top: '50%', width: 5, height: 5, borderRadius: 3, marginLeft: -2.5, marginTop: -2.5 },
  railCap: { color: '#FFFFFF', fontSize: 10.5, marginTop: 2, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 3 },
  bottomWrap: { position: 'absolute', left: 0, justifyContent: 'flex-end' },
  bottomContent: { paddingHorizontal: space.md, paddingRight: space.xl * 2, paddingBottom: space.xs, gap: 3 },
  note: { color: stage.text, fontSize: type.caption, lineHeight: 15 },
  fmt: { color: stage.text, fontSize: type.caption, flexShrink: 0 },
  mute: { marginLeft: 'auto', flexShrink: 0, backgroundColor: 'rgba(241,234,217,0.2)', borderRadius: radius.pill, minWidth: 28, minHeight: 28, alignItems: 'center', justifyContent: 'center' },
  attrRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  platformBtn: { flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 0 },
  platform: { color: stage.text, fontSize: type.caption, fontWeight: '700', letterSpacing: 0.3 },
  dot: { color: 'rgba(241,234,217,0.7)', fontSize: type.caption, flexShrink: 0 },
  creatorBtn: { flexShrink: 1, minWidth: 0 },
  creator: { color: stage.text, fontSize: type.caption, flexShrink: 1 },
  loc: { color: '#FFFFFF', fontSize: type.caption, fontWeight: '700', textShadowColor: 'rgba(0,0,0,0.7)', textShadowRadius: 3 },
  locDim: { color: stage.dim, fontWeight: '400' },
  title: { color: '#FFFFFF', fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700', lineHeight: 22, textShadowColor: 'rgba(0,0,0,0.6)', textShadowRadius: 4 },
  desc: { color: stage.text, fontSize: type.small, lineHeight: 18 },
  more: { color: BRIGHT_GOLD, fontWeight: '700' },
  toolbar: { flexDirection: 'row', alignItems: 'center', marginTop: space.xs, backgroundColor: 'rgba(20,17,12,0.6)', borderRadius: radius.lg, paddingHorizontal: space.xs, alignSelf: 'flex-start' },
  toolbarAction: { flexDirection: 'row', alignItems: 'center', gap: 5, minHeight: 40, paddingHorizontal: space.sm, paddingVertical: space.xs },
  toolbarCap: { color: BRIGHT_GOLD, fontSize: 11.5, fontWeight: '700' },
  badge: { position: 'absolute', top: -5, right: -9, backgroundColor: BRIGHT_GOLD, borderRadius: radius.sm, minWidth: 14, minHeight: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: stage.onGold, fontSize: 8.5, fontWeight: '800' },
  progressTrack: { height: 2.5, backgroundColor: 'rgba(255,255,255,0.22)', borderRadius: 2 },
  progressFill: { height: '100%', backgroundColor: BRIGHT_GOLD, borderRadius: 2 },
}));
