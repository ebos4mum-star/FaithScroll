import type { Scheme } from '../../theme';
import type { WorldTint } from '../../worldkit/palette';
import type { TimeOfDay } from '../../worldkit/scenery';

/**
 * Biblical Journeys' own small "environment family" system (docs: "Transform all 13 existing journeys into
 * immersive interactive storybook adventures... appropriate environment families"). Thirteen journeys is too
 * many to hand-illustrate as thirteen unique worlds, so each journey is instead assigned one of seven reusable
 * illustrated environments below, chosen from its real `title`/`geographicalOverview` text (never invented) --
 * an Exodus-themed journey gets desert/Egyptian motifs, a shepherd-king's journey gets pastures, and so on.
 * Each family still has its own palette and its own one or two distinctive silhouette shapes (see
 * `JourneyCover.tsx`/`AdventureScene.tsx`) so no two families read as a reskin of the same art, and -- same
 * convention as every other illustrated world in this app (src/pin/garden, src/daily/path, src/companion) --
 * `Scheme` doubles as "time of day": light = day, dark = a different, night-lit version of the same place.
 */
export type EnvironmentFamily =
  | 'olive-hills' | 'desert-wilderness' | 'mountains' | 'coastal-sailing'
  | 'starry-tents' | 'egyptian' | 'pastures-shepherd';

export interface EnvironmentPalette {
  skyTop: string; skyBottom: string; sunMoon: string; sunMoonGlow: string; star: string;
  groundFar: string; groundNear: string; path: string; pathEdge: string;
  silhouette: string; silhouetteDark: string; accent: string; accentGlow: string;
  waypointDone: string; waypointPending: string; waypointRing: string;
  /** The recurring dove companion's own four colors (see `DovePalette`), constant across every family --
   *  one character, many worlds -- so any `EnvironmentPalette` can drive `Dove` directly. */
  dove: string; doveWing: string; doveBeak: string; key: string;
}

const DOVE_LIGHT = { dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: '#F0B45A', key: '#E3C25B' };
const DOVE_DARK = { dove: '#EFEAF4', doveWing: '#CFC7DE', doveBeak: '#E3A94F', key: '#E3C25B' };

