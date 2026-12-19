import { readdirSync, readFileSync } from 'node:fs';
import { BOOKS } from '../src/scripture/books';
import { asLicensedPassage, BOOK_CODES, getChapter, getPassage, WEB_ATTRIBUTION } from '../src/scripture/bible';
import { validatePassage } from '../src/scripture/license';
import { parseRef } from '../src/scripture/ref';
import { POSTS } from '../src/data/posts';
import { LOCATIONS } from '../src/data/locations';

describe('bundled World English Bible', () => {
  it('has all 66 books with the chapter counts the app already uses, and about 31,100 verses', async () => {
    expect(BOOK_CODES.length).toBe(66);
    let verses = 0;
    for (const b of BOOKS) {
      for (const n of [1, b.chapters]) { const c = await getChapter(b.name, n); expect(c?.verses.length ?? 0).toBeGreaterThan(0); }
      expect(await getChapter(b.name, b.chapters + 1)).toBeNull();
      for (let ch = 1; ch <= b.chapters; ch++) verses += (await getChapter(b.name, ch))!.verses.length;
    }
    expect(verses).toBeGreaterThan(31000); expect(verses).toBeLessThan(31300);
  });
  it('returns the exact text of well-known verses (unaltered)', async () => {
    const j = await getPassage(parseRef('John 3:16')!);
    expect(j!.verses.map((v) => v.text).join(' ')).toBe('For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.');
    const gen = await getChapter('Genesis', 1);
    expect(gen!.verses[0].text).toBe('In the beginning, God created the heavens and the earth.');
  });
  it('keeps poetry line breaks and psalm titles, and handles verse ranges across chapters', async () => {
    const ps = await getChapter('Psalms', 23);
    expect(ps!.title).toMatch(/David/); expect(ps!.verses[0].text).toContain('\n');
    const x = await getPassage(parseRef('Acts 2:42-3:10')!);
    expect(x!.verses[0]).toMatchObject({ chapter: 2, n: 42 }); expect(x!.verses.at(-1)).toMatchObject({ chapter: 3, n: 10 });
    expect(await getPassage(parseRef('Mark 1:21-28')!)).not.toBeNull();
    expect((await getPassage(parseRef('Jude 5')!))!.verses).toHaveLength(1);
  });
  it('contains no markup, Strongs numbers or footnotes', () => {
    for (const f of readdirSync('assets/bible/web').filter((n) => n.endsWith('.json'))) expect(readFileSync(`assets/bible/web/${f}`, 'utf8')).not.toMatch(/\\\\[a-z+]+|strong=|H\d{4}\|/);
  });
  it('resolves every Scripture reference of every story pack and the draft library', async () => {
    for (const k of [...POSTS.map((p) => p.pack), ...Object.values(LOCATIONS)]) for (const s of k.scripture) {
      const p = parseRef(s.reference); expect(p).not.toBeNull();
      const pt = await getPassage(p!); expect(pt).not.toBeNull();
    }
  });
  it('reuses the LicensedPassage licence checks for bundled text', async () => {
    const p = parseRef('Psalm 23:1-6')!;
    const lp = asLicensedPassage((await getPassage(p))!);
    expect(validatePassage('Psalm 23:1-6', lp)).toEqual([]);
    expect(lp.attribution).toBe(WEB_ATTRIBUTION);
  });
});

import { READING_PLAN } from '../src/daily/readingPlan';
import { buildReadingJourney, isReadingId, pickReadingRef, REF_PREFIX } from '../src/daily/journey';

describe('reading journeys (Daily Faith without a catalog)', () => {
  it('every planned passage parses, resolves in the WEB and is short enough for five minutes', async () => {
    expect(new Set(READING_PLAN).size).toBe(READING_PLAN.length);
    for (const r of READING_PLAN) {
      const p = parseRef(r); expect(p).not.toBeNull();
      const pt = await getPassage(p!); expect(pt).not.toBeNull();
      expect(pt!.verses.length).toBeLessThanOrEqual(60);
    }
  });
  it('is the same all day, avoids recent readings, and never carries teaching text', () => {
    expect(pickReadingRef('2026-12-16', [])).toBe(pickReadingRef('2026-12-16', []));
    const first = pickReadingRef('2026-12-16', []);
    const next = pickReadingRef('2026-12-17', [REF_PREFIX + first]);
    expect(next).not.toBe(first);
    const j = buildReadingJourney('2026-12-16', first);
    expect(j.pack).toBeNull(); expect(j.post).toBeNull(); expect(j.scripture.summary).toBe('');
    expect(isReadingId(REF_PREFIX + first)).toBe(true); expect(isReadingId('nazareth')).toBe(false);
  });
});

import { dayStreak, longestStreak } from '../src/daily/streak';
describe('daily streak', () => {
  const d = (date: string, ok = true) => ({ date, completedAt: ok ? 1 : null });
  it('counts consecutive completed days, forgives an unfinished today, and restarts after a gap', () => {
    expect(dayStreak([], '2026-12-16')).toEqual({ current: 0, doneToday: false, total: 0 });
    expect(dayStreak([d('2026-12-16'), d('2026-12-15'), d('2026-12-14')], '2026-12-16')).toMatchObject({ current: 3, doneToday: true });
    expect(dayStreak([d('2026-12-15'), d('2026-12-14')], '2026-12-16')).toMatchObject({ current: 2, doneToday: false });
    expect(dayStreak([d('2026-12-16'), d('2026-12-14')], '2026-12-16').current).toBe(1);
    expect(dayStreak([d('2026-12-12'), d('2026-12-16', false)], '2026-12-16').current).toBe(0);
    expect(dayStreak([d('2026-03-01'), d('2026-02-28'), d('2026-02-27')], '2026-03-01').current).toBe(3); // month boundary
    expect(dayStreak([d('2027-01-01'), d('2026-12-31')], '2027-01-01').current).toBe(2); // year boundary
  });
  it('remembers the longest run ever, independent of today, and never shrinks when a later day is missed', () => {
    expect(longestStreak([])).toBe(0);
    // An earlier 5-day run stays the record even though the most recent run is shorter and today is not done.
    expect(longestStreak([d('2026-12-01'), d('2026-12-02'), d('2026-12-03'), d('2026-12-04'), d('2026-12-05'), d('2026-12-14'), d('2026-12-15')])).toBe(5);
    // Duplicate or out-of-order rows (as a backup/restore merge could produce) don't inflate or confuse the run.
    expect(longestStreak([d('2026-12-02'), d('2026-12-01'), d('2026-12-01'), d('2026-12-03')])).toBe(3);
    // An uncompleted day does not count and does not bridge the gap around it.
    expect(longestStreak([d('2026-12-01'), d('2026-12-02', false), d('2026-12-03')])).toBe(1);
    expect(longestStreak([d('2026-02-27'), d('2026-02-28'), d('2026-03-01')])).toBe(3); // month boundary
  });
});
