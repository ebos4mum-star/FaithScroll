import { Platform } from 'react-native';

export interface Palette {
  bg: string; surface: string; surfaceHi: string; line: string;
  text: string; textDim: string; textFaint: string;
  /** Accent. Contrast-checked against `bg` in both schemes (see __tests__/design.test.ts). */
  gold: string; goldDim: string; onGold: string;
  danger: string; account: string; tradition: string; evidence: string; disputed: string; application: string;
  /** Quiet olive accent for secondary emphasis (answered prayers, reviewed marks, calm states). */
  olive: string; oliveSoft: string;
  /** Letterbox behind third-party media. Always near-black so provider players sit on a neutral field. */
  mediaBg: string;
  dawn: string; sky: string; scrim: string;
  /** Background of notice banners; text on it uses `text` and `dawn` (contrast-tested in both schemes). */
  bannerBg: string;
}
export type Scheme = 'dark' | 'light';

export const PALETTES: Record<Scheme, Palette> = {
  dark: {
    bg: '#12110E', surface: '#1A1915', surfaceHi: '#25231D', line: '#312E26',
    text: '#F1EAD9', textDim: '#ABA38D', textFaint: '#9C947F',
    gold: '#C7A65E', goldDim: '#7C6733', onGold: '#1A1408',
    danger: '#E07B6B', account: '#86B4CF', tradition: '#C7A65E', evidence: '#9DBE8A', disputed: '#E29B6E', application: '#B9A3DA',
    olive: '#A4AF74', oliveSoft: '#2A2D1E', mediaBg: '#000000',
    dawn: '#E4C983', sky: '#1B2430', scrim: 'rgba(8,7,5,0.62)', bannerBg: '#2A2314',
  },
  light: {
    bg: '#F6F1E6', surface: '#FDFAF3', surfaceHi: '#ECE4D2', line: '#DFD5BE',
    text: '#23201A', textDim: '#585243', textFaint: '#645C4A',
    gold: '#85621A', goldDim: '#C9B582', onGold: '#FFFFFF',
    danger: '#B3392A', account: '#1F6A99', tradition: '#7A5610', evidence: '#2F6B36', disputed: '#A04410', application: '#68409B',
    olive: '#585F30', oliveSoft: '#E6E6CF', mediaBg: '#000000',
    dawn: '#85621A', sky: '#E9EFF6', scrim: 'rgba(30,24,12,0.46)', bannerBg: '#F7EBCB',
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
/** Editorial reading measure: comfortable line length for stories, prayers and explanations. Used by the publication components. */
export const reading = { size: 18, line: 30, measure: 640 } as const;

/**
 * Editorial serif for headings, stories, prayers and Scripture; the platform sans for navigation and controls.
 * Both come from the operating system (no font files, no font CDN, so nothing is requested from a third party).
 * The web stack prefers the fine old-style faces shipped with macOS/iOS/Windows and falls back to Georgia.
 */
export const serif = Platform.select({ ios: 'Georgia', web: "'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif", default: 'serif' }) as string;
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

/** The media stage is always dark (like a cinema screen) in both appearances so third-party players sit on a neutral field. */
export const stage = { bg: '#14130F', text: '#F1EAD9', dim: '#B3AB95', gold: '#C7A65E', onGold: '#1A1408', line: '#2C2A22' } as const;
