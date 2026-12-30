import type { RitualPhase } from '../../daily/path/types';
import type { DovePalette } from '../../pin/garden/Dove';
import { worldPalette } from '../../worldkit/palette';
import type { WorldPalette } from '../../worldkit/scenery';

/**
 * Discover's own illustrated world: an explorer's trail across the land of Scripture, built from the same
 * shared `worldkit` Sky/Hills/WindingPath/DestinationMark atlas every other flagship experience now draws
 * from (src/worldkit/scenery.tsx), rather than the tent-and-map-table set piece this screen used before.
 * Sharing the atlas is what makes Discover read as one more place in the same illustrated world as Daily
 * Faith's path and the Spiritual Companion's sanctuary, instead of a fourth unrelated art direction. Its own
 * personality comes from `DISCOVER_TINT`'s warm sandy trail and teal explorer accent (map-ink teal), kept
 * constant across the four phases on purpose -- Discover's own landing view has never depended on time of
 * day, same reasoning the original `expeditionPalette()` documented for reading straight off the adaptive
 * `colors` proxy; the difference here is only that the *sky above the trail* still changes with the real
 * device clock (reusing the one shared time-of-day taxonomy, `RitualPhase`), so Discover's own weather is
 * never frozen mid-scene while every other world's sky moves with the hour.
 */
export function discoverPhase(): RitualPhase {
  const hour = new Date().getHours();
  return hour < 5 ? 'night' : hour < 11 ? 'morning' : hour < 17 ? 'afternoon' : hour < 21 ? 'evening' : 'night';
}

const DISCOVER_TINT = {
  path: '#DEC78E', pathEdge: '#B99A5C', ground: '#C7AC78', groundShadow: '#473824',
  accent: '#3F7C94', accentGlow: 'rgba(63,124,148,0.45)',
};

export function discoverWorldPalette(phase: RitualPhase): WorldPalette {
  return worldPalette(phase, DISCOVER_TINT);
}

/** The dove stays a bright, warm visiting-guest white here, like its very first garden appearance -- the
 *  same honest "no fake world-specific recolor" reasoning the original `expeditionPalette()` documented --
 *  with its beak/key tinted to this world's own teal accent instead of gold, so it still reads as *this*
 *  world's dove, not a copy-pasted one. */
export function discoverDovePalette(): DovePalette {
  return { dove: '#FFFFFF', doveWing: '#E9EDF1', doveBeak: DISCOVER_TINT.accent, key: DISCOVER_TINT.accent };
}
