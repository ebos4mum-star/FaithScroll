import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../ui/Icon';
import { colors, radius, space, type } from '../theme';

const ROWS: string[][] = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', 'del']];

/** Six dots that fill in as digits are entered. Shared by Create, Confirm and Unlock. */
export function PinDots({ length, filled }: { length: number; filled: number }) {
  return (
    <View style={s.dots} accessibilityRole="text" accessibilityLabel={`${filled} of ${length} digits entered`}>
      {Array.from({ length }, (_, i) => <View key={i} style={[s.dot, i < filled && s.dotFilled]} />)}
    </View>
  );
}

export function PinKeypad({ onDigit, onDelete, disabled }: { onDigit: (d: string) => void; onDelete: () => void; disabled?: boolean }) {
  return (
    <View style={s.pad} accessibilityRole="none">
      {ROWS.map((row, ri) => (
        <View key={ri} style={s.row}>
          {row.map((key, ki) => {
            if (key === '') return <View key={ki} style={s.key} />;
            if (key === 'del') {
              return (
                <Pressable key={ki} disabled={disabled} onPress={onDelete} accessibilityRole="button" accessibilityLabel="Delete digit" style={({ pressed }) => [s.key, pressed && s.keyPressed]}>
                  <Icon name="back" size={22} color={colors.text} />
                </Pressable>
              );
            }
            return (
              <Pressable key={ki} disabled={disabled} onPress={() => onDigit(key)} accessibilityRole="button" accessibilityLabel={`Digit ${key}`} style={({ pressed }) => [s.key, pressed && s.keyPressed]}>
                <Text style={s.keyT}>{key}</Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  dots: { flexDirection: 'row', gap: space.md, justifyContent: 'center', marginVertical: space.xl },
  dot: { width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: colors.line },
  dotFilled: { backgroundColor: colors.gold, borderColor: colors.gold },
  pad: { gap: space.md, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: space.md },
  key: { width: 72, height: 72, borderRadius: radius.lg, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  keyPressed: { backgroundColor: colors.surfaceHi },
  keyT: { fontSize: type.title, fontWeight: '600', color: colors.text },
});
