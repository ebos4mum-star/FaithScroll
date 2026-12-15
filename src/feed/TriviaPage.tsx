import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { TriviaQuestion } from '../data/trivia';
import { colors, lazyStyles, serif, radius, space, type } from '../theme';

/** Optional, low-key question card. No points, streaks or timers; the explanation + reference follow every answer. */
export function TriviaPage({ q, width, height, onAnswer, onSkip }: { q: TriviaQuestion; width: number; height: number; onAnswer: (chosen: number, correct: boolean) => void; onSkip: () => void }) {
  const [chosen, setChosen] = useState<number | null>(null);
  const answered = chosen !== null;
  return (
    <View style={[s.page, { width, height }]}>
      <Text style={s.kicker}>A QUIET QUESTION · OPTIONAL</Text>
      <Text style={s.q} accessibilityRole="header">{q.question}</Text>
      {q.options.map((o, i) => {
        const right = answered && i === q.correctIndex;
        const wrong = answered && i === chosen && i !== q.correctIndex;
        return (
          <Pressable key={i} disabled={answered} accessibilityRole="button" accessibilityLabel={`Answer: ${o}`} accessibilityState={{ selected: chosen === i }}
            onPress={() => { setChosen(i); onAnswer(i, i === q.correctIndex); }}
            style={[s.opt, right && { borderColor: colors.evidence }, wrong && { borderColor: colors.danger }]}>
            <Text style={s.optText}>{o}</Text>
          </Pressable>
        );
      })}
      {answered ? (
        <View style={s.expl} accessibilityLiveRegion="polite">
          <Text style={s.result}>{chosen === q.correctIndex ? 'Yes — that is right.' : 'Not quite.'}</Text>
          <Text style={s.explText}>{q.explanation}</Text>
          <Text style={s.ref}>{q.reference}</Text>
          <Text style={s.hint}>Scroll to continue</Text>
        </View>
      ) : (
        <Pressable onPress={onSkip} accessibilityRole="button" accessibilityLabel="Skip question" style={{ marginTop: space.md }}>
          <Text style={s.skip}>Skip — scroll on</Text>
        </Pressable>
      )}
    </View>
  );
}
const s = lazyStyles(() => StyleSheet.create({
  page: { backgroundColor: colors.sky, padding: space.xl, justifyContent: 'center' },
  kicker: { color: colors.dawn, fontSize: type.caption, letterSpacing: 1.6, fontWeight: '800', marginBottom: space.md },
  q: { color: colors.text, fontFamily: serif, fontSize: type.title, lineHeight: 32, marginBottom: space.lg },
  opt: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: radius.md, padding: space.md, marginBottom: space.sm },
  optText: { color: colors.text, fontSize: type.bodyLg },
  expl: { marginTop: space.sm },
  result: { color: colors.dawn, fontWeight: '800', fontSize: type.bodyLg },
  explText: { color: colors.text, fontSize: type.bodyLg, lineHeight: 23, marginTop: space.xs },
  ref: { color: colors.gold, marginTop: space.sm, fontSize: type.body },
  hint: { color: colors.textFaint, marginTop: space.md, fontSize: type.caption },
  skip: { color: colors.textDim, fontSize: type.body, textAlign: 'center' },
}));
