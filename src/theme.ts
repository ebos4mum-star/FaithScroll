import { Platform } from 'react-native';

export const colors = {
  bg: '#0B0A08',
  surface: '#14120F',
  surfaceHi: '#1E1B16',
  line: '#2A261F',
  text: '#F3EBD8',
  textDim: '#A39B87',
  textFaint: '#6F6858',
  gold: '#C9A24B',
  goldDim: '#7A6430',
  danger: '#D86A5A',
  account: '#7FB6D9',
  tradition: '#C9A24B',
  evidence: '#8DC891',
  dawn: '#E8C77A',
  sky: '#1B2430',
};

/** Serif for headings and scripture; system sans for UI. Both are built into the OS (no font dependency). */
export const serif = Platform.select({ ios: 'Georgia', default: 'serif' }) as string;
export const BASIS_LABEL = {
  account: 'Biblical account',
  tradition: 'Tradition',
  evidence: 'Historical evidence',
} as const;
