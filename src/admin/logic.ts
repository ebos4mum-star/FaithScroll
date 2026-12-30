/**
 * Pure logic behind the local admin dashboard (admin/ + scripts/admin.mjs). It runs unchanged in the browser UI, the local Node
 * server and Jest, and it reuses the same validation and catalog builder the app and tests use. No network access.
 */
import type { CoverImage, ClaimBasis, LicensedPassage, LocationPack, Post, ScriptureLink } from '../types';
import type { TriviaQuestion } from '../data/trivia';
import { parseMediaUrl } from '../media/registry';
import { buildOwnerPosts, PLATFORM, validateOwnerFile, type Issue, type OwnerEntry, type OwnerFile, type OwnerStatus } from '../content/validate';
import { assessDuration, type DurationException, type DurationSource } from '../content/duration';
import { buildCatalog, setHashOf } from '../catalog/build';
import type { CatalogFiles, ItemKind, Manifest } from '../catalog/types';

const FORMAT_LABEL = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

export interface UrlInfo { ok: boolean; provider?: string; platform?: string; format?: string; formatLabel?: string; id?: string; canonicalUrl?: string; error?: string }
/** Provider + format detection for a pasted URL, using the same parsers the player uses. */
export function analyzeUrl(url: string): UrlInfo {
  const t = (url ?? '').trim();
  if (!t) return { ok: false, error: 'Paste a link' };
  if (!/^https:\/\//i.test(t)) return { ok: false, error: 'Links must start with https://' };
  const m = parseMediaUrl(t);
  if (!m) return { ok: false, error: 'Not a supported YouTube, TikTok, Instagram or Facebook link' };
  return { ok: true, provider: m.provider, platform: PLATFORM[m.provider], format: m.format, formatLabel: FORMAT_LABEL[m.format], id: m.id, canonicalUrl: m.url };
}

/**
 * Official embed URL for the dashboard preview, one per platform (YouTube embed, TikTok player, Instagram /embed, Facebook video plugin).
 * Nothing is downloaded or re-hosted. A platform may still refuse to play a given video in an embed; the preview then shows the platform's
 * own message, and the entry's note should record the limitation.
 */
export function previewEmbedUrl(url: string): string | null {
  const m = parseMediaUrl(url);
  if (!m) return null;
  switch (m.provider) {
    case 'youtube': return `https://www.youtube.com/embed/${encodeURIComponent(m.id)}`;
    case 'tiktok': return `https://www.tiktok.com/player/v1/${encodeURIComponent(m.id)}`;
    case 'instagram': return `https://www.instagram.com/${m.format === 'reel' ? 'reel' : 'p'}/${encodeURIComponent(m.id)}/embed/`;
    case 'facebook': return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(m.url)}&show_text=false`;
    default: return null;
  }
}

/* ---------- bulk import ---------- */
export interface BulkResult { added: OwnerEntry[]; skipped: { line: string; reason: string }[] }
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50);
/**
 * Bulk import creates DRAFTS only. Accepts one URL per line, CSV ("url,title,creator,creatorProfile,pack") or a JSON array of
 * partial entries. Nothing imported is published until it passes full validation and is moved to ready.
 */
export function bulkImport(text: string, existingIds: string[], knownPacks: string[]): BulkResult {
  const added: OwnerEntry[] = [];
  const skipped: BulkResult['skipped'] = [];
  const ids = new Set(existingIds);
  const used = new Set<string>();
  const seenUrls = new Set<string>();
  const push = (r: { url?: string; title?: string; creator?: string; profile?: string; pack?: string; id?: string }, line: string) => {
    const info = analyzeUrl(r.url ?? '');
    if (!info.ok) { skipped.push({ line, reason: info.error! }); return; }
    if (seenUrls.has(info.canonicalUrl!)) { skipped.push({ line, reason: 'duplicate link in this import' }); return; }
    seenUrls.add(info.canonicalUrl!);
    let id = r.id && /^[a-z0-9][a-z0-9-]{1,60}$/.test(r.id) ? r.id : `${info.provider}-${slug(info.id ?? '') || ids.size + added.length + 1}`;
    for (let n = 2; ids.has(id) || used.has(id); n++) id = `${id.replace(/-\d+$/, '')}-${n}`;
    used.add(id);
    const pack = r.pack && knownPacks.includes(r.pack) ? r.pack : undefined;
    added.push({ id, status: 'draft', url: info.canonicalUrl!, title: r.title?.trim() || '', creator: { name: r.creator?.trim() || '', profileUrl: r.profile?.trim() || undefined }, ownerConfirmedEmbedRights: false, ...(pack ? { pack } : {}) });
  };
  const t = text.trim();
  if (t.startsWith('[')) {
    try { (JSON.parse(t) as Record<string, unknown>[]).forEach((o, i) => push({ url: String(o.url ?? ''), title: o.title as string, creator: typeof o.creator === 'object' ? (o.creator as { name?: string })?.name : (o.creator as string), profile: (o.creator as { profileUrl?: string })?.profileUrl, pack: o.pack as string, id: o.id as string }, `#${i + 1}`)); }
    catch { skipped.push({ line: '(json)', reason: 'could not read the JSON array' }); }
    return { added, skipped };
  }
  for (const line of t.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))) {
    const cells = line.includes(',') ? line.split(',').map((c) => c.trim().replace(/^"|"$/g, '')) : [line];
    if (/^url$/i.test(cells[0])) continue; // CSV header
    push({ url: cells[0], title: cells[1], creator: cells[2], profile: cells[3], pack: cells[4] }, line);
  }
  return { added, skipped };
}

