import React, { useCallback, useState } from 'react';
import { Platform, Pressable, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { FeedScreen } from './src/feed/FeedScreen';
import { NotesScreen } from './src/notes/NotesScreen';
import { ProbeScreen } from './src/screens/ProbeScreen';
import { DiagnosticsPanel } from './src/screens/DiagnosticsPanel';
import { colors } from './src/theme';

type Tab = 'feed' | 'notes' | 'probe';

export default function App() {
  const [tab, setTab] = useState<Tab>('feed');
  const [muted, setMuted] = useState(true); // autoplay is only permitted muted
  const [diag, setDiag] = useState(false);
  const [jump, setJump] = useState<{ postId: string; nonce: number } | null>(null);
  const [notesVersion, setNotesVersion] = useState(0);

  const openPost = useCallback((postId: string) => {
    setJump({ postId, nonce: Date.now() });
    setTab('feed');
  }, []);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.brand}>FaithScroll</Text>
        <View style={styles.right}>
          <Tab label="Feed" on={tab === 'feed'} onPress={() => setTab('feed')} />
          <Tab label="Notes" on={tab === 'notes'} onPress={() => setTab('notes')} />
          <Tab label="Probe" on={tab === 'probe'} onPress={() => setTab('probe')} />
          <Chip label={muted ? '🔇' : '🔊'} onPress={() => setMuted((m) => !m)} a11y={muted ? 'Unmute' : 'Mute'} />
          <Chip label="📊" onPress={() => setDiag((d) => !d)} a11y="Toggle diagnostics" />
        </View>
      </View>
      {diag && <DiagnosticsPanel />}
      <View style={{ flex: 1 }}>
        {/* Feed stays mounted (scroll position kept); its players pause while another tab is open */}
        <View style={{ flex: 1, display: tab === 'feed' ? 'flex' : 'none' }}>
          <FeedScreen muted={muted} onMutedChange={setMuted} paused={tab !== 'feed'} jumpTo={jump} onNotesChanged={() => setNotesVersion((v) => v + 1)} />
        </View>
        {tab === 'notes' && <NotesScreen onOpenPost={openPost} refreshKey={notesVersion} />}
        {tab === 'probe' && <ProbeScreen muted={muted} onMutedChange={setMuted} />}
      </View>
    </SafeAreaView>
  );
}

function Tab({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, on && styles.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: on }} hitSlop={4}>
      <Text style={[styles.tabText, on && { color: '#1A1408' }]}>{label}</Text>
    </Pressable>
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
  header: { height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12 },
  brand: { color: colors.gold, fontSize: 16, fontWeight: '800', letterSpacing: 0.4 },
  right: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  tab: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  tabOn: { backgroundColor: colors.gold },
  tabText: { color: colors.textDim, fontSize: 12, fontWeight: '700' },
  chip: { backgroundColor: colors.surfaceHi, borderRadius: 999, paddingHorizontal: 9, paddingVertical: 5 },
  chipText: { color: colors.text, fontSize: 12 },
});
