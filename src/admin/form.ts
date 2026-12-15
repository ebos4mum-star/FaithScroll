import type { Claim, ClaimBasis, LicensedPassage, ScriptureLink, ScriptureRef } from '../types';
import type { TriviaQuestion } from '../data/trivia';
import { parseRef } from '../scripture/ref';

/** Pure helpers behind the dashboard's structured editors (AD-01), so the owner never edits delimiter text. */
export type Trivia = Omit<TriviaQuestion, 'packId'>;

export const CLAIM_BASES: { id: ClaimBasis; label: string; help: string }[] = [
  { id: 'account', label: 'Account', help: 'What the Bible text itself says.' },
  { id: 'evidence', label: 'Evidence', help: 'Supported by archaeology or ancient sources.' },
  { id: 'tradition', label: 'Tradition', help: 'Held by church tradition, not independently verified.' },
  { id: 'disputed', label: 'Disputed', help: 'Scholars disagree. Never stated as fact.' },
  { id: 'application', label: 'Application', help: 'A spiritual application, not a historical claim.' },
];

export const emptyClaim = (): Claim => ({ basis: 'account', text: '' });
export const emptyScripture = (): ScriptureRef => ({ reference: '', summary: '' });
export const emptyLink = (): ScriptureLink => ({ reference: '', relation: 'direct' });
export const emptyPassage = (): LicensedPassage => ({ translation: 'World English Bible (WEB)', license: 'public-domain', attribution: '', text: '' });

export function emptyTrivia(existing: string[], prefix: string): Trivia {
  let n = existing.length + 1;
  while (existing.includes(`${prefix}-${n}`)) n++;
  return { id: `${prefix}-${n}`, question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '', reference: '' };
}

export const removeAt = <T,>(a: T[], i: number): T[] => a.filter((_, j) => j !== i);
export function moveItem<T>(a: T[], i: number, d: -1 | 1): T[] {
  const j = i + d;
  if (j < 0 || j >= a.length) return a;
  const c = a.slice(); [c[i], c[j]] = [c[j], c[i]]; return c;
}

/** Live hint for a reference field: the normalised reference, or why it is not valid. */
export function referenceHint(ref: string): { ok: boolean; text: string } {
  if (!ref.trim()) return { ok: false, text: 'Enter a reference such as Mark 1:21-28' };
  const p = parseRef(ref);
  return p ? { ok: true, text: 'Valid reference' } : { ok: false, text: 'Not a recognised book, chapter and verse' };
}

/** Drops blank rows before saving so half-typed lists never produce validation noise; keeps at least what the owner typed. */
export const cleanList = (a: string[]) => a.map((x) => x.trim()).filter(Boolean);
export function cleanTrivia(q: Trivia[]): Trivia[] {
  return q.filter((x) => x.question.trim() || x.options.some((o) => o.trim())).map((x) => {
    const kept = x.options.map((o, i) => ({ o: o.trim(), i })).filter((k) => k.o);
    const at = kept.findIndex((k) => k.i === x.correctIndex);
    // If the marked-correct option was left blank, fall back to the first remaining option instead of silently shifting.
    return { ...x, question: x.question.trim(), options: kept.map((k) => k.o), correctIndex: at >= 0 ? at : 0, explanation: x.explanation.trim(), reference: x.reference.trim() };
  });
}