/* ---------- text <-> entry mapping used by the form (lists as plain lines) ---------- */
const lines = (s: string) => s.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const csv = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean);
const claimsToText = (c: { basis: string; text: string }[] = []) => c.map((x) => `${x.basis}: ${x.text}`).join('\n');
const textToClaims = (s: string) => lines(s).map((l) => { const m = /^(account|tradition|evidence|disputed|application)\s*:\s*(.*)$/i.exec(l); return { basis: (m ? m[1].toLowerCase() : 'account') as ClaimBasis, text: m ? m[2] : l }; });

export interface PackText {
  id: string; name: string; region: string; modernSetting: string; category: string; language: string; spiritual: string;
  story: string; heritage: string; historicalContext: string; application: string; topics: string; characters: string; miracles: string; events: string;
  scripture: string; passages: string; prayer: string; prayerAnchors: string; reflection: string; reflectionQuestions: string;
}
export function packToText(p: Partial<LocationPack> = {}): PackText {
  return {
    id: p.id ?? '', name: p.name ?? '', region: p.region ?? '', modernSetting: p.modernSetting ?? '', category: p.category ?? '', language: p.language ?? 'en', spiritual: p.spiritual ?? '',
    story: (p.story ?? []).join('\n\n'), heritage: claimsToText(p.heritage), historicalContext: claimsToText(p.historicalContext), application: (p.application ?? []).join('\n'),
    topics: (p.topics ?? []).join(', '), characters: (p.characters ?? []).join(', '), miracles: (p.miracles ?? []).join(', '), events: (p.events ?? []).join(', '),
    scripture: (p.scripture ?? []).map((s) => `${s.reference} | ${s.summary}${s.eventId ? ` | ${s.eventId}` : ''}`).join('\n'),
    passages: (p.scripture ?? []).filter((s) => s.passage).map((s) => [s.reference, s.passage!.translation, s.passage!.license, s.passage!.attribution, s.passage!.text.replace(/\n/g, ' ')].join(' | ')).join('\n'), prayer: p.prayer ?? '', prayerAnchors: (p.prayerAnchors ?? []).join('\n'),
    reflection: p.reflection ?? '', reflectionQuestions: (p.reflectionQuestions ?? []).join('\n'),
  };
}
export function textToPack(t: PackText): Partial<LocationPack> {
  return {
    id: t.id.trim(), name: t.name.trim(), region: t.region.trim(), modernSetting: t.modernSetting.trim(), category: t.category.trim(), language: t.language.trim() || 'en', spiritual: t.spiritual.trim(),
    story: t.story.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean), heritage: textToClaims(t.heritage), historicalContext: textToClaims(t.historicalContext), application: lines(t.application),
    topics: csv(t.topics), characters: csv(t.characters), miracles: csv(t.miracles), events: csv(t.events),
    scripture: lines(t.scripture).map((l) => {
      const parts = l.split('|');
      const reference = parts[0];
      // An optional trailing " | eventId" segment (item 3's durable semantic event id): only recognised when the
      // last segment looks like an id slug (e.g. "capernaum.paralytic"), never swallowed into a prose summary.
      const lastIsEventId = parts.length > 2 && /^[a-z0-9][a-z0-9.-]*$/.test(parts[parts.length - 1].trim());
      const eventId = lastIsEventId ? parts[parts.length - 1].trim() : undefined;
      const rest = lastIsEventId ? parts.slice(1, -1) : parts.slice(1);
      const ref = reference.trim();
      const pl = lines(t.passages).map((x) => x.split('|').map((c) => c.trim())).find((c) => c[0] === ref);
      const passage: LicensedPassage | undefined = pl ? { translation: pl[1] ?? '', license: (pl[2] === 'permission' ? 'permission' : 'public-domain'), attribution: pl[3] ?? '', text: pl.slice(4).join(' | ') } : undefined;
      return { reference: ref, summary: rest.join('|').trim(), ...(passage ? { passage } : {}), ...(eventId ? { eventId } : {}) };
    }),
    prayer: t.prayer.trim(), prayerAnchors: lines(t.prayerAnchors), reflection: t.reflection.trim() || undefined, reflectionQuestions: lines(t.reflectionQuestions),
  };
}
/** Scripture connections as lines: `reference | direct or thematic | note (required for thematic)`. */
export function linksToText(l: ScriptureLink[] = []): string { return l.map((x) => [x.reference, x.relation, x.note ?? ''].join(' | ')).join('\n'); }
export function textToLinks(s: string): ScriptureLink[] {
  return lines(s).map((l) => { const [reference, relation, ...note] = l.split('|').map((x) => x.trim()); return { reference: reference ?? '', relation: (relation === 'thematic' ? 'thematic' : 'direct') as 'direct' | 'thematic', ...(note.join(' | ') ? { note: note.join(' | ') } : {}) }; });
}

