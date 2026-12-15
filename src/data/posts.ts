import type { MediaRef, Post, ProviderId } from '../types';
import { parseMediaUrl } from '../media/registry';
import { LOCATIONS } from './locations';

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
  // TikTok compatibility samples (embeddability verified via oEmbed; creator handles taken from the public URL)
  { id: 'tt-galilee', title: 'A visitor’s view of the Sea of Galilee', url: 'https://www.tiktok.com/@artzabox/video/7161876003571191083', creator: '@artzabox', profile: 'https://www.tiktok.com/@artzabox', pack: 'galilee', provider: 'tiktok' },
  { id: 'tt-bethlehem', title: 'Bethlehem, the birthplace of Jesus, on TikTok', url: 'https://www.tiktok.com/@sonjabeason/video/7343159973347691819', creator: '@sonjabeason', profile: 'https://www.tiktok.com/@sonjabeason', pack: 'bethlehem', provider: 'tiktok' },
  { id: 'tt-galilee-2', title: 'Walking the shores of Galilee', url: 'https://www.tiktok.com/@cheeseballchick/video/7210121113467129134', creator: '@cheeseballchick', profile: 'https://www.tiktok.com/@cheeseballchick', pack: 'galilee', provider: 'tiktok' },
];

export const POSTS: Post[] = ROWS.map((r) => {
  const pack = LOCATIONS[r.pack];
  const media = ref(r.url, r.provider);
  return {
    id: r.id,
    title: r.title,
    media,
    creator: { name: r.creator, profileUrl: r.profile },
    sourcePlatform: r.provider === 'youtube' ? 'YouTube' : 'TikTok',
    verification: {
      status: r.verification ?? 'oembed-verified',
      checkedOn: CHECKED_ON,
      method: r.method ?? (r.provider === 'youtube' ? YT : TT),
    },
    biblicalLocation: pack.name,
    pack,
  };
});

/**
 * Public URLs that were found by search but could NOT be verified from the build environment
 * (Facebook/Instagram hosts are blocked there, and both providers' oEmbed needs an app access token).
 * They are NOT in the feed. Paste them into the in-app "Probe" tab on a real device to test.
 */
export const UNVERIFIED_PROBES: { provider: ProviderId; url: string; note: string }[] = [
  { provider: 'facebook', url: 'https://www.facebook.com/holylandsteps/videos/chorazim-english-videoholy_land_steps-holyland-israel-chorazim-seaofgalilee-bibl/1476597255877603/', note: 'Facebook video (Chorazim). Found via search; public status unconfirmed.' },
  { provider: 'facebook', url: 'https://www.facebook.com/FriendsHolyLand/videos/betfage-the-entrance-of-jesus-to-jerusalem/668514033601541/', note: 'Facebook video (Betfage). Found via search; public status unconfirmed.' },
  { provider: 'facebook', url: 'https://www.facebook.com/FacebookDevelopers/videos/10152454700553553/', note: 'Facebook’s own documented test URL from the Embedded Video Player page.' },
];
