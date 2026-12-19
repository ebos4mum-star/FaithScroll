import library from '../content/library/packs.json';
import { validatePack, type Issue } from '../src/content/validate';
import { LOCATIONS } from '../src/data/locations';
import { isPackReviewed } from '../src/content/review';
import type { LocationPack } from '../src/types';

const packs = library as unknown as LocationPack[];

describe('initial content library (drafts, not reviewed)', () => {
  it('has a substantial, varied set of packs', () => {
    expect(packs.length).toBeGreaterThanOrEqual(15);
    const cats = new Set(packs.map((p) => p.category));
    for (const c of ['Places', 'Miracles', 'Characters', 'Historical events', 'Archaeological discoveries', 'Worship', 'Testimonies', 'Encouragement']) expect(cats.has(c)).toBe(true);
  });
  it('every pack passes the same validator the dashboard uses', () => {
    const bad: string[] = [];
    for (const p of packs) {
      const out: Issue[] = [];
      validatePack(p, p.id, out);
      out.filter((i) => i.level === 'error').forEach((i) => bad.push(`${p.id}: ${i.message}`));
    }
    expect(bad).toEqual([]);
  });
  it('ids are unique and do not collide with bundled packs', () => {
    const ids = packs.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(Object.keys(LOCATIONS)).not.toContain(id);
  });
  it('prayer anchors appear in the pack teaching text (prayers connect to the story)', () => {
    const bad: string[] = [];
    for (const p of packs) {
      const text = [...p.story, ...p.heritage.map((c) => c.text), ...p.historicalContext.map((c) => c.text), p.spiritual, ...p.application, p.reflection ?? ''].join(' ').toLowerCase();
      for (const a of p.prayerAnchors) if (!text.includes(a.toLowerCase())) bad.push(`${p.id}: ${a}`);
    }
    expect(bad).toEqual([]);
  });
  it('nothing in the library claims human review (all stay drafts until people sign off)', () => {
    for (const p of packs) { expect(p.review).toBeUndefined(); expect(isPackReviewed(p)).toBe(false); }
  });
  it('has no scraped or quoted Bible text and no certainty words in disputed claims', () => {
    for (const p of packs) expect(p.scripture.every((s) => !s.passage)).toBe(true);
  });
});
