import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../ui/Icon';
import { colors, radius, serif, space, type } from '../theme';

/** §5's discreet, one-time contextual invitation. Shown after a successful save, never blocking the save itself. */
export function PrivacyInviteSheet({ visible, onCreate, onLater }: { visible: boolean; onCreate: () => void; onLater: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onLater}>
      <View style={s.scrim}>
        <View style={s.card}>
          <Icon name="shield" size={30} color={colors.gold} />
          <Text style={s.title}>Your faith. Your private space.</Text>
          <Text style={s.desc}>Keep your personal prayers, reflections and Scripture notes private with a secure six-digit PIN.</Text>
          <Pressable onPress={onCreate} accessibilityRole="button" style={s.primary}><Text style={s.primaryT}>Create My PIN</Text></Pressable>
          <Pressable onPress={onLater} accessibilityRole="button" style={s.secondary}><Text style={s.secondaryT}>Maybe Later</Text></Pressable>
          <Text style={s.footer}>No email. No registration. Entirely optional.</Text>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: space.xl },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.xl, alignItems: 'center', gap: space.sm, maxWidth: 360, width: '100%' },
  title: { fontFamily: serif, fontSize: type.bodyLg, color: colors.text, textAlign: 'center', marginTop: space.sm },
  desc: { color: colors.textDim, fontSize: type.body, textAlign: 'center' },
  primary: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingVertical: space.md, paddingHorizontal: space.xl, marginTop: space.md, alignSelf: 'stretch', alignItems: 'center' },
  primaryT: { color: colors.onGold, fontWeight: '700', fontSize: type.body },
  secondary: { paddingVertical: space.sm, alignSelf: 'stretch', alignItems: 'center' },
  secondaryT: { color: colors.textDim, fontSize: type.body },
  footer: { color: colors.textFaint, fontSize: type.caption, marginTop: space.sm },
});
