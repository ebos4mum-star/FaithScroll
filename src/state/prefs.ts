import type { Repository } from '../db/repository';

export interface Prefs { interests: string[]; language: string; triviaEnabled: boolean; reminder: string | null; onboarded: boolean; appearance: Appearance }
export type Appearance = 'system' | 'light' | 'dark';
export const DEFAULT_PREFS: Prefs = { interests: [], language: 'en', triviaEnabled: true, reminder: null, onboarded: false, appearance: 'system' };
/** Languages the content exists in. Only English ships today; the picker exists so the data model is ready. */
export const LANGUAGES: { code: string; label: string; available: boolean }[] = [
  { code: 'en', label: 'English', available: true },
  { code: 'es', label: 'Español (coming later)', available: false },
  { code: 'pt', label: 'Português (coming later)', available: false },
  { code: 'fr', label: 'Français (coming later)', available: false },
];

export async function loadPrefs(repo: Repository): Promise<Prefs> {
  const [i, l, t, r, o, ap] = await Promise.all(['interests', 'language', 'trivia', 'reminder', 'onboarded', 'appearance'].map((k) => repo.getPref(`p2.${k}`)));
  let interests: string[] = [];
  try { const v = JSON.parse(i ?? '[]'); if (Array.isArray(v)) interests = v.filter((x) => typeof x === 'string'); } catch { /* defaults */ }
  return { interests, language: l || 'en', triviaEnabled: t !== '0', reminder: r || null, onboarded: o === '1', appearance: ap === 'light' || ap === 'dark' ? ap : 'system' };
}
export async function savePrefs(repo: Repository, patch: Partial<Prefs>): Promise<void> {
  const w = (k: string, v: string) => repo.setPref(`p2.${k}`, v);
  if (patch.interests) await w('interests', JSON.stringify(patch.interests));
  if (patch.language) await w('language', patch.language);
  if (patch.triviaEnabled !== undefined) await w('trivia', patch.triviaEnabled ? '1' : '0');
  if (patch.reminder !== undefined) await w('reminder', patch.reminder ?? '');
  if (patch.appearance) await w('appearance', patch.appearance);
  if (patch.onboarded !== undefined) await w('onboarded', patch.onboarded ? '1' : '0');
}
/** Interest choices come from the catalog's own categories and topics. */
export function interestOptions(posts: { pack: { category: string; topics: string[] } }[]): string[] {
  const s = new Set<string>();
  posts.forEach((p) => { s.add(p.pack.category); p.pack.topics.forEach((t) => s.add(t)); });
  return [...s].sort();
}
