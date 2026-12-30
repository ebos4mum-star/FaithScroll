import { CommunityError, type CommunityErrorCode } from './types';

/** Mirrors public.content_risk() in supabase/migrations/0002_security.sql. Shared test vectors keep them identical. */
export function contentRisk(body: string): number {
  let score = 0;
  const links = (body.match(/(https?:\/\/|www\.)/gi) ?? []).length;
  score += 2 * Math.min(links, 3);
  if (/\+?[0-9][0-9 ().-]{8,}[0-9]/.test(body)) score += 2;
  if (/(gift ?card|crypto|bitcoin|western union|cash ?app|paypal\.me|venmo|wire transfer|send (me )?money|investment opportunit|forex|giveaway|whatsapp|telegram|dm me|click (the )?link|bank details)/i.test(body)) score += 3;
  if (/(.)\1{7,}/.test(body)) score += 2;
  if (body.length > 20 && body === body.toUpperCase() && /[A-Z]/.test(body)) score += 1;
  return score;
}

export const LIMITS = { request: { min: 3, max: 1000 }, comment: { min: 1, max: 1000 }, response: { min: 1, max: 500 }, testimony: { min: 1, max: 1000 }, bio: { max: 280 }, displayName: { min: 1, max: 60 } } as const;

/** Strips control/bidi-override characters, normalises whitespace, trims. */
export function cleanText(s: string): string {
  return s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F‪-‮⁦-⁩]/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

export interface Checked { ok: boolean; text: string; message?: string; willBeReviewed: boolean }
/** Client-side pre-check. The database repeats every rule; this only gives the user fast, friendly feedback. */
export function checkText(kind: 'request' | 'comment' | 'response' | 'testimony', raw: string): Checked {
  const text = cleanText(raw);
  const lim = LIMITS[kind];
  if (text.length < lim.min) return { ok: false, text, message: 'Please write a little more.', willBeReviewed: false };
  if (text.length > lim.max) return { ok: false, text, message: `Please keep this under ${lim.max} characters.`, willBeReviewed: false };
  const risk = contentRisk(text);
  if (risk >= 5) return { ok: false, text, message: 'This looks like spam or a solicitation, so it can’t be posted. Please remove links, contact details or requests for money.', willBeReviewed: false };
  return { ok: true, text, willBeReviewed: risk >= 2 };
}

const HANDLE = /^[a-z0-9_]{3,24}$/;
export function checkHandle(h: string): string | null {
  return HANDLE.test(h) ? null : 'Use 3–24 lowercase letters, numbers or underscores.';
}
/** Mirrors the server's reserved-name check in public.guard_profile() (supabase/migrations/0013). Null input
    means "go back to Anonymous" and is always allowed. */
const RESERVED_NAME = /^((faithscroll|admin|administrator|moderator)[0-9_]*|mod|support|staff|official|system|root|help|security)$/;
export function checkNickname(n: string | null): string | null {
  if (n === null) return null;
  const t = cleanText(n);
  if (t.length < 1 || t.length > 24) return 'Use 1–24 characters, or leave it blank to stay Anonymous.';
  if (RESERVED_NAME.test(t.toLowerCase())) return 'That name is reserved. Please choose another.';
  if (contentRisk(t) >= 2) return 'Please choose a different name.';
  return null;
}
const REF = /^([1-3] )?[A-Za-z][A-Za-z ]+ [0-9]+(:[0-9]+([-–][0-9]+)?)?$/;
export const isScriptureRef = (r: string) => REF.test(r.trim());

/** Only https links to real hostnames may be opened or stored (no javascript:, data:, http, credentials, IPs, localhost). */
export function safeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (u.protocol !== 'https:' || u.username || u.password) return null;
  const h = u.hostname.toLowerCase();
  if (!h.includes('.') || h === 'localhost' || /^[0-9.]+$/.test(h) || h.startsWith('[') || h.endsWith('.local') || h.endsWith('.internal')) return null;
  return u.toString();
}

/** Token bucket per action so a stuck button or script cannot hammer the backend. */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(private readonly rules: Record<string, { max: number; perMs: number }>, private readonly now: () => number = Date.now) {}
  /** Returns ms to wait (0 = allowed, and the attempt is recorded). */
  take(action: string): number {
    const r = this.rules[action];
    if (!r) return 0;
    const t = this.now();
    const list = (this.hits.get(action) ?? []).filter((x) => t - x < r.perMs);
    if (list.length >= r.max) { this.hits.set(action, list); return r.perMs - (t - list[0]); }
    list.push(t); this.hits.set(action, list);
    return 0;
  }
}
export const CLIENT_LIMITS = { comment: { max: 5, perMs: 60_000 }, request: { max: 2, perMs: 3_600_000 }, response: { max: 10, perMs: 3_600_000 }, like: { max: 30, perMs: 60_000 }, pray: { max: 30, perMs: 60_000 }, report: { max: 10, perMs: 3_600_000 }, follow: { max: 30, perMs: 60_000 } };

const MESSAGES: [RegExp, CommunityErrorCode, string][] = [
  [/rate_limited/, 'rate_limited', 'You’re doing that a little too quickly. Please wait a moment and try again.'],
  [/rejected_spam/, 'rejected_spam', 'This looks like spam or a solicitation, so it can’t be posted.'],
  [/duplicate/, 'duplicate', 'You already posted this recently.'],
  [/reserved_handle/, 'invalid', 'That name is reserved. Please choose another handle.'],
  [/restricted/, 'restricted', 'Your account is currently restricted from posting.'],
  [/profile_required/, 'profile_required', 'Please finish setting up your profile first.'],
  [/guidelines_required/, 'guidelines_required', 'Please accept the community guidelines first.'],
  [/not_authenticated|JWT|invalid_grant/i, 'not_authenticated', 'Please sign in to do that.'],
  [/blocked/, 'blocked', 'That isn’t available.'],
  [/not_found|PGRST116/, 'not_found', 'That is no longer available.'],
  [/forbidden|row-level security|permission denied/i, 'forbidden', 'You can’t do that.'],
  [/duplicate key|unique/i, 'duplicate', 'Already done.'],
  [/fetch|network|timeout/i, 'network', 'Can’t reach the community right now. Your private content is unaffected.'],
];
export function toCommunityError(e: unknown): CommunityError {
  if (e instanceof CommunityError) return e;
  const raw = String((e as { message?: string })?.message ?? e);
  for (const [re, code, msg] of MESSAGES) if (re.test(raw)) return new CommunityError(code, msg);
  return new CommunityError('unknown', 'Something went wrong. Please try again.');
}