/** Trivia as lines: `id | question | option A ; option B ; … | correct option number (1-based) | explanation | reference`. */
export function triviaToText(t: OwnerEntry['trivia'] = []): string { return t.map((q) => [q.id, q.question, q.options.join(' ; '), q.correctIndex + 1, q.explanation, q.reference].join(' | ')).join('\n'); }
export function textToTrivia(s: string): NonNullable<OwnerEntry['trivia']> {
  return lines(s).map((l) => { const [id, question, opts, n, explanation, reference] = l.split('|').map((x) => x.trim()); return { id: id ?? '', question: question ?? '', options: (opts ?? '').split(';').map((x) => x.trim()).filter(Boolean), correctIndex: (parseInt(n ?? '', 10) || 0) - 1, explanation: explanation ?? '', reference: reference ?? '' }; });
}

/* ---------- workflow ---------- */
const NEXT: Record<OwnerStatus, OwnerStatus[]> = { draft: ['review', 'rejected'], review: ['draft', 'approved', 'rejected'], approved: ['review', 'draft', 'ready', 'rejected'], ready: ['unpublished'], unpublished: ['draft', 'review', 'ready'], rejected: ['draft'] };
/** Allowed moves in the publishing workflow. Moving to `ready` (publish) additionally requires a clean validation. */
export function canMove(from: OwnerStatus, to: OwnerStatus): boolean { return NEXT[from].includes(to); }
export function tryMove(file: OwnerFile, id: string, to: OwnerStatus, packIds: string[], postIds: string[], lookup?: (id: string) => LocationPack | undefined): { ok: boolean; reason?: string; file: OwnerFile } {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (!canMove(e.status, to)) return { ok: false, reason: `cannot move from ${e.status} to ${to}`, file };
  if (to === 'approved') return { ok: false, reason: 'use the Approve action: it records who approved and when', file };
  if (to === 'ready' && e.status === 'approved' && !e.approval?.by?.trim()) return { ok: false, reason: 'this entry has no approval record', file };
  if (to === 'review' || to === 'ready') {
    const probe = validateOwnerFile({ version: 1, entries: [{ ...e, status: to }] }, packIds, postIds, lookup);
    const errs = probe.issues.filter((i) => i.level === 'error');
    if (errs.length) return { ok: false, reason: errs.map((i) => i.message).join('; '), file };
  }
  return { ok: true, file: { ...file, entries: file.entries.map((x) => (x.id === id ? { ...x, status: to } : x)) } };
}

