import React, { useContext, useEffect, useRef, useState } from 'react';
import { Animated, Modal, PanResponder, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { colors, lazyStyles, space, type } from '../theme';
import { Icon } from '../ui/Icon';
import { AssetImage, AttributionLine } from './AssetImage';

/** Distance between two touches, for pinch-to-zoom. */
function dist(a: { x: number; y: number }, b: { x: number; y: number }) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Full-screen image viewer with pinch-to-zoom and pan-while-zoomed. No gesture library is a dependency of
 * this app (no react-native-gesture-handler/reanimated), so this uses React Native's own `PanResponder` +
 * `Animated` directly -- a deliberately small, dependency-free implementation: track the distance between
 * two touches to compute a scale factor, and a single touch's movement to pan once zoomed in. Double-tap
 * resets to fit. This covers the plan's "pinch-to-zoom" requirement without adding a new native dependency
 * for one screen.
 */
export function ZoomViewer({ visible, uri, alt, attribution, onClose }: { visible: boolean; uri: string; alt: string; attribution: string; onClose: () => void }) {
  const { width, height } = useWindowDimensions();
  // Full-bleed Modal (unlike `BottomSheet`, which never reaches the top edge): the close control and the
  // attribution bar sit at the true top/bottom of the screen, so they need their own safe-area clearance --
  // without it, the close button sat under the status bar / notch / Dynamic Island on affected devices,
  // genuinely unreachable rather than just visually off. Read via context directly (not the `useSafeAreaInsets`
  // hook, which throws without a provider -- the same reason `PostPage.tsx` does this) so this component still
  // renders standalone, insets defaulting to zero, wherever it is used or tested without one.
  const insets = useContext(SafeAreaInsetsContext);
  const insetTop = insets?.top ?? 0;
  const insetBottom = insets?.bottom ?? 0;
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const scaleVal = useRef(1);
  const startDist = useRef(0);
  const startScale = useRef(1);
  const lastTap = useRef(0);
  const [zoomed, setZoomed] = useState(false);

  // The component itself stays mounted across opens (only the `Modal`'s own `visible` toggles), so without
  // this, zooming in, closing, then reopening the very same (or a different) image kept the previous zoom/
  // pan state -- a real "dangling gesture state" defect, not a fresh fit-to-screen view each time it opens.
  // Instant (no spring), since this runs while the viewer is already hidden -- nothing to animate.
  useEffect(() => {
    if (visible) return;
    scaleVal.current = 1;
    scale.setValue(1);
    translateX.setValue(0);
    translateY.setValue(0);
    setZoomed(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const reset = () => {
    scaleVal.current = 1;
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
      Animated.spring(translateX, { toValue: 0, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, useNativeDriver: true }),
    ]).start();
    setZoomed(false);
  };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => g.numberActiveTouches === 2 || zoomed,
      onPanResponderGrant: (e) => {
        if (e.nativeEvent.touches.length === 2) {
          const [a, b] = e.nativeEvent.touches;
          startDist.current = dist({ x: a.pageX, y: a.pageY }, { x: b.pageX, y: b.pageY });
          startScale.current = scaleVal.current;
        } else {
          const now = Date.now();
          if (now - lastTap.current < 300) reset();
          lastTap.current = now;
        }
      },
      onPanResponderMove: (e, g) => {
        if (e.nativeEvent.touches.length === 2) {
          const [a, b] = e.nativeEvent.touches;
          const d = dist({ x: a.pageX, y: a.pageY }, { x: b.pageX, y: b.pageY });
          if (startDist.current > 0) {
            const next = Math.max(1, Math.min(4, (startScale.current * d) / startDist.current));
            scaleVal.current = next;
            scale.setValue(next);
            setZoomed(next > 1.05);
          }
        } else if (zoomed) {
          translateX.setValue(g.dx);
          translateY.setValue(g.dy);
        }
      },
      onPanResponderRelease: () => {
        if (scaleVal.current <= 1.05) reset();
      },
    })
  ).current;

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={st.backdrop}>
        <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close full-screen image" style={[st.closeBtn, { top: space.lg + insetTop }]} hitSlop={8}>
          <Icon name="close" size={22} color={colors.text} />
        </Pressable>
        <View style={{ flex: 1 }} {...responder.panHandlers}>
          <Animated.View style={{ flex: 1, transform: [{ scale }, { translateX }, { translateY }] }}>
            <AssetImage uri={uri} alt={alt} height={height} rounded={false} />
          </Animated.View>
        </View>
        {!zoomed && <Text style={[st.hint, { bottom: 70 + insetBottom }]}>Pinch to zoom · double-tap to reset</Text>}
        <View style={[st.attrBar, { bottom: space.lg + insetBottom }]}>
          <AttributionLine text={attribution} />
        </View>
      </View>
    </Modal>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#000' },
  closeBtn: { position: 'absolute', top: space.xl, right: space.lg, zIndex: 2, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  hint: { position: 'absolute', bottom: 70, alignSelf: 'center', color: colors.textDim, fontSize: type.caption },
  attrBar: { position: 'absolute', left: space.lg, right: space.lg, bottom: space.lg },
}));
