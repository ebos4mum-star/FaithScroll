import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { BackBar, BottomSheet, ScreenTitle, Section } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { LIFE_TOPICS, type LifeTopic } from './topics';
import { TopicDetail } from './TopicDetail';

/** Life in Bible Times (docs/32 Phase 3): the 20-topic landing grid, reached from Discover like Footprints
 * of History -- no new bottom tab, same pattern. */
export function LifeHome({ onBack, onOpenScripture }: { onBack: () => void; onOpenScripture?: (reference: string) => void }) {
  const [open, setOpen] = useState<LifeTopic | null>(null);
  return (
    <View style={{ flex: 1 }}>
      <BackBar label="Discover" onPress={onBack} />
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: space.xxl }} testID="life-home">
        <ScreenTitle title="Life in Bible Times" subtitle="What everyday life really looked like, for the people Scripture is about" />
        <Section title={`${LIFE_TOPICS.length} topics`}>
          <View style={st.grid}>
            {LIFE_TOPICS.map((t) => (
              <Pressable key={t.id} onPress={() => setOpen(t)} accessibilityRole="button" accessibilityLabel={t.title} style={st.card}>
                <View style={st.iconWrap}><Icon name={t.icon} size={22} color={colors.gold} /></View>
                <Text style={st.cardTitle}>{t.title}</Text>
                <Text style={st.cardSummary} numberOfLines={2}>{t.summary}</Text>
              </Pressable>
            ))}
          </View>
        </Section>
      </ScrollView>
      <BottomSheet visible={!!open} onClose={() => setOpen(null)} title={open?.title ?? ''} tall>
        {open && <TopicDetail topic={open} onOpenScripture={(ref) => { setOpen(null); onOpenScripture?.(ref); }} />}
      </BottomSheet>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -space.xs },
  card: { width: '50%', padding: space.xs },
  iconWrap: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  cardTitle: { color: colors.text, fontWeight: '700', fontSize: type.body },
  cardSummary: { color: colors.textDim, fontSize: type.small, marginTop: 2, lineHeight: 17 },
}));
