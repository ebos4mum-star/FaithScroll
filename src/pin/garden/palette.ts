import type { Scheme } from '../../theme';

/** My Secret Garden's own world palette — a distinct illustrated world, not the app chrome palette, so it can
 *  read as "a different place" the way a storybook page does. Dark mode is a different TIME in the same
 *  garden (moonlit, lanterns, fireflies, stars), not an inverted light mode. */
export interface GardenPalette {
  skyTop: string; skyBottom: string; sun: string; cloud: string; cloudOpacity: number;
  star: string; firefly: string;
  archStone: string; archShadow: string;
  path: string; pathEdge: string;
  foliage: string; foliageDark: string; foliageLight: string;
  flower: string[]; flowerCenter: string;
  lantern: string; lanternGlow: string;
  key: string; keyShine: string;
  dove: string; doveWing: string; doveBeak: string;
  butterfly: string[];
  gateDoor: string; gateFrameLit: string;
  ground: string;
}

const LIGHT: GardenPalette = {
  skyTop: '#AEDCF2', skyBottom: '#FCE8D4', sun: '#FFE49A', cloud: '#FFFFFF', cloudOpacity: 0.85,
  star: '#FFFFFF', firefly: '#FFE9A8',
  archStone: '#E7DCC6', archShadow: '#C9B990',
  path: '#E9D9B8', pathEdge: '#CBB889',
  foliage: '#7FA06B', foliageDark: '#577849', foliageLight: '#A8C98E',
  flower: ['#F3B9C8', '#E7C8EE', '#F6D29A', '#F2A6A0'], flowerCenter: '#F7E7A0',
  lantern: '#F4D98B', lanternGlow: 'rgba(244,217,139,0.55)',
  key: '#E3C25B', keyShine: '#FFF3C4',
  dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A',
  butterfly: ['#F3B9C8', '#9ED1E6', '#F6D29A'],
  gateDoor: '#5E7A52', gateFrameLit: '#F4D98B',
  ground: '#D7C79C',
};

const DARK: GardenPalette = {
  skyTop: '#121A33', skyBottom: '#2A2850', sun: '#E7D7F3', cloud: '#2E3A5C', cloudOpacity: 0.55,
  star: '#F5EFD8', firefly: '#C9E27A',
  archStone: '#3B3A52', archShadow: '#24223A',
  path: '#3A3A2E', pathEdge: '#28281F',
  foliage: '#355240', foliageDark: '#1E3429', foliageLight: '#4D7257',
  flower: ['#C98FA8', '#9E86C7', '#D8B35E', '#B5706B'], flowerCenter: '#E7D27A',
  lantern: '#F4D98B', lanternGlow: 'rgba(244,217,139,0.75)',
  key: '#E3C25B', keyShine: '#FFF3C4',
  dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F',
  butterfly: ['#C98FA8', '#9E86C7', '#D8B35E'],
  gateDoor: '#2B3A2A', gateFrameLit: '#F4D98B',
  ground: '#201F33',
};

export const GARDEN_PALETTES: Record<Scheme, GardenPalette> = { light: LIGHT, dark: DARK };
export const gardenPalette = (scheme: Scheme): GardenPalette => GARDEN_PALETTES[scheme];
