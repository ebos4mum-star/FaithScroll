import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from './Icon';
import { colors, lazyStyles, serif } from '../theme';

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
export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[k.card, style]}>{children}</View>;
}
export function Pill({ label, on, onPress, a11y, icon }: { label: string; on?: boolean; onPress?: () => void; a11y?: string; icon?: IconName }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y ?? label} accessibilityState={{ selected: !!on }} style={[k.pill, on && k.pillOn]} hitSlop={4}>
      {icon && <Icon name={icon} size={14} color={on ? colors.onGold : colors.text} />}
      <Text style={[k.pillText, on && { color: colors.onGold }]}>{label}</Text>
    </Pressable>
  );
}
export function Button({ label, onPress, kind = 'primary', disabled }: { label: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'danger'; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} style={[k.btn, kind === 'primary' && k.btnPrimary, kind === 'danger' && k.btnDanger, disabled && { opacity: 0.4 }]}>
      <Text style={[k.btnText, kind === 'primary' && { color: colors.onGold }, kind === 'danger' && { color: colors.danger }]}>{label}</Text>
    </Pressable>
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
    <View style={{ marginTop: 18 }}>
      <Text style={k.section} accessibilityRole="header">{title}</Text>
      {children}
    </View>
  );
}
export function Page({ children }: { children: React.ReactNode }) {
  return <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">{children}</ScrollView>;
}
export const Empty = ({ text }: { text: string }) => <Text style={k.empty}>{text}</Text>;

export const k = lazyStyles(() => StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 12 },
  title: { color: colors.text, fontFamily: serif, fontSize: 30, fontWeight: '700', letterSpacing: 0.2 },
  subtitle: { color: colors.textDim, fontSize: 14, marginTop: 3 },
  card: { backgroundColor: colors.surface, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, padding: 16, marginBottom: 12 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9, minHeight: 44, borderRadius: 999, backgroundColor: colors.surfaceHi, marginRight: 8, marginBottom: 8 },
  pillOn: { backgroundColor: colors.gold },
  pillText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  btn: { paddingHorizontal: 18, paddingVertical: 12, borderRadius: 14, alignItems: 'center', backgroundColor: colors.surfaceHi, marginRight: 8, marginTop: 6 },
  btnPrimary: { backgroundColor: colors.gold },
  btnDanger: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.danger },
  btnText: { color: colors.text, fontWeight: '700', fontSize: 14 },
  banner: { backgroundColor: colors.bannerBg, borderColor: colors.goldDim, borderWidth: 1, borderRadius: 14, padding: 12, marginBottom: 14 },
  bannerTitle: { color: colors.dawn, fontWeight: '800', fontSize: 12, letterSpacing: 1, textTransform: 'uppercase' },
  bannerText: { color: colors.text, fontSize: 13, lineHeight: 19, marginTop: 4 },
  section: { color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: 8 },
  empty: { color: colors.textDim, fontSize: 14, lineHeight: 21, paddingVertical: 8 },
}));

/** Lets a bottom sheet rise above the keyboard on iOS (a Modal does not resize by itself). Android relies on the window's adjustResize. Verify on a device. */
export function SheetFrame({ children }: { children: React.ReactNode }) {
  return <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>{children}</KeyboardAvoidingView>;
}
