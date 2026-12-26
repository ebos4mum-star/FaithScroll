import type { MediaRef, Post, ProviderId } from '../types';
import { TRIVIA, type TriviaQuestion } from './trivia';
import { parseMediaUrl } from '../media/registry';
import { isVerticalEligible } from '../media/classification';
import { LOCATIONS } from './locations';
import { buildOwnerPosts, validateOwnerFile, type OwnerFile } from '../content/validate';
import { DEV_LOCATION_POSTS, NATIVE_VIDEO_PROBE } from './devLocations';
import ownerFile from '../../content/entries.json';

/**
 * DEVELOPMENT-ONLY content: sample videos, unreviewed teaching packs and the owner's draft entries file.
 * Nothing imports this module directly except `posts.ts`, which loads it only when development content is enabled
 * (see `devFlag.ts`). A production build never includes it; `scripts/verify-production-bundle.mjs` proves that.
 */
const CHECKED_ON = '2026-12-15';

function ref(url: string, provider: ProviderId): MediaRef {
  const r = parseMediaUrl(url);
  if (!r || r.provider !== provider) throw new Error(`Catalog URL not parseable as ${provider}: ${url}`);
  return r;
}

interface Row {
  id: string;
  title: string;
  url: string;
  creator: string;
  profile: string;
  pack: keyof typeof LOCATIONS;
  provider: ProviderId;
  verification?: 'oembed-verified' | 'unverified';
  method?: string;
}

const YT = 'YouTube oEmbed (https://www.youtube.com/oembed) returned HTTP 200 with creator metadata';
const FB = 'Meta oEmbed Video (graph.facebook.com/v27.0/oembed_video, tokenless since 2026-06-15) returned HTTP 200';
const TT = 'TikTok oEmbed (https://www.tiktok.com/oembed) returned HTTP 200 with player/v1 embed code';

/**
 * Titles are original wording written for FaithScroll, not the creators' captions.
 * Embeddability was verified through each provider's official oEmbed endpoint; the CONTENT of the
 * third-party videos has NOT been editorially reviewed (see docs/05-known-limitations.md).
 */
