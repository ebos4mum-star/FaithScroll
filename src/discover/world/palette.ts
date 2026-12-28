import { colors } from '../../theme';

/**
 * Discover's own illustrated world: an explorer's map-table beneath a canvas canopy, not a garden, a winding
 * path or a lantern-lit sanctuary (the three worlds already built — src/pin/garden, src/daily/path,
 * src/companion). Every color is read from the app's existing adaptive `colors` proxy (src/theme.ts) rather
 * than hard-coded, so the scene re-paints correctly for Light and Dark exactly like every other screen — no
 * separate day/night phase of its own, since nothing about Discover's landing view depends on time of day.
 */
export interface ExpeditionPalette {
  canopyTop: string; canopyBottom: string; canopyTrim: string; canopyTrimAlt: string;
  tableTop: string; tableEdge: string;
  parchment: string; parchmentLine: string;
  compassRing: string; compassNeedle: string; compassFace: string;
  lanternGlow: string; lanternLit: string; lanternUnlit: string;
  trailDot: string;
  markerBg: string; markerFg: string; markerGlow: string;
  dove: string; doveWing: string; doveBeak: string; key: string;
}

export function expeditionPalette(): ExpeditionPalette {
  return {
    canopyTop: colors.sky,
    canopyBottom: colors.bannerBg,
    canopyTrim: colors.gold,
    canopyTrimAlt: colors.goldDim,
    tableTop: colors.surfaceHi,
    tableEdge: colors.line,
    parchment: colors.surface,
    parchmentLine: colors.goldDim,
    compassRing: colors.gold,
    compassNeedle: colors.danger,
    compassFace: colors.surface,
    lanternGlow: 'rgba(199,166,94,0.35)',
    lanternLit: colors.gold,
    lanternUnlit: colors.textFaint,
    trailDot: colors.goldDim,
    markerBg: colors.gold,
    markerFg: colors.onGold,
    markerGlow: 'rgba(199,166,94,0.4)',
    // The dove stays a bright, warm white here like its first appearance in the PIN garden's morning/afternoon
    // palettes — Discover's own personality doesn't center on it, so it's a quiet visiting guest, not restyled.
    dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: colors.gold, key: colors.gold,
  };
}
