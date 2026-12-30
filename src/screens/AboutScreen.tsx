import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Text, View } from 'react-native';
import { Footnote, Para, PubSection } from '../feed/Publication';
import { platformNotes, type PlatformId } from '../legal/platform';
import { Button } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { useReducedMotion } from '../ui/motion';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';

/** A tasteful one-shot entrance for the wordmark (brief §2F) -- a quiet settle, not a continuous loop, so it
 *  never competes with the platform notes below it. The official slogan is reproduced exactly, unchanged. */
function AboutWordmark() {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) return;
    Animated.timing(v, { toValue: 1, duration: 500, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [reduced, v]);
  return (
    <Animated.View style={[st.wordmarkWrap, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }]}>
      <View style={st.badge}><Icon name="sparkle" size={20} color={colors.gold} strokeWidth={1.5} /></View>
      <Text style={st.wordmark} accessibilityRole="header">FaithScroll</Text>
      <Text style={st.slogan}>You never walk alone.</Text>
    </Animated.View>
  );
}

/** Honest list of what differs on this platform (web vs iOS/Android), so limitations are never a surprise. */
export function AboutScreen({ os = Platform.OS as PlatformId, onReplayOnboarding }: { os?: PlatformId; onReplayOnboarding?: () => void }) {
  return (
    <>
      <AboutWordmark />
      {platformNotes(os).map((n, i) => <PubSection key={n.title} title={n.title} first={i === 0}><Para>{n.text}</Para></PubSection>)}
      <Footnote>FaithScroll brings Scripture and the biblical world together through authentic geographical Reels, a complete offline Bible, immersive Scripture scrolling, historical context, guided journeys and daily spiritual encouragement.{'\n\n'}The Bible beyond the pages.{'\n\n'}Watch. Read. Grow.</Footnote>
      {onReplayOnboarding && (
        <>
          <Button label="Watch the introduction again" kind="ghost" onPress={onReplayOnboarding} />
          {/* Settings screens render above the app's own tab bar, which this Page's standard bottom padding doesn't
              account for; without this the button sits right behind it instead of clearing it. */}
          <View style={{ height: space.xxl * 2 }} />
        </>
      )}
    </>
  );
}

const st = lazyStyles(() => ({
  wordmarkWrap: { alignItems: 'center' as const, paddingVertical: space.lg, marginBottom: space.sm },
  badge: { width: 48, height: 48, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center' as const, justifyContent: 'center' as const, marginBottom: space.sm },
  wordmark: { color: colors.text, fontFamily: serif, fontSize: type.display, fontWeight: '700' as const, letterSpacing: 0.3 },
  slogan: { color: colors.olive, fontFamily: serif, fontStyle: 'italic' as const, fontSize: type.body, marginTop: space.xs },
}));
