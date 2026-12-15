import React, { memo, useCallback, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import { EmbedPlayer, type PlayerMetric } from '../media/EmbedPlayer';
import type { PlayerStatus } from '../media/playerState';
import { adapterFor } from '../media/registry';
import { colors } from '../theme';
import type { SheetKind } from './Sheets';

export const INFO_HEIGHT = 214; // everything below the player: attribution, title, action rows

interface Props {
  post: Post;
  width: number;
  height: number;
  mounted: boolean;
  active: boolean;
  muted: boolean;
  liked: boolean;
  saved: boolean;
  onMutedChange: (m: boolean) => void;
  onLike: () => void;
  onSave: () => void;
  onComment: () => void;
  onShare: () => void;
  onOpenSheet: (k: SheetKind) => void;
  onMetric: (m: PlayerMetric) => void;
}

/**
 * One full-screen page. LAYOUT RULE: the player rectangle is centred in the upper area and
 * NOTHING is drawn over it. Attribution and every action live in the native area below it.
 */
function PostPageImpl(p: Props) {
  const adapter = adapterFor(p.post.media);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const maxH = Math.max(160, p.height - INFO_HEIGHT);
  const ratio = adapter.aspectRatio(p.post.media);
  let mw = p.width;
  let mh = mw / ratio;
  if (mh > maxH) {
    mh = maxH;
    mw = mh * ratio;
  }
  const min = adapter.capabilities.minSize;
  if (min.width && mw < min.width) mw = min.width;
  if (min.height && mh < min.height) mh = min.height;

  const onStatus = useCallback((st: PlayerStatus) => setStatus(st), []);
  const openCreator = () => p.post.creator.profileUrl && Linking.openURL(p.post.creator.profileUrl).catch(() => {});

  return (
    <View style={{ width: p.width, height: p.height, backgroundColor: colors.bg }}>
      <View style={{ height: maxH, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' }}>
        {p.mounted ? (
          <EmbedPlayer media={p.post.media} width={mw} height={mh} active={p.active} muted={p.muted} onMutedChange={p.onMutedChange} onStatus={onStatus} onMetric={p.onMetric} />
        ) : (
          <View style={{ width: mw, height: mh, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={styles.paused}>Scroll here to load</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.attrRow}>
          <Pressable onPress={() => Linking.openURL(p.post.media.url).catch(() => {})} accessibilityRole="link" accessibilityLabel={`Open original on ${p.post.sourcePlatform}`}>
            <Text style={styles.platform}>{p.post.sourcePlatform} ↗</Text>
          </Pressable>
          <Pressable onPress={openCreator} accessibilityRole="link" style={{ flexShrink: 1 }}>
            <Text style={styles.creator} numberOfLines={1}>by {p.post.creator.name}</Text>
          </Pressable>
          {status === 'buffering' && <Text style={styles.buffer}>Buffering…</Text>}
          {p.post.verification.status === 'unverified' && <Text style={styles.warn}>Unverified</Text>}
        </View>
        <Text style={styles.title} numberOfLines={2}>{p.post.title}</Text>
        {p.post.biblicalLocation && <Text style={styles.loc}>📍 {p.post.biblicalLocation}</Text>}

        <View style={styles.row}>
          <Action label={p.liked ? '♥' : '♡'} caption="Like" on={p.liked} onPress={p.onLike} />
          <Action label="💬" caption="Comment" onPress={p.onComment} />
          <Action label={p.saved ? '🔖' : '🏷'} caption={p.saved ? 'Saved' : 'Save'} on={p.saved} onPress={p.onSave} />
          <Action label="↗" caption="Share" onPress={p.onShare} />
        </View>
        <View style={styles.row}>
          <Pill label="🏛  Heritage" onPress={() => p.onOpenSheet('heritage')} />
          <Pill label="📖  Scripture" onPress={() => p.onOpenSheet('scripture')} />
          <Pill label="🙏  Prayer" onPress={() => p.onOpenSheet('prayer')} />
        </View>
        <Text style={styles.demo}>Like, save and comment are demo actions stored on this device only. They are not real engagement.</Text>
      </View>
    </View>
  );
}
export const PostPage = memo(PostPageImpl);

function Action({ label, caption, on, onPress }: { label: string; caption: string; on?: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.action} accessibilityRole="button" accessibilityLabel={caption} accessibilityState={{ selected: !!on }} hitSlop={6}>
      <Text style={[styles.actionIcon, on && { color: colors.gold }]}>{label}</Text>
      <Text style={[styles.actionCap, on && { color: colors.gold }]}>{caption}</Text>
    </Pressable>
  );
}
function Pill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.pill} accessibilityRole="button" accessibilityLabel={label.replace(/[^\w ]/g, '').trim()}>
      <Text style={styles.pillText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  info: { flex: 1, paddingHorizontal: 16, paddingTop: 10, gap: 6 },
  attrRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  platform: { color: colors.bg, backgroundColor: colors.gold, fontSize: 11, fontWeight: '800', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  creator: { color: colors.textDim, fontSize: 13 },
  buffer: { color: colors.textFaint, fontSize: 11 },
  warn: { color: colors.danger, fontSize: 11, fontWeight: '700' },
  title: { color: colors.text, fontSize: 17, fontWeight: '700', lineHeight: 22 },
  loc: { color: colors.gold, fontSize: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 2 },
  action: { alignItems: 'center', minWidth: 64, paddingVertical: 2 },
  actionIcon: { color: colors.text, fontSize: 22 },
  actionCap: { color: colors.textDim, fontSize: 11 },
  pill: { flex: 1, backgroundColor: colors.surfaceHi, borderColor: colors.goldDim, borderWidth: 1, borderRadius: 999, paddingVertical: 9, alignItems: 'center' },
  pillText: { color: colors.text, fontWeight: '600', fontSize: 13 },
  demo: { color: colors.textFaint, fontSize: 10 },
  paused: { color: colors.textFaint, fontSize: 12 },
});
