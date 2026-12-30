import React, { useEffect, useRef } from 'react';
import { Animated, AppState, Easing } from 'react-native';
import Svg, { Circle, Ellipse, G, Line, Path } from 'react-native-svg';
import { colors } from '../theme';
import { hash } from '../daily/journey';
import { useReducedMotion } from '../ui/motion';

/**
 * Original, locally-rendered vector illustrations for the 42 For Your Heart topics (FaithScroll V1 Phase 2).
 * Premium-editorial, botanical/biblical-symbolic linework — never a Lucide icon dropped into a colored circle.
 * Built from a small shared set of primitives (leaf, branch, petal, ray, cloud, wave, flame, hand, dove, mountain,
 * crescent) so all 42 stay visually cohesive, in a warm parchment / olive / gold / terracotta / soft-blue palette
 * that reads correctly in both light and dark appearance (colors come from ../theme, never hardcoded hex).
 *
 * Deliberately abstract, symbolic line-art \u2014 never photographic or representational of a real place \u2014 so it is
 * always visually distinguishable from FaithScroll's authentic geographical footage (Phase 4 requirement).
 */

const GOLD = () => colors.gold;
const OLIVE = () => colors.olive;
const SKY = () => colors.sky;
const DIM = () => colors.textDim;
const FAINT = () => colors.textFaint;

const SW = 3.4; // shared stroke weight for a consistent, delicate linework feel \u2014 legible down to a 36pt badge

// ───────────────────────── shared primitives ─────────────────────────

/** A single pointed leaf, rotated and positioned by caller. */
function Leaf({ x, y, w = 10, h = 16, rotate = 0, color = OLIVE(), fill = false }: { x: number; y: number; w?: number; h?: number; rotate?: number; color?: string; fill?: boolean }) {
  const d = `M0,${h / 2} C${w / 2},0 ${w / 2},0 ${w},${h / 2} C${w / 2},${h} ${w / 2},${h} 0,${h / 2} Z`;
  return (
    <G transform={`translate(${x - w / 2}, ${y - h / 2}) rotate(${rotate}, ${w / 2}, ${h / 2})`}>
      <Path d={d} stroke={color} strokeWidth={SW * 0.8} fill={fill ? color : 'none'} opacity={fill ? 0.85 : 1} />
    </G>
  );
}

/** A gently curved branch from (x1,y1) to (x2,y2), bowed by `bow`. */
function Branch({ x1, y1, x2, y2, bow = 10, color = OLIVE() }: { x1: number; y1: number; x2: number; y2: number; bow?: number; color?: string }) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - bow;
  return <Path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} stroke={color} strokeWidth={SW} fill="none" strokeLinecap="round" />;
}

/** A rounded petal ellipse, rotated outward from a center point \u2014 used for flowers and sunbursts of petals. */
function Petal({ cx, cy, angle, dist = 14, w = 8, h = 16, color = GOLD(), fill = true }: { cx: number; cy: number; angle: number; dist?: number; w?: number; h?: number; color?: string; fill?: boolean }) {
  const rad = (angle * Math.PI) / 180;
  const px = cx + Math.cos(rad) * dist, py = cy + Math.sin(rad) * dist;
  return <Ellipse cx={px} cy={py} rx={w / 2} ry={h / 2} rotation={angle + 90} origin={`${px}, ${py}`} stroke={color} strokeWidth={SW * 0.7} fill={fill ? color : 'none'} opacity={fill ? 0.9 : 1} />;
}

/** A thin ray/line radiating outward from a center \u2014 light, sunburst, guidance. */
function Ray({ cx, cy, angle, from = 10, to = 20, color = GOLD() }: { cx: number; cy: number; angle: number; from?: number; to?: number; color?: string }) {
  const rad = (angle * Math.PI) / 180;
  return <Line x1={cx + Math.cos(rad) * from} y1={cy + Math.sin(rad) * from} x2={cx + Math.cos(rad) * to} y2={cy + Math.sin(rad) * to} stroke={color} strokeWidth={SW * 0.7} strokeLinecap="round" />;
}

