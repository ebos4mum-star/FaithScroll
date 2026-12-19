/**
 * Prayer Wall data contracts. The UI depends only on these, so the local implementation can later be
 * replaced by a shared backend without changing screens.
 *
 * HONESTY RULES (enforced by tests):
 *  - `source: 'local-demo'` rows are fictional samples and are always labelled.
 *  - `prayedCount` is `null` unless the request is `source: 'shared'` (real community data). Local and demo
 *    requests never show counts; they only show whether *you* prayed.
 */
export type PrayerSource = 'local-demo' | 'local-mine' | 'saved-remote' | 'shared';
export type PrayerStatus = 'open' | 'answered';
export const PRAYER_CATEGORIES = ['Healing', 'Family', 'Guidance', 'Grief', 'Peace', 'Gratitude', 'Other'] as const;
export type PrayerCategory = (typeof PRAYER_CATEGORIES)[number];

export interface Encouragement {
  id: string;
  requestId: string;
  body: string;
  createdAt: number;
  /** Always "You" for locally written encouragement. */
  authorDisplay: string;
}

export interface PrayerRequest {
  id: string;
  source: PrayerSource;
  category: string;
  body: string;
  /** What other people would see: "Anonymous" or a display name. Local own requests show "You". */
  authorDisplay: string;
  anonymous: boolean;
  createdAt: number;
  status: PrayerStatus;
  answeredAt: number | null;
  answerNote: string | null;
  prayedByMe: boolean;
  /** Real community count; null for local/demo data. */
  prayedCount: number | null;
  encouragements: Encouragement[];
}

export interface NewPrayerRequest {
  body: string;
  category: string;
  anonymous: boolean;
}

export type PrayerFilter = 'all' | 'open' | 'answered' | 'mine';

export interface PrayerWallService {
  list(filter?: PrayerFilter): Promise<PrayerRequest[]>;
  create(input: NewPrayerRequest): Promise<PrayerRequest>;
  /** "I prayed for you". Idempotent toggle. */
  setPrayed(requestId: string, prayed: boolean): Promise<void>;
  addEncouragement(requestId: string, body: string): Promise<Encouragement>;
  /** Only the author may mark their own request answered. */
  markAnswered(requestId: string, note?: string): Promise<void>;
  remove(requestId: string): Promise<void>;
}

/** The label that must accompany any non-shared request in the UI. */
export function sourceLabel(s: PrayerSource): string | null {
  return s === 'local-demo' ? 'Sample · demonstration only' : s === 'local-mine' ? 'Only on this device · not shared' : s === 'saved-remote' ? 'Saved copy on this device · private' : null;
}
