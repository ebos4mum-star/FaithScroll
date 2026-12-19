import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import type { CoverImage } from '../types';
import { slideshowGaps } from '../content/coverImage';
import { MediaCard } from './MediaCard';
import { Icon } from '../ui/Icon';
import { lazyStyles, radius, space, stage, type } from '../theme';

/** Auto-advance interval while the post is on screen. Paused for reduced motion and as soon as the person swipes. */
export const SLIDE_MS = 6000;

/**
 * An authorized photo slideshow. Every photo carries its own credit and licence line. Photos are loaded straight from the https URL the owner
 * supplied (never downloaded, cached by us or re-hosted). If any slide is not completely authorized the whole slideshow is withheld.
 * Swipe or use the arrow buttons; dots and "n of N" are announced to screen readers.
 */
export function Slideshow(p: { slides: CoverImage[]; width: number; height: number; active: boolean; title: string }) {
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const [touched, setTouched] = useState(false);
  const [failed, setFailed] = useState<Record<number, boolean>>({});
  const count = p.slides.length;
  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(count - 1, i));
    setIndex(n);
    ref.current?.scrollTo({ x: n * p.width, animated: true });
  }, [count, p.width]);

  useEffect(() => { if (!p.active) setIndex(0); }, [p.active]);
  useEffect(() => { if (!p.active) ref.current?.scrollTo({ x: 0, animated: false }); }, [p.active]);
  useEffect(() => {
    if (!p.active || touched || count < 2) return;
    const t = setInterval(() => setIndex((i) => { const n = (i + 1) % count; ref.current?.scrollTo({ x: n * p.width, animated: true }); return n; }), SLIDE_MS);
    return () => clearInterval(t);
  }, [p.active, touched, count, p.width]);

  if (slideshowGaps(p.slides).length) {
    return <MediaCard width={p.width} height={p.height} icon="help" eyebrow="Unavailable" title="This slideshow is not available" body="Its photo credits or permissions are incomplete, so it is not shown." testID="slideshow-withheld" />;
  }
  const onEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => setIndex(Math.round(e.nativeEvent.contentOffset.x / p.width));
  const cur = p.slides[Math.min(index, count - 1)];
  return (
    <View style={{ width: p.width, height: p.height, backgroundColor: stage.bg }} testID="slideshow" accessibilityLabel={`${p.title}. Photo ${index + 1} of ${count}`}>
      <ScrollView ref={ref} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onMomentumScrollEnd={onEnd} onScrollBeginDrag={() => setTouched(true)} scrollEventThrottle={32} style={{ width: p.width, height: p.height }}>
        {p.slides.map((s, i) => (
          <View key={s.url + i} style={{ width: p.width, height: p.height, alignItems: 'center', justifyContent: 'center' }}>
            {failed[i] ? (
              <Text style={st.fail}>This photo could not be loaded.</Text>
            ) : (
              // Only the current and neighbouring photos are requested.
              Math.abs(i - index) <= 1 ? <Image source={{ uri: s.url }} accessibilityLabel={s.alt} accessible resizeMode="contain" style={{ width: p.width, height: p.height }} onError={() => setFailed((f) => ({ ...f, [i]: true }))} /> : null
            )}
          </View>
        ))}
      </ScrollView>
      <View style={st.credit} pointerEvents="none">
        <Text style={st.creditText} numberOfLines={2}>{cur.credit} · {cur.licence}</Text>
      </View>
      {count > 1 ? (
        <>
          <View style={st.dots} accessibilityLabel={`Photo ${index + 1} of ${count}`}>
            {p.slides.map((_, i) => <View key={i} style={[st.dot, i === index && st.dotOn]} />)}
          </View>
          {true ? (
            <>
              {index > 0 ? <Pressable onPress={() => { setTouched(true); go(index - 1); }} accessibilityRole="button" accessibilityLabel="Previous photo" style={[st.nav, { left: space.sm }]} hitSlop={8}><Icon name="back" size={18} color={stage.text} /></Pressable> : null}
              {index < count - 1 ? <Pressable onPress={() => { setTouched(true); go(index + 1); }} accessibilityRole="button" accessibilityLabel="Next photo" style={[st.nav, { right: space.sm }]} hitSlop={8}><Icon name="next" size={18} color={stage.text} /></Pressable> : null}
            </>
          ) : null}
        </>
      ) : null}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  credit: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: space.lg + 6, backgroundColor: 'rgba(0,0,0,0.55)' },
  creditText: { color: stage.text, fontSize: type.caption, lineHeight: 15 },
  dots: { position: 'absolute', left: 0, right: 0, bottom: space.sm, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.4)' },
  dotOn: { backgroundColor: stage.gold, width: 16 },
  nav: { position: 'absolute', top: '45%', width: 36, height: 36, borderRadius: radius.pill, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  fail: { color: stage.dim, fontSize: type.small },
}));
