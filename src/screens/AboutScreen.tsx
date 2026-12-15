import React from 'react';
import { Platform, StyleSheet, Text } from 'react-native';
import { Card } from '../ui/kit';
import { platformNotes, type PlatformId } from '../legal/platform';
import { colors, lazyStyles, space, type } from '../theme';

/** Honest list of what differs on this platform (web vs iOS/Android), so limitations are never a surprise. */
export function AboutScreen({ os = Platform.OS as PlatformId }: { os?: PlatformId }) {
  return <>{platformNotes(os).map((n) => <Card key={n.title}><Text style={st.h} accessibilityRole="header">{n.title}</Text><Text style={st.p}>{n.text}</Text></Card>)}</>;
}
const st = lazyStyles(() => StyleSheet.create({
  h: { color: colors.text, fontWeight: '700', fontSize: type.bodyLg, marginBottom: space.xs },
  p: { color: colors.textDim, fontSize: type.small, lineHeight: 19 },
}));
