import React, { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { getTipProvider, TIP_TIERS } from '../tipping';
import { Banner, Button } from '../ui/kit';
import { Para } from '../feed/Publication';
import { colors, lazyStyles, space, type } from '../theme';

/** Optional, voluntary. Everything in FaithScroll is free; supporting changes nothing about what you can read, watch or pray. */
export function SupportScreen() {
  const provider = getTipProvider();
  const [msg, setMsg] = useState<string | null>(null);
  const active = provider.status === 'ready';
  return (
    <>
      <Banner title={active ? 'Optional' : 'Not switched on yet'} text={active ? 'If FaithScroll has blessed you, you can leave a one-time thank-you. It is entirely optional.' : 'A way to leave a voluntary one-time thank-you is being prepared but is not active in this build. Nothing here can be bought.'} />
      <>
        <Para>FaithScroll is free. There are no subscriptions, no paywalls and no locked content. Support never unlocks, removes or changes anything in the app, and no one is shown who has given.</Para>
        {TIP_TIERS.map((t) => <Button key={t.id} label={t.label} kind="ghost" disabled={!active} onPress={() => void provider.tip(t.id).then((o) => setMsg(o.status === 'thanked' ? 'Thank you, truly.' : o.status === 'unavailable' ? o.reason : null))} />)}
        {msg && <Para italic>{msg}</Para>}
      </>
    </>
  );
}
const st = lazyStyles(() => StyleSheet.create({ p: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginBottom: space.sm } }));
