import type { Scheme } from '../theme';

/**
 * The Sanctum's own small illustrated world: a quiet reading nook (a round window, a shelf, a candle)
 * shared between every private writing/reading surface in the app (Personal reflections, Saved prayers,
 * the private "My Prayers" journal) -- distinct from the Spiritual Companion's garden
 * (src/companion/palette.ts) and the PIN garden (src/pin/garden/palette.ts), but reusing the same recurring
 * dove companion and the same plain-Animated engine. Deliberately calmer and dimmer than those two: this is
 * a backdrop that sits behind reading and typing, never competing with it (brief: "do not animate
 * excessively while users are typing, reading or praying").
 */
export interface SanctumPalette {
  wallTop: string; wallBottom: string; windowGlow: string; windowGlowSoft: string;
  shelf: string; shelfDark: string; book: string[];
  candleBody: string; candleWick: string; flame: string; flameCore: string; flameGlow: string;
  dove: string; doveWing: string; doveBeak: string; key: string;
}

const LIGHT: SanctumPalette = {
  wallTop: '#F3ECDC', wallBottom: '#FBF7EE', windowGlow: '#E7D9B8', windowGlowSoft: 'rgba(231,217,184,0.35)',
  shelf: '#CBB68C', shelfDark: '#AF9868', book: ['#9E6B5A', '#7C8F4E', '#85621A'],
  candleBody: '#F6EFDD', candleWick: '#6B5A3E', flame: '#F3B65C', flameCore: '#FDE3A0', flameGlow: 'rgba(243,182,92,0.45)',
  dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B',
};

const DARK: SanctumPalette = {
  wallTop: '#1B1912', wallBottom: '#24211A', windowGlow: '#3A3321', windowGlowSoft: 'rgba(58,51,33,0.5)',
  shelf: '#3A3424', shelfDark: '#2A2619', book: ['#7A4E42', '#5C6B3A', '#8C6E2E'],
  candleBody: '#EFE6CF', candleWick: '#4A3F2C', flame: '#F3B65C', flameCore: '#FDE3A0', flameGlow: 'rgba(243,182,92,0.6)',
  dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#E3C25B',
};

export const SANCTUM_PALETTES: Record<Scheme, SanctumPalette> = { light: LIGHT, dark: DARK };
export const sanctumPalette = (scheme: Scheme): SanctumPalette => SANCTUM_PALETTES[scheme];
