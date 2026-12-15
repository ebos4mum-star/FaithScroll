import React, { memo, useCallback, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import { EmbedPlayer, type PlayerMetric } from '../media/EmbedPlayer';
import type { PlayerStatus } from '../media/playerState';
import { Icon, type IconName } from '../ui/Icon';
import { colors, serif, lazyStyles, radius, space, type } from '../theme';
import { pageLayout } from './layout';
import type { SheetKind } from './Sheets';
import { safeExternalUrl } from '../community/guard';

const open = (u: string | undefined) => { const safe = u ? safeExternalUrl(u) : null; if (safe) Linking.openURL(safe).catch(() => {}); };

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
function PostPageImpl(p: Props) {
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const { mediaW, mediaH } = pageLayout(p.width, p.height);
  const onStatus = useCallback((st: PlayerStatus) => setStatus(st), []);
  const m = p.post.media;

  return (
    <View style={{ width: p.width, height: p.height, backgroundColor: colors.bg }}>
      <View style={{ height: mediaH, backgroundColor: '#000', alignItems: 'center' }}>
        {p.mounted ? (
          <EmbedPlayer media={m} width={mediaW} height={mediaH} active={p.active} muted={p.muted} onMutedChange={p.onMutedChange} onStatus={onStatus} onMetric={p.onMetric} />
        ) : (
          <View style={{ width: mediaW, height: mediaH, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={styles.paused}>Scroll here to load</Text>
          </View>
        )}
      </View>

      <View style={styles.bar}>
        <View style={styles.attrRow}>
          <Pressable onPress={() => open(m.url)} accessibilityRole="link" accessibilityLabel={`Open original ${m.format} on ${p.post.sourcePlatform}`} hitSlop={6}>
            <Text style={styles.platform}>{p.post.sourcePlatform} ↗</Text>
          </Pressable>
          <Pressable onPress={() => open(p.post.creator.profileUrl)} accessibilityRole="link" style={{ flexShrink: 1 }}>
            <Text style={styles.creator} numberOfLines={1}>by {p.post.creator.name}</Text>
          </Pressable>
          {p.post.biblicalLocation && <View style={styles.locRow}><Icon name="pin" size={12} color={colors.gold} /><Text style={styles.loc} numberOfLines={1}>{p.post.biblicalLocation}</Text></View>}
          <Text style={styles.fmt}>{FORMAT_LABEL[m.format]}</Text>
          {status === 'buffering' && <Text style={styles.buffer}>Buffering…</Text>}
          <View style={{ flex: 1 }} />
          <Pressable onPress={p.onMore} accessibilityRole="button" accessibilityLabel="More options" style={styles.mute} hitSlop={8}>
            <Icon name="more" size={16} />
          </Pressable>
          <Pressable onPress={() => p.onMutedChange(!p.muted)} accessibilityRole="button" accessibilityLabel={p.muted ? 'Unmute' : 'Mute'} style={styles.mute} hitSlop={8}>
            <Icon name={p.muted ? 'soundOff' : 'soundOn'} size={16} />
          </Pressable>
        </View>
        <Text style={styles.title} numberOfLines={2}>{p.post.title}</Text>

        <View style={styles.actions}>
          <Action icon="like" filled={p.liked} label="Like" count={p.likeCount} on={p.liked} onPress={p.onLike} hint="Your like is private to this device unless you are signed in to a community account" />
          <Action icon="comment" label="Comment" count={p.commentCount} onPress={p.onComment} hint="Open comments" />
          <Action icon="save" filled={p.saved} label={p.saved ? 'Saved' : 'Save'} on={p.saved} onPress={p.onSave} hint="Demo action, stored on this device only" />
          <Action icon="share" label="Share" onPress={p.onShare} />
          <Action icon="note" label="Note" badge={p.noteCount} onPress={p.onNote} hint="Write a private Bible note about this post" />
          <View style={styles.divider} />
          <Action icon="heritage" label="Heritage" gold onPress={() => p.onOpenSheet('heritage')} />
          <Action icon="scripture" label="Scripture" gold onPress={() => p.onOpenSheet('scripture')} />
          <Action icon="prayer" label="Prayer" gold onPress={() => p.onOpenSheet('prayer')} />
        </View>
      </View>
    </View>
  );
}
export const PostPage = memo(PostPageImpl);

function Action(a: { count?: number; icon: IconName; filled?: boolean; label: string; on?: boolean; gold?: boolean; badge?: number; hint?: string; onPress: () => void }) {
  const tint = a.on || a.gold ? colors.gold : colors.text;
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
      <Text style={[styles.cap, a.gold && { color: colors.gold }]} numberOfLines={1}>{a.count !== undefined && a.count > 0 ? String(a.count) : a.label}</Text>
    </Pressable>
  );
}

const FORMAT_LABEL = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

const styles = lazyStyles(() => StyleSheet.create({
  fmt: { color: colors.textDim, fontSize: type.caption, borderColor: colors.line, borderWidth: 1, paddingHorizontal: space.sm, paddingVertical: 2, borderRadius: radius.pill },
  mute: { backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xs },
  locRow: { flexDirection: 'row', alignItems: 'center', gap: 3, flexShrink: 2 },
  bar: { flex: 1, paddingHorizontal: space.sm, paddingTop: space.sm, gap: space.xs },
  attrRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs },
  platform: { color: colors.onGold, backgroundColor: colors.gold, fontSize: type.caption, fontWeight: '800', paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.pill, overflow: 'hidden' },
  creator: { color: colors.textDim, fontSize: type.caption, flexShrink: 1 },
  loc: { color: colors.gold, fontSize: type.caption, flexShrink: 2 },
  buffer: { color: colors.textFaint, fontSize: type.caption },
  title: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700', lineHeight: 23, paddingHorizontal: space.xs },
  actions: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  action: { flex: 1, alignItems: 'center', minHeight: 48, justifyContent: 'center' },
  cap: { color: colors.textDim, fontSize: 10.5, marginTop: 3, fontWeight: '600' },
  divider: { width: 1, height: 30, backgroundColor: colors.line, marginHorizontal: 2 },
  badge: { position: 'absolute', top: -4, right: -10, backgroundColor: colors.gold, borderRadius: radius.sm, minWidth: 16, minHeight: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  badgeText: { color: colors.onGold, fontSize: 9, fontWeight: '800' },
  paused: { color: colors.textFaint, fontSize: type.caption },
}));
