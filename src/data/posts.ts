/**
 * The posts, trivia and probe URLs that ship INSIDE the app.
 *
 * Production: none. The feed fills only from the verified, signed catalog (src/catalog), so a production build contains no
 * sample videos, no unreviewed teaching packs and none of the owner's draft records.
 * Development (Metro dev server, Jest, or a build made with EXPO_PUBLIC_DEV_CONTENT=1 via `--include-dev`): the sample content.
 *
 * The condition below is written inline, with literal `__DEV__` and `process.env.EXPO_PUBLIC_DEV_CONTENT`, so the bundler can
 * fold it to `false` and drop the `require` (and everything it pulls in) from a production bundle.
 */
import type { AuthorizedVideo, Post, ProviderId } from '../types';
import type { TriviaQuestion } from './trivia';

type Dev = typeof import('./devContent');
const dev: Dev | null = (__DEV__ || process.env.EXPO_PUBLIC_DEV_CONTENT === '1') ? (require('./devContent') as Dev) : null;

/** True only when this build carries the sample content. */
export const HAS_DEV_CONTENT = dev !== null;
export const CATALOG_POSTS: Post[] = dev?.CATALOG_POSTS ?? [];
export const DEV_LOCATION_POSTS: Post[] = dev?.DEV_LOCATION_POSTS ?? [];
export const OWNER_POSTS: Post[] = dev?.OWNER_POSTS ?? [];
export const OWNER_ISSUES: NonNullable<Dev>['OWNER_ISSUES'] = dev?.OWNER_ISSUES ?? [];
export const OWNER_TRIVIA: TriviaQuestion[] = dev?.OWNER_TRIVIA ?? [];
export const DEV_TRIVIA: TriviaQuestion[] = dev?.DEV_TRIVIA ?? [];
export const PROBES: { provider: ProviderId; url: string; note: string; oembedOk: boolean }[] = dev?.PROBES ?? [];
export const POSTS: Post[] = dev?.POSTS ?? [];
/** FaithScroll's own native player, technical probe only (src/screens/ProbeScreen.tsx) \u2014 never in POSTS or any feed. */
export const NATIVE_VIDEO_PROBE: AuthorizedVideo | null = dev?.NATIVE_VIDEO_PROBE ?? null;