function Rays({ cx, cy, count = 8, from = 10, to = 18, color = GOLD(), startAngle = 0 }: { cx: number; cy: number; count?: number; from?: number; to?: number; color?: string; startAngle?: number }) {
  return <>{Array.from({ length: count }, (_, i) => <Ray key={i} cx={cx} cy={cy} angle={startAngle + (360 / count) * i} from={from} to={to} color={color} />)}</>;
}

/** A single rounded cloud blob made of overlapping circles. */
function Cloud({ cx, cy, scale = 1, color = FAINT() }: { cx: number; cy: number; scale?: number; color?: string }) {
  return (
    <G>
      <Circle cx={cx - 8 * scale} cy={cy + 2 * scale} r={7 * scale} stroke={color} strokeWidth={SW * 0.7} fill="none" />
      <Circle cx={cx + 2 * scale} cy={cy - 3 * scale} r={9 * scale} stroke={color} strokeWidth={SW * 0.7} fill="none" />
      <Circle cx={cx + 11 * scale} cy={cy + 2 * scale} r={6 * scale} stroke={color} strokeWidth={SW * 0.7} fill="none" />
      <Path d={`M${cx - 15 * scale},${cy + 4 * scale} L${cx + 17 * scale},${cy + 4 * scale}`} stroke={color} strokeWidth={SW * 0.7} strokeLinecap="round" />
    </G>
  );
}

/** A gentle sine-like wave path, for rivers, water, flowing peace. */
function Wave({ x, y, width = 50, amp = 5, color = SKY() }: { x: number; y: number; width?: number; amp?: number; color?: string }) {
  const h = width / 4;
  return <Path d={`M${x},${y} q${h / 2},${-amp} ${h},0 q${h / 2},${amp} ${h},0 q${h / 2},${-amp} ${h},0 q${h / 2},${amp} ${h},0`} stroke={color} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round" />;
}

/** A simple teardrop flame. */
function Flame({ cx, cy, size = 14, color = GOLD(), jagged = false }: { cx: number; cy: number; size?: number; color?: string; jagged?: boolean }) {
  const d = jagged
    ? `M${cx},${cy - size} L${cx + size * 0.35},${cy - size * 0.4} L${cx + size * 0.5},${cy} C${cx + size * 0.5},${cy + size * 0.5} ${cx - size * 0.5},${cy + size * 0.5} ${cx - size * 0.5},${cy} L${cx - size * 0.35},${cy - size * 0.4} Z`
    : `M${cx},${cy - size} C${cx + size * 0.55},${cy - size * 0.2} ${cx + size * 0.4},${cy + size * 0.3} ${cx},${cy + size * 0.5} C${cx - size * 0.4},${cy + size * 0.3} ${cx - size * 0.55},${cy - size * 0.2} ${cx},${cy - size} Z`;
  return <Path d={d} stroke={color} strokeWidth={SW * 0.7} fill={color} opacity={0.85} />;
}

/** One cupped, open hand (a simple scoop curve), mirrored by `flip`. */
function Hand({ cx, cy, flip = false, color = DIM() }: { cx: number; cy: number; flip?: boolean; color?: string }) {
  const s = flip ? -1 : 1;
  return <Path d={`M${cx - 16 * s},${cy - 4} Q${cx - 6 * s},${cy + 10} ${cx + 2 * s},${cy + 2} Q${cx + 6 * s},${cy - 2} ${cx + 10 * s},${cy - 10}`} stroke={color} strokeWidth={SW} fill="none" strokeLinecap="round" />;
}

/** A dove in flight: an ellipse body with one curved wing stroke. */
function Dove({ cx, cy, scale = 1, color = SKY() }: { cx: number; cy: number; scale?: number; color?: string }) {
  return (
    <G>
      <Path d={`M${cx - 10 * scale},${cy} Q${cx},${cy - 7 * scale} ${cx + 10 * scale},${cy - 1 * scale}`} stroke={color} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round" />
      <Ellipse cx={cx + 4 * scale} cy={cy + 1 * scale} rx={7 * scale} ry={3.4 * scale} rotation={-14} origin={`${cx + 4 * scale}, ${cy + 1 * scale}`} stroke={color} strokeWidth={SW * 0.8} fill="none" />
      <Path d={`M${cx + 10 * scale},${cy} L${cx + 15 * scale},${cy - 2 * scale}`} stroke={color} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round" />
    </G>
  );
}

