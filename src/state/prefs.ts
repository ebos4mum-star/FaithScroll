import type { Repository } from '../db/repository';

export interface Prefs { interests: string[]; language: string; triviaEnabled: boolean; reminder: string | null; heartReminder: string | null; remindersMigrated: boolean; onboarded: boolean; appearance: Appearance; notInterested: string[]; following: string[]; notifIntroSeen: boolean }
export type Appearance = 'system' | 'light' | 'dark';
export const DEFAULT_PREFS: Prefs = { interests: [], language: 'en', triviaEnabled: true, reminder: null, heartReminder: null, remindersMigrated: false, onboarded: false, appearance: 'system', notInterested: [], following: [], notifIntroSeen: false };
/** Languages the content exists in. Only English ships today; the picker exists so the data model is ready. */
export const LANGUAGES: { code: string; label: string; available: boolean }[] = [
  { code: 'en', label: 'English', available: true },
  { code: 'es', label: 'Español (coming later)', available: false },
  { code: 'pt', label: 'Português (coming later)', available: false },
  { code: 'fr', label: 'Français (coming later)', available: false },
];

export async function loadPrefs(repo: Repository): Promise<Prefs> {
  const [i, l, t, r, hr, rm, o, ap, ni, fo, nis] = await Promise.all(['interests', 'language', 'trivia', 'reminder', 'heartReminder', 'remindersMigrated', 'onboarded', 'appearance', 'notInterested', 'following', 'notifIntroSeen'].map((k) => repo.getPref(`p2.${k}`)));
  const list = (raw: string | null): string[] => { try { const v = JSON.parse(raw ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; } };
  const interests = list(i);
  return { interests, language: l || 'en', triviaEnabled: t !== '0', reminder: r || null, heartReminder: hr || null, remindersMigrated: rm === '1', onboarded: o === '1', appearance: ap === 'light' || ap === 'dark' ? ap : 'system', notInterested: list(ni), following: list(fo), notifIntroSeen: nis === '1' };
}
export async function savePrefs(repo: Repository, patch: Partial<Prefs>): Promise<void> {
  const w = (k: string, v: string) => repo.setPref(`p2.${k}`, v);
  if (patch.interests) await w('interests', JSON.stringify(patch.interests));
  if (patch.language) await w('language', patch.language);
  if (patch.triviaEnabled !== undefined) await w('trivia', patch.triviaEnabled ? '1' : '0');
  if (patch.reminder !== undefined) await w('reminder', patch.reminder ?? '');
  if (patch.heartReminder !== undefined) await w('heartReminder', patch.heartReminder ?? '');
  if (patch.remindersMigrated !== undefined) await w('remindersMigrated', patch.remindersMigrated ? '1' : '0');
  if (patch.notInterested) await w('notInterested', JSON.stringify(patch.notInterested));
  if (patch.following) await w('following', JSON.stringify(patch.following));
  if (patch.appearance) await w('appearance', patch.appearance);
  if (patch.onboarded !== undefined) await w('onboarded', patch.onboarded ? '1' : '0');
  if (patch.notifIntroSeen !== undefined) await w('notifIntroSeen', patch.notifIntroSeen ? '1' : '0');
}
/** Interest choices come from the catalog's own categories and topics. */
export function interestOptions(posts: { pack: { category: string; topics: string[] } }[]): string[] {
  const s = new Set<string>();
  posts.forEach((p) => { s.add(p.pack.category); p.pack.topics.forEach((t) => s.add(t)); });
  return [...s].sort();
}