const ROWS: Row[] = [
  { id: 'capernaum', title: 'Capernaum: the town Jesus called home', url: 'https://www.youtube.com/watch?v=5t6EEYsx81E', creator: 'Bible and Theology Matters', profile: 'https://www.youtube.com/@BibleandTheologyMatters', pack: 'capernaum', provider: 'youtube' },
  { id: 'feeding-5000', title: 'Tabgha: where five loaves fed a crowd', url: 'https://www.youtube.com/watch?v=DWifaEKjjtc', creator: 'Pilgrim Center of Hope', profile: 'https://www.youtube.com/@PilgrimCenterofHope', pack: 'feeding5000', provider: 'youtube' },
  { id: 'galilee', title: 'Sea of Galilee: storms, nets and a risen Lord', url: 'https://www.youtube.com/watch?v=uItl3nfCnos', creator: 'HolyLandTravel', profile: 'https://www.youtube.com/@HolyLandTravel-j3p', pack: 'galilee', provider: 'youtube' },
  { id: 'gethsemane', title: 'Gethsemane: the night of the olive press', url: 'https://www.youtube.com/shorts/Cxqe8_Ufjo8', creator: 'christvisua', profile: 'https://www.youtube.com/@christvisua', pack: 'gethsemane', provider: 'youtube' },
  { id: 'bethlehem', title: 'Bethlehem: the House of Bread', url: 'https://www.youtube.com/watch?v=UMAEVgiRmm8', creator: 'Biblical Archaeology Society', profile: 'https://www.youtube.com/@BiblicalArchaeology', pack: 'bethlehem', provider: 'youtube' },
  { id: 'jordan', title: 'The Jordan: where heaven opened', url: 'https://www.youtube.com/watch?v=oKjZCoCf9zA', creator: 'i24NEWS English', profile: 'https://www.youtube.com/@i24NEWS_EN', pack: 'jordan', provider: 'youtube' },
  { id: 'beatitudes', title: 'The hillside of the Beatitudes', url: 'https://www.youtube.com/watch?v=SQlxYv2OHYQ', creator: 'Sar-El Academy', profile: 'https://www.youtube.com/@SarElAcademy', pack: 'beatitudes', provider: 'youtube' },
  { id: 'jericho', title: 'Jericho: the city of walls and welcomes', url: 'https://www.youtube.com/watch?v=weKvIKzL2Ag', creator: 'The Holy Land, by Zahi Shaked', profile: 'https://www.youtube.com/@zahishaked', pack: 'jericho', provider: 'youtube' },
  { id: 'jerusalem', title: 'Jerusalem: 2,000 years in one walk', url: 'https://www.youtube.com/watch?v=11j1pojpp2Y', creator: 'SABABA virtual walker', profile: 'https://www.youtube.com/@sababavirtualwalker', pack: 'jerusalem', provider: 'youtube' },
  { id: 'cana', title: 'Cana: the first sign at a wedding', url: 'https://www.youtube.com/watch?v=7o7-j2uVsNk', creator: 'Jerusalem Experience', profile: 'https://www.youtube.com/@jerusalemexperience', pack: 'cana', provider: 'youtube' },
  { id: 'fb-galilee', title: 'A virtual tour on the Sea of Galilee', url: 'https://www.facebook.com/IsraelMFA/videos/celebrate-easter-from-the-holy-land-sea-of-galilee-virtual-tour/273824740954093/', creator: 'IsraelMFA (Facebook Page)', profile: 'https://www.facebook.com/IsraelMFA', pack: 'galilee', provider: 'facebook' },
  { id: 'fb-jerusalem', title: 'From Bethphage toward Jerusalem', url: 'https://www.facebook.com/FriendsHolyLand/videos/betfage-the-entrance-of-jesus-to-jerusalem/668514033601541/', creator: 'FriendsHolyLand (Facebook Page)', profile: 'https://www.facebook.com/FriendsHolyLand', pack: 'jerusalem', provider: 'facebook' },
  // TikTok compatibility samples (embeddability verified via oEmbed; creator handles taken from the public URL)
  { id: 'tt-galilee', title: 'A visitor’s view of the Sea of Galilee', url: 'https://www.tiktok.com/@artzabox/video/7161876003571191083', creator: '@artzabox', profile: 'https://www.tiktok.com/@artzabox', pack: 'galilee', provider: 'tiktok' },
  { id: 'tt-bethlehem', title: 'Bethlehem, the birthplace of Jesus, on TikTok', url: 'https://www.tiktok.com/@sonjabeason/video/7343159973347691819', creator: '@sonjabeason', profile: 'https://www.tiktok.com/@sonjabeason', pack: 'bethlehem', provider: 'tiktok' },
  { id: 'tt-galilee-2', title: 'Walking the shores of Galilee', url: 'https://www.tiktok.com/@cheeseballchick/video/7210121113467129134', creator: '@cheeseballchick', profile: 'https://www.tiktok.com/@cheeseballchick', pack: 'galilee', provider: 'tiktok' },
];

const PLATFORM: Record<ProviderId, string> = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', authorized: 'Photo slideshow' };
const METHOD: Record<ProviderId, string> = { youtube: YT, tiktok: TT, facebook: FB, instagram: 'Meta Instagram oEmbed returned HTTP 200', authorized: 'Owner-authorized images' };

/**
 * Vertical-only video standard: every ROW stays as the historical record of what was reviewed (creator, title,
 * oEmbed check), but a regular (non-Short/non-Reel) provider video never becomes a Post — not in Home, Discover,
 * Heritage, Daily Faith, a chronological journey, a Scripture preview, or this development feed. The place itself
 * (Scripture, geography, history) is unaffected: it lives in LOCATIONS, not in these rows (src/pilgrimage/WalkThrough.tsx
 * and other screens look it up directly so a withheld video never hides it).
 */
