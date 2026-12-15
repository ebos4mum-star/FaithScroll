import type { LocationPack, Post, ProviderId } from '../types';
import type { TriviaQuestion } from '../data/trivia';
import { parseMediaUrl } from '../media/registry';

/** One owner-supplied item. See docs/10-content-workflow.md. */
export type OwnerStatus = 'draft' | 'review' | 'ready' | 'unpublished';
export const OWNER_STATUSES: OwnerStatus[] = ['draft', 'review', 'ready', 'unpublished'];
export interface OwnerEntry {
  id: string;
  /** draft → review → ready (published) → unpublished. Only `ready` entries reach the app. */
  status: OwnerStatus;
  url: string;
  title: string;
  creator: { name: string; profileUrl?: string };
  /** The owner attests they have reviewed the provider's embed terms and have any permission needed. Required for `ready`. */
  ownerConfirmedEmbedRights?: boolean;
  /** Reuse an existing pack by id (location packs in src/data/locations.ts or `newPacks` below)… */
  pack?: string;
  /** …or define a new one inline. */
  newPack?: Partial<LocationPack> & { id?: string };
  notes?: string;
  /** Optional Bible trivia questions that go live with this entry. `packId` is filled from the entry's pack. */
  trivia?: Omit<TriviaQuestion, 'packId'>[];
}
export interface OwnerFile { version: 1; entries: OwnerEntry[] }

export interface Issue { entryId: string; level: 'error' | 'warning'; message: string }
export const PLATFORM: Record<ProviderId, string> = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook' };
const SLUG = /^[a-z0-9][a-z0-9-]{1,60}$/;
const REF = /^(?:[1-3]\s)?[A-Za-z][A-Za-z ]+\s\d+(?::\d+(?:[-–]\d+)?)?(?:[-–]\d+)?$/;
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function validatePack(p: NonNullable<OwnerEntry['newPack']>, id: string, out: Issue[]) {
  const err = (m: string) => out.push({ entryId: id, level: 'error', message: `newPack: ${m}` });
  if (!p.id || !SLUG.test(p.id)) err('id must be a lowercase slug');
  for (const k of ['name', 'region', 'modernSetting', 'category', 'spiritual', 'prayer'] as const) if (!p[k] || !String(p[k]).trim()) err(`${k} is required`);
  if (!p.story || p.story.length < 2 || words(p.story.join(' ')) < 100) err('story needs at least 2 paragraphs and ~100 words (original wording, not copied from the video or any translation)');
  for (const list of ['heritage', 'historicalContext'] as const) {
    const c = p[list];
    if (!c || !c.length) err(`${list} needs at least one claim`);
    c?.forEach((x, i) => {
      if (!['account', 'tradition', 'evidence'].includes(x.basis)) err(`${list}[${i}].basis must be account, tradition or evidence`);
      if (!x.text?.trim()) err(`${list}[${i}].text is empty`);
    });
  }
  if (!p.application?.length) err('application needs at least one "living it today" item');
  if (!p.topics?.length) err('topics needs at least one entry');
  if (!p.characters) err('characters is required (use [] if none)');
  if (!p.miracles) err('miracles is required (use [] if none)');
  if (!p.events) err('events is required (use [] if none)');
  if (!p.scripture?.length) err('scripture needs at least one reference');
  p.scripture?.forEach((s, i) => { if (!REF.test(s.reference ?? '')) err(`scripture[${i}].reference "${s.reference}" is not like "Mark 1:21-28"`); if (!s.summary?.trim()) err(`scripture[${i}].summary is empty (write a paraphrase)`); });
  if (p.prayer && words(p.prayer) < 30) err('prayer should be at least ~30 words');
  if (!p.prayerAnchors || p.prayerAnchors.length < 2) err('prayerAnchors needs at least 2 phrases that appear in the prayer');
  else p.prayerAnchors.forEach((a) => { if (!p.prayer?.toLowerCase().includes(a.toLowerCase())) err(`prayer anchor "${a}" does not appear in the prayer`); });
  if (!p.reflectionQuestions?.length) err('reflectionQuestions needs at least one question');
}

