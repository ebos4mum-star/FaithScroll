import type { DovePalette } from '../pin/garden/Dove';

/**
 * The four onboarding chapters are illustrated as one continuous day, dawn to night — a real narrative arc,
 * not a cosmetic reskin of the old photographs — so "distinct Light and Dark environments" (brief §1) reads
 * as the story's own passage of time rather than a separate theme toggle (onboarding happens before any
 * system Light/Dark preference is meaningful to this content, so it is told once, consistently, on its own
 * clock: morning the journey begins, midday the road is walked, golden hour the Word is opened, and night
 * falls as the companion settles in beside you — "you never walk alone" lands hardest after dark).
 *
 * Same technique and shape of thing as `src/daily/path/palette.ts` and `src/pin/garden/palette.ts` (a plain
 * object per chapter, `Animated` + react-native-svg, no new animation library) but its own distinct palette —
 * this is a different place in the same visual language, not a copy of either.
 */
export interface ChapterPalette extends DovePalette {
  skyTop: string; skyMid: string; skyBottom: string;
  sunMoon: string; sunMoonGlow: string; star: string;
  hillFar: string; hillNear: string; ground: string;
  accent: string; accentGlow: string;
}

const DAWN: ChapterPalette = {
  skyTop: '#3E5A82', skyMid: '#D98A62', skyBottom: '#F6C98A',
  sunMoon: '#FFE2A0', sunMoonGlow: 'rgba(255,226,160,0.5)', star: '#FFFFFF',
  hillFar: '#5C7A8C', hillNear: '#2F4A42', ground: '#1F2E26',
  accent: '#E8CC98', accentGlow: 'rgba(232,204,152,0.4)',
  dove: '#FFFFFF', doveWing: '#EDE7F0', doveBeak: '#E8A84F', key: '#E3C25B',
};

const MIDDAY: ChapterPalette = {
  skyTop: '#4F85B8', skyMid: '#8FBFD8', skyBottom: '#E8D9A8',
  sunMoon: '#FFE9A8', sunMoonGlow: 'rgba(255,233,168,0.45)', star: '#FFFFFF',
  hillFar: '#A98A58', hillNear: '#7A5F3A', ground: '#2A2015',
  accent: '#E8CC98', accentGlow: 'rgba(232,204,152,0.35)',
  dove: '#FFFFFF', doveWing: '#EDE7F0', doveBeak: '#E8A84F', key: '#E3C25B',
};

const GOLDEN: ChapterPalette = {
  skyTop: '#6B4A6E', skyMid: '#C66B52', skyBottom: '#F0B35E',
  sunMoon: '#FFD9A0', sunMoonGlow: 'rgba(255,217,160,0.55)', star: '#F5EFD8',
  hillFar: '#5B3F52', hillNear: '#33222E', ground: '#1F1620',
  accent: '#F4C96B', accentGlow: 'rgba(244,201,107,0.55)',
  dove: '#F6EEE2', doveWing: '#DECFD9', doveBeak: '#E8A84F', key: '#E3C25B',
};

const NIGHT: ChapterPalette = {
  skyTop: '#0E1330', skyMid: '#1B2150', skyBottom: '#2E2A54',
  sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.4)', star: '#F5EFD8',
  hillFar: '#1E2240', hillNear: '#121530', ground: '#0C0E1E',
  accent: '#E8CC98', accentGlow: 'rgba(232,204,152,0.5)',
  dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E8A84F', key: '#E3C25B',
};

export const CHAPTER_PALETTES: readonly ChapterPalette[] = [DAWN, MIDDAY, GOLDEN, NIGHT];