/* ---------- staff curation: discovery, duplicates, rejection, revision, featuring, ordering ---------- */
export interface DiscoverySite { platform: string; label: string; url: string }
/**
 * Where staff can look for popular videos by hand. These are ordinary public search pages on each platform: FaithScroll never scrapes,
 * downloads or reads them. Staff open one, copy a video's address, and paste it into "Add".
 */
export function discoveryLinks(query: string): DiscoverySite[] {
  const q = encodeURIComponent(query.trim() || 'Holy Land');
  const tag = encodeURIComponent((query.trim() || 'holyland').toLowerCase().replace(/[^a-z0-9]+/g, ''));
  return [
    { platform: 'YouTube', label: 'YouTube Shorts', url: `https://www.youtube.com/results?search_query=${q}&sp=EgIYAQ%253D%253D` },
    { platform: 'TikTok', label: 'TikTok videos', url: `https://www.tiktok.com/search/video?q=${q}` },
    { platform: 'Instagram', label: 'Instagram hashtag', url: `https://www.instagram.com/explore/tags/${tag}/` },
    { platform: 'Facebook', label: 'Facebook videos', url: `https://www.facebook.com/search/videos/?q=${q}` },
  ];
}
export const SUGGESTED_PLACES = ['Jerusalem', 'Bethlehem', 'Sea of Galilee', 'Jordan River', 'Nazareth', 'Mount of Olives', 'Garden of Gethsemane', 'Capernaum', 'Jericho', 'Dead Sea'];

export interface Duplicate { where: 'dashboard' | 'app'; id: string; title: string; status?: OwnerStatus }
const keyOf = (url: string) => { const m = parseMediaUrl(url); return m ? `${m.provider}:${m.id}` : null; };
/** The same platform video is never added twice, whatever shape of link it came in (watch/shorts/youtu.be, mobile, tracking parameters…). */
export function findDuplicate(url: string, file: OwnerFile, bundled: { id: string; title: string; media: { provider: string; id: string } }[] = [], exceptId?: string): Duplicate | null {
  const k = keyOf(url);
  if (!k) return null;
  const e = file.entries.find((x) => x.id !== exceptId && x.url && keyOf(x.url) === k);
  if (e) return { where: 'dashboard', id: e.id, title: e.title || '(untitled)', status: e.status };
  const b = bundled.find((x) => x.id !== exceptId && `${x.media.provider}:${x.media.id}` === k);
  return b ? { where: 'app', id: b.id, title: b.title } : null;
}

