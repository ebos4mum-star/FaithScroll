import type { Scheme } from '../../theme';
import type { TopicCategory } from '../topics';

/**
 * For Your Heart's "world" system (storybook redesign): seven original illustrated environments, one per
 * existing `TopicCategory`, standing in for that category's emotional register — the same idea as My Secret
 * Garden's own world (src/pin/garden/palette.ts) and Daily Faith's path (src/daily/path/palette.ts), applied
 * to the 42-topic library instead of inventing a palette per topic. Distinct hex values per family (not
 * derived from the app chrome palette `colors`) so each reads as "a different place," exactly like those
 * existing worlds — dark mode is a different TIME in the same place (dusk/night), not an inverted light mode.
 *
 * The category → family mapping is fixed and 1:1 with the existing `CATEGORIES` (never reassigned per-topic),
 * so a topic's world never changes and stays predictable for anyone who returns to it.
 */
export type EnvironmentFamily = 'mistyShore' | 'quietHollow' | 'climbingTrail' | 'twinOrchard' | 'highlandDawn' | 'harborTown' | 'sunlitMeadow';

export const FAMILY_BY_CATEGORY: Record<TopicCategory, EnvironmentFamily> = {
  'Emotional wellbeing': 'mistyShore', // fear, anxiety, loneliness, sadness, anger, worry — a quiet shoreline, not a storm
  'Difficult seasons': 'quietHollow', // grief, heartbreak, rejection, disappointment, uncertainty, healing — the hushest world
  'Personal growth': 'climbingTrail', // courage, patience, wisdom, discipline, confidence, perseverance — a ridge and a trail
  'Relationships': 'twinOrchard', // marriage, family, friendship, forgiveness, love, compassion — two trees, one canopy
  'Spiritual growth': 'highlandDawn', // faith, doubt, prayer, trust, repentance, spiritual renewal — an old stone archway at sunrise
  'Everyday life': 'harborTown', // work, finances, decisions, purpose, temptation, rest — rooftops and a lantern, grounded
  'Encouragement': 'sunlitMeadow', // hope, peace, strength, gratitude, joy, comfort — the warmest, brightest world
};

export const FAMILY_LABEL: Record<EnvironmentFamily, string> = {
  mistyShore: 'Misty Shore', quietHollow: 'Quiet Hollow', climbingTrail: 'Climbing Trail',
  twinOrchard: 'Twin Orchard', highlandDawn: 'Highland Dawn', harborTown: 'Harbor Town', sunlitMeadow: 'Sunlit Meadow',
};

/**
 * Emotional weight — governs only HOW energetically a world's ambient motion breathes and how saturated its
 * palette is, never which real content appears ("do not make serious emotional experiences overly playful").
 * `hushed` worlds (grief, heartbreak, uncertainty) get the slowest, smallest ambient motion and the most
 * desaturated palette of all seven; `bright` is reserved for the Encouragement family alone.
 */
export type FamilyTone = 'hushed' | 'calm' | 'warm' | 'bright';
export const FAMILY_TONE: Record<EnvironmentFamily, FamilyTone> = {
  quietHollow: 'hushed',
  mistyShore: 'calm',
  climbingTrail: 'calm',
  harborTown: 'calm',
  twinOrchard: 'warm',
  highlandDawn: 'warm',
  sunlitMeadow: 'bright',
};

export interface EnvironmentPalette {
  skyTop: string; skyBottom: string; horizonGlow: string;
  silhouetteFar: string; silhouetteNear: string;
  accent: string; accentSoft: string;
  ground: string; speck: string; speckOpacity: number;
  dove: string; doveWing: string; doveBeak: string;
}

const P = (
  skyTop: string, skyBottom: string, horizonGlow: string,
  silhouetteFar: string, silhouetteNear: string,
  accent: string, accentSoft: string, ground: string,
  speck: string, speckOpacity: number,
  dove: string, doveWing: string, doveBeak: string,
): EnvironmentPalette => ({ skyTop, skyBottom, horizonGlow, silhouetteFar, silhouetteNear, accent, accentSoft, ground, speck, speckOpacity, dove, doveWing, doveBeak });

