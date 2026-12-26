import React from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * A soft dark gradient scrim, built from stacked translucent bands (no linear-gradient library — this app adds
 * no new SDKs). Used behind the floating top bar and the bottom Reels-style chrome so text and icons stay
 * readable over bright footage without a hard-edged solid panel. Darkest right at the edge it anchors to (where
 * the header/caption text actually sits), fading out smoothly across many thin bands rather than a few coarse
 * ones, so it reads as a soft gradient rather than banding.
 */
export function Scrim({ from = 'top', height = 120 }: { from?: 'top' | 'bottom'; height?: number }) {
  const bands = 14;
  const step = height / bands;
  const peak = from === 'top' ? 0.62 : 0.8;
  return (
    <View style={[StyleSheet.absoluteFill, { height }, from === 'bottom' && { top: undefined, bottom: 0 }]} pointerEvents="none">
      {Array.from({ length: bands }, (_, i) => {
        const t = (i + 1) / bands; // 0..1 toward the far edge
        const opacity = from === 'top' ? peak * (1 - t) ** 1.4 : peak * t ** 1.4;
        return <View key={i} style={{ position: 'absolute', left: 0, right: 0, height: step, top: i * step, backgroundColor: `rgba(4,3,2,${opacity.toFixed(3)})` }} />;
      })}
    </View>
  );
}
