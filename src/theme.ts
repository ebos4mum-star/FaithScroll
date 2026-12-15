import { Platform } from 'react-native';

export interface Palette {
  bg: string; surface: string; surfaceHi: string; line: string;
  text: string; textDim: string; textFaint: string;
  /** Accent. Contrast-checked against `bg` in both schemes (see __tests__/design.test.ts). */
  gold: string; goldDim: string; onGold: string;
  danger: string; account: string; tradition: string; evidence: string; disputed: string; application: string;
  dawn: string; sky: string; scrim: string;
  /** Background of notice banners; text on it uses `text` and `dawn` (contrast-tested in both schemes). */
  bannerBg: string;
}
export type Scheme = 'dark' | 'light';

export const PALETTES: Record<Scheme, Palette> = {
  dark: {
    bg: '#0B0A08', surface: '#14120F', surfaceHi: '#1E1B16', line: '#2A261F',
    text: '#F3EBD8', textDim: '#A39B87', textFaint: '#9A927D',
    gold: '#C9A24B', goldDim: '#7A6430', onGold: '#1A1408',
    danger: '#E07B6B', account: '#7FB6D9', tradition: '#C9A24B', evidence: '#8DC891', disputed: '#E59A6B', application: '#B79CE0',
    dawn: '#E8C77A', sky: '#1B2430', scrim: 'rgba(0,0,0,0.6)', bannerBg: '#2A2112',
  },
  light: {
    bg: '#FBF7EF', surface: '#FFFFFF', surfaceHi: '#F1EADB', line: '#E2D8C3',
    text: '#231D12', textDim: '#5E5644', textFaint: '#6A624F',
    gold: '#8A6414', goldDim: '#C9B27A', onGold: '#FFFFFF',
    danger: '#B3392A', account: '#1F6A99', tradition: '#80590F', evidence: '#2A7134', disputed: '#A8480F', application: '#6B3FA0',
    dawn: '#8A6414', sky: '#E9EFF6', scrim: 'rgba(30,22,8,0.45)', bannerBg: '#FAF1D9',
  },
};

let current: Scheme = 'dark';
let version = 0;
export const getScheme = (): Scheme => current;
/** Switch palette. The app root remounts (keyed by scheme) so every screen re-reads `colors`. */
export function setScheme(s: Scheme): void {
  if (s !== current) { current = s; version++; }
}

/** Reads always resolve against the active palette, so modules can keep a plain `colors.x` API. */
export const colors: Palette = new Proxy({} as Palette, {
  get: (_t, k: string) => PALETTES[current][k as keyof Palette],
});

/** StyleSheet factory evaluated lazily and re-evaluated when the scheme changes. */
export function lazyStyles<T extends object>(make: () => T): T {
  let cache: T | null = null;
  let at = -1;
  const get = (): T => {
    if (!cache || at !== version) { cache = make(); at = version; }
    return cache;
  };
  return new Proxy({} as T, { get: (_t, k) => (get() as Record<string | symbol, unknown>)[k as string] });
}

/**
 * Layout and typography tokens (UX-07). One scale for every screen on iOS, Android and the web, so spacing and text sizes stay consistent.
 * Values are in density-independent points. Text follows the system/browser font size up to 1.6x (see App.tsx).
 */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 10, md: 14, lg: 18, pill: 999 } as const;
export const type = { caption: 12, small: 13, body: 14, bodyLg: 16, title: 22, display: 30 } as const;

/** Serif for headings and scripture; system sans for UI. Both are built into the OS (no font dependency). */
export const serif = Platform.select({ ios: 'Georgia', default: 'serif' }) as string;
export const BASIS_LABEL = {
  account: 'Biblical account',
  tradition: 'Tradition',
  evidence: 'Historical evidence',
  disputed: 'Disputed interpretation',
  application: 'Spiritual application',
} as const;

/** WCAG contrast ratio (used by tests to keep both schemes readable). */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
