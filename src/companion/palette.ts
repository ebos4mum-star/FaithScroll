import type { RitualPhase } from '../daily/path/types';
import { worldPalette } from '../worldkit/palette';
import type { WorldPalette } from '../worldkit/scenery';

/**
 * The Spiritual Companion's own illustrated world — a personal garden sanctuary, a distinct place from both
 * the PIN storybook's walled garden (src/pin/garden/palette.ts) and Daily Faith's winding journey path
 * (src/daily/path/palette.ts), even though all three share the same recurring dove companion
 * (src/pin/garden/Dove.tsx) and the same engine (plain `Animated` + react-native-svg). Four palettes, one per
 * real time-of-day phase (`RitualPhase`), so the sanctuary genuinely feels like morning mist, open afternoon
 * light, golden-hour warmth, or a quiet lantern-lit night — never a single flat background with a tint swap.
 */
export interface SanctuaryPalette {
  skyTop: string; skyBottom: string; sunMoon: string; sunMoonGlow: string; star: string;
  groundFar: string; groundNear: string; path: string; pathEdge: string;
  water: string; waterHighlight: string;
  lanternLit: string; lanternUnlit: string; lanternGlow: string;
  treeLeaf: string; treeLeafDark: string; treeTrunk: string;
  flowerA: string; flowerB: string; flowerC: string;
  stone: string; stoneGlow: string;
  shrineFlame: string; shrineFlameDim: string; shrineEmber: string;
  woodLight: string; woodDark: string;
  dove: string; doveWing: string; doveBeak: string; key: string;
}

const MORNING: SanctuaryPalette = {
  skyTop: '#B9E3EC', skyBottom: '#FDEFD2', sunMoon: '#FFE9A8', sunMoonGlow: 'rgba(255,233,168,0.5)', star: '#FFFFFF',
  groundFar: '#A9CBA0', groundNear: '#7CAE78', path: '#ECDFC0', pathEdge: '#CDBD92',
  water: '#BEE0E0', waterHighlight: '#E7F5F1',
  lanternLit: '#F6DD90', lanternUnlit: '#D9CBA6', lanternGlow: 'rgba(246,221,144,0.55)',
  treeLeaf: '#6B9A5E', treeLeafDark: '#4E7845', treeTrunk: '#8A6A47',
  flowerA: '#F2A6C0', flowerB: '#F6D568', flowerC: '#E8846B',
  stone: '#E4D7C2', stoneGlow: 'rgba(246,221,144,0.4)',
  shrineFlame: '#FFB25C', shrineFlameDim: '#F0C98E', shrineEmber: '#C9B189',
  woodLight: '#B98A57', woodDark: '#8C6239',
  dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B',
};

const AFTERNOON: SanctuaryPalette = {
  skyTop: '#86C4E6', skyBottom: '#E4F1DD', sunMoon: '#FFE49A', sunMoonGlow: 'rgba(255,228,154,0.5)', star: '#FFFFFF',
  groundFar: '#9BC28F', groundNear: '#6AA362', path: '#E7D7AC', pathEdge: '#C5AF79',
  water: '#A9D7D6', waterHighlight: '#E0F3EF',
  lanternLit: '#F6DD90', lanternUnlit: '#D4C79A', lanternGlow: 'rgba(246,221,144,0.5)',
  treeLeaf: '#5E9052', treeLeafDark: '#436836', treeTrunk: '#82623F',
  flowerA: '#EE91B4', flowerB: '#F3CC56', flowerC: '#E3734F',
  stone: '#DDD0B8', stoneGlow: 'rgba(246,221,144,0.35)',
  shrineFlame: '#FFA84E', shrineFlameDim: '#ECC17E', shrineEmber: '#BFA67C',
  woodLight: '#AD7F4D', woodDark: '#805A31',
  dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B',
};

const EVENING: SanctuaryPalette = {
  skyTop: '#4D4677', skyBottom: '#E6A563', sunMoon: '#FFD69C', sunMoonGlow: 'rgba(255,214,156,0.55)', star: '#F5EFD8',
  groundFar: '#5D567E', groundNear: '#423B5F', path: '#C89F65', pathEdge: '#976F42',
  water: '#4A5680', waterHighlight: '#8E8FB8',
  lanternLit: '#F6C765', lanternUnlit: '#8E7E66', lanternGlow: 'rgba(246,199,101,0.7)',
  treeLeaf: '#3C3A5C', treeLeafDark: '#272443', treeTrunk: '#4C3A2A',
  flowerA: '#D9739B', flowerB: '#E7B94C', flowerC: '#CC5F49',
  stone: '#9E8E86', stoneGlow: 'rgba(246,199,101,0.45)',
  shrineFlame: '#FFA64A', shrineFlameDim: '#E29A54', shrineEmber: '#8F7A66',
  woodLight: '#8D6945', woodDark: '#5E4529',
  dove: '#F3ECE0', doveWing: '#D9CEDA', doveBeak: '#E3A94F', key: '#E3C25B',
};

const NIGHT: SanctuaryPalette = {
  skyTop: '#0F1534', skyBottom: '#241F52', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
  groundFar: '#282A4C', groundNear: '#181A33', path: '#3A3728', pathEdge: '#232015',
  water: '#1C2142', waterHighlight: '#333A68',
  lanternLit: '#F6D98B', lanternUnlit: '#4E4A63', lanternGlow: 'rgba(246,217,139,0.8)',
  treeLeaf: '#1F2A3A', treeLeafDark: '#121823', treeTrunk: '#2E2419',
  flowerA: '#7A5177', flowerB: '#A98B48', flowerC: '#6E4138',
  stone: '#474460', stoneGlow: 'rgba(246,217,139,0.4)',
  shrineFlame: '#FFB25C', shrineFlameDim: '#CC8F55', shrineEmber: '#55506B',
  woodLight: '#574228', woodDark: '#342616',
  dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#E3C25B',
};

export const SANCTUARY_PALETTES: Record<RitualPhase, SanctuaryPalette> = { morning: MORNING, afternoon: AFTERNOON, evening: EVENING, night: NIGHT };
export const sanctuaryPalette = (phase: RitualPhase): SanctuaryPalette => SANCTUARY_PALETTES[phase];

/**
 * The sanctuary's own worldkit tint — a warm garden path over soft moss ground, with a golden-lantern accent
 * glow — composed on top of the shared `worldPalette` sky/hills every flagship world draws from. This is what
 * lets the Spiritual Companion's garden share the same atlas of light as Daily Faith's journey path and a
 * Biblical Journey's route while still reading as its own distinct place (warmer, mossier, lantern-gold).
 */
export function sanctuaryWorldPalette(phase: RitualPhase): WorldPalette {
  const p = sanctuaryPalette(phase);
  return worldPalette(phase, {
    path: p.path, pathEdge: p.pathEdge, ground: p.groundNear, groundShadow: p.groundFar,
    accent: p.lanternLit, accentGlow: p.lanternGlow,
  });
}
