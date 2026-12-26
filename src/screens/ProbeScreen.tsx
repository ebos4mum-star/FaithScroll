import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, Pressable, useWindowDimensions } from 'react-native';
import { EmbedPlayer } from '../media/EmbedPlayer';
import { NativeVideo } from '../media/NativeVideo';
import { ReelProbeScreen } from './ReelProbe';
import { parseMediaUrl, adapterFor } from '../media/registry';
import type { PlayerStatus } from '../media/playerState';
import { PROBES, NATIVE_VIDEO_PROBE } from '../data/posts';
import { record } from '../diagnostics';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { PINPreview, type PINVariant } from '../pin/PINPreview';

const PIN_VARIANTS: PINVariant[] = ['create', 'confirm', 'unlock', 'incorrect', 'mismatch', 'attemptLimit', 'recovery', 'reset', 'change', 'disable'];

/**
 * Device test bench: paste any public YouTube / TikTok / Instagram / Facebook URL and see exactly
 * how the adapter renders it, with its declared capabilities and live status.
 */
export function ProbeScreen({ muted, onMutedChange }: { muted: boolean; onMutedChange: (m: boolean) => void }) {
  const [text, setText] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<PlayerStatus>('idle');
  const [active, setActive] = useState(true);
  const [nativeOn, setNativeOn] = useState(false);
  const [nativeActive, setNativeActive] = useState(true);
  const [reelOpen, setReelOpen] = useState(false);
  const [pinVariant, setPinVariant] = useState<PINVariant | null>(null);
  const { width } = useWindowDimensions();

  const ref = url ? parseMediaUrl(url) : null;
  const adapter = ref ? adapterFor(ref) : null;
  const mw = Math.min(width, 360);
  const mh = ref && adapter ? Math.min(560, mw / adapter.aspectRatio(ref)) : 0;

  if (pinVariant) return <PINPreview variant={pinVariant} onBack={() => setPinVariant(null)} onSkip={() => setPinVariant(null)} />;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: space.lg, gap: space.md }} keyboardShouldPersistTaps="handled">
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
      {NATIVE_VIDEO_PROBE && (
        <>
          <Text style={styles.h2}>Native player probe (not biblical footage)</Text>
          <Text style={styles.dim}>
            FaithScroll's own player (src/media/NativeVideo.tsx), not a third-party embed. Royalty-free sample clip
            for testing playback mechanics only \u2014 diagnostics-only, never part of the feed, Discover, a
            chronological journey or a geographical collection.
          </Text>
          <View style={styles.row}>
            <Btn label={nativeOn ? 'Unload' : 'Load native probe'} onPress={() => setNativeOn((v) => !v)} />
            {nativeOn && <Btn label={nativeActive ? 'Pause' : 'Play'} onPress={() => setNativeActive((a) => !a)} />}
            {nativeOn && <Btn label={muted ? 'Unmute' : 'Mute'} onPress={() => onMutedChange(!muted)} />}
          </View>
          {nativeOn && (
            <View style={{ alignSelf: 'center' }}>
              <NativeVideo
                video={NATIVE_VIDEO_PROBE}
                width={mw}
                height={Math.min(560, (mw * 16) / 9)}
                active={nativeActive}
                muted={muted}
                onMutedChange={onMutedChange}
                onMetric={record}
              />
            </View>
          )}
          <Btn label="Open immersive Reel test (full Home layout)" onPress={() => setReelOpen(true)} />
          <ReelProbeScreen visible={reelOpen} onClose={() => setReelOpen(false)} muted={muted} onMutedChange={onMutedChange} />
        </>
      )}
      <Text style={styles.h2}>PIN experience \u2014 design previews only (not wired to real security)</Text>
      <Text style={styles.dim}>
        Visual references for review (brief §6). Tapping these opens a purely cosmetic preview \u2014 no PIN is
        stored, verified or enforced anywhere in the app yet. See docs/PIN_SECURITY_PROPOSAL.md.
      </Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        {PIN_VARIANTS.map((v) => <Btn key={v} label={v} onPress={() => setPinVariant(v)} />)}
      </View>
    </ScrollView>
  );
}
const Btn = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable onPress={onPress} style={styles.btn} accessibilityRole="button"><Text style={styles.btnText}>{label}</Text></Pressable>
);
const styles = lazyStyles(() => StyleSheet.create({
  h: { color: colors.text, fontSize: type.title, fontWeight: '700' },
  h2: { color: colors.gold, fontSize: type.caption, fontWeight: '700', textTransform: 'uppercase', marginTop: space.lg },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md },
  row: { flexDirection: 'row', gap: space.sm },
  btn: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.sm },
  btnText: { color: colors.onGold, fontWeight: '700' },
  dim: { color: colors.textDim, fontSize: type.caption },
  err: { color: colors.danger, fontSize: type.caption },
  link: { color: colors.text, fontSize: type.caption, textDecorationLine: 'underline' },
}));
