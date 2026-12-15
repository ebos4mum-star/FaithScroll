import React, { useState } from 'react';
import { Platform, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { FeedScreen } from './src/feed/FeedScreen';
import { ProbeScreen } from './src/screens/ProbeScreen';
import { DiagnosticsPanel } from './src/screens/DiagnosticsPanel';
import { colors } from './src/theme';

type Tab = 'feed' | 'probe';

export default function App() {
  const [tab, setTab] = useState<Tab>('feed');
  const [muted, setMuted] = useState(true); // autoplay is only permitted muted
  const [diag, setDiag] = useState(false);
  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.brand}>FaithScroll</Text>
        <View style={styles.right}>
          <Chip label={muted ? '🔇' : '🔊'} onPress={() => setMuted((m) => !m)} a11y={muted ? 'Unmute' : 'Mute'} />
          <Chip label={tab === 'feed' ? 'Probe' : 'Feed'} onPress={() => setTab(tab === 'feed' ? 'probe' : 'feed')} a11y="Switch screen" />
          <Chip label="📊" onPress={() => setDiag((d) => !d)} a11y="Toggle diagnostics" />
        </View>
      </View>
      {diag && <DiagnosticsPanel />}
      <View style={{ flex: 1 }}>
        {/* Feed stays mounted (state kept) but its players pause when hidden */}
        <View style={{ flex: 1, display: tab === 'feed' ? 'flex' : 'none' }}>
          <FeedScreen muted={muted} onMutedChange={setMuted} />
        </View>
        {tab === 'probe' && <ProbeScreen muted={muted} onMutedChange={setMuted} />}
      </View>
    </SafeAreaView>
  );
}

function Chip({ label, onPress, a11y }: { label: string; onPress: () => void; a11y: string }) {
  return (
    <Pressable onPress={onPress} style={styles.chip} accessibilityRole="button" accessibilityLabel={a11y} hitSlop={6}>
      <Text style={styles.chipText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0 },
  header: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  brand: { color: colors.gold, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 },
  right: { flexDirection: 'row', gap: 8 },
  chip: { backgroundColor: colors.surfaceHi, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipText: { color: colors.text, fontSize: 13, fontWeight: '600' },
});
