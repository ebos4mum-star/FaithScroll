import React, { useEffect, useReducer } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { snapshot, subscribe } from '../diagnostics';
import { colors, lazyStyles, space, type } from '../theme';

/** Sits in the header area (never over a player). Shows live counters for device-side measurement. */
export function DiagnosticsPanel() {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => subscribe(bump), []);
  const s = snapshot();
  return (
    <View style={styles.box}>
      <Text style={styles.line}>
        players mounted now: {s.mountedNow} · peak: {s.peakMounted} · total mounts: {s.totalMounts} · errors: {s.errors}
      </Text>
      <Text style={styles.line}>avg ms-to-ready: {Object.keys(s.avgReadyMs).length ? JSON.stringify(s.avgReadyMs) : 'n/a'}</Text>
      {s.recent.map((m, i) => (
        <Text key={i} style={styles.dim}>
          {new Date(m.at).toISOString().slice(11, 19)} {m.kind} {m.provider}:{m.id.slice(0, 11)} {m.ms != null ? `${m.ms}ms` : ''} {m.detail ?? ''}
        </Text>
      ))}
      <Text style={styles.dim}>Native memory is NOT measured here. Use adb dumpsys meminfo / Xcode Instruments (see docs/04).</Text>
    </View>
  );
}
const styles = lazyStyles(() => StyleSheet.create({
  box: { backgroundColor: colors.surface, paddingHorizontal: space.md, paddingVertical: space.xs, borderBottomColor: colors.line, borderBottomWidth: 1 },
  line: { color: colors.text, fontSize: type.caption },
  dim: { color: colors.textFaint, fontSize: type.caption },
}));