type Curated = { ok: boolean; reason?: string; file: OwnerFile };
const edit = (file: OwnerFile, id: string, f: (e: OwnerEntry) => OwnerEntry): OwnerFile => ({ ...file, entries: file.entries.map((e) => (e.id === id ? f(e) : e)) });
/** Reject: the entry never ships. A reason is required so staff remember why. */
export function rejectEntry(file: OwnerFile, id: string, reason: string): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (!canMove(e.status, 'rejected')) return { ok: false, reason: `cannot reject an entry that is ${e.status}`, file };
  if (reason.trim().length < 5) return { ok: false, reason: 'write a short reason (5+ characters)', file };
  return { ok: true, file: edit(file, id, (x) => ({ ...x, status: 'rejected', featured: false, revisionNote: reason.trim() })) };
}
/** Send back for revision: returns to draft with the reviewer’s note, which stays visible until the entry is edited and resubmitted. */
export function requestRevision(file: OwnerFile, id: string, note: string): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (e.status !== 'review') return { ok: false, reason: 'only an entry in review can be sent back for revision', file };
  if (note.trim().length < 5) return { ok: false, reason: 'say what needs to change (5+ characters)', file };
  return { ok: true, file: edit(file, id, (x) => ({ ...x, status: 'draft', revisionNote: note.trim() })) };
}
/**
 * Editorial approval is its own step and does NOT make anything public. It needs the content to pass every content check, plus the
 * approver's name and the date. Publishing (approved → ready) is a separate action that additionally needs the media review and rights record.
 */
export function approveEntry(file: OwnerFile, id: string, by: string, on: string, packIds: string[], postIds: string[], lookup?: (id: string) => LocationPack | undefined): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (e.status !== 'review') return { ok: false, reason: 'only an entry in review can be approved', file };
  if (!by.trim()) return { ok: false, reason: 'the approver’s name is required', file };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(on) || Number.isNaN(Date.parse(on))) return { ok: false, reason: 'the approval date must look like 2026-12-15', file };
  const probe = validateOwnerFile({ version: 1, entries: [{ ...e, status: 'approved' }] }, packIds, postIds, lookup);
  const errs = probe.issues.filter((i) => i.level === 'error' && !/^pack "[^"]+" not reviewed|not reviewed: needs/.test(i.message));
  if (errs.length) return { ok: false, reason: errs.map((i) => i.message).join('; '), file };
  return { ok: true, file: edit(file, id, (x) => ({ ...x, status: 'approved', approval: { by: by.trim(), on }, revisionNote: undefined })) };
}

/* ---------- duration policy and unsuitable videos ---------- */
/** Record a video's length: from official player metadata (`official`) or typed by staff (`staff`). A shorter-than-15 s video needs a complete manual exception. */
export function setDuration(file: OwnerFile, id: string, seconds: number, source: DurationSource, exception?: DurationException): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (e.slides?.length) return { ok: false, reason: 'photo slideshows have no video duration', file };
  if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 14400) return { ok: false, reason: 'enter the length in seconds (for example 45)', file };
  const sec = Math.round(seconds);
  const ex = exception && (exception.by.trim() || exception.reason.trim()) ? { by: exception.by.trim(), on: exception.on, reason: exception.reason.trim() } : undefined;
  return { ok: true, file: edit(file, id, (x) => ({ ...x, durationSec: sec, durationSource: source, durationException: sec < 15 ? ex : undefined })) };
}
/** Suitability of an entry's recorded duration (for badges and the review list). */
export const entryDuration = (e: OwnerEntry) => assessDuration(e);
/**
 * Mark a video unsuitable (typically: the owner disabled embedding, it was removed, or it is not the right place). Staff do not debug it:
 * it is taken out of circulation with a reason and replaced via `replaceVideo`. A published entry is unpublished.
 */
export function markUnsuitable(file: OwnerFile, id: string, reason: string): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (reason.trim().length < 5) return { ok: false, reason: 'say why it is unsuitable (5+ characters)', file };
  const to: OwnerStatus = e.status === 'ready' ? 'unpublished' : 'rejected';
  if (e.status === to) return { ok: false, reason: `already ${to}`, file };
  if (!canMove(e.status, to)) return { ok: false, reason: `cannot mark an entry that is ${e.status}`, file };
  return { ok: true, file: edit(file, id, (x) => ({ ...x, status: to, featured: undefined, unsuitableReason: reason.trim(), revisionNote: `Unsuitable: ${reason.trim()}` })) };
}
/**
 * Swap in a different video for an entry while keeping its teaching text (pack, Scripture links, trivia). Everything tied to the old video is
 * cleared: duration, media review, approval, feature flag. The entry returns to draft, so it must be reviewed and approved again.
 */
