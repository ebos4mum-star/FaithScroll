import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GUIDELINES } from '../community/guidelines';
import { useCommunity } from '../community/context';
import { Button } from '../ui/kit';
import { Para, PubSection } from '../feed/Publication';
import { colors, lazyStyles, serif, space, type } from '../theme';

export function GuidelinesList() {
  return <>{GUIDELINES.map((g, i) => <PubSection key={g.title} title={g.title} first={i === 0}><Para>{g.text}</Para></PubSection>)}</>;
}
export function GuidelinesScreen() {
  return <View><Para lede>FaithScroll’s community features exist so people can pray for and encourage one another. Everything else in the app works without an account.</Para><GuidelinesList /></View>;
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
  h: { color: colors.text, fontFamily: serif, fontSize: type.title, marginBottom: space.xs },
  p: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginBottom: space.xs },
}));