/** A triangular mountain silhouette (single or layered). */
function Mountain({ cx, baseY, w = 40, h = 24, color = OLIVE(), fill = false }: { cx: number; baseY: number; w?: number; h?: number; color?: string; fill?: boolean }) {
  return <Path d={`M${cx - w / 2},${baseY} L${cx},${baseY - h} L${cx + w / 2},${baseY} Z`} stroke={color} strokeWidth={SW} fill={fill ? color : 'none'} opacity={fill ? 0.25 : 1} strokeLinejoin="round" />;
}

/** A crescent moon from two overlapping circle arcs. */
function Crescent({ cx, cy, r = 14, color = GOLD() }: { cx: number; cy: number; r?: number; color?: string }) {
  return <Path d={`M${cx + r * 0.3},${cy - r} A${r},${r} 0 1 0 ${cx + r * 0.3},${cy + r} A${r * 0.72},${r * 0.72} 0 1 1 ${cx + r * 0.3},${cy - r} Z`} stroke={color} strokeWidth={SW * 0.6} fill={color} opacity={0.85} />;
}

/** A small stone/rock \u2014 a flattened rounded shape. */
function Stone({ cx, cy, w = 14, h = 9, color = FAINT() }: { cx: number; cy: number; w?: number; h?: number; color?: string }) {
  return <Ellipse cx={cx} cy={cy} rx={w / 2} ry={h / 2} stroke={color} strokeWidth={SW * 0.7} fill="none" />;
}

const frame = { width: '100%', height: '100%', viewBox: '0 0 100 100' } as const;

// ───────────────────────── 42 topic compositions ─────────────────────────

