import { cleanBookmarks, cleanHighlights, loadReaderState, notedVerses, quoteVerses, saveBookmarks, saveHighlights, saveLastRead, saveReadingPrefs, selectionLabel } from '../src/scripture/readerState';
import { matches, searchBible, termsOf } from '../src/scripture/search';
import { copyVerses, shareVerses } from '../src/scripture/verseShare';
import { buildLibraryBackup, parseLibraryBackup } from '../src/library/backup';
import { getPassage } from '../src/scripture/bible';
import { parseRef } from '../src/scripture/ref';

const memRepo = () => { const m = new Map<string, string>(); return { getPref: async (k: string) => m.get(k) ?? null, setPref: async (k: string, v: string) => { m.set(k, v); } } as never; };

describe('Bible search across all 66 books', () => {
  it('finds a phrase, requires every word, ignores case and curly quotes', async () => {
    expect(termsOf('  The LORD is my “shepherd”, ')).toEqual(['the', 'lord', 'is', 'my', 'shepherd']);
    expect(matches(['don\'t'], 'Don’t be afraid')).toBe(true);
    const hits = await searchBible('shepherd lack nothing');
    expect(hits.some((h) => h.book === 'Psalms' && h.chapter === 23 && h.verse === 1)).toBe(true);
    expect(await searchBible('zzzzqqqq')).toEqual([]);
    expect(await searchBible('a')).toEqual([]);
  });
  it('reaches the last book and stops at the limit', async () => {
    expect((await searchBible('new Jerusalem coming down out of heaven')).some((h) => h.book === 'Revelation')).toBe(true);
    expect((await searchBible('the', { limit: 7 })).length).toBe(7);
  });
  it('reports progress and can be cancelled', async () => {
    let n = 0; await searchBible('love', { onProgress: () => { n++; } }); expect(n).toBeGreaterThan(10);
    let calls = 0; await searchBible('love', { cancelled: () => ++calls > 3 }); expect(calls).toBeLessThan(10);
  });
});

describe('reading marks live in the existing preferences', () => {
  it('saves and restores highlights, bookmarks, last chapter and reading preferences; bad data is dropped', async () => {
    const r = memRepo();
    await saveHighlights(r, { 'John 3:16': 'gold', 'Nowhere 1:1': 'gold', 'John 3:17': 'pink' as never } as never);
    await saveBookmarks(r, [{ ref: 'Psalms 23:1', at: 5 }, { ref: 'Psalms 23:1', at: 6 }, { ref: 'junk', at: 1 }]);
    await saveLastRead(r, { book: 'John', chapter: 3, at: 9 }); await saveReadingPrefs(r, { size: 4, font: 'sans', relaxed: true, mode: 'read' });
    // values are validated on load, so the raw store above holds the bad entries but the state does not
    const st = await loadReaderState(r);
    expect(st.highlights).toEqual({ 'John 3:16': 'gold' });
    expect(st.bookmarks).toEqual([{ ref: 'Psalms 23:1', at: 5 }]);
    expect(st.last).toEqual({ book: 'John', chapter: 3, at: 9 });
    expect(st.prefs).toEqual({ size: 4, font: 'sans', relaxed: true, mode: 'read' });
    expect((await loadReaderState(memRepo())).prefs).toEqual({ size: 1, font: 'serif', relaxed: false, mode: 'read' });
    expect(cleanHighlights(null)).toEqual({}); expect(cleanBookmarks('x')).toEqual([]);
  });
  it('is part of the library backup and restores from older backups that have none', () => {
    const lib = { notes: [], reflections: [], savedPrayers: [], savedPosts: [], daily: [], myPrayerRequests: [], bible: { highlights: { 'John 3:16': 'olive' as const }, bookmarks: [{ ref: 'John 3:16', at: 1 }] } };
    const back = parseLibraryBackup(buildLibraryBackup(lib));
    expect(back.bible).toEqual(lib.bible);
    const old = JSON.stringify({ format: 'faithscroll-library', version: 1, notes: [] });
    expect(parseLibraryBackup(old).bible).toEqual({ highlights: {}, bookmarks: [] });
  });
});

describe('verses, notes, copy and share', () => {
  it('labels runs of verses and quotes the text unaltered with its translation', async () => {
    expect(selectionLabel('John', 3, [18, 16, 17, 20])).toBe('John 3:16-18, 20');
    expect(selectionLabel('John', 3, [16])).toBe('John 3:16');
    const pt = (await getPassage(parseRef('John 3:16')!))!;
    const q = quoteVerses('John', 3, pt.verses.map((v) => ({ n: v.n, text: v.text })));
    expect(q).toBe('“For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.”\nJohn 3:16 (World English Bible, public domain)');
  });
  it('marks verses that have notes from the existing notes, including ranges and cross-chapter references', () => {
    const notes = [{ scripture: ['John 3:16'] }, { scripture: ['Mark 1:21-28', 'John 3'] }, { scripture: ['John 3:34-4:2'] }];
    expect([...notedVerses(notes, 'John', 3)].sort((a, b) => a - b)).toEqual([16, ...Array.from({ length: 200 - 34 + 1 }, (_, i) => 34 + i)]);
    expect([...notedVerses(notes, 'John', 4)]).toEqual([1, 2]);
    expect([...notedVerses(notes, 'Mark', 1)].length).toBe(8);
  });
  it('copies on the web, shares through the system sheet, and falls back to the clipboard', async () => {
    const wrote: string[] = [];
    const nav = { clipboard: { writeText: async (t: string) => { wrote.push(t); } } } as never;
    expect(await copyVerses('x', nav, 'web')).toBe('copied'); expect(wrote).toEqual(['x']);
    expect(await copyVerses('x', undefined, 'web')).toBe('failed');
    const shared: unknown[] = [];
    expect(await shareVerses('y', { share: async (d: unknown) => { shared.push(d); } } as never, 'web')).toBe('shared'); expect(shared).toEqual([{ text: 'y' }]);
    expect(await shareVerses('z', nav, 'web')).toBe('copied');
  });
});
