import type { RitualPhase } from '../daily/path/types';
import type { WorldPalette } from './scenery';

/**
 * One shared time-of-day -> sky/hill palette, reused by every flagship world so they read as the same
 * illustrated atlas at different locations rather than three unrelated art directions. Each world still
 * picks its own `accent`/`accentGlow` (its destinations' glow color) and its own ground/path tones via
 * `tint`, which is how Daily Faith's path, the Spiritual Companion's sanctuary and a Biblical Journey's
 * route stay visually related (same sky, same light) while still being recognizably different places.
 */
const BASE: Record<RitualPhase, Omit<WorldPalette, 'accent' | 'accentGlow' | 'path' | 'pathEdge' | 'ground' | 'groundShadow'>> = {
  morning: { skyTop: '#AEDCF2', skyMid: '#D7EAF0', skyBottom: '#FCE8D4', sun: '#FFE49A', sunGlow: '#FFF1C2', star: '#FFFFFF', hillFar: '#9FC6A8', hillMid: '#7FA06B', hillNear: '#577849', mist: '#FFFFFF' },
  afternoon: { skyTop: '#8FCDEF', skyMid: '#BFE3EE', skyBottom: '#F3EFD8', sun: '#FFDE7A', sunGlow: '#FFEDB0', star: '#FFFFFF', hillFar: '#93BE93', hillMid: '#6E9C63', hillNear: '#4A7246', mist: '#FFFFFF' },
  evening: { skyTop: '#3B4878', skyMid: '#A1628E', skyBottom: '#F0A868', sun: '#FFC477', sunGlow: '#FFD9A0', star: '#F5EFD8', hillFar: '#5A4E73', hillMid: '#473C5E', hillNear: '#312A44', mist: '#D8B9C6' },
  night: { skyTop: '#0E1430', skyMid: '#1C1F42', skyBottom: '#2A2850', sun: '#E7D7F3', sunGlow: '#CDBFEE', star: '#F5EFD8', hillFar: '#262A47', hillMid: '#1C2038', hillNear: '#12152A', mist: '#4A5080' },
};

export interface WorldTint { path: string; pathEdge: string; ground: string; groundShadow: string; accent: string; accentGlow: string }

const TINT: Record<RitualPhase, WorldTint> = {
  morning: { path: '#E9D9B8', pathEdge: '#CBB889', ground: '#D7C79C', groundShadow: '#5A4A2E', accent: '#E3C25B', accentGlow: 'rgba(227,194,91,0.5)' },
  afternoon: { path: '#E2D2A8', pathEdge: '#BFA876', ground: '#CBB984', groundShadow: '#4A3C24', accent: '#E3A94F', accentGlow: 'rgba(227,169,79,0.5)' },
  evening: { path: '#D8B98E', pathEdge: '#A8835A', ground: '#8E6F56', groundShadow: '#2C2038', accent: '#F4D98B', accentGlow: 'rgba(244,217,139,0.6)' },
  night: { path: '#3A3A5E', pathEdge: '#28283F', ground: '#201F38', groundShadow: '#0A0A18', accent: '#C9E27A', accentGlow: 'rgba(201,226,122,0.6)' },
};

export function worldPalette(phase: RitualPhase, tint?: Partial<WorldTint>): WorldPalette {
  const t = { ...TINT[phase], ...tint };
  return { ...BASE[phase], ...t };
}
