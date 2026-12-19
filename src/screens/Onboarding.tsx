import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button, Eyebrow, Page, Pill } from '../ui/kit';
import { Column } from '../feed/Publication';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';

/** First-run: pick interests (optional). Stored on this device only. */
export function Onboarding({ options, onDone }: { options: string[]; onDone: (interests: string[]) => void }) {
  const [sel, setSel] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const shown = all ? options : options.slice(0, 12);
  return (
    <Page>
      <Column>
        <View style={st.hero}>
          <Eyebrow>FaithScroll</Eyebrow>
          <Text style={st.title} accessibilityRole="header">Welcome to FaithScroll</Text>
          <Text style={st.tag}>Watch the Bible come alive</Text>
        </View>
        <Text style={st.lead}>Choose what draws you in. Your choices stay on this device and only shape what you see first. You can change them anytime in Settings → Appearance & preferences.</Text>
        <View style={st.chips}>
          {shown.map((o) => <Pill key={o} label={o} on={sel.includes(o)} onPress={() => setSel((s) => (s.includes(o) ? s.filter((x) => x !== o) : [...s, o]))} />)}
          {options.length > 12 && <Pill label={all ? 'Fewer topics' : `More topics (${options.length - 12})`} onPress={() => setAll((v) => !v)} />}
        </View>
        <View style={st.actions}>
          <Button label={sel.length ? `Continue with ${sel.length}` : 'Continue'} onPress={() => onDone(sel)} />
          <Button label="Skip for now" kind="ghost" onPress={() => onDone([])} />
        </View>
        <View style={st.privacy}>
          <Text style={st.privacyText} accessibilityLabel="Privacy note about videos">Videos play from YouTube, TikTok, Instagram or Facebook inside the app. Those companies may receive your IP address and device details when a video loads. FaithScroll adds no ads or trackers. See Settings → Privacy.</Text>
        </View>
      </Column>
    </Page>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  hero: { marginTop: space.xxl, marginBottom: space.lg },
  title: { color: colors.text, fontFamily: serif, fontSize: type.display, lineHeight: 38, fontWeight: '600', letterSpacing: -0.3, marginTop: space.sm },
  tag: { color: colors.gold, fontFamily: serif, fontStyle: 'italic', fontSize: type.title, marginTop: space.xs },
  lead: { color: colors.textDim, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 26, marginBottom: space.lg },
  chips: { flexDirection: 'row', flexWrap: 'wrap' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: space.lg },
  privacy: { backgroundColor: colors.oliveSoft, borderRadius: radius.lg, padding: space.lg, marginTop: space.xl },
  privacyText: { color: colors.text, fontSize: type.small, lineHeight: 19 },
}));