const FAMILIES: Record<EnvironmentFamily, Record<Scheme, EnvironmentPalette>> = {
  // Olive groves, terraced hillsides and small clustered villages -- Galilee and Judea's everyday landscape.
  'olive-hills': {
    light: { skyTop: '#AEDCF2', skyBottom: '#F7E3BE', sunMoon: '#FFE49A', sunMoonGlow: 'rgba(255,228,154,0.5)', star: '#FFFFFF',
      groundFar: '#9FBB83', groundNear: '#76985A', path: '#E9D9B8', pathEdge: '#CBB889',
      silhouette: '#B5542E', silhouetteDark: '#7A4B3A', accent: '#E8C468', accentGlow: 'rgba(232,196,104,0.45)',
      waypointDone: '#C7A65E', waypointPending: '#D8CBA8', waypointRing: 'rgba(199,166,94,0.35)', ...DOVE_LIGHT },
    dark: { skyTop: '#131C34', skyBottom: '#2A2650', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
      groundFar: '#2E3A2A', groundNear: '#1D2A1B', path: '#3A3A2E', pathEdge: '#28281F',
      silhouette: '#6B3620', silhouetteDark: '#401F12', accent: '#E3C25B', accentGlow: 'rgba(227,194,91,0.4)',
      waypointDone: '#E3C25B', waypointPending: '#565368', waypointRing: 'rgba(227,194,91,0.35)', ...DOVE_DARK },
  },
  // Sand dunes, a caravan tent and wide open wilderness -- Abraham's road from Mesopotamia, the Exodus route.
  'desert-wilderness': {
    light: { skyTop: '#CFE3EC', skyBottom: '#F5D9A6', sunMoon: '#FFE6A0', sunMoonGlow: 'rgba(255,230,160,0.5)', star: '#FFFFFF',
      groundFar: '#E3C98B', groundNear: '#D1A95F', path: '#EADBB2', pathEdge: '#C9AC73',
      silhouette: '#7A4B3A', silhouetteDark: '#5A3526', accent: '#E8B55A', accentGlow: 'rgba(232,181,90,0.45)',
      waypointDone: '#C98B3E', waypointPending: '#E0C892', waypointRing: 'rgba(201,139,62,0.35)', ...DOVE_LIGHT },
    dark: { skyTop: '#101A33', skyBottom: '#241C3D', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
      groundFar: '#3A3020', groundNear: '#241D14', path: '#39392E', pathEdge: '#232318',
      silhouette: '#4A2E22', silhouetteDark: '#2C1B13', accent: '#E3C25B', accentGlow: 'rgba(227,194,91,0.4)',
      waypointDone: '#E3C25B', waypointPending: '#565368', waypointRing: 'rgba(227,194,91,0.35)', ...DOVE_DARK },
  },
  // Jagged slate peaks and snow-lit crags -- Asia Minor's highlands and dramatic overlooks.
  mountains: {
    light: { skyTop: '#A9D4EA', skyBottom: '#E8EEF2', sunMoon: '#FFE9A8', sunMoonGlow: 'rgba(255,233,168,0.5)', star: '#FFFFFF',
      groundFar: '#8CA0B0', groundNear: '#5E7488', path: '#DDE3E8', pathEdge: '#B7C2CC',
      silhouette: '#46586A', silhouetteDark: '#2C3744', accent: '#F0F3F6', accentGlow: 'rgba(240,243,246,0.5)',
      waypointDone: '#5E7488', waypointPending: '#C4CDD5', waypointRing: 'rgba(94,116,136,0.35)', ...DOVE_LIGHT },
    dark: { skyTop: '#0E1830', skyBottom: '#1E2440', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
      groundFar: '#2B3648', groundNear: '#1A2231', path: '#2E3340', pathEdge: '#1D2129',
      silhouette: '#141B29', silhouetteDark: '#0B0F17', accent: '#C7D2E0', accentGlow: 'rgba(199,210,224,0.35)',
      waypointDone: '#C7D2E0', waypointPending: '#565368', waypointRing: 'rgba(199,210,224,0.3)', ...DOVE_DARK },
  },
  // Open water, a sail and a harbor skyline -- Paul's sea voyages, Galilee's shoreline miracles.
  'coastal-sailing': {
    light: { skyTop: '#8FD4E0', skyBottom: '#FDEBC4', sunMoon: '#FFE49A', sunMoonGlow: 'rgba(255,228,154,0.5)', star: '#FFFFFF',
      groundFar: '#4FA3B8', groundNear: '#2E7E92', path: '#DCEFE0', pathEdge: '#B9D9BE',
      silhouette: '#FFFFFF', silhouetteDark: '#6B4A2E', accent: '#FFDD8C', accentGlow: 'rgba(255,221,140,0.5)',
      waypointDone: '#2E7E92', waypointPending: '#AEDDE5', waypointRing: 'rgba(46,126,146,0.35)', ...DOVE_LIGHT },
    dark: { skyTop: '#0F2436', skyBottom: '#1C3A4A', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
      groundFar: '#123142', groundNear: '#0A2029', path: '#1C2D32', pathEdge: '#101B1F',
      silhouette: '#CFE3E8', silhouetteDark: '#1E3F4E', accent: '#BFE3EA', accentGlow: 'rgba(191,227,234,0.35)',
      waypointDone: '#BFE3EA', waypointPending: '#565368', waypointRing: 'rgba(191,227,234,0.3)', ...DOVE_DARK },
  },
  // A nomad camp of tents beneath an open, star-dense sky -- Bethlehem's nativity, Daniel's exile under foreign skies.
  'starry-tents': {
    light: { skyTop: '#4E5A8C', skyBottom: '#E7A66B', sunMoon: '#FFD9A0', sunMoonGlow: 'rgba(255,217,160,0.5)', star: '#F5EFD8',
      groundFar: '#4A3F63', groundNear: '#2E2740', path: '#CBA36B', pathEdge: '#9C7A4C',
      silhouette: '#D98B4E', silhouetteDark: '#8C5A2E', accent: '#F4D98B', accentGlow: 'rgba(244,217,139,0.6)',
      waypointDone: '#E3C25B', waypointPending: '#9C8768', waypointRing: 'rgba(227,194,91,0.4)', ...DOVE_LIGHT },
    dark: { skyTop: '#0B1030', skyBottom: '#1B1A3D', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
      groundFar: '#201C38', groundNear: '#131224', path: '#2B2740', pathEdge: '#181527',
      silhouette: '#2A2440', silhouetteDark: '#161327', accent: '#F5EFD8', accentGlow: 'rgba(245,239,216,0.45)',
      waypointDone: '#F5EFD8', waypointPending: '#4A4663', waypointRing: 'rgba(245,239,216,0.3)', ...DOVE_DARK },
  },
  // Sandstone gold, a pyramid silhouette and the Nile's teal thread -- Egypt, framing the Exodus and Joseph's story.
  egyptian: {
    light: { skyTop: '#BFE0E8', skyBottom: '#F3D9A0', sunMoon: '#FFE49A', sunMoonGlow: 'rgba(255,228,154,0.5)', star: '#FFFFFF',
      groundFar: '#E0C184', groundNear: '#C9A463', path: '#ECDCB0', pathEdge: '#C9AE7B',
      silhouette: '#8A6B3E', silhouetteDark: '#5E4A2A', accent: '#4E97A0', accentGlow: 'rgba(78,151,160,0.4)',
      waypointDone: '#8A6B3E', waypointPending: '#D8C79A', waypointRing: 'rgba(138,107,62,0.35)', ...DOVE_LIGHT },
    dark: { skyTop: '#121A30', skyBottom: '#2A2242', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
      groundFar: '#332817', groundNear: '#241B0F', path: '#39311F', pathEdge: '#241F14',
      silhouette: '#1F180D', silhouetteDark: '#120D07', accent: '#2E6B70', accentGlow: 'rgba(46,107,112,0.45)',
      waypointDone: '#2E6B70', waypointPending: '#565368', waypointRing: 'rgba(46,107,112,0.35)', ...DOVE_DARK },
  },
  // Rolling green pasture, grazing wool-white flocks and a shepherd's crook -- David the shepherd-king, the parables' farms.
  'pastures-shepherd': {
    light: { skyTop: '#BFE3C9', skyBottom: '#FBEAC0', sunMoon: '#FFE9A8', sunMoonGlow: 'rgba(255,233,168,0.5)', star: '#FFFFFF',
      groundFar: '#A9C98F', groundNear: '#7FAE63', path: '#ECDFC0', pathEdge: '#CDBD92',
      silhouette: '#F2ECDD', silhouetteDark: '#6B4A2E', accent: '#D9A74A', accentGlow: 'rgba(217,167,74,0.45)',
      waypointDone: '#7FAE63', waypointPending: '#D2E3BF', waypointRing: 'rgba(127,174,99,0.35)', ...DOVE_LIGHT },
    dark: { skyTop: '#121F2A', skyBottom: '#283B2E', sunMoon: '#E7D7F3', sunMoonGlow: 'rgba(231,215,243,0.35)', star: '#F5EFD8',
      groundFar: '#243326', groundNear: '#182219', path: '#2C3324', pathEdge: '#1A2015',
      silhouette: '#1C2A1E', silhouetteDark: '#101A12', accent: '#E3C25B', accentGlow: 'rgba(227,194,91,0.4)',
      waypointDone: '#E3C25B', waypointPending: '#565368', waypointRing: 'rgba(227,194,91,0.35)', ...DOVE_DARK },
  },
};