export function replaceVideo(file: OwnerFile, id: string, url: string, bundled: { id: string; title: string; media: { provider: string; id: string } }[] = []): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (e.status === 'ready') return { ok: false, reason: 'unpublish the entry before replacing its video', file };
  if (!parseMediaUrl(url.trim())) return { ok: false, reason: 'that is not a supported YouTube, TikTok, Instagram or Facebook link', file };
  const dup = findDuplicate(url.trim(), file, bundled, id);
  if (dup) return { ok: false, reason: `that video is already ${dup.where === 'app' ? 'in the app' : 'in the dashboard'} (“${dup.title}”)`, file };
  return { ok: true, file: edit(file, id, (x) => ({ ...x, url: url.trim(), slides: undefined, status: 'draft', durationSec: undefined, durationSource: undefined, durationException: undefined, mediaReview: undefined, approval: undefined, featured: undefined, unsuitableReason: undefined, replacedOn: new Date().toISOString().slice(0, 10), relevanceReview: undefined, revisionNote: 'Video replaced: check that the explanation, Scripture and prayer fit the new video, then review and approve again.' })) };
}
/** After a replacement, a named reviewer confirms the existing explanation, Scripture and prayer fit the new video. Required before approval. */
export function confirmRelevance(file: OwnerFile, id: string, by: string, on: string): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (!e.replacedOn) return { ok: false, reason: 'this entry has not been replaced', file };
  if (!by.trim()) return { ok: false, reason: 'the reviewer’s name is required', file };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(on)) return { ok: false, reason: 'the date must look like 2026-12-15', file };
  return { ok: true, file: edit(file, id, (x) => ({ ...x, relevanceReview: { by: by.trim(), on } })) };
}
/** Only a published entry can be featured. Unpublishing or rejecting clears it. */
export function setFeatured(file: OwnerFile, id: string, on: boolean): Curated {
  const e = file.entries.find((x) => x.id === id);
  if (!e) return { ok: false, reason: 'entry not found', file };
  if (on && e.status !== 'ready') return { ok: false, reason: 'only a published entry can be featured', file };
  return { ok: true, file: edit(file, id, (x) => ({ ...x, featured: on || undefined })) };
}
/** Move an entry up (-1) or down (+1) among its peers; the order is carried into the catalog as each post’s `rank`. */
export function moveEntry(file: OwnerFile, id: string, dir: -1 | 1): OwnerFile {
  const i = file.entries.findIndex((x) => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= file.entries.length) return file;
  const entries = [...file.entries];
  [entries[i], entries[j]] = [entries[j], entries[i]];
  return { ...file, entries };
}

/* ---------- versioned static catalog generation ---------- */
export interface Plan { ok: boolean; issues: Issue[]; catalog: CatalogFiles | null; version: number; changed: boolean; published: number; withdrawn: number; summary: string }
/**
 * Builds the next catalog release from the owner file. Fails closed: any validation error in a published/review entry blocks it.
 * Unpublished entries (and anything that was in the previous release but is no longer published) become tombstones so apps hide them.
 */
/** What every reviewer attestation becomes in the PUBLIC catalog. The real names and notes stay in the private content repository. */
export const REVIEWER_ON_FILE = 'Reviewer on file';
/**
 * The published catalog is public. It carries the fact and date of each human review but never reviewer names, evidence notes or
 * owner notes: those are confidential editorial records kept only in the private content repository.
 */
