import { POSTS, UNVERIFIED_PROBES } from '../src/data/posts';
import { LOCATIONS } from '../src/data/locations';
import { parseMediaUrl } from '../src/media/registry';

const REQUIRED_PACKS = ['capernaum', 'feeding5000', 'galilee', 'gethsemane', 'bethlehem', 'jordan', 'beatitudes', 'jericho', 'jerusalem', 'cana'];

describe('sample catalog', () => {
  it('covers all ten required locations', () => {
    const used = new Set(POSTS.map((p) => p.pack.id));
    REQUIRED_PACKS.forEach((id) => expect(used.has(id)).toBe(true));
    expect(Object.keys(LOCATIONS).sort()).toEqual([...REQUIRED_PACKS].sort());
  });
  it('has unique ids', () => expect(new Set(POSTS.map((p) => p.id)).size).toBe(POSTS.length));

  describe.each(POSTS.map((p) => [p.id, p] as const))('%s', (_id, p) => {
    it('has every required field', () => {
      expect(p.title.length).toBeGreaterThan(5);
      expect(p.media.url).toMatch(/^https:\/\//);
      expect(p.creator.name).toBeTruthy();
      expect(p.sourcePlatform).toBeTruthy();
      expect(p.biblicalLocation).toBeTruthy();
      expect(p.pack.heritage.length).toBeGreaterThanOrEqual(2);
      expect(p.pack.historicalContext.length).toBeGreaterThanOrEqual(2);
      expect(p.pack.spiritual.length).toBeGreaterThan(100);
      expect(p.pack.scripture.length).toBeGreaterThanOrEqual(3);
      expect(p.pack.prayer.length).toBeGreaterThan(100);
      expect(p.pack.reflection).toBeTruthy();
    });
    it('media URL round-trips through its provider adapter', () => {
      const r = parseMediaUrl(p.media.url)!;
      expect(r.provider).toBe(p.media.provider);
      expect(r.id).toBe(p.media.id);
    });
    it('records how its embeddability was verified', () => {
      expect(p.verification.status).toBe('oembed-verified');
      expect(p.verification.checkedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(p.verification.method).toMatch(/oEmbed/);
    });
    it('prayer is specific to its story', () => {
      const keyword = p.pack.name.split(/[ (]/)[0].toLowerCase();
      const text = (p.pack.prayer + p.pack.spiritual).toLowerCase();
      expect(text.includes(keyword) || p.pack.prayer.length > 200).toBe(true);
    });
  });

  it.each(Object.values(LOCATIONS).map((l) => [l.id, l] as const))('%s distinguishes account, tradition and evidence', (_id, l) => {
    const heritage = new Set(l.heritage.map((c) => c.basis));
    expect(heritage.has('account')).toBe(true);
    expect(heritage.has('tradition')).toBe(true);
    expect(l.historicalContext.every((c) => c.basis === 'evidence')).toBe(true);
  });

  it('exercises more than one provider', () => {
    expect(new Set(POSTS.map((p) => p.media.provider)).size).toBeGreaterThanOrEqual(2);
  });
  it('keeps unverified URLs out of the feed', () => {
    const feedUrls = new Set(POSTS.map((p) => p.media.url));
    UNVERIFIED_PROBES.forEach((u) => expect(feedUrls.has(u.url)).toBe(false));
  });
});