/** Which family each of the 13 real journeys (`JourneyDef.id`, src/pilgrimage/journeys.ts) is assigned, chosen
 *  from that journey's own real title/geographicalOverview -- never a new historical claim, just an art style. */
export const JOURNEY_ENVIRONMENT: Record<string, EnvironmentFamily> = {
  'footsteps-of-jesus': 'olive-hills', // Judea and Galilee's towns and hill country
  'moses-and-the-exodus': 'egyptian', // Egypt through the Sinai wilderness
  'journey-of-abraham': 'desert-wilderness', // Mesopotamia to Canaan by caravan
  'pauls-missionary-journeys': 'coastal-sailing', // the eastern and central Mediterranean, by sea
  'kingdom-of-david': 'pastures-shepherd', // the shepherd-king of Bethlehem and Jerusalem
  'seven-churches-of-revelation': 'mountains', // Asia Minor's highland city-states
  'women-of-the-bible': 'olive-hills', // spans the same Judea/Galilee villages
  'journey-of-joseph': 'egyptian', // Canaan to Egypt
  'miracles-of-jesus': 'coastal-sailing', // mostly the Sea of Galilee's shoreline and boats
  'genesis-to-revelation': 'starry-tents', // the whole sweep of the biblical story, day to night
  'bibles-big-story': 'mountains', // the same whole world, from a high overlook
  'parables-of-jesus': 'pastures-shepherd', // text-only teachings, steeped in farm and flock imagery
  'daniel-and-the-exile': 'starry-tents', // exile under foreign night skies, prophetic visions
};

export const DEFAULT_ENVIRONMENT: EnvironmentFamily = 'olive-hills';

export function environmentFamilyFor(journeyId: string): EnvironmentFamily {
  return JOURNEY_ENVIRONMENT[journeyId] ?? DEFAULT_ENVIRONMENT;
}

export function environmentPalette(journeyId: string, scheme: Scheme): EnvironmentPalette {
  return FAMILIES[environmentFamilyFor(journeyId)][scheme];
}

export function environmentPaletteFor(family: EnvironmentFamily, scheme: Scheme): EnvironmentPalette {
  return FAMILIES[family][scheme];
}

/** Biblical Journeys only ever distinguishes day/night (`Scheme`), not the four-way `RitualPhase` Daily Faith's
 *  device-clock-driven worlds use -- so light always maps to the shared worldkit's "afternoon" sky/hills and dark
 *  always maps to its "night" sky/hills. This is what lets every flagship world's `Sky`/`Hills` read as the same
 *  illustrated atlas (worldkit/palette.ts's own stated goal) while each journey still keeps its own `path`/
 *  `ground`/`accent` identity via `environmentWorldTint` below. */
export function phaseFor(scheme: Scheme): TimeOfDay {
  return scheme === 'dark' ? 'night' : 'afternoon';
}

/** This family's own `path`/`ground`/`accent` colors, reshaped into the `WorldTint` the shared worldkit's
 *  `worldPalette()` expects -- the one seam that keeps a Biblical Journey's world visually its own place
 *  (desert sand underfoot, not olive-hills sand) while sharing every other flagship world's sky/hills palette. */
export function environmentWorldTint(family: EnvironmentFamily, scheme: Scheme): WorldTint {
  const p = FAMILIES[family][scheme];
  return { path: p.path, pathEdge: p.pathEdge, ground: p.groundNear, groundShadow: p.silhouetteDark, accent: p.accent, accentGlow: p.accentGlow };
}