export function publicPost(p: Post): Post {
  const so = (x?: { by: string; on: string }) => (x ? { by: REVIEWER_ON_FILE, on: x.on } : undefined);
  const rv = p.pack.review;
  const review = rv ? { ...(rv.biblical ? { biblical: so(rv.biblical)! } : {}), ...(rv.historical ? { historical: so(rv.historical)! } : {}), ...(rv.theological ? { theological: so(rv.theological)! } : {}) } : undefined;
  const m = p.mediaReview;
  const { mediaReview: _m, ...rest } = p; void _m;
  const anon = (c: CoverImage): CoverImage => ({ ...c, confirmedBy: REVIEWER_ON_FILE });
  return { ...rest, ...(p.slides ? { slides: p.slides.map(anon) } : {}), pack: { ...p.pack, ...(review ? { review } : {}), ...(p.pack.coverImage ? { coverImage: anon(p.pack.coverImage) } : {}) }, ...(m ? { mediaReview: { watchedBy: REVIEWER_ON_FILE, watchedOn: m.watchedOn, attributionConfirmed: m.attributionConfirmed, embeddingRightsConfirmed: m.embeddingRightsConfirmed } } : {}) };
}

export function planCatalog(a: { file: OwnerFile; packIds: string[]; postIds: string[]; lookup: (id: string) => LocationPack | undefined; previous: Manifest | null; checkedOn: string; now?: string }): Plan {
  const { issues, ready } = validateOwnerFile(a.file, a.packIds, a.postIds, a.lookup);
  const blocking = issues.filter((i) => i.level === 'error');
  if (blocking.length) return { ok: false, issues, catalog: null, version: a.previous?.version ?? 0, changed: false, published: 0, withdrawn: 0, summary: `Blocked: ${blocking.length} validation error(s). Fix them first.` };
  const posts: Post[] = buildOwnerPosts(ready, a.lookup, a.checkedOn).map(publicPost);
  const trivia: TriviaQuestion[] = ready.flatMap((e) => (e.trivia ?? []).map((q) => ({ ...q, packId: e.pack ?? e.newPack!.id! })));
  const currentIds = new Set([...posts.map((p) => `post:${p.id}`), ...trivia.map((q) => `trivia:${q.id}`)]);
  const removed = new Map<string, { kind: ItemKind; id: string }>();
  for (const w of a.file.withdraw ?? []) removed.set(`post:${w}`, { kind: 'post', id: w });
  for (const e of a.file.entries) if (e.status === 'unpublished') { removed.set(`post:${e.id}`, { kind: 'post', id: e.id }); (e.trivia ?? []).forEach((q) => removed.set(`trivia:${q.id}`, { kind: 'trivia', id: q.id })); }
  for (const r of a.previous?.removed ?? []) removed.set(`${r.kind}:${r.id}`, r); // tombstones are permanent so old apps keep hiding them
  for (const i of a.previous?.items ?? []) if (!currentIds.has(`${i.kind}:${i.id}`)) removed.set(`${i.kind}:${i.id}`, { kind: i.kind, id: i.id });
  for (const k of currentIds) removed.delete(k); // republished
  const probe = buildCatalog({ posts, trivia, removed: [...removed.values()], version: 0, now: a.now });
  const prevHash = a.previous ? setHashOf(a.previous.items) : null;
  const sameItems = a.previous && prevHash === probe.manifest.setHash && JSON.stringify([...(a.previous.removed ?? [])].sort((x, y) => (x.kind + x.id).localeCompare(y.kind + y.id))) === JSON.stringify([...probe.manifest.removed].sort((x, y) => (x.kind + x.id).localeCompare(y.kind + y.id)));
  const version = a.previous ? (sameItems ? a.previous.version : a.previous.version + 1) : 1;
  const catalog = buildCatalog({ posts, trivia, removed: [...removed.values()], version, now: a.now });
  return { ok: true, issues, catalog, version, changed: !sameItems, published: posts.length, withdrawn: removed.size, summary: sameItems ? `No changes: catalog stays at version ${version}.` : `Catalog version ${version}: ${posts.length} post(s), ${trivia.length} trivia question(s), ${removed.size} withdrawn.` };
}
