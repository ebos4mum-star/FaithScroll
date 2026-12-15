import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { TriviaQuestion } from '../data/trivia';
import { colors, lazyStyles, serif } from '../theme';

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
        <Pressable onPress={onSkip} accessibilityRole="button" accessibilityLabel="Skip question" style={{ marginTop: 14 }}>
          <Text style={s.skip}>Skip — scroll on</Text>
        </Pressable>
      )}
    </View>
  );
}
const s = lazyStyles(() => StyleSheet.create({
  page: { backgroundColor: colors.sky, padding: 24, justifyContent: 'center' },
  kicker: { color: colors.dawn, fontSize: 11, letterSpacing: 1.6, fontWeight: '800', marginBottom: 14 },
  q: { color: colors.text, fontFamily: serif, fontSize: 24, lineHeight: 32, marginBottom: 18 },
  opt: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, borderRadius: 14, padding: 14, marginBottom: 9 },
  optText: { color: colors.text, fontSize: 16 },
  expl: { marginTop: 10 },
  result: { color: colors.dawn, fontWeight: '800', fontSize: 15 },
  explText: { color: colors.text, fontSize: 15, lineHeight: 23, marginTop: 6 },
  ref: { color: colors.gold, marginTop: 8, fontSize: 14 },
  hint: { color: colors.textFaint, marginTop: 12, fontSize: 12 },
  skip: { color: colors.textDim, fontSize: 14, textAlign: 'center' },
}));
