import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';
import { Dove } from '../../pin/garden/Dove';
import type { Scheme } from '../../theme';
import { radius, space } from '../../theme';
import { worldPalette } from '../../worldkit/palette';
import { CelebrationBurst, ChapterCurtain, Hills, Mist, Sky } from '../../worldkit/scenery';
import { environmentFamilyFor, environmentPaletteFor, environmentWorldTint, phaseFor } from './environments';

const VB_W = 400, VB_H = 170;

/** Journeys whose completion curtain + burst have already played this app session -- guarded module-scope
 *  exactly like `AdventureScene`'s own `curtainPlayedJourneys`, so navigating back/forward within an already-
 *  finished journey's last stop never replays the "journey complete" moment more than once. */
const completionPlayed = new Set<string>();

/**
 * A journey's own illustrated completion moment (docs: "meaningful... completion celebrations" / "environments
 * must be the interface") -- the same `EnvironmentFamily` world that journey's portal and adventure path
 * already used, now with a genuine one-shot `ChapterCurtain` opening onto it and a `CelebrationBurst` behind
 * the dove's real `cheer` pose, rather than a static backdrop. Guarded so it only ever plays once per journey
 * per session, on the real first arrival at this completion. Purely decorative chrome around the real,
 * unchanged completion text in `WalkThrough.tsx`'s `JourneyCompletion` (place/certainty counts, never
 * re-derived here).
 */
export function CompletionScene({ journeyId, scheme, reduced }: { journeyId: string; scheme: Scheme; reduced: boolean }) {
  const family = environmentFamilyFor(journeyId);
  const envP = environmentPaletteFor(family, scheme);
  const phase = phaseFor(scheme);
  const palette = worldPalette(phase, environmentWorldTint(family, scheme));
  const groundY = VB_H * 0.66;
  const [playOnce] = useState(() => !completionPlayed.has(journeyId));
  useEffect(() => { completionPlayed.add(journeyId); }, [journeyId]);
  const doveFx = 0.5, doveFy = (groundY - 52) / VB_H;
  return (
    <View style={st.wrap} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none">
        <Sky w={VB_W} h={VB_H} palette={palette} phase={phase} reduced={reduced} />
        <Hills w={VB_W} h={VB_H} palette={palette} />
      </Svg>
      <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" style={StyleSheet.absoluteFill} pointerEvents="none">
        <Mist w={VB_W} baseY={groundY + VB_H * 0.14} palette={palette} reduced={reduced} />
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', left: `${doveFx * 100}%`, top: `${doveFy * 100}%` }}>
        <CelebrationBurst play={playOnce && !reduced} color={palette.accent} size={170} />
      </View>
      <Dove palette={envP} pose="cheer" x={VB_W * doveFx - 34} y={groundY - 52} reduced={reduced} />
      <ChapterCurtain play={playOnce && !reduced} color={palette.skyTop} />
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { height: 130, borderRadius: radius.lg, overflow: 'hidden', marginBottom: space.sm },
});