export const CATALOG_POSTS: Post[] = ROWS.filter((r) => isVerticalEligible(ref(r.url, r.provider))).map((r) => {
  const pack = LOCATIONS[r.pack];
  const media = ref(r.url, r.provider);
  return {
    id: r.id,
    title: r.title,
    media,
    creator: { name: r.creator, profileUrl: r.profile },
    sourcePlatform: PLATFORM[r.provider],
    verification: {
      status: r.verification ?? 'oembed-verified',
      checkedOn: CHECKED_ON,
      method: r.method ?? METHOD[r.provider],
    },
    biblicalLocation: pack.name,
    pack,
  };
});

/**
 * Technical probes: NOT in the feed. `oembedOk` means the provider's official oEmbed returned HTTP 200 on 2026-12-15;
 * it does not prove in-app playback or commercial permission. Use the in-app Probe tab on a real device.
 */
export const PROBES: { provider: ProviderId; url: string; note: string; oembedOk: boolean }[] = [
  { provider: 'instagram', url: 'https://www.instagram.com/p/fA9uwTtkSN/', note: 'Meta’s own documented Instagram test post (not biblical). oEmbed 200.', oembedOk: true },
  { provider: 'facebook', url: 'https://www.facebook.com/holylandsteps/videos/chorazim-english-videoholy_land_steps-holyland-israel-chorazim-seaofgalilee-bibl/1476597255877603/', note: 'Facebook video, Chorazim. oEmbed 200.', oembedOk: true },
  { provider: 'facebook', url: 'https://www.facebook.com/FacebookDevelopers/videos/10152454700553553/', note: 'Meta’s documented test video. oEmbed 200.', oembedOk: true },
  { provider: 'facebook', url: 'https://www.facebook.com/20531316728/posts/10154009990506729/', note: 'Meta’s documented Embedded Post example. oEmbed REJECTED it (HTTP 400), so the docs example may be stale; try on device anyway.', oembedOk: false },
];

/** Owner-supplied entries (content/entries.json). Only complete `ready` entries are included; run `npm run content:check` to see problems. */
const OWNER = validateOwnerFile(ownerFile as OwnerFile, Object.keys(LOCATIONS), CATALOG_POSTS.map((p) => p.id), (id) => LOCATIONS[id as keyof typeof LOCATIONS]);
export const OWNER_ISSUES = OWNER.issues;
/** Trivia attached to published owner entries; the question's packId is the entry's pack. */
export const OWNER_TRIVIA: TriviaQuestion[] = OWNER.ready.flatMap((e) => (e.trivia ?? []).map((q) => ({ ...q, packId: e.pack ?? e.newPack!.id! })));
export const OWNER_POSTS: Post[] = buildOwnerPosts(OWNER.ready, (id) => LOCATIONS[id as keyof typeof LOCATIONS], CHECKED_ON);

/** The real-location videos come first in the development feed. They are devOnly and unreviewed. */
export { DEV_LOCATION_POSTS };
// Vertical-only video standard applies here too: a regular (non-Reel/non-Short) provider video, e.g. one of the
// three landscape Facebook videos this dev set documents, never reaches POSTS even though it stays recorded in
// DEV_LOCATION_POSTS itself (devLocations.test.ts asserts that full, unfiltered record stays at 10 items).
export const POSTS: Post[] = [...DEV_LOCATION_POSTS.filter((p) => !p.unsuitable && isVerticalEligible(p.media)), ...CATALOG_POSTS, ...OWNER_POSTS];

/** Native-player technical probe only (src/screens/ProbeScreen.tsx); not a Post, never in POSTS or any feed. */
export { NATIVE_VIDEO_PROBE };

export const DEV_TRIVIA: TriviaQuestion[] = TRIVIA;
