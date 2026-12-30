/**
 * Animated primitives for Settings (Batch 8, brief §2): an interactive Light/Dark/System appearance picker
 * with a sliding selection indicator and a sun-to-moon icon transform, built on the same Animated + spring
 * architecture as Batches 6-7 (no new dependency). `PALETTES` is read directly here (not the live `colors`
 * proxy) because each preview card must always show what its own scheme actually looks like, regardless of
 * which scheme is active right now.
 */
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, Pressable, Switch, Text, View } from 'react-native';
import { Icon } from '../ui/Icon';
import { FadeIn, haptic, useReducedMotion, useSlidingIndicator } from '../ui/motion';
import { PALETTES, colors, lazyStyles, radius, space, type } from '../theme';
import type { Appearance } from '../state/prefs';

/** A settings switch row with a brief confirmation glow (brief §2C "animated confirmation states") -- the
 *  actual preference changes immediately on toggle; the glow only follows, it never gates or delays it. */
export function ToggleRow({ label, value, onValueChange, a11y }: { label: string; value: boolean; onValueChange: (v: boolean) => void; a11y?: string }) {
  const reduced = useReducedMotion();
  const flash = useRef(new Animated.Value(0)).current;
  const onChange = (v: boolean) => {
    onValueChange(v);
    haptic('tap');
    if (reduced) return;
    flash.setValue(1);
    Animated.timing(flash, { toValue: 0, duration: 500, easing: Easing.out(Easing.quad), useNativeDriver: false }).start();
  };
  const bg = flash.interpolate({ inputRange: [0, 1], outputRange: [colors.surface, colors.oliveSoft] });
  return (
    <Animated.View style={[h.toggleRow, { backgroundColor: bg }]}>
      <Text style={h.toggleLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} accessibilityLabel={a11y ?? label} />
    </Animated.View>
  );
}

/** Cross-fades and rotates between a sun and a moon glyph as `dark` flips -- the "subtle sun-to-moon icon
 *  transformation" called for in brief §2B, driven by the real selected appearance (never a decorative loop). */
