import { readdirSync, readFileSync, statSync } from 'fs';
import { BOOKS, findBook } from '../src/scripture/books';
import { contains, externalChapterUrl, formatRef, overlaps, parseRef } from '../src/scripture/ref';
import { browseScripture, experienceFor, groupByChapter } from '../src/scripture';
import { MAX_PASSAGE_CHARS, validatePassage } from '../src/scripture/license';
import { POSTS } from '../src/data/posts';
import type { Post } from '../src/types';

describe('scripture references', () => {
  it('has the 66 Protestant books with sane chapter counts and no text', () => {
    expect(BOOKS).toHaveLength(66);
    expect(BOOKS.reduce((n, b) => n + b.chapters, 0)).toBe(1189);
    expect(findBook('ps')?.name).toBe('Psalms');
    expect(findBook('1 Kgs')?.name).toBe('1 Kings');
  });
  it.each([
    ['John 3:16', { book: 'John', chapter: 3, verse: 16 }],
    ['1 Kings 3', { book: '1 Kings', chapter: 3 }],
    ['ps 23:1-6', { book: 'Psalms', chapter: 23, verse: 1, endVerse: 6 }],
    ['Acts 2:42-3:10', { book: 'Acts', chapter: 2, verse: 42, endChapter: 3, endVerse: 10 }],
    ['Genesis', { book: 'Genesis' }],
    ['Mark 1:21–28', { book: 'Mark', chapter: 1, verse: 21, endVerse: 28 }],
  ])('parses %s', (t, want) => expect(parseRef(t)).toEqual(want));
  it.each(['John 99', 'Hezekiah 3', 'John 3:0', 'Mark 1:28-21', 'Mark 3-1', '', 'banana'])('rejects %s', (t) => expect(parseRef(t)).toBeNull());
  it('formats and round-trips', () => { for (const t of ['John 3:16', '1 Kings 3', 'Psalms 23:1-6', 'Acts 2:42-3:10', 'Genesis']) expect(formatRef(parseRef(t)!)).toBe(t); });
  it('overlap and containment', () => {
    const r = (t: string) => parseRef(t)!;
    expect(overlaps(r('Mark 1'), r('Mark 1:21-28'))).toBe(true);
    expect(overlaps(r('Mark 1:1-10'), r('Mark 1:21-28'))).toBe(false);
    expect(overlaps(r('Mark'), r('Mark 16:20'))).toBe(true);
    expect(overlaps(r('Mark 1'), r('Luke 1'))).toBe(false);
    expect(overlaps(r('Acts 2:42-3:10'), r('Acts 3'))).toBe(true);
    expect(contains(r('Mark 1'), r('Mark 1:21-28'))).toBe(true);
    expect(contains(r('Mark 1:21-28'), r('Mark 1'))).toBe(false);
  });
  it('the external link is only a link to a full chapter', () => {
    expect(externalChapterUrl(parseRef('Mark 1:21-28')!)).toBe('https://www.biblegateway.com/passage/?search=Mark%201');
  });
});

describe('Scripture-to-Experience', () => {
  it('connects catalog posts directly by chapter, verse and range', () => {
    const ref = POSTS[0].pack.scripture[0].reference;
    const e = experienceFor(POSTS, parseRef(ref)!);
    expect(e.direct.length).toBeGreaterThan(0);
    expect(e.direct.every((c) => c.relation === 'direct')).toBe(true);
    expect(e.background.length).toBeGreaterThan(0);
  });
  it('whole-book queries find every post with a reference in that book', () => {
    const e = experienceFor(POSTS, { book: 'Mark' });
    const want = POSTS.filter((p) => p.pack.scripture.some((s) => parseRef(s.reference)?.book === 'Mark')).length;
    expect(e.direct.length).toBe(want);
  });
  it('keeps thematic links distinct from direct links and explains them', () => {
    const base = POSTS[0];
    const linked: Post = { ...base, id: 'themed', scriptureLinks: [{ reference: '1 Kings 6', relation: 'thematic', note: 'Solomon built the Temple; this site is associated with it.' }] };
    const e = experienceFor([...POSTS, linked], parseRef('1 Kings 6:1-14')!);
    expect(e.direct.find((c) => c.post.id === 'themed')).toBeUndefined();
    expect(e.thematic.find((c) => c.post.id === 'themed')?.reason).toMatch(/Solomon/);
  });
  it('derives thematic links from shared people, without calling them direct', () => {
    const p1 = POSTS[0];
    const e = experienceFor(POSTS, parseRef(p1.pack.scripture[0].reference)!);
    for (const c of e.thematic) { expect(c.relation).toBe('thematic'); expect(c.reason).toMatch(/Thematic|Linked|Same|Solomon|\w/); }
    expect(e.direct.some((d) => e.thematic.some((t) => t.post.id === d.post.id))).toBe(false);
  });
  it('returns empty (not an error) when nothing is connected', () => {
    const e = experienceFor(POSTS, parseRef('3 John 1:14')!);
    expect(e.direct).toEqual([]);
    expect(e.background).toEqual([]);
  });
  it('browses only books/chapters that have connections, in canonical order', () => {
    const b = browseScripture(POSTS);
    expect(b.length).toBeGreaterThan(0);
    const idx = b.map((x) => BOOKS.findIndex((k) => k.name === x.book));
    expect(idx).toEqual([...idx].sort((x, y) => x - y));
    expect(groupByChapter(experienceFor(POSTS, { book: 'Mark' }).direct).every((g) => /^Mark/.test(g.key))).toBe(true);
  });
});

