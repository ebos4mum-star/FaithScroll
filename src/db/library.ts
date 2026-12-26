import type { SqlDb } from './types';
import { newUid } from '../notes/snapshot';

export interface ViewRecord { postId: string; firstViewedAt: number; lastViewedAt: number; viewCount: number; totalMs: number; confirmedMs: number }
export interface ReflectionRecord { uid: string; kind: 'daily' | 'free'; refDate: string | null; packId: string | null; prompt: string; body: string; createdAt: number; updatedAt: number }
export interface DayProgress { date: string; packId: string; steps: Record<string, boolean>; startedAt: number; completedAt: number | null }
/** Spiritual Time Capsule (docs/32 Phase 7): a private letter to your future self, sealed until unlockAt. openedAt
 * is set only once, the first time it is actually opened -- either naturally (on or after unlockAt) or, since
 * Round 3, through the user's own explicit early-open action (see `openCapsuleEarly`), never silently. */
export interface TimeCapsuleEntry { uid: string; title: string; body: string; scriptureRef: string | null; unlockAt: number; createdAt: number; openedAt: number | null; openedEarly: boolean }
/** Optional multi-day spiritual experience progress for a For Your Heart topic (Round 3). A "day" is just one of
 * that topic's own cardsForTopic() cards in sequence -- no separate content, only progress over what already
 * exists. `completedDays` holds 0-based day indices; self-paced, never date-gated. */
export interface MultiDayProgress { topicId: string; startedAt: number; completedDays: number[]; lastActivityAt: number }

/** Local-only personal library data: viewing history, trivia, saved prayers, reflections, Daily Faith progress. */
export class LibraryStore {
  constructor(private readonly db: SqlDb) {}

  // ---- Viewing history (never leaves the device) ----
  async recordView(postId: string, now: number, dwellMs = 0): Promise<void> {
    await this.db.runAsync(
      `INSERT INTO view_history (post_id, first_viewed_at, last_viewed_at, view_count, total_ms) VALUES (?,?,?,1,?)
       ON CONFLICT(post_id) DO UPDATE SET last_viewed_at=excluded.last_viewed_at, view_count=view_count+1, total_ms=total_ms+excluded.total_ms`,
      [postId, now, now, Math.max(0, Math.round(dwellMs))],
    );
  }
  async addDwell(postId: string, ms: number): Promise<void> {
    if (ms > 0) await this.db.runAsync('UPDATE view_history SET total_ms = total_ms + ? WHERE post_id = ?', [Math.round(ms), postId]);
  }
  /** Only call with dwell time earned while the provider's own player confirmed a genuine playback status (not idle/loading/error/unavailable) -- this is what "Watched" is based on, never mere screen-dwell time. */
  async addConfirmedDwell(postId: string, ms: number): Promise<void> {
    if (ms > 0) await this.db.runAsync('UPDATE view_history SET confirmed_ms = confirmed_ms + ? WHERE post_id = ?', [Math.round(ms), postId]);
  }
  async viewStats(): Promise<Record<string, ViewRecord>> {
    const rows = await this.db.getAllAsync<{ post_id: string; first_viewed_at: number; last_viewed_at: number; view_count: number; total_ms: number; confirmed_ms: number }>('SELECT * FROM view_history');
    return Object.fromEntries(rows.map((r) => [r.post_id, { postId: r.post_id, firstViewedAt: r.first_viewed_at, lastViewedAt: r.last_viewed_at, viewCount: r.view_count, totalMs: r.total_ms, confirmedMs: r.confirmed_ms }]));
  }
  async listHistory(limit = 100): Promise<ViewRecord[]> {
    return Object.values(await this.viewStats()).sort((a, b) => b.lastViewedAt - a.lastViewedAt).slice(0, limit);
  }
  async clearHistory(): Promise<void> {
    await this.db.execAsync('DELETE FROM view_history');
  }

  // ---- Trivia (no points or streaks) ----
  async recordTrivia(questionId: string, chosen: number, correct: boolean, now = Date.now()): Promise<void> {
    await this.db.runAsync('INSERT OR REPLACE INTO trivia_answers (question_id, chosen, correct, answered_at) VALUES (?,?,?,?)', [questionId, chosen, correct ? 1 : 0, now]);
  }
  async triviaAnswers(): Promise<Record<string, { chosen: number; correct: boolean; answeredAt: number }>> {
    const rows = await this.db.getAllAsync<{ question_id: string; chosen: number; correct: number; answered_at: number }>('SELECT * FROM trivia_answers');
    return Object.fromEntries(rows.map((r) => [r.question_id, { chosen: r.chosen, correct: !!r.correct, answeredAt: r.answered_at }]));
  }

