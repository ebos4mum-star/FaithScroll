import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { PressableScale } from '../../ui/motion';
import { colors, radius, space, type } from '../../theme';
import type { Topic } from '../topics';
import { AnimatedTopicArt } from '../TopicArt';
import { EnvironmentScene } from './EnvironmentScene';
import { familyForCategory } from './families';

/**
 * One illustrated tile for a single topic, keyed to its category's environment family — the shared building
 * block behind both the FeaturedHeart "Today" grid and the ExploreTopics browsable library, so a topic reads
 * as a small storybook scene (its own sky, its own silhouette) rather than a plain list row or icon chip.
 * Purely presentational over real topic data — `onPress`/accessibility behave exactly like the row it replaces.
 */
export function TopicTile({ topic, onPress, size = 108, meta }: { topic: Topic; onPress: () => void; size?: number; meta?: string }) {
  const family = familyForCategory(topic.category);
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={topic.title} haptic={null} style={[t.tile, { width: size }]}>
      <View style={[t.scene, { width: size, height: size }]}>
        <EnvironmentScene family={family} variant="tile" width={size} height={size} />
        <View style={t.artWrap}>
          <AnimatedTopicArt topicId={topic.id} />
        </View>
      </View>
      <Text style={t.label} numberOfLines={1}>{topic.title}</Text>
      {meta && <Text style={t.meta} numberOfLines={1}>{meta}</Text>}
    </PressableScale>
  );
}

const t = StyleSheet.create({
  tile: { alignItems: 'center', gap: space.xs },
  scene: { borderRadius: radius.lg, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  artWrap: { position: 'absolute', width: '58%', height: '58%' },
  label: { color: colors.text, fontSize: type.small, fontWeight: '700', textAlign: 'center' },
  meta: { color: colors.textFaint, fontSize: type.caption, textAlign: 'center' },
});
