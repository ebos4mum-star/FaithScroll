import React, { memo, useCallback, useState } from 'react';
import { openExternal } from '../web/openExternal';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import type { Post } from '../types';
import { EmbedPlayer, type PlayerMetric } from '../media/EmbedPlayer';
import type { PlayerStatus } from '../media/playerState';
import { Icon, type IconName } from '../ui/Icon';
import { colors, serif, lazyStyles, radius, space, type } from '../theme';
import { MediaLoading } from '../media/MediaCard';
import { Slideshow } from '../media/Slideshow';
import { ACTION_BAR_HEIGHT, NOTE_HEIGHT, pageLayout } from './layout';
import type { SheetKind } from './Sheets';
import { safeExternalUrl } from '../community/guard';
import { playbackSupport } from '../media/support';

const open = (u: string | undefined) => { const safe = u ? safeExternalUrl(u) : null; if (safe) openExternal(safe); };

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
  /** Real community counts; undefined when the community service is not live (nothing is invented). */
  likeCount?: number;
  commentCount?: number;
}

/**
 * One full-screen page. LAYOUT RULE: the player fills the area above the action bar and NOTHING is drawn
 * over it. Attribution, title and all eight actions live in the native bar below.
 */
const BRAND_HEIGHT = 30;

function PostPageImpl(p: Props) {
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const m = p.post.media;
  const support = playbackSupport(m);
  // The note is part of the bar, so reserve its height up front: without it the eight actions are pushed past the page bottom (under the tab bar).
  const laid = pageLayout(p.width, p.height, ACTION_BAR_HEIGHT + (support.note ? NOTE_HEIGHT : 0));
  // A slim FaithScroll mark sits above the video, never over it (providers forbid overlays on their players).
  const mediaW = laid.mediaW, mediaH = Math.max(200, laid.mediaH - BRAND_HEIGHT);
  const onStatus = useCallback((st: PlayerStatus) => setStatus(st), []);

  return (
    <View style={{ width: p.width, height: p.height, backgroundColor: colors.bg }}>
      <View style={styles.brand} accessibilityRole="header"><Text style={styles.brandText}>FaithScroll</Text></View>
      <View style={{ height: mediaH, backgroundColor: colors.mediaBg, alignItems: 'center' }}>
        {p.mounted && p.post.slides?.length ? (
          <Slideshow slides={p.post.slides} width={mediaW} height={mediaH} active={p.active} title={p.post.title} />
        ) : p.mounted ? (
          <EmbedPlayer media={m} width={mediaW} height={mediaH} active={p.active} muted={p.muted} onMutedChange={p.onMutedChange} onStatus={onStatus} onMetric={p.onMetric} />
        ) : (
          <View style={{ width: mediaW, height: mediaH }}><MediaLoading label="Getting ready…" /></View>
        )}
      </View>

      <View style={styles.bar}>
        <View style={styles.attrRow}>
          <Pressable onPress={() => open(m.url)} accessibilityRole="link" accessibilityLabel={m.provider === 'authorized' ? 'Open the first photo' : `Open original ${m.format} on ${p.post.sourcePlatform}`} hitSlop={8} style={styles.platformBtn}>
            <Text style={styles.platform}>{p.post.sourcePlatform}</Text>
            <Icon name="external" size={11} color={colors.textDim} />
          </Pressable>
          <Text style={styles.dot}>·</Text>
          <Pressable onPress={() => open(p.post.creator.profileUrl)} accessibilityRole="link" accessibilityLabel={`Creator ${p.post.creator.name}`} style={{ flexShrink: 1 }} hitSlop={6}>
            <Text style={styles.creator} numberOfLines={1}>by {p.post.creator.name}</Text>
          </Pressable>
          <Text style={styles.dot}>·</Text>
          <Text style={styles.fmt}>{status === 'buffering' ? 'Buffering…' : FORMAT_LABEL[m.format]}</Text>
          <View style={{ flex: 1 }} />
          <Pressable onPress={p.onMore} accessibilityRole="button" accessibilityLabel="More options" style={styles.mute} hitSlop={8}>
            <Icon name="more" size={16} />
          </Pressable>
          {support.remoteMute && m.provider !== 'authorized' ? (
            <Pressable onPress={() => p.onMutedChange(!p.muted)} accessibilityRole="button" accessibilityLabel={p.muted ? 'Unmute' : 'Mute'} accessibilityState={{ selected: !p.muted }} style={styles.mute} hitSlop={8}>
              <Icon name={p.muted ? 'soundOff' : 'soundOn'} size={16} />
            </Pressable>
          ) : null}
        </View>
        {support.note && p.active ? <Text style={styles.note} accessibilityRole="text" testID="playback-note">{support.note}</Text> : null}
        <Text style={styles.title} numberOfLines={2}>{p.post.title}</Text>
        {p.post.biblicalLocation ? <View style={styles.locRow}><Icon name="pin" size={12} color={colors.olive} /><Text style={styles.loc} numberOfLines={1}>{p.post.biblicalLocation}{p.post.pack.region ? <Text style={styles.locDim}> · {p.post.pack.region}</Text> : null}{p.post.pack.scripture?.length ? <Text style={styles.locDim}> · {p.post.pack.scripture.slice(0, 2).map((r) => r.reference).join(' · ')}</Text> : null}</Text></View> : null}

        <View style={styles.actions}>
          <View style={styles.social}>
            <Action quiet icon="like" filled={p.liked} label="Like" count={p.likeCount} on={p.liked} onPress={p.onLike} hint="Your like is private to this device unless you are signed in to a community account" />
            <Action quiet icon="comment" label="Comment" count={p.commentCount} onPress={p.onComment} hint="Open comments" />
            <Action quiet icon="save" filled={p.saved} label={p.saved ? 'Saved' : 'Save'} on={p.saved} onPress={p.onSave} hint="Stored on this device only" />
            <Action quiet icon="share" label="Share" onPress={p.onShare} />
          </View>
          <View style={styles.study}>
            <Action icon="note" label="Note" badge={p.noteCount} gold onPress={p.onNote} hint="Write a private Bible note about this post" />
            <Action icon="heritage" label="Heritage" gold onPress={() => p.onOpenSheet('heritage')} />
            <Action icon="scripture" label="Scripture" gold onPress={() => p.onOpenSheet('scripture')} />
            <Action icon="prayer" label="Prayer" gold onPress={() => p.onOpenSheet('prayer')} />
          </View>
        </View>
      </View>
    </View>
  );
}
export const PostPage = memo(PostPageImpl);

