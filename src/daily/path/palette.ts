import type { RitualPhase } from './types';

/**
 * The Daily Faith "path" world's own illustrated palette — a distinct place from the PIN storybook's walled
 * garden (src/pin/garden/palette.ts), not a reskin of it, even though both share the same recurring dove
 * companion (src/pin/garden/Dove.tsx) and the same engine (plain `Animated` + react-native-svg, no new
 * animation library). Four palettes, one per time-of-day phase this screen already computes for real from
 * the device clock (`RitualPhase` in DailyFaithScreen.tsx) — morning mist, open afternoon sky, golden-hour
 * warmth, and a quiet starlit night — so "the environment should respond naturally to genuine [time]" reads
 * as four real chapters of one living world, not a single flat background.
 */
export interface PathPalette {
  skyTop: string; skyBottom: string; sunMoon: string; sunMoonGlow: string; star: string;
  hillFar: string; hillNear: string; path: string; pathEdge: string;
  waypointDone: string; waypointPending: string; waypointRing: string;
  lantern: string; lanternGlow: string;
  dove: string; doveWing: string; doveBeak: string; key: string;
  tree: string; treeDark: string;
}

const MORNING: PathPalette = {
  skyTop: '#AED9E8', skyBottom: '#FBE6C6', sunMoon: '#FFE6A0', sunMoonGlow: 'rgba(255,230,160,0.45)', star: '#FFFFFF',
  hillFar: '#9FC2A8', hillNear: '#6E9B74', path: '#E8D7AE', pathEdge: '#CBB889',
  waypointDone: '#C7A65E', waypointPending: '#D8CBA8', waypointRing: 'rgba(199,166,94,0.35)',
  lantern: '#F4D98B', lanternGlow: 'rgba(244,217,139,0.5)',
  dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B',
  tree: '#577849', treeDark: '#3E5A35',
};

const AFTERNOON: PathPalette = {
  skyTop: '#7FBFE0', skyBottom: '#DCEFE0', sunMoon: '#FFE49A', sunMoonGlow: 'rgba(255,228,154,0.5)', star: '#FFFFFF',
  hillFar: '#8FB89A', hillNear: '#5E8F64', path: '#E4D2A4', pathEdge: '#C4AE7C',
  waypointDone: '#C7A65E', waypointPending: '#D2C49C', waypointRing: 'rgba(199,166,94,0.35)',
  lantern: '#F4D98B', lanternGlow: 'rgba(244,217,139,0.45)',
  dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B',
  tree: '#4E7A44', treeDark: '#395A30',
};

const EVENING: PathPalette = {
  skyTop: '#4A4576', skyBottom: '#E3A868', sunMoon: '#FFD9A0', sunMoonGlow: 'rgba(255,217,160,0.5)', star: '#F5EFD8',
  hillFar: '#5E567F', hillNear: '#3E3A5C', path: '#CBA36B', pathEdge: '#9C7A4C',
  waypointDone: '#E3C25B', waypointPending: '#9C8768', waypointRing: 'rgba(227,194,91,0.4)',
  lantern: '#F4C96B', lanternGlow: 'rgba(244,201,107,0.65)',
  dove: '#F3ECE0', doveWing: '#D9CEDA', doveBeak: '#E3A94F', key: '#E3C25B',
  tree: '#38304A', treeDark: '#241F33',
};

const NIGHT: PathPalette = {
  skyTop: '#101533', skyBottom: '#232150', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
  hillFar: '#2B2A47', hillNear: '#1C1B33', path: '#39392E', pathEdge: '#232318',
  waypointDone: '#E3C25B', waypointPending: '#565368', waypointRing: 'rgba(227,194,91,0.35)',
  lantern: '#F4D98B', lanternGlow: 'rgba(244,217,139,0.75)',
  dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#E3C25B',
  tree: '#1E2A22', treeDark: '#121A16',
};

export const PATH_PALETTES: Record<RitualPhase, PathPalette> = { morning: MORNING, afternoon: AFTERNOON, evening: EVENING, night: NIGHT };
export const pathPalette = (phase: RitualPhase): PathPalette => PATH_PALETTES[phase];
