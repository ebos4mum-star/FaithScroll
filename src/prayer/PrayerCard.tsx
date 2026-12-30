import { haptic, PressableScale } from '../ui/motion';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg from 'react-native-svg';
import { Icon, type IconName } from '../ui/Icon';
import { colors, lazyStyles, radius, reading, serif, space, type } from '../theme';
import { categoryTint, PrayerGlyph } from './world/PrayerGlyphs';

/**
 * A prayer request, presented as a letter rather than a post: who is asking (or "Anonymous"), the words in serif,
 * and a calm row of actions. The main gesture is "I prayed for you". There are no like counts, rankings or streaks.
 */
export function PrayerCard(p: { who: string; anonymous?: boolean; category: string; answered?: boolean; tag?: string; body: string; footnote?: string; testimony?: string; contemplative?: boolean; children?: React.ReactNode }) {
  if (p.contemplative) {
    // A prayer kept from a place: no avatar or metadata, just the place and the words, set with room to breathe.
    return (
      <View style={[st.card, st.still]} accessibilityLabel={`Prayer for ${p.who}`}>
        <Text style={st.stillPlace}>{p.who}</Text>
        <View style={st.stillRule} />
        <Text style={st.stillBody}>{p.body}</Text>
        {p.children}
      </View>
    );
  }
  // A quiet "kept letter" frame, in the request's own category color — a corner seal plus a faint background
  // watermark of its original glyph — the same "themed frame around real content" pattern Daily Faith uses
  // around its own reading/writing steps, so each category reads as its own small, recognizable place on the
  // page without ever touching the real words, the writing surface, or the actions below them.
  const tint = categoryTint(p.category);
  return (
    <View style={[st.card, p.answered && st.cardAnswered, { borderColor: tint + '40' }]} accessibilityLabel={`${p.anonymous ? 'Anonymous' : p.who} prayer request, ${p.category}${p.answered ? ', answered' : ''}`}>
      <View pointerEvents="none" style={st.watermark}>
        <Svg width={56} height={56} viewBox="-28 -28 56 56"><PrayerGlyph category={p.category} color={tint} size={48} /></Svg>
      </View>
      <View style={[st.seal, { backgroundColor: tint }]}>
        <Svg width={14} height={14} viewBox="-9 -9 18 18"><PrayerGlyph category={p.category} color="#FFFFFF" size={14} /></Svg>
      </View>
      {p.tag ? <Text style={st.tag}>{p.tag}</Text> : null}
      <View style={st.head}>
        <View style={[st.avatar, p.anonymous && st.avatarAnon]}>
          {p.anonymous ? <Icon name="prayer" size={16} color={colors.olive} strokeWidth={1.5} /> : <Text style={st.initial}>{p.who.replace(/^@/, '').charAt(0).toUpperCase() || '·'}</Text>}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={st.who} numberOfLines={1}>{p.who}</Text>
          <Text style={st.meta}>{p.category}</Text>
        </View>
        {p.answered ? <View style={st.answered}><Icon name="check" size={12} color={colors.olive} /><Text style={st.answeredText}>Answered</Text></View> : null}
      </View>
      <Text style={st.body}>{p.body}</Text>
      {p.testimony ? <View style={st.testimony}><Text style={st.testimonyLabel}>How it was answered</Text><Text style={st.testimonyText}>{p.testimony}</Text></View> : null}
      {p.footnote ? <Text style={st.foot}>{p.footnote}</Text> : null}
      {p.children}
    </View>
  );
}

/** The one warm primary action on a request. Not a counter: pressing it quietly lets the person know. */
export function PrayAction({ done, onPress, labelDone = 'You prayed', label = 'I prayed for you' }: { done: boolean; onPress: () => void; labelDone?: string; label?: string }) {
  return (
    <PressableScale haptic={null} onPress={() => { haptic('success'); onPress(); }} accessibilityRole="button" accessibilityLabel={done ? labelDone : label} accessibilityState={{ selected: done }} style={[st.pray, done && st.prayDone]}>
      <Icon name="prayer" size={16} color={done ? colors.olive : colors.onGold} strokeWidth={1.75} />
      <Text style={[st.prayText, done && { color: colors.olive }]}>{done ? labelDone : label}</Text>
    </PressableScale>
  );
}

