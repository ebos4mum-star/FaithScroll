import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '../ui/Icon';
import { useReducedMotion } from '../ui/motion';
import { lazyStyles, radius, serif, space, stage, type } from '../theme';

/**
 * Our own states for the media stage: consent, unavailable, error and loading.
 * These replace the player only while no third-party player is shown, so they never sit over a provider's controls.
 */
export function MediaCard(p: { width: number; height: number; icon?: IconName; eyebrow?: string; title: string; body: string; cta?: string; onPress?: () => void; secondary?: { label: string; onPress: () => void }; tertiary?: { label: string; onPress: () => void }; testID?: string }) {
  const compact = p.height < 300;
  return (
    <View style={[st.card, { width: p.width, height: p.height }]} testID={p.testID}>
      <View style={[st.inner, compact && { gap: space.xs }]}>
        <View style={st.ring}><Icon name={p.icon ?? 'play'} size={20} color={stage.gold} strokeWidth={1.5} /></View>
        {p.eyebrow ? <Text style={st.eyebrow}>{p.eyebrow}</Text> : null}
        <Text style={st.title} accessibilityRole="header">{p.title}</Text>
        {!compact && <Text style={st.body}>{p.body}</Text>}
        {p.cta && p.onPress ? (
          <Pressable style={st.btn} onPress={p.onPress} accessibilityRole="button" accessibilityLabel={p.cta}>
            <Text style={st.btnText}>{p.cta}</Text>
          </Pressable>
        ) : null}
        {p.tertiary ? (
          <Pressable style={st.btnOutline} onPress={p.tertiary.onPress} accessibilityRole="button" accessibilityLabel={p.tertiary.label}>
            <Text style={st.btnOutlineText}>{p.tertiary.label}</Text>
          </Pressable>
        ) : null}
        {p.secondary ? (
          <Pressable onPress={p.secondary.onPress} accessibilityRole="link" accessibilityLabel={p.secondary.label} style={st.link} hitSlop={8}>
            <Text style={st.linkText}>{p.secondary.label}</Text>
            <Icon name="external" size={12} color={stage.gold} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** Calm pulsing placeholder shown BEHIND a loading player (never drawn over provider UI). Static under Reduce Motion. */
export function MediaLoading({ label }: { label: string }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 0.6 : 0.35)).current;
  useEffect(() => {
    if (reduced) { v.setValue(0.6); return; }
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.8, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(v, { toValue: 0.35, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduced]);
  return (
    <View style={[StyleSheet.absoluteFill, st.loading]} accessibilityLabel={label} accessibilityRole="progressbar">
      <Animated.View style={[st.pulse, { opacity: v }]} />
      <Text style={st.loadingText}>{label}</Text>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  card: { backgroundColor: stage.bg, alignItems: 'center', justifyContent: 'center', padding: space.xl },
  inner: { alignItems: 'center', gap: space.sm, maxWidth: 380 },
  ring: { width: 48, height: 48, borderRadius: radius.pill, borderWidth: 1, borderColor: stage.gold, alignItems: 'center', justifyContent: 'center', marginBottom: space.xs },
  eyebrow: { color: stage.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase' },
  title: { color: stage.text, fontFamily: serif, fontSize: type.title, textAlign: 'center', lineHeight: 28 },
  body: { color: stage.dim, fontSize: type.small, lineHeight: 19, textAlign: 'center' },
  btn: { backgroundColor: stage.gold, paddingHorizontal: space.xl, minHeight: 44, justifyContent: 'center', borderRadius: radius.pill, marginTop: space.sm },
  btnText: { color: stage.onGold, fontWeight: '700', fontSize: type.body },
  btnOutline: { borderWidth: 1, borderColor: stage.gold, paddingHorizontal: space.xl, minHeight: 44, justifyContent: 'center', borderRadius: radius.pill, marginTop: space.sm },
  btnOutlineText: { color: stage.gold, fontWeight: '700', fontSize: type.body },
  link: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: space.xs },
  linkText: { color: stage.gold, fontSize: type.small },
  loading: { alignItems: 'center', justifyContent: 'center', gap: space.md, backgroundColor: stage.bg },
  pulse: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, borderColor: stage.gold },
  loadingText: { color: stage.dim, fontSize: type.caption, letterSpacing: 0.4 },
}));
