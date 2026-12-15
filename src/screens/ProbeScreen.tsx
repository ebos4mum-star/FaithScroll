import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, Pressable, useWindowDimensions } from 'react-native';
import { EmbedPlayer } from '../media/EmbedPlayer';
import { parseMediaUrl, adapterFor } from '../media/registry';
import type { PlayerStatus } from '../media/playerState';
import { PROBES } from '../data/posts';
import { record } from '../diagnostics';
import { colors, lazyStyles } from '../theme';

/**
 * Device test bench: paste any public YouTube / TikTok / Instagram / Facebook URL and see exactly
 * how the adapter renders it, with its declared capabilities and live status.
 */
export function ProbeScreen({ muted, onMutedChange }: { muted: boolean; onMutedChange: (m: boolean) => void }) {
  const [text, setText] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [active, setActive] = useState(true);
  const { width } = useWindowDimensions();

  const ref = url ? parseMediaUrl(url) : null;
  const adapter = ref ? adapterFor(ref) : null;
  const mw = Math.min(width, 360);
  const mh = ref && adapter ? Math.min(560, mw / adapter.aspectRatio(ref)) : 0;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
      <Text style={styles.h}>Provider probe</Text>
      <TextInput value={text} onChangeText={setText} placeholder="Paste a public post URL" placeholderTextColor={colors.textFaint} autoCapitalize="none" autoCorrect={false} style={styles.input} />
      <View style={styles.row}>
        <Btn label="Load" onPress={() => setUrl(text.trim() || null)} />
        <Btn label={active ? 'Pause' : 'Play'} onPress={() => setActive((a) => !a)} />
        <Btn label={muted ? 'Unmute' : 'Mute'} onPress={() => onMutedChange(!muted)} />
      </View>
      {url && !ref && <Text style={styles.err}>Not a supported URL. Short links (vm.tiktok.com, fb.watch redirects) cannot be resolved offline; use the full URL.</Text>}
      {ref && adapter && (
        <>
          <Text style={styles.dim}>
            {adapter.displayName} · {ref.format} · id {ref.id.slice(0, 40)} · status: {status}
          </Text>
          <Text style={styles.dim}>capabilities: {JSON.stringify(adapter.capabilities)}</Text>
          <View style={{ alignSelf: 'center' }}>
            <EmbedPlayer key={ref.url} media={ref} width={mw} height={mh} active={active} muted={muted} onMutedChange={onMutedChange} onStatus={setStatus} onMetric={record} />
          </View>
        </>
      )}
      <Text style={styles.h2}>Technical probes (tap to fill)</Text>
      {PROBES.map((p) => (
        <Pressable key={p.url} onPress={() => setText(p.url)}>
          <Text style={styles.link}>{p.provider} {p.oembedOk ? 'oEmbed ok' : 'oEmbed failed'}: {p.note}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
const Btn = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable onPress={onPress} style={styles.btn} accessibilityRole="button"><Text style={styles.btnText}>{label}</Text></Pressable>
);
const styles = lazyStyles(() => StyleSheet.create({
  h: { color: colors.text, fontSize: 20, fontWeight: '700' },
  h2: { color: colors.gold, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', marginTop: 16 },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: 12, padding: 12 },
  row: { flexDirection: 'row', gap: 8 },
  btn: { backgroundColor: colors.gold, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 9 },
  btnText: { color: colors.onGold, fontWeight: '700' },
  dim: { color: colors.textDim, fontSize: 11 },
  err: { color: colors.danger, fontSize: 12 },
  link: { color: colors.text, fontSize: 12, textDecorationLine: 'underline' },
}));