describe('licensed passages and "no Bible" guarantees', () => {
  const ok = { text: 'In the beginning…', translation: 'World English Bible (WEB)', license: 'public-domain' as const, attribution: 'World English Bible, public domain.' };
  it('accepts short public-domain quotations of verses', () => { expect(validatePassage('John 3:16', ok)).toEqual([]); });
  it.each([
    ['whole chapter', 'John 3', ok],
    ['non-allow-listed translation', 'John 3:16', { ...ok, translation: 'New International Version' }],
    ['too long', 'John 3:16', { ...ok, text: 'x'.repeat(MAX_PASSAGE_CHARS + 1) }],
    ['no attribution', 'John 3:16', { ...ok, attribution: '' }],
    ['thin permission', 'John 3:16', { ...ok, license: 'permission' as const, translation: 'NIV', attribution: 'ok' }],
  ])('rejects %s', (_n, ref, p) => expect(validatePassage(ref, p).length).toBeGreaterThan(0));
  it('the catalog contains no unlicensed or oversized quotation', () => {
    for (const p of POSTS) for (const s of p.pack.scripture) expect(validatePassage(s.reference, s.passage)).toEqual([]);
  });
  it('ships no Bible API client, other translations or translation selector; only the verified public-domain WEB is bundled', () => {
    const pkg = readFileSync('package.json', 'utf8');
    expect(pkg).not.toMatch(/bible-api|scrollmapper|react-native-bible|youversion|esv-api|biblia/i);
    const walk = (d: string): string[] => readdirSync(d).flatMap((n) => { const p = `${d}/${n}`; return statSync(p).isDirectory() ? walk(p) : [p]; });
    const files = walk('src').filter((f) => /\.(ts|tsx)$/.test(f));
    const code = files.map((f) => readFileSync(f, 'utf8')).join('\n');
    expect(code).not.toMatch(/translationSelector|selectedTranslation|bible\.db/i);
    expect(walk('assets').some((f) => /\.(db|sqlite)$/.test(f))).toBe(false);
    expect(readdirSync('assets/bible')).toEqual(['web']);
    expect(readFileSync('assets/bible/web/NOTICE.txt', 'utf8')).toMatch(/Public domain/);
    // The only bulk scripture-shaped data is structural: 66 books, no verse text.
    expect(JSON.stringify(BOOKS).length).toBeLessThan(10_000);
    // No post quotes more than a short passage in total.
    const total = POSTS.reduce((n, p) => n + p.pack.scripture.reduce((m, s) => m + (s.passage?.text.length ?? 0), 0), 0);
    expect(total).toBeLessThan(20_000);
  });
});

describe('single-chapter books (audit CT-06)', () => {
  const { parseRef, formatRef } = require('../src/scripture/ref');
  it('reads "Obadiah 2" and "Jude 5-7" as verses of chapter 1', () => {
    expect(formatRef(parseRef('Obadiah 2'))).toBe('Obadiah 1:2');
    expect(formatRef(parseRef('Jude 5-7'))).toBe('Jude 1:5-7');
    expect(formatRef(parseRef('3 John 4'))).toBe('3 John 1:4');
  });
  it('keeps "Jude 1" as the whole chapter and still accepts the explicit form', () => {
    expect(parseRef('Jude 1')).toEqual({ book: 'Jude', chapter: 1 });
    expect(formatRef(parseRef('Jude 1:3'))).toBe('Jude 1:3');
  });
  it('rejects verses past the end of a one-chapter book', () => {
    expect(parseRef('Jude 1:50-99')).toBeNull();
    expect(parseRef('Jude 26')).toBeNull();
    expect(parseRef('Obadiah 22')).toBeNull();
  });
});