function validateTrivia(e: OwnerEntry, out: Issue[]) {
  const err = (m: string) => out.push({ entryId: e.id, level: 'error', message: `trivia: ${m}` });
  const seen = new Set<string>();
  (e.trivia ?? []).forEach((q, i) => {
    if (!q.id || !SLUG.test(q.id)) err(`[${i}] id must be a lowercase slug`);
    else if (seen.has(q.id)) err(`[${i}] duplicate id ${q.id}`);
    seen.add(q.id);
    if (!q.question?.trim()) err(`[${i}] question is empty`);
    if (!Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options).size !== 4 || q.options.some((o) => !o?.trim())) err(`[${i}] needs exactly 4 distinct, non-empty options (the app rejects anything else)`);
    else if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= q.options.length) err(`[${i}] correctIndex is out of range`);
    if (!q.explanation?.trim() || q.explanation.trim().length < 20) err(`[${i}] explanation is required (at least 20 characters; answers always teach)`);
    if (!REF.test(q.reference ?? '')) err(`[${i}] reference "${q.reference}" is not like "John 6:8-9"`);
  });
}

/** Pure validation. Draft entries only need an id; ready entries must be complete. Never touches the network. */
export function validateOwnerFile(file: OwnerFile, catalogPackIds: string[], catalogPostIds: string[]): { issues: Issue[]; ready: OwnerEntry[] } {
  const issues: Issue[] = [];
  const ready: OwnerEntry[] = [];
  const ids = new Set(catalogPostIds);
  const packs = new Set(catalogPackIds);
  file.entries.forEach((e) => { if (e.status === 'ready' && e.newPack?.id) packs.add(e.newPack.id); });
  for (const e of file.entries) {
    const err = (message: string) => issues.push({ entryId: e.id || '(no id)', level: 'error', message });
    const warn = (message: string) => issues.push({ entryId: e.id, level: 'warning', message });
    if (!e.id || !SLUG.test(e.id)) { err('id must be a lowercase slug such as "my-bethlehem-reel"'); continue; }
    if (ids.has(e.id)) { err('duplicate id'); continue; }
    ids.add(e.id);
    if (!OWNER_STATUSES.includes(e.status)) { err('status must be draft, review, ready or unpublished'); continue; }
    const m = e.url ? parseMediaUrl(e.url) : null;
    if (!m) err('url is not a supported YouTube, TikTok, Instagram or Facebook link (see docs/10 for accepted shapes)');
    if (e.status === 'draft') { warn('draft: not shown in the app'); continue; }
    if (e.status === 'unpublished') { warn('unpublished: withdrawn from the app'); continue; }
    if (!e.title?.trim() || e.title.length > 120) err('title is required (max 120 characters; write your own wording, not the creator’s caption)');
    if (!e.creator?.name?.trim()) err('creator.name is required for attribution');
    if (!e.ownerConfirmedEmbedRights) err('ownerConfirmedEmbedRights must be true: confirm you have reviewed the provider’s embed terms and any permission you need');
    if (!!e.pack === !!e.newPack) err('give exactly one of "pack" (existing id) or "newPack"');
    if (e.pack && !packs.has(e.pack)) err(`pack "${e.pack}" does not exist`);
    const before = issues.length;
    if (e.newPack) validatePack(e.newPack, e.id, issues);
    if (e.trivia) validateTrivia(e, issues);
    // `review` entries get the full checks (so reviewers see problems) but are never published.
    if (e.status === 'review') { if (!issues.some((i) => i.entryId === e.id && i.level === 'error')) warn('in review: passes validation, not yet published'); continue; }
    if (m && !issues.slice(before).length && !issues.some((i) => i.entryId === e.id && i.level === 'error')) ready.push(e);
  }
  return { issues, ready };
}

/** Builds Posts from validated entries. Existing packs are looked up; unknown packs throw (validate first). */
export function buildOwnerPosts(ready: OwnerEntry[], lookup: (id: string) => LocationPack | undefined, checkedOn: string): Post[] {
  const own = new Map<string, LocationPack>();
  for (const e of ready) if (e.newPack) own.set(e.newPack.id!, { ...(e.newPack as LocationPack), language: e.newPack.language ?? 'en' });
  return ready.map((e) => {
    const pack = e.newPack ? own.get(e.newPack.id!)! : own.get(e.pack!) ?? lookup(e.pack!)!;
    const media = parseMediaUrl(e.url)!;
    return {
      id: e.id, title: e.title.trim(), media,
      creator: { name: e.creator.name.trim(), profileUrl: e.creator.profileUrl },
      sourcePlatform: PLATFORM[media.provider],
      verification: { status: 'unverified' as const, checkedOn, method: 'Supplied by the owner; embeddability not yet confirmed. Check on a device.' },
      biblicalLocation: pack.name,
      pack,
    };
  });
}
