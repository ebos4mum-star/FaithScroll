import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usableCoverImage } from '../content/coverImage';
import { fmtDuration } from '../content/duration';
import { Cover } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, space, type } from '../theme';
import type { PlaceMatch } from './placesIndex';

/**
 * A compact "see the real place" card for the Bible reader: thumbnail, location name, the Scripture reference it
 * matches, the reel's length, and a Watch button. Never shown unless a catalog reel is actually connected to the
 * passage being read (no placeholders). `onWatch` opens the reel; the caller is responsible for returning to the
 * exact reading position afterward (the Bible tab stays mounted, so its scroll position is kept automatically).
 */
export function LocationPreview({ match, onWatch }: { match: PlaceMatch; onWatch: () => void }) {
  const { post, reference } = match;
  const image = usableCoverImage(post.pack);
  return (
    <Pressable onPress={onWatch} accessibilityRole="button" accessibilityLabel={`Watch ${post.pack.name}, filmed at the real location, ${reference}`} style={s.row}>
      <Cover title={post.pack.name} image={image} height={64} style={s.thumb} />
      <View style={{ flex: 1 }}>
        <Text style={s.eyebrow} numberOfLines={1}>SEE THE PLACE · {reference}</Text>
        <Text style={s.name} numberOfLines={1}>{post.pack.name}</Text>
        <Text style={s.meta} numberOfLines={1}>{post.pack.region}{post.durationSec ? ` · ${fmtDuration(post.durationSec)}` : ''}</Text>
      </View>
      <View style={s.watch}><Icon name="play" size={14} color={colors.onGold} /><Text style={s.watchText}>Watch</Text></View>
    </Pressable>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.sm, marginTop: space.sm },
  thumb: { width: 80, borderRadius: radius.md },
  eyebrow: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase' },
  name: { color: colors.text, fontWeight: '700', fontSize: type.body, marginTop: 2 },
  meta: { color: colors.textDim, fontSize: type.caption, marginTop: 1 },
  watch: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.md, minHeight: 32, justifyContent: 'center' },
  watchText: { color: colors.onGold, fontWeight: '800', fontSize: type.small },
}));