function Action(a: { quiet?: boolean; count?: number; icon: IconName; filled?: boolean; label: string; on?: boolean; gold?: boolean; badge?: number; hint?: string; onPress: () => void }) {
  const tint = a.on || a.gold ? colors.gold : colors.text;
  // Very narrow phones (≤ 340 pt, e.g. iPhone SE 1st gen): icons only, so labels never truncate ("Herita…"). Names stay available to screen readers.
  const narrow = useWindowDimensions().width <= 340;
  return (
    <Pressable onPress={a.onPress} style={styles.action} accessibilityRole="button" accessibilityLabel={a.label} accessibilityHint={a.hint} accessibilityState={{ selected: !!a.on }} hitSlop={4}>
      <View>
        <Icon name={a.icon} size={24} color={tint} filled={a.filled} />
        {!!a.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{a.badge > 9 ? '9+' : a.badge}</Text>
          </View>
        )}
      </View>
      {(narrow ? (a.count !== undefined && a.count > 0) : (!a.quiet || (a.count !== undefined && a.count > 0))) && <Text style={[styles.cap, a.on && { color: colors.gold }, a.gold && { color: colors.gold }]} numberOfLines={1}>{a.count !== undefined && a.count > 0 ? String(a.count) : a.label}</Text>}
    </Pressable>
  );
}

const FORMAT_LABEL = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

const styles = lazyStyles(() => StyleSheet.create({
  brand: { height: BRAND_HEIGHT, backgroundColor: colors.mediaBg, alignItems: 'center', justifyContent: 'center' },
  brandText: { color: colors.gold, fontFamily: serif, fontSize: type.small, letterSpacing: 3, textTransform: 'uppercase', fontWeight: '600' },
  locDim: { color: colors.textDim, fontWeight: '400' },
  note: { color: colors.textDim, fontSize: type.caption, lineHeight: 15, paddingHorizontal: space.xs },
  fmt: { color: colors.textDim, fontSize: type.caption },
  mute: { backgroundColor: colors.surfaceHi, borderRadius: radius.pill, minWidth: 32, minHeight: 32, alignItems: 'center', justifyContent: 'center' },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.xs },
  bar: { flex: 1, paddingHorizontal: space.md, paddingTop: space.sm, gap: space.xs },
  attrRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  platformBtn: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  platform: { color: colors.textDim, fontSize: type.caption, fontWeight: '700', letterSpacing: 0.3 },
  dot: { color: colors.textFaint, fontSize: type.caption },
  creator: { color: colors.textDim, fontSize: type.caption, flexShrink: 1 },
  loc: { color: colors.olive, fontSize: type.caption, fontWeight: '600', flexShrink: 2 },
  title: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, fontWeight: '600', lineHeight: 23, paddingHorizontal: space.xs },
  actions: { flexDirection: 'row', alignItems: 'center', marginTop: space.xs, gap: space.sm },
  social: { flex: 0.85, flexDirection: 'row', alignItems: 'center' },
  study: { flex: 1.3, flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surfaceHi, borderRadius: radius.lg, paddingHorizontal: space.xs },
  action: { flex: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  cap: { color: colors.textDim, fontSize: 10.5, marginTop: 3, fontWeight: '600' },
  badge: { position: 'absolute', top: -4, right: -10, backgroundColor: colors.gold, borderRadius: radius.sm, minWidth: 16, minHeight: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: colors.onGold, fontSize: 9, fontWeight: '800' },
}));