const ART: Record<string, React.FC> = {
  // Emotional wellbeing
  fear: () => (
    <Svg {...frame}>
      <Path d="M50,20 L74,28 L74,48 C74,66 62,76 50,82 C38,76 26,66 26,48 L26,28 Z" stroke={GOLD()} strokeWidth={SW} fill="none" strokeLinejoin="round" />
      <Branch x1={40} y1={55} x2={60} y2={55} bow={-6} color={OLIVE()} />
      <Leaf x={44} y={50} w={7} h={12} rotate={-25} />
      <Leaf x={56} y={50} w={7} h={12} rotate={25} />
    </Svg>
  ),
  anxiety: () => (
    <Svg {...frame}>
      <Path d="M20,50 Q28,28 38,50 Q46,68 30,56 Q18,46 34,44" stroke={DIM()} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <Path d="M42,50 Q54,36 66,50 Q74,59 82,50" stroke={OLIVE()} strokeWidth={SW} fill="none" strokeLinecap="round" />
    </Svg>
  ),
  loneliness: () => (
    <Svg {...frame}>
      <G>
        <Path d="M26,52 L26,66 L36,66 L36,52 Z" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" />
        <Path d="M26,52 L36,52 L31,44 Z" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" />
        <Circle cx={31} cy={58} r={2.4} fill={GOLD()} />
      </G>
      <G>
        <Path d="M64,52 L64,66 L74,66 L74,52 Z" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" />
        <Path d="M64,52 L74,52 L69,44 Z" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" />
        <Circle cx={69} cy={58} r={2.4} fill={GOLD()} />
      </G>
      <Line x1={36} y1={56} x2={64} y2={56} stroke={DIM()} strokeWidth={SW * 0.6} strokeDasharray="1 5" strokeLinecap="round" />
    </Svg>
  ),
  sadness: () => (
    <Svg {...frame}>
      <Line x1={32} y1={22} x2={28} y2={32} stroke={SKY()} strokeWidth={SW * 0.7} strokeLinecap="round" />
      <Line x1={44} y1={18} x2={40} y2={30} stroke={SKY()} strokeWidth={SW * 0.7} strokeLinecap="round" />
      <Line x1={56} y1={24} x2={53} y2={34} stroke={SKY()} strokeWidth={SW * 0.7} strokeLinecap="round" />
      <Line x1={50} y1={60} x2={50} y2={76} stroke={OLIVE()} strokeWidth={SW} strokeLinecap="round" />
      <Petal cx={50} cy={56} angle={-90} dist={6} w={9} h={14} color={GOLD()} />
      <Petal cx={50} cy={56} angle={180} dist={6} w={9} h={14} color={GOLD()} />
      <Petal cx={50} cy={56} angle={0} dist={6} w={9} h={14} color={GOLD()} />
      <Petal cx={50} cy={56} angle={90} dist={6} w={9} h={14} color={GOLD()} />
    </Svg>
  ),
  anger: () => (
    <Svg {...frame}>
      <Flame cx={38} cy={48} size={16} color={colors.danger} jagged />
      <Flame cx={64} cy={56} size={11} color={GOLD()} />
      <Path d="M48,50 Q56,52 62,56" stroke={FAINT()} strokeWidth={SW * 0.6} fill="none" strokeDasharray="1 4" strokeLinecap="round" />
    </Svg>
  ),
  worry: () => (
    <Svg {...frame}>
      <Wave x={18} y={58} width={64} amp={6} color={SKY()} />
      <Stone cx={40} cy={62} w={12} h={8} />
      <Stone cx={58} cy={64} w={16} h={9} color={DIM()} />
    </Svg>
  ),

  // Difficult seasons
  grief: () => (
    <Svg {...frame}>
      <Line x1={42} y1={42} x2={42} y2={70} stroke={DIM()} strokeWidth={SW * 1.4} strokeLinecap="round" />
      <Flame cx={42} cy={36} size={10} />
      <Branch x1={52} y1={58} x2={66} y2={50} bow={-4} />
      <Leaf x={58} y={56} w={6} h={11} rotate={-10} />
      <Leaf x={63} y={51} w={6} h={11} rotate={10} />
    </Svg>
  ),
  heartbreak: () => (
    <Svg {...frame}>
      <Path d="M50,74 C30,58 26,44 36,36 C43,30 50,36 50,44 C50,36 57,30 64,36 C74,44 70,58 50,74 Z" stroke={colors.danger} strokeWidth={SW} fill="none" strokeLinejoin="round" />
      <Path d="M44,38 L48,48 L44,54 L52,64" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  ),
  rejection: () => (
    <Svg {...frame}>
      {[22, 34, 46, 58, 70].map((x) => <Path key={x} d={`M${x},60 L${x + 10},60 L${x + 10},68 L${x},68 Z`} stroke={FAINT()} strokeWidth={SW * 0.6} fill="none" />)}
      <Line x1={64} y1={60} x2={64} y2={38} stroke={OLIVE()} strokeWidth={SW} strokeLinecap="round" />
      <Petal cx={64} cy={34} angle={-90} dist={5} w={7} h={11} color={GOLD()} />
      <Petal cx={64} cy={34} angle={200} dist={5} w={7} h={11} color={GOLD()} />
      <Petal cx={64} cy={34} angle={-20} dist={5} w={7} h={11} color={GOLD()} />
    </Svg>
  ),
  disappointment: () => (
    <Svg {...frame}>
      <Petal cx={34} cy={64} angle={30} dist={4} w={6} h={10} color={FAINT()} fill />
      <Petal cx={42} cy={68} angle={-40} dist={4} w={6} h={10} color={FAINT()} fill />
      <Line x1={62} y1={70} x2={62} y2={54} stroke={OLIVE()} strokeWidth={SW} strokeLinecap="round" />
      <Leaf x={62} y={50} w={8} h={13} rotate={0} fill />
    </Svg>
  ),
  uncertainty: () => (
    <Svg {...frame}>
      <Path d="M22,66 Q36,74 50,62 Q64,50 78,58" stroke={GOLD()} strokeWidth={SW} fill="none" strokeLinecap="round" strokeDasharray="1 6" />
      <Path d="M18,66 Q34,56 50,64 Q66,72 82,60" stroke={OLIVE()} strokeWidth={SW * 0.7} fill="none" opacity={0.5} />
    </Svg>
  ),
  healing: () => (
    <Svg {...frame}>
      <Line x1={50} y1={76} x2={50} y2={46} stroke={OLIVE()} strokeWidth={SW} strokeLinecap="round" />
      <Leaf x={43} y={56} w={9} h={16} rotate={-30} />
      <Leaf x={57} y={48} w={9} h={16} rotate={25} />
      <Leaf x={50} y={38} w={7} h={13} rotate={0} />
    </Svg>
  ),

  // Personal growth
  courage: () => (
    <Svg {...frame}>
      <Circle cx={50} cy={52} r={13} stroke={GOLD()} strokeWidth={SW} fill="none" />
      {Array.from({ length: 10 }, (_, i) => <Petal key={i} cx={50} cy={52} angle={(360 / 10) * i} dist={18} w={6} h={13} color={colors.dawn} />)}
    </Svg>
  ),
  patience: () => (
    <Svg {...frame}>
      <Line x1={50} y1={76} x2={50} y2={48} stroke={DIM()} strokeWidth={SW * 1.4} strokeLinecap="round" />
      <Leaf x={40} y={44} w={9} h={15} rotate={-30} />
      <Leaf x={60} y={44} w={9} h={15} rotate={30} />
      <Leaf x={50} y={36} w={8} h={14} rotate={0} />
      <Circle cx={42} cy={56} r={2.2} fill={OLIVE()} />
      <Circle cx={58} cy={58} r={2.2} fill={OLIVE()} />
    </Svg>
  ),
  wisdom: () => (
    <Svg {...frame}>
      <Path d="M26,56 L48,52 L48,72 L26,68 Z" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" strokeLinejoin="round" />
      <Path d="M70,56 L48,52 L48,72 L70,68 Z" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" strokeLinejoin="round" />
      <Path d="M48,52 L48,72" stroke={GOLD()} strokeWidth={SW * 0.6} />
      <Path d="M60,44 L64,38 L68,44 Z" stroke={colors.dawn} strokeWidth={SW * 0.7} fill="none" />
      <Flame cx={64} cy={36} size={6} />
    </Svg>
  ),
  discipline: () => (
    <Svg {...frame}>
      {[[26, 70], [38, 62], [50, 54], [62, 46], [74, 38]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx={7} ry={4} stroke={FAINT()} strokeWidth={SW * 0.7} fill="none" />)}
    </Svg>
  ),
  confidence: () => (
    <Svg {...frame}>
      <Path d="M50,24 L62,42 L50,38 L38,42 Z" stroke={OLIVE()} strokeWidth={SW * 0.8} fill="none" strokeLinejoin="round" />
      <Path d="M50,34 L66,52 L50,47 L34,52 Z" stroke={OLIVE()} strokeWidth={SW * 0.8} fill="none" strokeLinejoin="round" />
      <Path d="M50,44 L70,64 L50,58 L30,64 Z" stroke={OLIVE()} strokeWidth={SW * 0.8} fill="none" strokeLinejoin="round" />
      <Line x1={50} y1={64} x2={50} y2={76} stroke={DIM()} strokeWidth={SW} />
    </Svg>
  ),
  perseverance: () => (
    <Svg {...frame}>
      <Mountain cx={50} baseY={72} w={56} h={34} color={OLIVE()} />
      <Path d="M26,70 L38,58 L48,62 L60,44 L70,40" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round" strokeDasharray="1 4" />
      <Circle cx={70} cy={40} r={2.6} fill={GOLD()} />
    </Svg>
  ),

  // Relationships
  marriage: () => (
    <Svg {...frame}>
      <Branch x1={28} y1={66} x2={72} y2={34} bow={-18} color={OLIVE()} />
      <Branch x1={28} y1={34} x2={72} y2={66} bow={18} color={colors.dawn} />
      <Leaf x={40} y={44} w={6} h={11} rotate={-40} />
      <Leaf x={60} y={56} w={6} h={11} rotate={-40} />
    </Svg>
  ),
  family: () => (
    <Svg {...frame}>
      <Path d="M50,24 Q30,40 34,58 L66,58 Q70,40 50,24 Z" stroke={OLIVE()} strokeWidth={SW} fill="none" strokeLinejoin="round" />
      <Line x1={50} y1={58} x2={50} y2={72} stroke={DIM()} strokeWidth={SW * 1.2} />
      <Path d="M36,64 Q30,70 32,76 L42,76 Q44,70 36,64 Z" stroke={colors.dawn} strokeWidth={SW * 0.7} fill="none" />
      <Path d="M64,64 Q58,70 60,76 L70,76 Q72,70 64,64 Z" stroke={colors.dawn} strokeWidth={SW * 0.7} fill="none" />
    </Svg>
  ),
  friendship: () => (
    <Svg {...frame}>
      <Branch x1={24} y1={60} x2={50} y2={50} bow={-6} />
      <Branch x1={76} y1={60} x2={50} y2={50} bow={-6} />
      <Leaf x={50} y={46} w={9} h={14} rotate={0} fill />
    </Svg>
  ),
  forgiveness: () => (
    <Svg {...frame}>
      <Hand cx={38} cy={62} />
      <Hand cx={62} cy={62} flip />
      <Dove cx={52} cy={38} scale={1.1} color={colors.dawn} />
    </Svg>
  ),
  love: () => (
    <Svg {...frame}>
      <Path d="M50,36 C40,26 24,32 24,46 C24,58 38,66 50,76" stroke={colors.dawn} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <Path d="M50,36 C60,26 76,32 76,46 C76,58 62,66 50,76" stroke={colors.dawn} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <Leaf x={36} y={48} w={6} h={11} rotate={-30} />
      <Leaf x={64} y={48} w={6} h={11} rotate={30} />
    </Svg>
  ),
  compassion: () => (
    <Svg {...frame}>
      <Hand cx={36} cy={62} />
      <Hand cx={64} cy={62} flip />
      <Petal cx={50} cy={48} angle={-90} dist={5} w={7} h={12} />
      <Petal cx={50} cy={48} angle={210} dist={5} w={7} h={12} />
      <Petal cx={50} cy={48} angle={-30} dist={5} w={7} h={12} />
    </Svg>
  ),

  // Spiritual growth
  faith: () => (
    <Svg {...frame}>
      <Line x1={24} y1={66} x2={76} y2={66} stroke={FAINT()} strokeWidth={SW * 0.7} strokeLinecap="round" />
      <Ellipse cx={50} cy={66} rx={5} ry={3.4} fill={colors.dawn} stroke={colors.dawn} />
      <Line x1={50} y1={64} x2={50} y2={40} stroke={OLIVE()} strokeWidth={SW} strokeLinecap="round" />
      <Leaf x={43} y={44} w={7} h={13} rotate={-25} />
      <Leaf x={57} y={44} w={7} h={13} rotate={25} />
    </Svg>
  ),
  doubt: () => (
    <Svg {...frame}>
      <Cloud cx={32} cy={42} scale={1} />
      <Cloud cx={72} cy={42} scale={1} />
      <Rays cx={50} cy={48} count={6} from={6} to={16} startAngle={-60} />
    </Svg>
  ),
  prayer: () => (
    <Svg {...frame}>
      <Path d="M50,70 L46,36 Q50,30 54,36 L50,70" stroke={GOLD()} strokeWidth={SW * 0.8} fill="none" strokeLinejoin="round" />
      <Rays cx={50} cy={40} count={7} from={12} to={20} color={colors.dawn} />
    </Svg>
  ),
  trust: () => (
    <Svg {...frame}>
      <Circle cx={50} cy={32} r={5} stroke={DIM()} strokeWidth={SW * 0.8} fill="none" />
      <Line x1={50} y1={37} x2={50} y2={64} stroke={DIM()} strokeWidth={SW} />
      <Path d="M36,56 Q36,68 50,68 Q64,68 64,56" stroke={DIM()} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <Line x1={38} y1={48} x2={62} y2={48} stroke={DIM()} strokeWidth={SW * 0.8} />
      <Wave x={26} y={76} width={48} amp={3} />
    </Svg>
  ),
  repentance: () => (
    <Svg {...frame}>
      <Path d="M22,66 Q42,70 50,54 Q56,42 72,36" stroke={OLIVE()} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <Rays cx={72} cy={36} count={6} from={4} to={13} color={colors.dawn} />
    </Svg>
  ),
  'spiritual-renewal': () => (
    <Svg {...frame}>
      <Path d="M28,70 Q40,54 36,40 Q34,30 48,26" stroke={FAINT()} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <Leaf x={48} y={22} w={8} h={14} rotate={10} />
      <Leaf x={40} y={38} w={7} h={12} rotate={-30} />
    </Svg>
  ),

  // Everyday life
  work: () => (
    <Svg {...frame}>
      <Hand cx={44} cy={64} />
      <Line x1={56} y1={64} x2={56} y2={42} stroke={OLIVE()} strokeWidth={SW} strokeLinecap="round" />
      <Leaf x={50} y={46} w={7} h={13} rotate={-25} />
      <Leaf x={62} y={46} w={7} h={13} rotate={25} />
    </Svg>
  ),
  finances: () => (
    <Svg {...frame}>
      <Line x1={50} y1={28} x2={50} y2={64} stroke={DIM()} strokeWidth={SW} />
      <Line x1={30} y1={38} x2={70} y2={38} stroke={DIM()} strokeWidth={SW} />
      <Path d="M22,38 Q30,52 38,38" stroke={DIM()} strokeWidth={SW * 0.8} fill="none" />
      <Path d="M62,38 Q70,52 78,38" stroke={DIM()} strokeWidth={SW * 0.8} fill="none" />
      <Circle cx={30} cy={48} r={3} fill={GOLD()} />
      <Circle cx={70} cy={48} r={3} fill={GOLD()} />
      <Line x1={38} y1={70} x2={62} y2={70} stroke={DIM()} strokeWidth={SW * 1.1} strokeLinecap="round" />
    </Svg>
  ),
  decisions: () => (
    <Svg {...frame}>
      <Line x1={50} y1={74} x2={50} y2={50} stroke={DIM()} strokeWidth={SW} />
      <Line x1={50} y1={50} x2={28} y2={28} stroke={GOLD()} strokeWidth={SW} strokeLinecap="round" />
      <Line x1={50} y1={50} x2={72} y2={28} stroke={colors.dawn} strokeWidth={SW} strokeLinecap="round" />
      <Circle cx={50} cy={50} r={2.6} fill={DIM()} />
    </Svg>
  ),
  purpose: () => (
    <Svg {...frame}>
      <Circle cx={50} cy={54} r={18} stroke={GOLD()} strokeWidth={SW} fill="none" />
      <Path d="M50,54 L50,40" stroke={colors.dawn} strokeWidth={SW} strokeLinecap="round" />
      <Path d="M50,54 L60,58" stroke={DIM()} strokeWidth={SW * 0.8} strokeLinecap="round" />
      <Path d="M50,28 L53,34 L47,34 Z" fill={colors.dawn} />
    </Svg>
  ),
  temptation: () => (
    <Svg {...frame}>
      <Line x1={30} y1={74} x2={46} y2={50} stroke={DIM()} strokeWidth={SW} strokeLinecap="round" />
      <Path d="M46,50 Q54,40 44,34 Q58,32 50,22" stroke={colors.danger} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round" />
      <Path d="M46,50 Q50,38 66,26" stroke={OLIVE()} strokeWidth={SW * 0.8} fill="none" strokeLinecap="round" />
    </Svg>
  ),
  rest: () => (
    <Svg {...frame}>
      <Crescent cx={54} cy={34} r={13} />
      <Path d="M18,66 Q34,54 50,66 Q66,78 82,66" stroke={OLIVE()} strokeWidth={SW} fill="none" strokeLinecap="round" />
      <Circle cx={30} cy={26} r={1.6} fill={colors.dawn} />
      <Circle cx={74} cy={46} r={1.4} fill={colors.dawn} />
    </Svg>
  ),

  // Encouragement
  hope: () => (
    <Svg {...frame}>
      <Mountain cx={38} baseY={66} w={34} h={22} />
      <Mountain cx={66} baseY={66} w={30} h={16} />
      <Path d="M30,66 A20,20 0 0 1 70,66" stroke={GOLD()} strokeWidth={SW} fill="none" />
      <Rays cx={50} cy={66} count={5} from={21} to={28} startAngle={190} />
    </Svg>
  ),
  peace: () => (
    <Svg {...frame}>
      <Dove cx={46} cy={44} scale={2.1} />
      <Branch x1={56} y1={64} x2={76} y2={58} bow={-5} />
      <Leaf x={64} y={62} w={8} h={14} rotate={-10} />
      <Leaf x={72} y={59} w={8} h={14} rotate={10} />
    </Svg>
  ),
  strength: () => (
    <Svg {...frame}>
      <Mountain cx={50} baseY={70} w={52} h={40} fill color={OLIVE()} />
      <Path d="M50,30 L40,52 L58,52 Z" stroke={GOLD()} strokeWidth={SW * 0.6} fill="none" opacity={0.6} />
    </Svg>
  ),
  gratitude: () => (
    <Svg {...frame}>
      <Hand cx={38} cy={62} />
      <Hand cx={62} cy={62} flip />
      {[-14, -5, 5, 14].map((dx) => <Line key={dx} x1={50 + dx} y1={58} x2={50 + dx * 0.6} y2={36} stroke={colors.dawn} strokeWidth={SW * 0.7} strokeLinecap="round" />)}
    </Svg>
  ),
  joy: () => (
    <Svg {...frame}>
      <Circle cx={50} cy={50} r={9} fill={colors.dawn} />
      {Array.from({ length: 12 }, (_, i) => <Petal key={i} cx={50} cy={50} angle={(360 / 12) * i} dist={16} w={6} h={12} color={GOLD()} />)}
    </Svg>
  ),
  comfort: () => (
    <Svg {...frame}>
      <Hand cx={36} cy={60} />
      <Hand cx={64} cy={60} flip />
      <Circle cx={50} cy={48} r={6} fill={GOLD()} opacity={0.9} />
      <Rays cx={50} cy={48} count={6} from={8} to={14} />
    </Svg>
  ),
};