  // ---- Saved prayers ----
  async savePrayer(packId: string, now = Date.now()): Promise<void> {
    await this.db.runAsync('INSERT OR IGNORE INTO saved_prayers (pack_id, saved_at) VALUES (?,?)', [packId, now]);
  }
  async unsavePrayer(packId: string): Promise<void> {
    await this.db.runAsync('DELETE FROM saved_prayers WHERE pack_id = ?', [packId]);
  }
  async savedPrayers(): Promise<{ packId: string; savedAt: number }[]> {
    const rows = await this.db.getAllAsync<{ pack_id: string; saved_at: number }>('SELECT * FROM saved_prayers ORDER BY saved_at DESC');
    return rows.map((r) => ({ packId: r.pack_id, savedAt: r.saved_at }));
  }

  // ---- Personal reflections ----
  async createReflection(input: { kind: 'daily' | 'free'; refDate?: string | null; packId?: string | null; prompt: string; body: string }, now = Date.now()): Promise<ReflectionRecord> {
    const body = input.body.trim();
    if (!body) throw new Error('A reflection cannot be empty.');
    const rec: ReflectionRecord = { uid: newUid(), kind: input.kind, refDate: input.refDate ?? null, packId: input.packId ?? null, prompt: input.prompt, body, createdAt: now, updatedAt: now };
    await this.insertReflection(rec);
    return rec;
  }
  private async insertReflection(r: ReflectionRecord): Promise<void> {
    await this.db.runAsync('INSERT INTO reflections (uid, kind, ref_date, pack_id, prompt, body, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?)', [r.uid, r.kind, r.refDate, r.packId, r.prompt, r.body, r.createdAt, r.updatedAt]);
  }
  async updateReflection(uid: string, body: string, now = Date.now()): Promise<void> {
    if (!body.trim()) throw new Error('A reflection cannot be empty.');
    await this.db.runAsync('UPDATE reflections SET body = ?, updated_at = ? WHERE uid = ?', [body.trim(), now, uid]);
  }
  async deleteReflection(uid: string): Promise<void> {
    await this.db.runAsync('DELETE FROM reflections WHERE uid = ?', [uid]);
  }
  async listReflections(): Promise<ReflectionRecord[]> {
    const rows = await this.db.getAllAsync<{ uid: string; kind: 'daily' | 'free'; ref_date: string | null; pack_id: string | null; prompt: string; body: string; created_at: number; updated_at: number }>('SELECT * FROM reflections ORDER BY updated_at DESC, id DESC');
    return rows.map((r) => ({ uid: r.uid, kind: r.kind, refDate: r.ref_date, packId: r.pack_id, prompt: r.prompt, body: r.body, createdAt: r.created_at, updatedAt: r.updated_at }));
  }
  /** Merge by uid; the newer copy wins. */
  async importReflections(list: ReflectionRecord[]): Promise<number> {
    let n = 0;
    for (const r of list) {
      const cur = await this.db.getFirstAsync<{ updated_at: number }>('SELECT updated_at FROM reflections WHERE uid = ?', [r.uid]);
      if (!cur) { await this.insertReflection(r); n++; }
      else if (r.updatedAt > cur.updated_at) { await this.db.runAsync('UPDATE reflections SET body=?, updated_at=? WHERE uid=?', [r.body, r.updatedAt, r.uid]); n++; }
    }
    return n;
  }