const FAMILY_PALETTES: Record<EnvironmentFamily, Record<Scheme, EnvironmentPalette>> = {
  mistyShore: {
    light: P('#CBE0E6', '#EDE7DA', '#F3EFE3', '#9FB7BC', '#7E98A0', '#6F93A6', '#C9DCE2', '#E7D9C3', '#FFFFFF', 0.5, '#FFFFFF', '#E3ECEF', '#D9A862'),
    dark: P('#1C2A30', '#2A3A42', '#3A4E55', '#2E4047', '#223038', '#6F93A6', '#3B4B52', '#1A2328', '#CFE3E8', 0.45, '#E7EEF0', '#B9C9CE', '#D9A862'),
  },
  quietHollow: {
    light: P('#DCD6CE', '#ECE3D6', '#F1E7D5', '#A79E90', '#857A6B', '#B08A5E', '#D9CDBA', '#CBBFA8', '#EFE3C9', 0.3, '#F3ECDD', '#D6CBBA', '#B08A5E'),
    dark: P('#1E1C19', '#262320', '#352F27', '#302B24', '#211E1A', '#9C7E52', '#352E24', '#171512', '#C9B98E', 0.25, '#DCD2C0', '#998D7A', '#9C7E52'),
  },
  climbingTrail: {
    light: P('#D7E6DD', '#EFEADA', '#F4EEDC', '#8FA98F', '#5F7D62', '#B98A4E', '#D8C9A3', '#CDBE95', '#FFFFFF', 0.4, '#FFFFFF', '#E6E8DD', '#B98A4E'),
    dark: P('#182420', '#223029', '#2E3E33', '#263228', '#19221C', '#C79A5E', '#3A3726', '#161C18', '#E6D9A8', 0.35, '#E9E7DA', '#C3C6B5', '#C79A5E'),
  },
  twinOrchard: {
    light: P('#F6E2E0', '#FCEEDD', '#FFF3E1', '#D9A7AC', '#C98A92', '#C97B6B', '#F0C6AE', '#E8CBB0', '#FFFFFF', 0.45, '#FFFFFF', '#F4DCD6', '#D98A52'),
    dark: P('#2B1F26', '#372A2A', '#45342E', '#3A2A2E', '#271C20', '#D99A86', '#4A3530', '#201820', '#EFC9AE', 0.4, '#EEE2E4', '#C9B4B8', '#D99A86'),
  },
  highlandDawn: {
    light: P('#EADFF0', '#FBE7C8', '#FFF1D2', '#C9B6D6', '#A68FBE', '#D7A94A', '#F0DDA6', '#E0CFA0', '#FFF6CE', 0.55, '#FFFFFF', '#EFE4F2', '#D7A94A'),
    dark: P('#201A33', '#2E2440', '#3E3250', '#352B49', '#241E36', '#E0B65B', '#473A2A', '#191527', '#EFD98C', 0.5, '#EDE6F2', '#BFB0CF', '#E0B65B'),
  },
  harborTown: {
    light: P('#DDE6E8', '#EFE9D8', '#F5EDD9', '#A6ADA0', '#7E8470', '#C08A3E', '#E0D2A8', '#D4C7A0', '#FFF2C9', 0.45, '#FFFFFF', '#E8E5D5', '#C08A3E'),
    dark: P('#171E22', '#21241F', '#2C2A20', '#262620', '#1A1A15', '#D1A24E', '#352F1F', '#141510', '#E8CB7E', 0.4, '#E6E2D2', '#BFB79C', '#D1A24E'),
  },
  sunlitMeadow: {
    light: P('#BEE4F2', '#FDEFC7', '#FFF6D2', '#8FC08A', '#6CA466', '#E2A93B', '#FBE39B', '#CFE3A4', '#FFFFFF', 0.5, '#FFFFFF', '#F0EAD2', '#E2A93B'),
    dark: P('#16233B', '#2A2A3A', '#3A3528', '#2F4A38', '#1E3327', '#EFC25A', '#413A22', '#172217', '#F3DE8E', 0.45, '#F0ECDE', '#CDC6AC', '#EFC25A'),
  },
};

export const familyPalette = (family: EnvironmentFamily, scheme: Scheme): EnvironmentPalette => FAMILY_PALETTES[family][scheme];
export const familyForCategory = (category: TopicCategory): EnvironmentFamily => FAMILY_BY_CATEGORY[category];
