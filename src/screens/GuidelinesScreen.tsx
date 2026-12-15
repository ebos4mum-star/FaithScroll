import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GUIDELINES } from '../community/guidelines';
import { useCommunity } from '../community/context';
import { Button, Card } from '../ui/kit';
import { colors, lazyStyles } from '../theme';

export function GuidelinesList() {
  return <>{GUIDELINES.map((g) => <Card key={g.title}><Text style={st.h}>{g.title}</Text><Text style={st.p}>{g.text}</Text></Card>)}</>;
}
export function GuidelinesScreen() {
  return <View><Text style={st.p}>FaithScroll’s community features exist so people can pray for and encourage one another. Everything else in the app works without an account.</Text><GuidelinesList /></View>;
}
/** Shown in place of a compose box until the person has read and agreed to the guidelines (remembered on this device). */
export function GuidelinesGate({ children }: { children: React.ReactNode }) {
  const { guidelinesOk, acceptGuidelines } = useCommunity();
  if (guidelinesOk) return <>{children}</>;
  return (
    <View>
      <Text style={st.h}>Before you post</Text>
      <GuidelinesList />
      <Button label="I agree to the community guidelines" onPress={() => void acceptGuidelines()} />
    </View>
  );
}
const st = lazyStyles(() => StyleSheet.create({
  h: { color: colors.text, fontWeight: '700', fontSize: 15, marginBottom: 4 },
  p: { color: colors.textDim, fontSize: 13, lineHeight: 19, marginBottom: 6 },
}));