export const TOPIC_ART_IDS: string[] = Object.keys(ART);

/** Renders the original illustration for a topic id, or null if (should never happen) one hasn't been drawn yet. */
export function TopicArt({ topicId }: { topicId: string }): React.ReactElement | null {
  const C = ART[topicId];
  return C ? <C /> : null;
}

/** Pauses any continuous ambient animation while the app is backgrounded (Animation 2.0 § "stop ambient
 *  animations when offscreen or backgrounded"). Small local hook, same pattern used in src/capsule/CapsuleArt.tsx. */
function useAppIsActive(): boolean {
  const ref = useRef(AppState.currentState === 'active');
  const [, bump] = React.useReducer((n: number) => n + 1, 0);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { ref.current = st === 'active'; bump(); });
    return () => sub.remove();
  }, []);
  return ref.current;
}

/**
 * A reusable, topic-agnostic animation family wrapping any of the 42 TopicArt illustrations (Animation 2.0 § "For
 * Your Heart" — "animate the existing TopicArt illustrations via reusable animation families covering all 42
 * topics"). Rather than hand-animating 42 separate SVG functions, every badge gets the same two treatments from
 * one place: a one-shot fade+scale "draw-in" the moment it first mounts/becomes visible, then (while the app is
 * active and the person hasn't asked for reduced motion) a very slow, subtle breathing opacity/scale pulse whose
 * amplitude and timing are nudged slightly per topic id (via a deterministic hash) so a grid of badges never looks
 * mechanically synchronized. Kept small because these badges are shown at 36-72px in grids — nothing here should
 * be distracting, and it never loops behind any reading content (it only wraps the small icon itself). */
export function AnimatedTopicArt({ topicId }: { topicId: string }): React.ReactElement | null {
  const reduced = useReducedMotion();
  const active = useAppIsActive();
  const drawIn = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const loopRef = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (reduced) { drawIn.setValue(1); return; }
    drawIn.setValue(0);
    const a = Animated.timing(drawIn, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [topicId, reduced, drawIn]);

  useEffect(() => {
    loopRef.current?.stop();
    if (reduced || !active) { breathe.setValue(0); return; }
    const period = 3400 + (hash(topicId) % 900); // per-topic variation, so badges in a grid don't pulse in lockstep
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(breathe, { toValue: 1, duration: period, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(breathe, { toValue: 0, duration: period, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loopRef.current = loop;
    loop.start();
    return () => loop.stop();
  }, [topicId, reduced, active, breathe]);

  const amp = 0.025 + (hash(topicId) % 10) / 1000; // ~0.025–0.034 scale amplitude, imperceptibly different per topic
  const scale = Animated.multiply(
    drawIn.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }),
    breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + amp] }),
  );
  return (
    <Animated.View style={{ flex: 1, opacity: drawIn, transform: [{ scale }] }}>
      <TopicArt topicId={topicId} />
    </Animated.View>
  );
}