  // ---- Daily Faith progress ----
  async getDay(date: string): Promise<DayProgress | null> {
    const r = await this.db.getFirstAsync<{ date: string; pack_id: string; steps_json: string; started_at: number; completed_at: number | null }>('SELECT * FROM daily_progress WHERE date = ?', [date]);
    return r ? toDay(r) : null;
  }
  async startDay(date: string, packId: string, now = Date.now()): Promise<DayProgress> {
    await this.db.runAsync('INSERT OR IGNORE INTO daily_progress (date, pack_id, steps_json, started_at) VALUES (?,?,?,?)', [date, packId, '{}', now]);
    return (await this.getDay(date))!;
  }
  async setStep(date: string, step: string, done: boolean): Promise<DayProgress | null> {
    const d = await this.getDay(date);
    if (!d) return null;
    const steps = { ...d.steps, [step]: done };
    await this.db.runAsync('UPDATE daily_progress SET steps_json = ? WHERE date = ?', [JSON.stringify(steps), date]);
    return { ...d, steps };
  }
  async completeDay(date: string, now = Date.now()): Promise<void> {
    await this.db.runAsync('UPDATE daily_progress SET completed_at = coalesce(completed_at, ?) WHERE date = ?', [now, date]);
  }
  async listDays(limit = 60): Promise<DayProgress[]> {
    const rows = await this.db.getAllAsync<{ date: string; pack_id: string; steps_json: string; started_at: number; completed_at: number | null }>('SELECT * FROM daily_progress ORDER BY date DESC LIMIT ?', [limit]);
    return rows.map(toDay);
  }
  async importDays(list: DayProgress[]): Promise<number> {
    let n = 0;
    for (const d of list) {
      const cur = await this.getDay(d.date);
      if (!cur) { await this.db.runAsync('INSERT INTO daily_progress (date, pack_id, steps_json, started_at, completed_at) VALUES (?,?,?,?,?)', [d.date, d.packId, JSON.stringify(d.steps), d.startedAt, d.completedAt]); n++; }
      else if (d.completedAt && !cur.completedAt) { await this.db.runAsync('UPDATE daily_progress SET completed_at=?, steps_json=? WHERE date=?', [d.completedAt, JSON.stringify(d.steps), d.date]); n++; }
    }
    return n;
  }

  // ---- Spiritual Time Capsule (free, on-device only; reuses this same db/library, no new storage layer) ----
  async createCapsule(input: { title: string; body: string; scriptureRef?: string | null; unlockAt: number }, now = Date.now()): Promise<TimeCapsuleEntry> {
    const title = input.title.trim();
    const body = input.body.trim();
    if (!title) throw new Error('Give your time capsule a title.');
    if (!body) throw new Error('A time capsule cannot be empty.');
    if (!(input.unlockAt > now)) throw new Error('Choose an unlock date in the future.');
    const rec: TimeCapsuleEntry = { uid: newUid(), title, body, scriptureRef: input.scriptureRef ?? null, unlockAt: input.unlockAt, createdAt: now, openedAt: null, openedEarly: false };
    await this.insertCapsule(rec);
    return rec;
  }
  private async insertCapsule(r: TimeCapsuleEntry): Promise<void> {
    await this.db.runAsync('INSERT INTO time_capsule_entries (uid, title, body, scripture_ref, unlock_at, created_at, opened_at, opened_early) VALUES (?,?,?,?,?,?,?,?)', [r.uid, r.title, r.body, r.scriptureRef, r.unlockAt, r.createdAt, r.openedAt, r.openedEarly ? 1 : 0]);
  }
  async listCapsules(): Promise<TimeCapsuleEntry[]> {
    const rows = await this.db.getAllAsync<{ uid: string; title: string; body: string; scripture_ref: string | null; unlock_at: number; created_at: number; opened_at: number | null; opened_early: number }>('SELECT * FROM time_capsule_entries ORDER BY unlock_at ASC');
    return rows.map(toCapsule);
  }
  /** Marks a capsule opened -- only takes effect once its unlock date has actually passed, and only the first time (coalesce), so it can never be opened early or re-dated by replaying the call. */
  async openCapsule(uid: string, now = Date.now()): Promise<void> {
    await this.db.runAsync('UPDATE time_capsule_entries SET opened_at = coalesce(opened_at, ?) WHERE uid = ? AND unlock_at <= ?', [now, uid, now]);
  }
  /**
   * Explicit, user-initiated early opening (Round 3 -- the owner's own "add early opening... with a
   * confirmation dialog" instruction; the UI confirmation itself lives in `src/capsule/CapsuleScreens.tsx`,
   * never here, so this method has no dialog of its own to bypass). Unlike `openCapsule`, this does not
   * check `unlock_at` at all -- that is the entire point -- but it is still `coalesce`d against any existing
   * `opened_at`, so replaying this call on an already-opened capsule is a safe no-op, and `opened_early` is
   * only ever set to 1 by this path, never by the normal on-time `openCapsule`, so a capsule's own history
   * (opened on time vs. opened early) is preserved honestly rather than collapsed into one "opened" bit.
   */
  async openCapsuleEarly(uid: string, now = Date.now()): Promise<void> {
    await this.db.runAsync('UPDATE time_capsule_entries SET opened_at = coalesce(opened_at, ?), opened_early = CASE WHEN opened_at IS NULL THEN 1 ELSE opened_early END WHERE uid = ?', [now, uid]);
  }
  async deleteCapsule(uid: string): Promise<void> {
    await this.db.runAsync('DELETE FROM time_capsule_entries WHERE uid = ?', [uid]);
  }
  /** Merge by uid; a restored capsule never overwrites a local one that already exists. */
  async importCapsules(list: TimeCapsuleEntry[]): Promise<number> {
    let n = 0;
    for (const r of list) {
      const cur = await this.db.getFirstAsync<{ uid: string }>('SELECT uid FROM time_capsule_entries WHERE uid = ?', [r.uid]);
      if (!cur) { await this.insertCapsule(r); n++; }
    }
    return n;
  }

