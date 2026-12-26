import { POSTS, PROBES } from '../src/data/posts';
import { LOCATIONS } from '../src/data/locations';
import { parseMediaUrl } from '../src/media/registry';

const REQUIRED_PACKS = ['capernaum', 'feeding5000', 'galilee', 'gethsemane', 'bethlehem', 'jordan', 'beatitudes', 'jericho', 'jerusalem', 'cana'];

describe('sample catalog', () => {
  it('covers all ten required locations', () => {
    // A location's Scripture, history and geography (LOCATIONS) are independent of whether it currently has an
    // eligible video post: the vertical-only video standard can withhold a regular video from POSTS entirely
    // (see WalkThrough.tsx, which looks places up in LOCATIONS directly for exactly this reason) while the place
    // itself remains real and fully documented. This test only covers the ten required locations themselves.
    expect(Object.keys(LOCATIONS).sort()).toEqual([...REQUIRED_PACKS].sort());
  });
  it('the vertical-only video standard withholds the regular (non-Short) YouTube video most of these locations used to have; each still with a post keeps one only via an eligible TikTok, Short or Facebook Reel', () => {
    const used = new Set(POSTS.map((p) => p.pack.id));
    // 'galilee' and 'bethlehem' still have a post because a TikTok (always vertical) also targets that pack;
    // 'gethsemane' keeps a non-dev catalog post independent of the dev YouTube library. 'cana', 'jordan',
    // 'beatitudes', 'feeding5000' and 'jericho' each had only a dev-only YouTube Short, and lost it on
    // 2026-12-23 when the owner's new 1,000,000 verified-view minimum for YouTube Shorts marked all five
    // `unsuitable` for falling short (their verified view counts are in the private content repo's YouTube-
    // review notes). The same day (Task 6 restoration), each of those five regained an eligible post via a
    // newly sourced, genuine native-vertical Facebook Reel clearing the secondary (or, for Jordan, primary)
    // engagement tier -- see content/sourcing/2026-12-23-restoring-five-locations.md in the private content
    // repo. The original dev-only YouTube Shorts stay marked unsuitable; the rows and their teaching content
    // stay in DEV_LOCATION_POSTS for provenance either way.
    expect(REQUIRED_PACKS.filter((id) => used.has(id)).sort()).toEqual(['beatitudes', 'bethlehem', 'cana', 'feeding5000', 'galilee', 'gethsemane', 'jericho', 'jordan']);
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
    // 'authorized' media (a slideshow or FaithScroll's own native video) has no embed adapter and no oEmbed
    // concept at all (src/media/registry.ts) \u2014 its rights are recorded directly on the slide/video instead.
    if (p.media.provider !== 'authorized') {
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
    }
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
    expect(l.historicalContext.every((c) => c.basis === 'evidence' || c.basis === 'disputed')).toBe(true);
    expect(l.historicalContext.some((c) => c.basis === 'evidence')).toBe(true);
  });

  it('exercises more than one provider', () => {
    expect(new Set(POSTS.map((p) => p.media.provider)).size).toBeGreaterThanOrEqual(2);
  });
  it('keeps unverified URLs out of the feed', () => {
    const feedUrls = new Set(POSTS.map((p) => p.media.url));
    PROBES.forEach((u) => expect(feedUrls.has(u.url)).toBe(false));
  });
});

describe('educational depth', () => {
  const packs = Object.values(LOCATIONS);
  const words = (t: string) => t.split(/\s+/).filter(Boolean).length;

  it.each(packs.map((l) => [l.id, l] as const))('%s teaches story, history, meaning and everyday application', (_id, l) => {
    expect(l.story.length).toBeGreaterThanOrEqual(2);
    expect(words(l.story.join(' '))).toBeGreaterThanOrEqual(150);
    expect(l.application.length).toBeGreaterThanOrEqual(3);
    l.application.forEach((a) => expect(words(a)).toBeGreaterThanOrEqual(12));
    expect(l.topics.length).toBeGreaterThanOrEqual(3);
    expect(l.historicalContext.length).toBeGreaterThanOrEqual(3);
  });

  it.each(packs.map((l) => [l.id, l] as const))('%s prayer echoes its own heritage and meaning (anchors)', (_id, l) => {
    expect(l.prayerAnchors.length).toBeGreaterThanOrEqual(2);
    const teaching = [l.story.join(' '), l.heritage.map((c) => c.text).join(' '), l.spiritual, l.application.join(' '), l.scripture.map((r) => r.summary).join(' ')].join(' ').toLowerCase();
    const prayer = l.prayer.toLowerCase();
    for (const a of l.prayerAnchors) {
      expect(prayer).toContain(a.toLowerCase());
      expect(teaching).toContain(a.toLowerCase());
    }
  });

  it('no two prayers are the same or share an opening', () => {
    const openings = packs.map((l) => l.prayer.slice(0, 30));
    expect(new Set(openings).size).toBe(packs.length);
  });

  it('educational text does not reuse text from the videos (no caption copying markers)', () => {
    packs.forEach((l) => {
      const all = JSON.stringify(l);
      expect(all).not.toMatch(/subscribe|like and share|link in bio|#\w+/i);
    });
  });
});
