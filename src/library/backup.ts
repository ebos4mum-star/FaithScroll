import type { NoteRecord } from '../notes/types';
import { buildBackup, parseBackup, BackupError } from '../notes/backup';
import type { ReflectionRecord, DayProgress, TimeCapsuleEntry, MultiDayProgress } from '../db/library';
import type { PrayerRequest } from '../prayer/contracts';
import { cleanBookmarks, cleanHighlights, type Bookmark, type Hue } from '../scripture/readerState';
import { cleanPilgrimageState, type PilgrimageState } from '../pilgrimage/progress';
import { cleanHeartState, type HeartState } from '../heart/state';

export const LIBRARY_FORMAT = 'faithscroll-library';
export const LIBRARY_VERSION = 1;

export interface Library {
  notes: NoteRecord[];
  reflections: ReflectionRecord[];
  savedPrayers: string[];
  savedPosts: string[];
  daily: DayProgress[];
  myPrayerRequests: PrayerRequest[];
  /** Bible reader marks: verse highlights and bookmarks. Optional so older backups still restore. */
  bible?: { highlights: Record<string, Hue>; bookmarks: Bookmark[] };
  /** Walk Through the Bible: journey progress, the passport and streak-tagging data. Optional so older backups still restore. */
  pilgrimage?: PilgrimageState;
  /** For Your Heart: favorite/featured topics, saved encouragement cards and last reading position. Optional so older backups still restore. */
  heart?: HeartState;
  /** Spiritual Time Capsule entries. Optional so older backups still restore. */
  timeCapsule?: TimeCapsuleEntry[];
  /** For Your Heart multi-day spiritual experience progress. Optional so older backups still restore. */
  multiDay?: MultiDayProgress[];
}

/** One JSON file with everything personal. Viewing history is deliberately excluded (it is private browsing data). */
export function buildLibraryBackup(lib: Library, now = Date.now()): string {
  const notes = JSON.parse(buildBackup(lib.notes, now)).notes;
  return JSON.stringify({ format: LIBRARY_FORMAT, version: LIBRARY_VERSION, exportedAt: now, ...lib, notes }, null, 2);
}

const arr = <T>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
const strs = (v: unknown): string[] => arr<unknown>(v).filter((x): x is string => typeof x === 'string').slice(0, 5000);

export function parseLibraryBackup(text: string): Library {
  let d: Record<string, unknown>;
  try { d = JSON.parse(text.trim()); } catch { throw new BackupError('That text is not valid JSON. Paste the full backup exactly as it was exported.'); }
  if (!d || d.format !== LIBRARY_FORMAT) throw new BackupError('This is not a FaithScroll library backup.');
  if (typeof d.version !== 'number' || d.version > LIBRARY_VERSION) throw new BackupError('This backup was made by a newer version of the app.');
  const notes = parseBackup(JSON.stringify({ format: 'faithscroll-notes', version: 1, notes: d.notes ?? [] }));
  const reflections = arr<Partial<ReflectionRecord>>(d.reflections)
    .filter((r) => typeof r.uid === 'string' && typeof r.body === 'string' && r.body.trim())
    .map((r) => ({ uid: r.uid!, kind: r.kind === 'daily' ? 'daily' as const : 'free' as const, refDate: typeof r.refDate === 'string' ? r.refDate : null, packId: typeof r.packId === 'string' ? r.packId : null, prompt: String(r.prompt ?? '').slice(0, 500), body: r.body!.slice(0, 20000), createdAt: Number(r.createdAt) || 0, updatedAt: Number(r.updatedAt) || 0 }));
  const daily = arr<Partial<DayProgress>>(d.daily)
    .filter((x) => typeof x.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x.date) && typeof x.packId === 'string')
    .map((x) => ({ date: x.date!, packId: x.packId!, steps: typeof x.steps === 'object' && x.steps ? (x.steps as Record<string, boolean>) : {}, startedAt: Number(x.startedAt) || 0, completedAt: x.completedAt ? Number(x.completedAt) : null }));
  const mine = arr<Partial<PrayerRequest>>(d.myPrayerRequests)
    .filter((r) => r.source === 'local-mine' && typeof r.id === 'string' && typeof r.body === 'string')
    .map((r) => ({ id: r.id!, source: 'local-mine' as const, category: String(r.category ?? 'Other'), body: r.body!.slice(0, 1000), authorDisplay: 'You', anonymous: r.anonymous !== false, createdAt: Number(r.createdAt) || 0, status: r.status === 'answered' ? 'answered' as const : 'open' as const, answeredAt: r.answeredAt ? Number(r.answeredAt) : null, answerNote: typeof r.answerNote === 'string' ? r.answerNote : null, prayedByMe: false, prayedCount: null, encouragements: [] }));
  const timeCapsule = arr<Partial<TimeCapsuleEntry>>(d.timeCapsule)
    .filter((c) => typeof c.uid === 'string' && typeof c.title === 'string' && typeof c.body === 'string' && c.body.trim() && typeof c.unlockAt === 'number')
    .map((c) => ({ uid: c.uid!, title: c.title!.slice(0, 200), body: c.body!.slice(0, 20000), scriptureRef: typeof c.scriptureRef === 'string' ? c.scriptureRef : null, unlockAt: Number(c.unlockAt), createdAt: Number(c.createdAt) || 0, openedAt: typeof c.openedAt === 'number' ? c.openedAt : null, openedEarly: c.openedEarly === true }));
  const multiDay = arr<Partial<MultiDayProgress>>(d.multiDay)
    .filter((m) => typeof m.topicId === 'string')
    .map((m) => ({ topicId: m.topicId!, startedAt: Number(m.startedAt) || 0, completedDays: arr<unknown>(m.completedDays).filter((x): x is number => typeof x === 'number'), lastActivityAt: Number(m.lastActivityAt) || 0 }));
  return { notes, reflections, daily, myPrayerRequests: mine, savedPrayers: strs(d.savedPrayers), savedPosts: strs(d.savedPosts), bible: { highlights: cleanHighlights((d.bible as { highlights?: unknown } | undefined)?.highlights), bookmarks: cleanBookmarks((d.bible as { bookmarks?: unknown } | undefined)?.bookmarks) }, pilgrimage: cleanPilgrimageState(d.pilgrimage), heart: cleanHeartState(d.heart), timeCapsule, multiDay };
}
