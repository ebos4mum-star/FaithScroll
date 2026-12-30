import type { SqlDb } from '../db/types';
import { newUid } from '../notes/snapshot';
import { DEMO_PRAYER_REQUESTS } from './demo';
import type { Encouragement, NewPrayerRequest, PrayerFilter, PrayerRequest, PrayerSource, PrayerWallService } from './contracts';

interface Row { id: string; source: PrayerSource; category: string; body: string; anonymous: number; status: 'open' | 'answered'; created_at: number; answered_at: number | null; answer_note: string | null }

/** Local, on-device implementation. Nothing is sent anywhere. */
export class LocalPrayerWall implements PrayerWallService {
  constructor(private readonly db: SqlDb, private readonly now: () => number = Date.now) {}

  async seedDemo(): Promise<void> {
    let offset = 0;
    for (const d of DEMO_PRAYER_REQUESTS) {
      offset += 1;
      await this.db.runAsync(
        `INSERT OR IGNORE INTO prayer_requests (id, source, category, body, anonymous, status, created_at, answered_at, answer_note) VALUES (?,?,?,?,?,?,?,?,?)`,
        [d.id, 'local-demo', d.category, d.body, 1, d.status, 1_700_000_000_000 - offset * 3_600_000, d.status === 'answered' ? 1_700_000_000_000 : null, d.answerNote ?? null],
      );
    }
  }

  async list(filter: PrayerFilter = 'all'): Promise<PrayerRequest[]> {
    const where = filter === 'open' ? "WHERE status='open'" : filter === 'answered' ? "WHERE status='answered'" : filter === 'mine' ? "WHERE source IN ('local-mine','saved-remote')" : '';
    const rows = await this.db.getAllAsync<Row>(`SELECT * FROM prayer_requests ${where} ORDER BY (source='local-mine') DESC, created_at DESC`);
    const prayed = new Set((await this.db.getAllAsync<{ request_id: string }>('SELECT request_id FROM prayer_prayed')).map((r) => r.request_id));
    const enc = await this.db.getAllAsync<{ id: string; request_id: string; body: string; created_at: number }>('SELECT * FROM prayer_encouragements ORDER BY created_at');
    return rows.map((r) => ({
      id: r.id, source: r.source, category: r.category, body: r.body,
      authorDisplay: r.source === 'local-mine' ? 'You' : r.source === 'saved-remote' ? 'Community member' : 'Anonymous',
      anonymous: !!r.anonymous, createdAt: r.created_at, status: r.status, answeredAt: r.answered_at, answerNote: r.answer_note,
      prayedByMe: prayed.has(r.id),
      prayedCount: null, // never fabricate counts; only a real shared backend may supply one
      encouragements: enc.filter((e) => e.request_id === r.id).map((e) => ({ id: e.id, requestId: e.request_id, body: e.body, createdAt: e.created_at, authorDisplay: 'You' })),
    }));
  }

  async create(input: NewPrayerRequest): Promise<PrayerRequest> {
    const body = input.body.trim();
    if (body.length < 3) throw new Error('Please write a little more.');
    if (body.length > 1000) throw new Error('Please keep requests under 1,000 characters.');
    const id = newUid();
    await this.db.runAsync('INSERT INTO prayer_requests (id, source, category, body, anonymous, status, created_at) VALUES (?,?,?,?,?,?,?)', [id, 'local-mine', input.category, body, input.anonymous ? 1 : 0, 'open', this.now()]);
    return (await this.list('mine')).find((r) => r.id === id)!;
  }

  async setPrayed(requestId: string, prayed: boolean): Promise<void> {
    if (prayed) await this.db.runAsync('INSERT OR IGNORE INTO prayer_prayed (request_id, at) VALUES (?,?)', [requestId, this.now()]);
    else await this.db.runAsync('DELETE FROM prayer_prayed WHERE request_id = ?', [requestId]);
  }

  async addEncouragement(requestId: string, body: string): Promise<Encouragement> {
    const text = body.trim();
    if (!text) throw new Error('Write a few words of encouragement first.');
    const e: Encouragement = { id: newUid(), requestId, body: text.slice(0, 500), createdAt: this.now(), authorDisplay: 'You' };
    await this.db.runAsync('INSERT INTO prayer_encouragements (id, request_id, body, created_at) VALUES (?,?,?,?)', [e.id, requestId, e.body, e.createdAt]);
    return e;
  }

  async markAnswered(requestId: string, note?: string): Promise<void> {
    const r = await this.db.getFirstAsync<{ source: PrayerSource }>('SELECT source FROM prayer_requests WHERE id = ?', [requestId]);
    if (!r || r.source !== 'local-mine') throw new Error('Only your own requests can be marked answered.');
    await this.db.runAsync("UPDATE prayer_requests SET status='answered', answered_at=?, answer_note=? WHERE id=?", [this.now(), note?.trim() || null, requestId]);
  }

  async remove(requestId: string): Promise<void> {
    const r = await this.db.getFirstAsync<{ source: PrayerSource }>('SELECT source FROM prayer_requests WHERE id = ?', [requestId]);
    if (!r || (r.source !== 'local-mine' && r.source !== 'saved-remote')) throw new Error('Only your own requests can be removed.');
    await this.db.execAsync('BEGIN');
    await this.db.runAsync('DELETE FROM prayer_requests WHERE id = ?', [requestId]);
    await this.db.runAsync('DELETE FROM prayer_encouragements WHERE request_id = ?', [requestId]);
    await this.db.runAsync('DELETE FROM prayer_prayed WHERE request_id = ?', [requestId]);
    await this.db.execAsync('COMMIT');
  }

  /** Keeps a private copy of a community request in your own prayer list. Never uploaded; ids are `r:<remote id>`. */
  async saveRemote(r: { id: string; category: string; body: string; status: 'open' | 'answered' }): Promise<void> {
    await this.db.runAsync('INSERT OR IGNORE INTO prayer_requests (id, source, category, body, anonymous, status, created_at) VALUES (?,?,?,?,?,?,?)', ['r:' + r.id, 'saved-remote', r.category, r.body.slice(0, 1000), 1, r.status, this.now()]);
  }
  async isSavedRemote(id: string): Promise<boolean> {
    return !!(await this.db.getFirstAsync('SELECT 1 AS x FROM prayer_requests WHERE id = ?', ['r:' + id]));
  }

  async myRequests(): Promise<PrayerRequest[]> {
    return this.list('mine');
  }
  async importMine(list: PrayerRequest[]): Promise<number> {
    let n = 0;
    for (const r of list.filter((x) => x.source === 'local-mine')) {
      const res = await this.db.runAsync('INSERT OR IGNORE INTO prayer_requests (id, source, category, body, anonymous, status, created_at, answered_at, answer_note) VALUES (?,?,?,?,?,?,?,?,?)', [r.id, 'local-mine', r.category, r.body, r.anonymous ? 1 : 0, r.status, r.createdAt, r.answeredAt, r.answerNote]);
      n += res.changes;
    }
    return n;
  }
}