  // ---- Multi-day spiritual experiences (For Your Heart, Round 3; free, on-device only) ----
  async getMultiDay(topicId: string): Promise<MultiDayProgress | null> {
    const r = await this.db.getFirstAsync<{ topic_id: string; started_at: number; completed_days_json: string; last_activity_at: number }>('SELECT * FROM heart_multiday_progress WHERE topic_id = ?', [topicId]);
    return r ? toMultiDay(r) : null;
  }
  async startMultiDay(topicId: string, now = Date.now()): Promise<MultiDayProgress> {
    await this.db.runAsync('INSERT OR IGNORE INTO heart_multiday_progress (topic_id, started_at, completed_days_json, last_activity_at) VALUES (?,?,?,?)', [topicId, now, '[]', now]);
    return (await this.getMultiDay(topicId))!;
  }
  /** Marks one day complete (0-based index), creating the progress row if this is the first day started. Replay-safe: completing the same day twice just dedupes. */
  async completeMultiDayDay(topicId: string, dayIndex: number, now = Date.now()): Promise<MultiDayProgress> {
    const existing = (await this.getMultiDay(topicId)) ?? (await this.startMultiDay(topicId, now));
    const days = [...new Set([...existing.completedDays, dayIndex])].sort((a, b) => a - b);
    await this.db.runAsync('UPDATE heart_multiday_progress SET completed_days_json = ?, last_activity_at = ? WHERE topic_id = ?', [JSON.stringify(days), now, topicId]);
    return { ...existing, completedDays: days, lastActivityAt: now };
  }
  async resetMultiDay(topicId: string): Promise<void> {
    await this.db.runAsync('DELETE FROM heart_multiday_progress WHERE topic_id = ?', [topicId]);
  }
  async listMultiDay(): Promise<MultiDayProgress[]> {
    const rows = await this.db.getAllAsync<{ topic_id: string; started_at: number; completed_days_json: string; last_activity_at: number }>('SELECT * FROM heart_multiday_progress');
    return rows.map(toMultiDay);
  }
  /** Merge by topicId: an incoming row only ever extends a local one's completed days, never replaces or shrinks it. */
  async importMultiDay(list: MultiDayProgress[]): Promise<number> {
    let n = 0;
    for (const m of list) {
      const cur = await this.getMultiDay(m.topicId);
      if (!cur) { await this.db.runAsync('INSERT INTO heart_multiday_progress (topic_id, started_at, completed_days_json, last_activity_at) VALUES (?,?,?,?)', [m.topicId, m.startedAt, JSON.stringify(m.completedDays), m.lastActivityAt]); n++; }
      else {
        const merged = [...new Set([...cur.completedDays, ...m.completedDays])].sort((a, b) => a - b);
        if (merged.length !== cur.completedDays.length) { await this.db.runAsync('UPDATE heart_multiday_progress SET completed_days_json = ?, last_activity_at = ? WHERE topic_id = ?', [JSON.stringify(merged), Math.max(cur.lastActivityAt, m.lastActivityAt), m.topicId]); n++; }
      }
    }
    return n;
  }
}

function toCapsule(r: { uid: string; title: string; body: string; scripture_ref: string | null; unlock_at: number; created_at: number; opened_at: number | null; opened_early: number }): TimeCapsuleEntry {
  return { uid: r.uid, title: r.title, body: r.body, scriptureRef: r.scripture_ref, unlockAt: r.unlock_at, createdAt: r.created_at, openedAt: r.opened_at, openedEarly: !!r.opened_early };
}
function toMultiDay(r: { topic_id: string; started_at: number; completed_days_json: string; last_activity_at: number }): MultiDayProgress {
  return { topicId: r.topic_id, startedAt: r.started_at, completedDays: JSON.parse(r.completed_days_json), lastActivityAt: r.last_activity_at };
}

function toDay(r: { date: string; pack_id: string; steps_json: string; started_at: number; completed_at: number | null }): DayProgress {
  let steps: Record<string, boolean> = {};
  try { steps = JSON.parse(r.steps_json); } catch { /* keep empty */ }
  return { date: r.date, packId: r.pack_id, steps, startedAt: r.started_at, completedAt: r.completed_at };
}
