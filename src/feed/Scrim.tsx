import React from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * A soft dark gradient scrim, built from stacked translucent bands (no linear-gradient library — this app adds
 * no new SDKs). Used behind the floating top bar and the bottom Reels-style chrome so text and icons stay
 * readable over bright footage without a hard-edged solid panel.
 */
export function Scrim({ from = 'top', height = 120 }: { from?: 'top' | 'bottom'; height?: number }) {
  const bands = 6;
  const step = height / bands;
  return (
    <View style={[StyleSheet.absoluteFill, { height }, from === 'bottom' && { top: undefined, bottom: 0 }]} pointerEvents="none">
      {Array.from({ length: bands }, (_, i) => {
        const t = (i + 1) / bands; // 0..1 toward the edge
        const opacity = from === 'top' ? 0.42 * (1 - t) ** 1.6 : 0.5 * t ** 1.6;
        return <View key={i} style={{ position: 'absolute', left: 0, right: 0, height: step, top: i * step, backgroundColor: `rgba(6,5,3,${opacity.toFixed(3)})` }} />;
      })}
    </View>
  );
}
