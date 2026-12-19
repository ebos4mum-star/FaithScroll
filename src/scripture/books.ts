/**
 * Structural metadata only: the 66 canonical book names, common spellings and chapter counts. This is NOT Bible text.
 * FaithScroll deliberately ships no Bible, no reader and no Bible API: passages are reached through catalog posts
 * (see ./index.ts) and an optional external link to read a full chapter elsewhere.
 */
export interface BookInfo { name: string; chapters: number; aliases: string[] }
const B = (name: string, chapters: number, ...aliases: string[]): BookInfo => ({ name, chapters, aliases });
export const BOOKS: BookInfo[] = [
  B('Genesis', 50, 'gen', 'gn'), B('Exodus', 40, 'exod', 'ex'), B('Leviticus', 27, 'lev', 'lv'), B('Numbers', 36, 'num', 'nm'), B('Deuteronomy', 34, 'deut', 'dt'),
  B('Joshua', 24, 'josh'), B('Judges', 21, 'judg'), B('Ruth', 4), B('1 Samuel', 31, '1 sam', '1sam', 'i samuel'), B('2 Samuel', 24, '2 sam', '2sam', 'ii samuel'),
  B('1 Kings', 22, '1 kgs', '1kings', 'i kings'), B('2 Kings', 25, '2 kgs', '2kings', 'ii kings'), B('1 Chronicles', 29, '1 chr', '1chron'), B('2 Chronicles', 36, '2 chr', '2chron'),
  B('Ezra', 10), B('Nehemiah', 13, 'neh'), B('Esther', 10, 'esth'), B('Job', 42), B('Psalms', 150, 'psalm', 'ps', 'psa'), B('Proverbs', 31, 'prov', 'pr'),
  B('Ecclesiastes', 12, 'eccl', 'eccles'), B('Song of Solomon', 8, 'song of songs', 'songs', 'song'), B('Isaiah', 66, 'isa'), B('Jeremiah', 52, 'jer'), B('Lamentations', 5, 'lam'),
  B('Ezekiel', 48, 'ezek'), B('Daniel', 12, 'dan'), B('Hosea', 14, 'hos'), B('Joel', 3), B('Amos', 9), B('Obadiah', 1, 'obad'), B('Jonah', 4), B('Micah', 7, 'mic'),
  B('Nahum', 3, 'nah'), B('Habakkuk', 3, 'hab'), B('Zephaniah', 3, 'zeph'), B('Haggai', 2, 'hag'), B('Zechariah', 14, 'zech'), B('Malachi', 4, 'mal'),
  B('Matthew', 28, 'matt', 'mt'), B('Mark', 16, 'mk'), B('Luke', 24, 'lk'), B('John', 21, 'jn'), B('Acts', 28),
  B('Romans', 16, 'rom'), B('1 Corinthians', 16, '1 cor', '1cor'), B('2 Corinthians', 13, '2 cor', '2cor'), B('Galatians', 6, 'gal'), B('Ephesians', 6, 'eph'),
  B('Philippians', 4, 'phil'), B('Colossians', 4, 'col'), B('1 Thessalonians', 5, '1 thess', '1thess'), B('2 Thessalonians', 3, '2 thess', '2thess'),
  B('1 Timothy', 6, '1 tim', '1tim'), B('2 Timothy', 4, '2 tim', '2tim'), B('Titus', 3), B('Philemon', 1, 'phlm'), B('Hebrews', 13, 'heb'), B('James', 5, 'jas'),
  B('1 Peter', 5, '1 pet', '1pet'), B('2 Peter', 3, '2 pet', '2pet'), B('1 John', 5, '1 jn', '1jn'), B('2 John', 1, '2 jn'), B('3 John', 1, '3 jn'), B('Jude', 1), B('Revelation', 22, 'rev', 'revelations'),
];
const norm = (s: string) => s.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();
const LOOKUP = new Map<string, BookInfo>();
for (const b of BOOKS) { LOOKUP.set(norm(b.name), b); b.aliases.forEach((a) => LOOKUP.set(norm(a), b)); }
export function findBook(text: string): BookInfo | null { return LOOKUP.get(norm(text)) ?? null; }
export const bookIndex = (name: string) => BOOKS.findIndex((b) => b.name === name);
