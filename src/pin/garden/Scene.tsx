import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from 'react-native-svg';
import { Dove, type DovePose } from './Dove';
import type { GardenPalette } from './palette';

export type GardenPhase = 'intro' | 'progress' | 'success' | 'closed' | 'incorrect';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

/** The layered garden world. `progress` (0..1) drives stepping stones lighting, flowers blooming, lanterns
 *  glowing and the key assembling — it is derived ONLY from how many digits have been entered (see stages.ts),
 *  never from their values. `phase` drives the one-shot moments (the gate opening, an incorrect-PIN reaction). */
export function GardenScene({
  palette, reduced, progress, phase, stoneCount = 6, width, height, onLayout,
}: { palette: GardenPalette; reduced: boolean; progress: number; phase: GardenPhase; stoneCount?: number; width: number; height: number; onLayout?: (e: LayoutChangeEvent) => void }) {
  const p = useRef(new Animated.Value(reduced ? progress : 0)).current;
  const gate = useRef(new Animated.Value(phase === 'success' ? 1 : 0)).current;
  const shake = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduced) { p.setValue(progress); return; }
    Animated.timing(p, { toValue: progress, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [progress, reduced, p]);

  useEffect(() => {
    if (phase !== 'success') return;
    if (reduced) { gate.setValue(1); return; }
    Animated.timing(gate, { toValue: 1, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [phase, reduced, gate]);

  useEffect(() => {
    if (phase !== 'incorrect' || reduced) return;
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 1, duration: 60, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }, [phase, reduced, shake]);

  const w = Math.max(width, 1), h = Math.max(height, 1);
  const groundY = h * 0.74;
  const stones = Array.from({ length: stoneCount }, (_, i) => ({ x: w * 0.14 + i * ((w * 0.72) / Math.max(1, stoneCount - 1)), y: groundY + 18 + (i % 2 === 0 ? 0 : 10) }));
  const flowerSpots = Array.from({ length: Math.max(stoneCount, 6) }, (_, i) => ({ x: (i * 97 + 30) % (w - 20) + 10, y: groundY + 30 + ((i * 53) % 24) }));
  const lanternSpots = [{ x: w * 0.18, y: h * 0.42 }, { x: w * 0.82, y: h * 0.42 }];

  const doveX = Animated.add(w * 0.14, Animated.multiply(p, w * 0.58));
  const doveY = groundY + 4;

  let pose: DovePose = 'idle';
  if (phase === 'incorrect') pose = 'tilt';
  else if (phase === 'success') pose = 'celebrate';
  else if (progress >= 1) pose = 'carry';
  else if (progress > 0) pose = 'flutter';

  return (
    <View style={{ width: w, height: h }} onLayout={onLayout}>
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: reduced ? 0 : shake.interpolate({ inputRange: [-1, 1], outputRange: [-6, 6] }) }] }]}>
        <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          <Defs>
            <LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={palette.skyTop} />
              <Stop offset="1" stopColor={palette.skyBottom} />
            </LinearGradient>
          </Defs>
          <Rect x={0} y={0} width={w} height={h} fill="url(#sky)" />
          <Circle cx={w * 0.78} cy={h * 0.18} r={22} fill={palette.sun} opacity={0.9} />
          {[0.12, 0.3, 0.52].map((fx, i) => (
            <Ellipse key={i} cx={w * fx} cy={h * (0.14 + i * 0.05)} rx={26} ry={10} fill={palette.cloud} opacity={palette.cloudOpacity} />
          ))}
          {Array.from({ length: 10 }, (_, i) => (
            <Circle key={i} cx={(i * 71 + 20) % w} cy={(i * 37 + 10) % (h * 0.3)} r={1.4} fill={palette.star} opacity={0.8} />
          ))}
          <Rect x={0} y={groundY} width={w} height={h - groundY} fill={palette.ground} />
          <Path d={`M0 ${groundY + 14} Q ${w / 2} ${groundY - 6} ${w} ${groundY + 14}`} stroke={palette.pathEdge} strokeWidth={2} fill="none" opacity={0.5} />

          {/* stepping stones, lit as digits are entered */}
          {stones.map((s, i) => {
            const on = (i + 1) / stones.length <= progress + 0.001;
            return <Circle key={i} cx={s.x} cy={s.y} r={10} fill={on ? palette.path : palette.pathEdge} opacity={on ? 1 : 0.5} />;
          })}

          {/* flowers bloom along the path as progress increases */}
          {flowerSpots.map((f, i) => {
            const threshold = (i + 1) / flowerSpots.length;
            const AnimScale = p.interpolate({ inputRange: [Math.max(0, threshold - 0.18), threshold], outputRange: [0, 1], extrapolate: 'clamp' });
            return (
              <AnimatedCircle key={i} cx={f.x} cy={f.y} r={Animated.multiply(AnimScale, 5)} fill={palette.flower[i % palette.flower.length]} opacity={AnimScale} />
            );
          })}

          {/* lanterns illuminate past the halfway point */}
          {lanternSpots.map((l, i) => {
            const glow = p.interpolate({ inputRange: [0.4, 0.75], outputRange: [0, 1], extrapolate: 'clamp' });
            return (
              <React.Fragment key={i}>
                <Rect x={l.x - 2} y={l.y} width={4} height={h * 0.28} fill={palette.archShadow} />
                <AnimatedCircle cx={l.x} cy={l.y} r={10} fill={palette.lantern} opacity={glow} />
                <AnimatedCircle cx={l.x} cy={l.y} r={Animated.multiply(glow, 18)} fill={palette.lanternGlow} opacity={glow} />
              </React.Fragment>
            );
          })}

          {/* firefly/butterflies appear near completion */}
          {progress > 0.8 && Array.from({ length: 3 }, (_, i) => (
            <Circle key={i} cx={w * (0.3 + i * 0.18)} cy={h * (0.5 - i * 0.04)} r={3} fill={palette.butterfly[i % palette.butterfly.length]} opacity={0.9} />
          ))}

          {/* the golden key assembling from particles as the last digits land */}
          {(() => {
            const keyT = p.interpolate({ inputRange: [0.5, 1], outputRange: [0, 1], extrapolate: 'clamp' });
            const kx = w * 0.5, ky = h * 0.3;
            return (
              <AnimatedPath
                d={`M${kx - 10} ${ky} h20 M${kx + 6} ${ky} v6 M${kx + 10} ${ky} v8`}
                stroke={palette.key}
                strokeWidth={3}
                strokeLinecap="round"
                fill="none"
                opacity={keyT}
              />
            );
          })()}
          {progress >= 1 && <AnimatedCircle cx={w * 0.5} cy={h * 0.3} r={4} fill="none" stroke={palette.keyShine} strokeWidth={1.5} />}

          {/* the arched garden entrance / gate, swinging open on success */}
          <Path d={`M${w * 0.5 - 46} ${groundY + 40} Q${w * 0.5} ${h * 0.2} ${w * 0.5 + 46} ${groundY + 40}`} stroke={palette.archStone} strokeWidth={10} fill="none" />
          <AnimatedEllipse
            cx={w * 0.5}
            cy={groundY + 20}
            rx={gate.interpolate({ inputRange: [0, 1], outputRange: [40, 0] })}
            ry={22}
            fill={palette.gateDoor}
            opacity={gate.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })}
          />
          <AnimatedCircle cx={w * 0.5} cy={groundY + 20} r={gate.interpolate({ inputRange: [0, 1], outputRange: [0, 46] })} fill={palette.gateFrameLit} opacity={gate.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] })} />
        </Svg>
      </Animated.View>
      <Dove palette={palette} pose={pose} x={reduced ? w * 0.14 + progress * w * 0.58 : doveX} y={doveY} reduced={reduced} />
    </View>
  );
}
