import React from 'react';
import { AccessibilityInfo, Text } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { PressableScale } from '../src/ui/motion';

describe('PressableScale (shared press-feedback primitive)', () => {
  it('renders its children and fires onPress', async () => {
    const onPress = jest.fn();
    await render(<PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel="Go"><Text>Go</Text></PressableScale>);
    await fireEvent.press(screen.getByLabelText('Go'));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('still presses correctly when the device has asked to reduce motion (the scale animation is skipped, not the tap)', async () => {
    jest.spyOn(AccessibilityInfo, 'isReduceMotionEnabled').mockResolvedValue(true);
    const onPress = jest.fn();
    await render(<PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel="Reduced"><Text>Reduced</Text></PressableScale>);
    await fireEvent.press(screen.getByLabelText('Reduced'));
    expect(onPress).toHaveBeenCalledTimes(1);
    jest.restoreAllMocks();
  });
});
