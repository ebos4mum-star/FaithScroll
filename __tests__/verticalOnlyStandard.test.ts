import { isVerticalEligible } from '../src/media/classification';
import { validateOwnerFile } from '../src/content/validate';
import { validateRemotePost } from '../src/catalog/sync';
import { LOCATIONS } from '../src/data/locations';
import { POSTS, CATALOG_POSTS, DEV_LOCATION_POSTS } from '../src/data/posts';
import type { OwnerEntry } from '../src/content/validate';

const packIds = Object.keys(LOCATIONS);
const REVIEWED = { by: 'Test Reviewer', on: '2027-01-01' };
const lookup = (id: string) => ({ ...LOCATIONS[id as keyof typeof LOCATIONS], review: { biblical: REVIEWED, historical: REVIEWED, theological: REVIEWED } });
const errs = (e: OwnerEntry) => validateOwnerFile({ version: 1, entries: [e] }, packIds, [], lookup).issues.filter((i) => i.level === 'error').map((i) => i.message);
const entry = (o: Partial<OwnerEntry> = {}): OwnerEntry => ({
  id: 'vertical-standard-entry', status: 'ready', url: 'https://www.youtube.com/watch?v=weKvIKzL2Ag', title: 'A regular video', creator: { name: 'C' },
  ownerConfirmedEmbedRights: true, pack: 'jericho', durationSec: 45,
  mediaReview: { watchedBy: 'Test Reviewer', watchedOn: '2027-01-01', attributionConfirmed: true, embeddingRightsConfirmed: true }, ...o,
});

describe('vertical-only video standard', () => {
  it('accepts only the vertical formats: YouTube Shorts, TikTok, Instagram Reels, Facebook Reels and authorized media', () => {
    expect(isVerticalEligible({ provider: 'youtube', format: 'short' })).toBe(true);
    expect(isVerticalEligible({ provider: 'youtube', format: 'video' })).toBe(false);
    expect(isVerticalEligible({ provider: 'tiktok', format: 'video' })).toBe(true);
    expect(isVerticalEligible({ provider: 'instagram', format: 'reel' })).toBe(true);
    expect(isVerticalEligible({ provider: 'instagram', format: 'photo' })).toBe(false);
    expect(isVerticalEligible({ provider: 'facebook', format: 'reel' })).toBe(true);
    expect(isVerticalEligible({ provider: 'facebook', format: 'video' })).toBe(false);
    expect(isVerticalEligible({ provider: 'authorized', format: 'video' })).toBe(true);
    expect(isVerticalEligible({ provider: 'authorized', format: 'carousel' })).toBe(true);
  });

  it('refuses to publish a regular (non-Short) YouTube video', () => {
    const m = errs(entry()).join();
    expect(m).toMatch(/only vertical video is accepted/);
  });

  it('still publishes a YouTube Short', () => {
    expect(errs(entry({ id: 'vertical-standard-short', url: 'https://www.youtube.com/shorts/Cxqe8_Ufjo8' }))).toEqual([]);
  });

  it('drops a regular YouTube or Facebook (non-Reel) video at sync, even if a signed catalog somehow listed one', () => {
    const base = { id: 'remote-regular', title: 'Remote regular video', creator: { name: 'C' }, pack: { ...LOCATIONS.jericho } };
    expect(validateRemotePost({ ...base, media: { url: 'https://www.youtube.com/watch?v=weKvIKzL2Ag' } })).toBeNull();
    expect(validateRemotePost({ ...base, media: { url: 'https://www.facebook.com/Page/videos/title/123456789/' } })).toBeNull();
  });

  it('accepts a remote YouTube Short', () => {
    const got = validateRemotePost({ id: 'remote-short', title: 'Remote Short', creator: { name: 'C' }, pack: { ...LOCATIONS.jericho }, media: { url: 'https://www.youtube.com/shorts/Cxqe8_Ufjo8' } });
    expect(got?.media).toMatchObject({ provider: 'youtube', format: 'short' });
  });

  it('every post actually reaching the app (POSTS) is vertical-eligible, with no regular YouTube video among them', () => {
    const regularYouTube = POSTS.filter((p) => p.media.provider === 'youtube' && p.media.format !== 'short');
    expect(regularYouTube).toEqual([]);
    for (const p of POSTS) expect(isVerticalEligible(p.media)).toBe(true);
  });

  it('YouTube Shorts remain in the app feed', () => {
    expect(POSTS.some((p) => p.media.provider === 'youtube' && p.media.format === 'short')).toBe(true);
  });

  it('the historical catalog record (CATALOG_POSTS source rows, DEV_LOCATION_POSTS) still documents the withheld regular videos, for the record, even though none reach POSTS', () => {
    // CATALOG_POSTS itself only ever contains what was eligible (it is built straight from the filtered rows);
    // DEV_LOCATION_POSTS is the one place that keeps the full, unfiltered development record (devLocations.test.ts).
    expect(CATALOG_POSTS.every((p) => isVerticalEligible(p.media))).toBe(true);
    expect(DEV_LOCATION_POSTS.some((p) => !isVerticalEligible(p.media))).toBe(true);
  });
});
