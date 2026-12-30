import { PressableScale, useReducedMotion, useSheetEntrance } from './motion';
import { useCollapsibleNavScroll, usePinnedNav } from '../nav/scrollNav';
import { capsuleClearance } from './FloatingTabBar';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Icon, type IconName } from './Icon';
import { colors, getScheme, lazyStyles, serif, radius, space, stage, type } from '../theme';

/** Brief §8: empty states use forest-green headline text in light mode specifically (not the app's
 *  usual charcoal), alongside the existing gold accent; dark mode keeps the app's own existing theme text color. */
const FOREST_GREEN = '#2B3C33';

export function ScreenTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: React.ReactNode }) {
  return (
    <View style={k.titleRow}>
      <View style={{ flex: 1 }}>
        <Text style={k.title} accessibilityRole="header">{title}</Text>
        {subtitle ? <Text style={k.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}
/** The "‹ Home" link at the top of a secondary screen. */
export function BackBar({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Back to ${label}`} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.md, paddingTop: space.sm, paddingBottom: 2, minHeight: 44 }}>
      <Icon name="back" size={20} color={colors.gold} />
      <Text style={{ color: colors.gold, fontSize: type.bodyLg, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[k.card, style]}>{children}</View>;
}
export function Pill({ label, on, onPress, a11y, icon }: { label: string; on?: boolean; onPress?: () => void; a11y?: string; icon?: IconName }) {
  return (
    <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y ?? label} accessibilityState={{ selected: !!on }} style={[k.pill, on && k.pillOn]} hitSlop={4} haptic={null}>
      {icon && <Icon name={icon} size={14} color={on ? colors.onGold : colors.text} />}
      <Text style={[k.pillText, on && { color: colors.onGold }]}>{label}</Text>
    </PressableScale>
  );
}
export function Button({ label, onPress, kind = 'primary', disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; disabled?: boolean }) {
  return (
    <PressableScale onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={[k.btn, kind === 'primary' && k.btnPrimary, kind === 'danger' && k.btnDanger, disabled && { opacity: 0.4 }]} haptic={null}>
      <Text style={[k.btnText, kind === 'primary' && { color: colors.onGold }, kind === 'danger' && { color: colors.danger }]}>{label}</Text>
    </PressableScale>
  );
}
export function Banner({ title, text, action }: { title: string; text: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={k.banner} accessibilityRole="alert">
      <Text style={k.bannerTitle}>{title}</Text>
      <Text style={k.bannerText}>{text}</Text>
      {action && <Pressable onPress={action.onPress} accessibilityRole="button" accessibilityLabel={action.label} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={[k.bannerTitle, { color: colors.gold }]}>{action.label}</Text></Pressable>}
    </View>
  );
}
export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: space.lg }}>
      <Text style={k.section} accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}
/** `pinned`: this page is Settings, active prayer entry, note editing or another screen that should never
 *  collapse the floating nav, regardless of how its content scrolls -- not merely resistant to collapsing
 *  (the way reading/discovery screens already are via hysteresis), excluded from the policy outright. Default
 *  false: `Page` otherwise backs most of the app's reading/discovery sub-screens (Walk Through the Bible,
 *  Passport, Achievements, Daily Faith's own "Today"/"Journey" browsing), where retractable nav is wanted. */
export function Page({ children, pinned = false }: { children: React.ReactNode; pinned?: boolean }) {
  // Shared scroll-aware nav collapse (design requirement, "inspired by the X iOS app"): `Page` backs most of the
  // app's own scrollable sub-screens, so wiring it here once reaches all of them without each screen repeating
  // the plumbing. A pinned page skips the scroll wiring entirely rather than relying on the policy elsewhere.
  const navScroll = useCollapsibleNavScroll();
  usePinnedNav(pinned);
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: space.lg, paddingBottom: capsuleClearance(insets.bottom) }}
      keyboardShouldPersistTaps="handled"
      onScroll={pinned ? undefined : navScroll.onScroll}
      onScrollEndDrag={pinned ? undefined : navScroll.onScrollEndDrag}
      onMomentumScrollEnd={pinned ? undefined : navScroll.onMomentumScrollEnd}
      scrollEventThrottle={pinned ? undefined : navScroll.scrollEventThrottle}
    >
      {children}
    </ScrollView>
  );
}
/** Small-caps label above a heading. One style everywhere (replaces ad-hoc uppercase text). */
export function Eyebrow({ children, tone = 'gold' }: { children: React.ReactNode; tone?: 'gold' | 'olive' | 'dim' }) {
  return <Text style={[k.eyebrow, tone === 'olive' && { color: colors.olive }, tone === 'dim' && { color: colors.textDim }]}>{children}</Text>;
}

/** Pulsing placeholder block for content that is still loading. */
export function Skeleton({ height = 16, width = '100%', radiusSize = radius.sm, style }: { height?: number; width?: number | `${number}%`; radiusSize?: number; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0.4)).current;
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) { v.setValue(0.6); return; } // Reduce Motion: a still placeholder instead of a pulse
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.9, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(v, { toValue: 0.4, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: Platform.OS !== 'web' }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [v, reduced]);
  return <Animated.View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[{ height, width, borderRadius: radiusSize, backgroundColor: colors.surfaceHi, opacity: v }, style]} />;
}

/** Empty, error and offline states: one calm pattern with an icon, a plain sentence and (optionally) one action. */
export function StateCard({ icon = 'sparkle', title, text, action }: { icon?: IconName; title: string; text?: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View style={k.state} accessibilityRole="summary">
      <View style={k.stateIcon}><Icon name={icon} size={20} color={colors.gold} strokeWidth={1.5} /></View>
      <Text style={k.stateTitle} accessibilityRole="header">{title}</Text>
      {text ? <Text style={k.stateText}>{text}</Text> : null}
      {action ? <Button label={action.label} onPress={action.onPress} /> : null}
    </View>
  );
}

/**
 * Original cover artwork for a collection or story: a quiet tonal field with an editorial initial.
 * It is drawn by the app (no photographs are fetched, copied or re-hosted). Tone is chosen from the title so a collection keeps its look.
 */
export function Cover({ title, eyebrow, meta, height = 150, tone, onPress, a11y, style, image }: { image?: { url: string; alt: string; credit: string } | null; title: string; eyebrow?: string; meta?: string; height?: number; tone?: number; onPress?: () => void; a11y?: string; style?: StyleProp<ViewStyle> }) {
  const i = tone ?? [...title].reduce((a, c) => a + c.charCodeAt(0), 0) % 4;
  const tones = [
    { bg: colors.oliveSoft, fg: colors.olive, glyph: colors.olive, title: colors.text, dim: colors.textDim },
    { bg: colors.surfaceHi, fg: colors.gold, glyph: colors.goldDim, title: colors.text, dim: colors.textDim },
    { bg: colors.bannerBg, fg: colors.dawn, glyph: colors.goldDim, title: colors.text, dim: colors.textDim },
    { bg: stage.bg, fg: stage.gold, glyph: stage.gold, title: stage.text, dim: stage.dim },
  ][i];
  const body = (
    <View style={[k.cover, { height, backgroundColor: image ? stage.bg : tones.bg }, style]}>
      {image ? <Image source={{ uri: image.url }} accessibilityLabel={image.alt} resizeMode="cover" style={StyleSheet.absoluteFill} /> : null}
      {image ? <View style={k.coverShade} pointerEvents="none" /> : null}
      {!image && <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}><View style={[k.coverSun, { backgroundColor: tones.glyph }]} /></View>}
      <View style={{ flex: 1 }} />
      {!image && <View style={[k.coverHorizon, { backgroundColor: tones.glyph }]} />}
      {eyebrow ? <Text style={[k.coverEyebrow, { color: image ? stage.gold : tones.fg }]}>{eyebrow}</Text> : null}
      <Text style={[k.coverTitle, { color: image ? stage.text : tones.title }]} numberOfLines={2}>{title}</Text>
      {meta ? <Text style={[k.coverMeta, { color: image ? stage.dim : tones.dim }]} numberOfLines={1}>{meta}</Text> : null}
      {image ? <Text style={k.coverCredit} numberOfLines={1}>{image.credit}</Text> : null}
    </View>
  );
  return onPress ? <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y ?? title}>{body}</PressableScale> : body;
}

/**
 * The one bottom sheet used by notes, comments, "More" and report flows: dimmed scrim, rounded ivory sheet, serif title, close button,
 * and a centred max width so it is not stretched on tablets/desktop. `scrimLabel` names the tap-outside-to-close target for screen readers.
 */
export function BottomSheet({ visible, onClose, title, subtitle, scrimLabel, children, tall }: { visible: boolean; onClose: () => void; title: string; subtitle?: string; scrimLabel?: string; children: React.ReactNode; tall?: boolean }) {
  const entrance = useSheetEntrance();
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <SheetFrame>
        <Pressable style={k.sheetScrim} onPress={onClose} accessibilityLabel={scrimLabel ?? `Close ${title}`} />
        <Animated.View style={[k.sheet, tall && { height: '88%' }, entrance]}>
          <View style={k.sheetGrab} />
          <View style={k.sheetHead}>
            <View style={{ flex: 1 }}>
              <Text style={k.sheetTitle} accessibilityRole="header">{title}</Text>
              {subtitle ? <Text style={k.sheetSub}>{subtitle}</Text> : null}
            </View>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel={`Close ${title}`} style={k.sheetClose} hitSlop={6}><Icon name="close" size={18} color={colors.textDim} /></Pressable>
          </View>
          {children}
        </Animated.View>
      </SheetFrame>
    </Modal>
  );
}

export const Empty = ({ text }: { text: string }) => <Text style={k.empty}>{text}</Text>;

export const k = lazyStyles(() => StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: space.md },
  title: { color: colors.text, fontFamily: serif, fontSize: type.display, fontWeight: '600', letterSpacing: -0.2 },
  subtitle: { color: colors.textDim, fontSize: type.body, marginTop: 3 },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, marginBottom: space.md, ...Platform.select({ web: { boxShadow: '0 1px 2px rgba(35,32,26,0.06)' } as object, default: {} }) },
  pill: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingHorizontal: space.md, paddingVertical: space.sm, minHeight: 44, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, marginRight: space.sm, marginBottom: space.sm },
  pillOn: { backgroundColor: colors.gold },
  pillText: { color: colors.text, fontSize: type.small, fontWeight: '600' },
  btn: { paddingHorizontal: space.xl, paddingVertical: space.md, minHeight: 44, justifyContent: 'center', borderRadius: radius.pill, alignItems: 'center', backgroundColor: colors.surfaceHi, marginRight: space.sm, marginTop: space.xs },
  btnPrimary: { backgroundColor: colors.gold },
  btnDanger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.danger },
  btnText: { color: colors.text, fontWeight: '700', fontSize: type.body },
  banner: { backgroundColor: colors.bannerBg, borderLeftColor: colors.gold, borderLeftWidth: 3, borderRadius: radius.md, padding: space.md, marginBottom: space.md },
  bannerTitle: { color: colors.dawn, fontWeight: '700', fontSize: type.caption, letterSpacing: 1, textTransform: 'uppercase' },
  bannerText: { color: colors.text, fontSize: type.small, lineHeight: 19, marginTop: space.xs },
  section: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: space.sm },
  eyebrow: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase' },
  state: { alignItems: 'center', paddingVertical: space.xl, paddingHorizontal: space.lg, gap: space.sm },
  stateIcon: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center' },
  stateTitle: { color: getScheme() === 'light' ? FOREST_GREEN : colors.text, fontFamily: serif, fontSize: type.title, textAlign: 'center' },
  stateText: { color: colors.textDim, fontSize: type.body, lineHeight: 21, textAlign: 'center', maxWidth: 420 },
  cover: { borderRadius: radius.lg, padding: space.lg, overflow: 'hidden' },
  coverSun: { position: 'absolute', right: space.lg, top: space.lg, width: 34, height: 34, borderRadius: 17, opacity: 0.32 },
  coverHorizon: { height: StyleSheet.hairlineWidth * 2, opacity: 0.35, marginBottom: space.sm },
  coverGlyph: { position: 'absolute', right: space.md, top: space.xs, fontFamily: serif, fontSize: 72, lineHeight: 84, opacity: 0.3 },
  coverShade: { ...StyleSheet.absoluteFill as object, backgroundColor: 'rgba(18,17,14,0.55)' },
  coverCredit: { color: stage.dim, fontSize: 10, marginTop: space.xs, opacity: 0.85 },
  coverEyebrow: { fontSize: type.caption, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase', marginBottom: space.xs },
  coverTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, lineHeight: 27 },
  coverMeta: { color: colors.textDim, fontSize: type.small, marginTop: space.xs },
  sheetScrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%', width: '100%', maxWidth: 820, alignSelf: 'center', paddingBottom: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  sheetGrab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginTop: space.sm },
  sheetHead: { flexDirection: 'row', alignItems: 'flex-start', paddingLeft: space.xl, paddingRight: space.sm, paddingTop: space.sm, paddingBottom: space.sm },
  sheetTitle: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '600', lineHeight: 28, marginTop: space.xs },
  sheetSub: { color: colors.textDim, fontSize: type.small, lineHeight: 18, marginTop: space.xs },
  sheetClose: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  empty: { color: colors.textDim, fontSize: type.body, lineHeight: 21, paddingVertical: space.sm },
}));

/** Lets a bottom sheet rise above the keyboard on iOS (a Modal does not resize by itself). Android relies on the window's adjustResize. Verify on a device. */
export function SheetFrame({ children }: { children: React.ReactNode }) {
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{children}</KeyboardAvoidingView>;
}