/** Secondary actions: quiet text with a small icon, no boxes. */
export function QuietAction({ label, icon, onPress, on }: { label: string; icon?: IconName; onPress: () => void; on?: boolean }) {
  return (
    <PressableScale haptic={null} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: !!on }} style={st.quiet} hitSlop={4}>
      {icon ? <Icon name={icon} size={15} color={on ? colors.olive : colors.textDim} /> : null}
      <Text style={[st.quietText, on && { color: colors.olive, fontWeight: '700' }]}>{label}</Text>
    </PressableScale>
  );
}

export const ActionRow = ({ children }: { children: React.ReactNode }) => <View style={st.actions}>{children}</View>;

/** A response or encouragement, set as a quiet quotation. */
export function Quote({ children, by }: { children: React.ReactNode; by?: string }) {
  return (
    <View style={st.quote}>
      <Text style={st.quoteText}>{children}</Text>
      {by ? <Text style={st.quoteBy}>{by}</Text> : null}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.xl, marginBottom: space.lg, borderWidth: 2, position: 'relative', overflow: 'hidden' },
  watermark: { position: 'absolute', right: -6, bottom: -6, opacity: 0.1 },
  seal: { position: 'absolute', left: -space.sm, top: -space.sm, width: 28, height: 28, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.18, shadowRadius: 3, shadowOffset: { width: 0, height: 2 }, elevation: 3, zIndex: 2 },
  still: { paddingVertical: space.xxl, alignItems: 'center' },
  stillPlace: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.6, textTransform: 'uppercase', textAlign: 'center' },
  stillRule: { width: 36, height: 1, backgroundColor: colors.goldDim, marginVertical: space.lg },
  stillBody: { color: colors.text, fontFamily: serif, fontStyle: 'italic', fontSize: reading.size, lineHeight: reading.line, textAlign: 'center' },
  cardAnswered: { borderLeftWidth: 3, borderLeftColor: colors.olive },
  tag: { color: colors.dawn, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.4, textTransform: 'uppercase', marginBottom: space.sm },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.md },
  avatar: { width: 36, height: 36, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  avatarAnon: { backgroundColor: colors.oliveSoft },
  initial: { color: colors.gold, fontFamily: serif, fontSize: type.bodyLg, fontWeight: '700' },
  who: { color: colors.text, fontWeight: '700', fontSize: type.body },
  meta: { color: colors.textDim, fontSize: type.caption, marginTop: 1 },
  answered: { flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: colors.oliveSoft, borderRadius: radius.pill, paddingHorizontal: space.md, paddingVertical: space.xs },
  answeredText: { color: colors.olive, fontSize: type.caption, fontWeight: '700' },
  body: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 26 },
  testimony: { backgroundColor: colors.oliveSoft, borderRadius: radius.md, padding: space.lg, marginTop: space.lg },
  testimonyLabel: { color: colors.olive, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: space.xs },
  testimonyText: { color: colors.text, fontFamily: serif, fontStyle: 'italic', fontSize: type.bodyLg, lineHeight: 25 },
  foot: { color: colors.textDim, fontSize: type.caption, marginTop: space.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.md, marginTop: space.lg },
  pray: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.lg, minHeight: 44 },
  prayDone: { backgroundColor: colors.oliveSoft },
  prayText: { color: colors.onGold, fontWeight: '700', fontSize: type.body },
  quiet: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minHeight: 44, paddingHorizontal: space.xs },
  quietText: { color: colors.textDim, fontSize: type.small, fontWeight: '600' },
  quote: { borderLeftWidth: 2, borderLeftColor: colors.goldDim, paddingLeft: space.md, marginTop: space.md },
  quoteText: { color: colors.text, fontFamily: serif, fontStyle: 'italic', fontSize: type.body, lineHeight: 22 },
  quoteBy: { color: colors.textDim, fontSize: type.caption, marginTop: space.xs },
}));