function SunMoonGlyph({ dark, size = 18, color }: { dark: boolean; size?: number; color: string }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(dark ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) { v.setValue(dark ? 1 : 0); return; }
    Animated.spring(v, { toValue: dark ? 1 : 0, friction: 8, tension: 50, useNativeDriver: true }).start();
  }, [dark, reduced, v]);
  const sunStyle = { opacity: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }), transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0.5] }) }] };
  const moonStyle = { opacity: v, transform: [{ rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-90deg', '0deg'] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }] };
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={[{ position: 'absolute' }, sunStyle]}><Icon name="sun" size={size} color={color} /></Animated.View>
      <Animated.View style={[{ position: 'absolute' }, moonStyle]}><Icon name="moon" size={size} color={color} /></Animated.View>
    </View>
  );
}

/** A real export/restore/delete result, shown only once the operation has actually finished (brief §2E:
 *  "never display success before an operation has actually completed") -- the fade-in is the only animation,
 *  so it never looks like progress of its own. `tone` is inferred by the caller from the real outcome. */
export function ResultNotice({ text, tone }: { text: string; tone: 'success' | 'error' }) {
  return (
    <FadeIn k={text} rise={4} duration={220}>
      <View style={[h.notice, tone === 'error' && h.noticeError]} accessibilityLiveRegion="polite">
        <Icon name={tone === 'error' ? 'alert' : 'check'} size={16} color={tone === 'error' ? colors.danger : colors.olive} />
        <Text style={h.noticeText}>{text}</Text>
      </View>
    </FadeIn>
  );
}

const OPTIONS: { id: Appearance; label: string }[] = [
  { id: 'system', label: 'System' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
];

/** A mini "phone screen" swatch showing what a scheme actually looks like, instead of naming it in text alone. */
function Swatch({ scheme }: { scheme: 'light' | 'dark' }) {
  const p = PALETTES[scheme];
  return (
    <View style={[h.swatch, { backgroundColor: p.bg, borderColor: p.line }]}>
      <View style={[h.swatchBar, { backgroundColor: p.gold, width: '55%' }]} />
      <View style={[h.swatchBar, { backgroundColor: p.textDim, width: '80%' }]} />
      <View style={[h.swatchBar, { backgroundColor: p.textFaint, width: '65%' }]} />
    </View>
  );
}
function SystemSwatch() {
  return (
    <View style={[h.swatch, { overflow: 'hidden', flexDirection: 'row', padding: 0 }]}>
      <View style={{ flex: 1, backgroundColor: PALETTES.light.bg, padding: space.sm }}><View style={[h.swatchBar, { backgroundColor: PALETTES.light.gold, width: '70%' }]} /></View>
      <View style={{ flex: 1, backgroundColor: PALETTES.dark.bg, padding: space.sm, alignItems: 'flex-end' }}><View style={[h.swatchBar, { backgroundColor: PALETTES.dark.gold, width: '70%' }]} /></View>
    </View>
  );
}

/** Interactive Light/Dark/System picker (brief §2B): a sliding highlight glides between the three preview
 *  cards (the same `useSlidingIndicator` physics the Heritage/Scripture/Prayer sheet and Discover's facet row
 *  already use), each card showing an actual color preview rather than only a word. Applies the real appearance
 *  immediately on press -- the animation never delays the update itself. */
export function AppearancePicker({ value, onChange }: { value: Appearance; onChange: (v: Appearance) => void }) {
  const { indicatorX, indicatorW, ready, onLayoutFor } = useSlidingIndicator(value, OPTIONS.length);
  return (
    <View>
      <View style={h.row}>
        {ready && <Animated.View style={[h.indicator, { left: indicatorX, width: indicatorW }]} />}
        {OPTIONS.map((o) => {
          const selected = value === o.id;
          return (
            <Pressable
              key={o.id}
              onLayout={onLayoutFor(o.id)}
              onPress={() => { onChange(o.id); haptic('tap'); }}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              accessibilityLabel={`${o.label} appearance`}
              style={h.card}
            >
              {o.id === 'system' ? <SystemSwatch /> : <Swatch scheme={o.id} />}
              <View style={h.cardFoot}>
                {o.id === 'dark' ? <SunMoonGlyph dark={selected} color={selected ? colors.gold : colors.textDim} /> : <Icon name={o.id === 'light' ? 'sun' : 'settings'} size={18} color={selected ? colors.gold : colors.textDim} />}
                <Animated.Text style={[h.cardLabel, selected && { color: colors.gold, fontWeight: '700' as const }]}>{o.label}</Animated.Text>
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const h = lazyStyles(() => ({
  row: { flexDirection: 'row' as const, gap: space.sm, position: 'relative' as const },
  indicator: { position: 'absolute' as const, top: 0, bottom: 0, backgroundColor: colors.surfaceHi, borderRadius: radius.md, borderWidth: Platform.OS === 'web' ? 1 : 1.5, borderColor: colors.gold },
  card: { flex: 1, borderRadius: radius.md, padding: space.sm, alignItems: 'center' as const, gap: space.xs },
  swatch: { width: '100%', height: 54, borderRadius: radius.sm, borderWidth: 1, padding: space.sm, justifyContent: 'center' as const, gap: space.xs },
  swatchBar: { height: 4, borderRadius: 2 },
  cardFoot: { flexDirection: 'row' as const, alignItems: 'center' as const, gap: space.xs },
  cardLabel: { color: colors.textDim, fontSize: type.small, fontWeight: '600' as const },
  toggleRow: { flexDirection: 'row' as const, justifyContent: 'space-between' as const, alignItems: 'center' as const, borderRadius: radius.sm, paddingVertical: space.xs, paddingHorizontal: space.sm },
  toggleLabel: { color: colors.text, fontSize: type.bodyLg, fontWeight: '600' as const },
  notice: { flexDirection: 'row' as const, alignItems: 'flex-start' as const, gap: space.sm, backgroundColor: colors.oliveSoft, borderRadius: radius.sm, padding: space.sm, marginTop: space.sm },
  noticeError: { backgroundColor: colors.surfaceHi },
  noticeText: { flex: 1, color: colors.text, fontSize: type.small, lineHeight: 19 },
}));
