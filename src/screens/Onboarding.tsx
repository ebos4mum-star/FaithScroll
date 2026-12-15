import React, { useState } from 'react';
import { Text } from 'react-native';
import { Button, Page, Pill, ScreenTitle } from '../ui/kit';
import { View } from 'react-native';
import { k } from '../ui/kit';

/** First-run: pick interests (optional). Stored on this device only. */
export function Onboarding({ options, onDone }: { options: string[]; onDone: (interests: string[]) => void }) {
  const [sel, setSel] = useState<string[]>([]);
  return (
    <Page>
      <ScreenTitle title="Welcome to FaithScroll" subtitle="Watch the Bible come alive" />
      <Text style={k.subtitle}>Choose what draws you in. Your choices stay on this device and only shape what you see first. You can change them anytime in Profile → Settings.</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16 }}>
        {options.map((o) => <Pill key={o} label={o} on={sel.includes(o)} onPress={() => setSel((s) => (s.includes(o) ? s.filter((x) => x !== o) : [...s, o]))} />)}
      </View>
      <Button label={sel.length ? `Continue with ${sel.length}` : 'Continue'} onPress={() => onDone(sel)} />
      <Button label="Skip for now" kind="ghost" onPress={() => onDone([])} />
    </Page>
  );
}
