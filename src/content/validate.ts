import type { AuthorizedVideo, CoverImage, HistoricalAsset, LocationPack, MediaReview, Post, ProviderId, ScriptureLink } from '../types';
import { assessDuration } from './duration';
import { parseRef } from '../scripture/ref';
import { validatePassage } from '../scripture/license';
import type { TriviaQuestion } from '../data/trivia';
import { parseMediaUrl } from '../media/registry';
import { isVerticalEligible } from '../media/classification';
import { slideshowGaps, slideshowMedia, videoGaps, videoMedia } from './coverImage';
import { mediaReviewGaps, packReviewGaps } from './review';
import { coverImageGaps } from './coverImage';

/** One owner-supplied item. See docs/10-content-workflow.md. */
/** `approved` = editorially approved but still PRIVATE. Only `ready` is public, and `ready` can only be reached from `approved` (or by republishing an unpublished entry). */
export type OwnerStatus = 'draft' | 'review' | 'approved' | 'ready' | 'unpublished' | 'rejected';
export const OWNER_STATUSES: OwnerStatus[] = ['draft', 'review', 'approved', 'ready', 'unpublished', 'rejected'];
export interface OwnerEntry {
  id: string;
  /** draft → review → ready (published) → unpublished. Only `ready` entries reach the app. */
  status: OwnerStatus;
  /** A supported video/reel/post link. Leave empty for a photo slideshow (use `slides`). */
  url: string;
  /** Authorized photo slideshow: 2–12 images, each with credit, licence and a named person who confirmed the rights. */
  slides?: CoverImage[];
  /** FaithScroll's own native video file, played by our own player (not a third-party embed). Give exactly one of
   *  `url`, `slides` or `video`. */
  video?: AuthorizedVideo;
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
  /** Precise Scripture-to-media connections beyond the pack's own passages: multiple books, chapters, verses and ranges. */
  scriptureLinks?: ScriptureLink[];
  /** Required for `ready`: a named person watched the media and confirmed attribution and embedding rights. */
  mediaReview?: MediaReview;
  /** Reviewer's note when a draft is sent back for revision, or the reason an entry was rejected. Private editorial record. */
  revisionNote?: string;
  /** Editorial approval record (private). Approval does NOT publish: a separate step makes the entry public. */
  approval?: { by: string; on: string };
  /** Video length in seconds: official metadata where the platform's player reports it, otherwise entered by staff. */
  durationSec?: number;
  durationSource?: 'official' | 'staff';
  /** Manual approval for a video under the 15-second recommended minimum. */
  durationException?: { by: string; on: string; reason: string };
  /** Set when staff replaced the video: the existing explanation, Scripture and prayer must be re-checked against the NEW video before approval. */
  replacedOn?: string;
  /** A named reviewer confirms the explanation, Scripture and prayer are relevant to the replacement video. Cleared on every replacement. */
  relevanceReview?: { by: string; on: string };
  /** Why staff marked this video unsuitable (embedding restricted, wrong place…). Private editorial record. */
  unsuitableReason?: string;
  /** Editors can feature a published entry (ranking boost in the app). */
  featured?: boolean;
}
/** `withdraw` lists bundled sample post ids to hide in every app through a catalog tombstone (audit AD-03), e.g. if a creator asks for removal. */
export interface OwnerFile { version: 1; entries: OwnerEntry[]; withdraw?: string[] }

export interface Issue { entryId: string; level: 'error' | 'warning'; message: string }
export const PLATFORM: Record<ProviderId, string> = { youtube: 'YouTube', tiktok: 'TikTok', instagram: 'Instagram', facebook: 'Facebook', authorized: 'Photo slideshow' };
const SLUG = /^[a-z0-9][a-z0-9-]{1,60}$/;
const REF = /^(?:[1-3]\s)?[A-Za-z][A-Za-z ]+\s\d+(?::\d+(?:[-–]\d+)?)?(?:[-–]\d+)?$/;
const CLAIM_BASES = ['account', 'tradition', 'evidence', 'disputed', 'application'];
const CERTAINTY = /\b(confirmed|proven|proved|definitive(ly)?|definitely|certainly|undoubtedly|beyond (any )?doubt|no doubt|conclusively|established fact)\b/i;
const HEDGE = /\b(some|scholars?|debated?|disputed?|contested|uncertain|possibly|perhaps|may|might|could|suggest(s|ed)?|propos(e|es|ed)|identif(y|ies|ied)|tradition|claim(s|ed)?|argue[sd]?|alleged(ly)?|not (all|everyone)|disagree[sd]?|consensus|question(s|ed)?|interpretation)\b/i;
const HEDGE_STRONG = /\b(disputed|contested|debated?|disagree[sd]?|uncertain(ty)?|alleged(ly)?|unproven|no (scholarly )?consensus|interpretation|identification|identified by|plausible|probably|may belong|might belong|some scholars|scholars (propose|suggest|question)|cannot (be )?(prove[dn]?|confirm(ed)?))\b/i;
const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;

export function validatePack(p: NonNullable<OwnerEntry['newPack']>, id: string, out: Issue[]) {
  const err = (m: string) => out.push({ entryId: id, level: 'error', message: `newPack: ${m}` });
  if (!p.id || !SLUG.test(p.id)) err('id must be a lowercase slug');
  for (const k of ['name', 'region', 'modernSetting', 'category', 'spiritual', 'prayer'] as const) if (!p[k] || !String(p[k]).trim()) err(`${k} is required`);
  if (!p.story || p.story.length < 2 || words(p.story.join(' ')) < 100) err('story needs at least 2 paragraphs and ~100 words (original wording, not copied from the video or any translation)');
  if (p.coverImage) { const g = coverImageGaps(p.coverImage); if (g.length) err(`coverImage is incomplete, so it will not be shown: ${g.join('; ')}`); }
  for (const list of ['heritage', 'historicalContext'] as const) {
    const c = p[list];
    if (!c || !c.length) err(`${list} needs at least one claim`);
    c?.forEach((x, i) => {
      if (!CLAIM_BASES.includes(x.basis)) err(`${list}[${i}].basis must be one of ${CLAIM_BASES.join(', ')}`);
      if (x.basis === 'disputed') {
        if (CERTAINTY.test(x.text ?? '')) err(`${list}[${i}] is a disputed interpretation but is worded as certain fact (avoid “confirmed”, “proven”, “definitely”…)`);
        if (!HEDGE.test(x.text ?? '')) err(`${list}[${i}] is disputed: say who or what is uncertain (e.g. “some scholars propose…”, “it is debated whether…”)`);
      }
      if (x.basis === 'evidence' && HEDGE_STRONG.test(x.text ?? '')) err(`${list}[${i}] sounds uncertain or disputed; label it “disputed” rather than “evidence”`);
      if (!x.text?.trim()) err(`${list}[${i}].text is empty`);
    });
  }
  if (!p.application?.length) err('application needs at least one "living it today" item');
  if (!p.topics?.length) err('topics needs at least one entry');
  if (!p.characters) err('characters is required (use [] if none)');
  if (!p.miracles) err('miracles is required (use [] if none)');
  if (!p.events) err('events is required (use [] if none)');
  if (!p.scripture?.length) err('scripture needs at least one reference');
  p.scripture?.forEach((s, i) => { if (!REF.test(s.reference ?? '') || !parseRef(s.reference)) err(`scripture[${i}].reference "${s.reference}" is not like "Mark 1:21-28" (a real book, chapter and verse)`); validatePassage(s.reference, s.passage).forEach((m) => err(`scripture[${i}] passage: ${m}`)); if (!s.summary?.trim()) err(`scripture[${i}].summary is empty (write a paraphrase)`); });
  if (p.prayer && words(p.prayer) < 30) err('prayer should be at least ~30 words');
  if (!p.prayerAnchors || p.prayerAnchors.length < 2) err('prayerAnchors needs at least 2 phrases that appear in the prayer');
  else p.prayerAnchors.forEach((a) => { if (!p.prayer?.toLowerCase().includes(a.toLowerCase())) err(`prayer anchor "${a}" does not appear in the prayer`); });
  if (!p.reflectionQuestions?.length) err('reflectionQuestions needs at least one question');
}

function validateLinks(e: OwnerEntry, out: Issue[]) {
  const err = (m: string) => out.push({ entryId: e.id, level: 'error', message: `scriptureLinks: ${m}` });
  if (!e.scriptureLinks) return;
  if (!Array.isArray(e.scriptureLinks) || e.scriptureLinks.length > 40) return err('must be a list of at most 40 links');
  e.scriptureLinks.forEach((l, i) => {
    if (!parseRef(l?.reference ?? '')) err(`[${i}] "${l?.reference}" is not a valid book/chapter/verse reference`);
    if (l?.relation !== 'direct' && l?.relation !== 'thematic') err(`[${i}] relation must be direct or thematic`);
    if (l?.relation === 'thematic' && (l.note?.trim().length ?? 0) < 15) err(`[${i}] thematic links need a note (15+ characters) explaining the connection, because users see it`);
    if (l?.note && l.note.length > 300) err(`[${i}] note is too long`);
  });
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
export function validateOwnerFile(file: OwnerFile, catalogPackIds: string[], catalogPostIds: string[], packLookup?: (id: string) => LocationPack | undefined): { issues: Issue[]; ready: OwnerEntry[] } {
  const issues: Issue[] = [];
  const ready: OwnerEntry[] = [];
  const ids = new Set(catalogPostIds);
  for (const w of file.withdraw ?? []) if (!catalogPostIds.includes(w)) issues.push({ entryId: w, level: 'error', message: 'withdraw: not a bundled post id' });
  const packs = new Set(catalogPackIds);
  file.entries.forEach((e) => { if (e.status === 'ready' && e.newPack?.id) packs.add(e.newPack.id); });
  for (const e of file.entries) {
    const err = (message: string) => issues.push({ entryId: e.id || '(no id)', level: 'error', message });
    const warn = (message: string) => issues.push({ entryId: e.id, level: 'warning', message });
    if (!e.id || !SLUG.test(e.id)) { err('id must be a lowercase slug such as "my-bethlehem-reel"'); continue; }
    if (ids.has(e.id)) { err('duplicate id'); continue; }
    ids.add(e.id);
    if (!OWNER_STATUSES.includes(e.status)) { err('status must be draft, review, approved, ready, unpublished or rejected'); continue; }
    const isShow = !!e.slides?.length;
    const isVideo = !!e.video;
    const m = isShow ? slideshowMedia(e.id, e.slides!) : isVideo ? videoMedia(e.id, e.video!) : e.url ? parseMediaUrl(e.url) : null;
    if (!isShow && !isVideo && !m) err('url is not a supported YouTube, TikTok, Instagram or Facebook link (see docs/10 for accepted shapes), there are no slideshow photos, and there is no native video file');
    if ((isShow ? 1 : 0) + (isVideo ? 1 : 0) + (e.url ? 1 : 0) > 1) err('give exactly one of a video link, slideshow photos, or a native video file, not more than one');
    if (isShow && e.status === 'ready') slideshowGaps(e.slides).forEach((g) => err(`slideshow: ${g}`));
    if (isVideo && e.status === 'ready') videoGaps(e.video).forEach((g) => err(`video: ${g}`));
    // Vertical-only video standard: a regular (non-Reel/non-Short) provider embed is never accepted, however good
    // the content, because that provider's own embed cannot deliver compliant full-screen Reel playback here.
    if (m && !isShow && !isVideo && (e.status === 'review' || e.status === 'approved' || e.status === 'ready') && !isVerticalEligible(m))
      err(`url: only vertical video is accepted — a YouTube Short, a TikTok, an Instagram Reel, a Facebook Reel, or an authorized native video file (see docs/10); this is a regular ${PLATFORM[m.provider]} ${m.format}, which cannot be published`);
    if (e.status === 'draft') { warn('draft: not shown in the app'); continue; }
    if (e.status === 'unpublished') { warn('unpublished: withdrawn from the app'); continue; }
    if (e.status === 'rejected') { warn('rejected: not shown in the app'); continue; }
    if (!e.title?.trim() || e.title.length > 120) err('title is required (max 120 characters; write your own wording, not the creator’s caption)');
    if (!e.creator?.name?.trim()) err('creator.name is required for attribution');
    if (!e.ownerConfirmedEmbedRights) err('ownerConfirmedEmbedRights must be true: confirm you have reviewed the provider’s embed terms and any permission you need');
    if (!!e.pack === !!e.newPack) err('give exactly one of "pack" (existing id) or "newPack"');
    if (e.pack && !packs.has(e.pack)) err(`pack "${e.pack}" does not exist`);
    const before = issues.length;
    if (e.newPack) validatePack(e.newPack, e.id, issues);
    if (e.trivia) validateTrivia(e, issues);
    validateLinks(e, issues);
    // CT-01: nothing is published without recorded human review (the review itself is done by people, not by this code).
    if (!isShow && (e.status === 'review' || e.status === 'approved' || e.status === 'ready')) {
      const da = assessDuration(e);
      if (da.level === 'unknown') { if (e.status === 'review') warn(da.message); else err(da.message); } else if (!da.suitable) err(da.message);
    }
    if (e.replacedOn && (e.status === 'approved' || e.status === 'ready') && !(e.relevanceReview?.by?.trim() && /^\d{4}-\d{2}-\d{2}$/.test(e.relevanceReview.on ?? ''))) err('the video was replaced: a named reviewer must confirm the explanation, Scripture and prayer still fit the new video');
    if (e.status === 'ready') {
      mediaReviewGaps(e.mediaReview).forEach((g) => err(`not reviewed: needs ${g}`));
      const pk = e.newPack ? (e.newPack as LocationPack) : e.pack ? packLookup?.(e.pack) : undefined;
      if (pk) packReviewGaps(pk).forEach((g) => err(`pack "${pk.id}" not reviewed: needs ${g}`));
    }
    // `review` entries get the full checks (so reviewers see problems) but are never published.
    if (e.status === 'review' || e.status === 'approved') { if (!issues.some((i) => i.entryId === e.id && i.level === 'error')) warn(e.status === 'approved' ? 'approved: private until it is published' : 'in review: passes validation, not yet published'); continue; }
    if (m && !issues.slice(before).length && !issues.some((i) => i.entryId === e.id && i.level === 'error')) ready.push(e);
  }
  return { issues, ready };
}

/** Builds Posts from validated entries. Existing packs are looked up; unknown packs throw (validate first). */
export function buildOwnerPosts(ready: OwnerEntry[], lookup: (id: string) => LocationPack | undefined, checkedOn: string): Post[] {
  // Editorial order: featured entries first, otherwise the order in the file (the dashboard can move entries up and down).
  ready = [...ready.filter((e) => e.featured), ...ready.filter((e) => !e.featured)];
  const own = new Map<string, LocationPack>();
  for (const e of ready) if (e.newPack) own.set(e.newPack.id!, { ...(e.newPack as LocationPack), language: e.newPack.language ?? 'en' });
  return ready.map((e) => {
    const pack = e.newPack ? own.get(e.newPack.id!)! : own.get(e.pack!) ?? lookup(e.pack!)!;
    const media = e.slides?.length ? slideshowMedia(e.id, e.slides) : e.video ? videoMedia(e.id, e.video) : parseMediaUrl(e.url)!;
    return {
      id: e.id, title: e.title.trim(), media,
      ...(e.slides?.length ? { slides: e.slides } : {}),
      ...(e.video ? { video: e.video } : {}),
      creator: { name: e.creator.name.trim(), profileUrl: e.creator.profileUrl },
      sourcePlatform: e.video ? 'Authorized native file' : PLATFORM[media.provider],
      verification: e.slides?.length
        ? { status: 'unverified' as const, checkedOn, method: 'Owner-authorized photographs; rights recorded per photo.' }
        : e.video
        ? { status: 'unverified' as const, checkedOn, method: 'FaithScroll\u2019s own native video file; not third-party content, so no oEmbed applies. Rights recorded on the video itself.' }
        : { status: 'unverified' as const, checkedOn, method: 'Supplied by the owner; embeddability not yet confirmed. Check on a device.' },
      biblicalLocation: pack.name,
      pack,
      ...(e.featured ? { featured: true } : {}),
      ...(e.durationSec ? { durationSec: e.durationSec, ...(e.durationSource ? { durationSource: e.durationSource } : {}), ...(e.durationException ? { durationException: e.durationException } : {}) } : {}),
      rank: ready.indexOf(e),
      ...(e.mediaReview ? { mediaReview: e.mediaReview } : {}),
      ...(e.scriptureLinks?.length ? { scriptureLinks: e.scriptureLinks.map((l) => ({ reference: l.reference.trim(), relation: l.relation, ...(l.note?.trim() ? { note: l.note.trim() } : {}) })) } : {}),
    };
  });
}

const APPROVED_LICENSES = new Set(['CC0', 'Public Domain', 'No Known Restrictions', 'CC BY 4.0', 'CC BY 3.0', 'CC BY 2.0', 'CC BY-SA 4.0', 'CC BY-SA 3.0', 'CC BY-SA 2.0']);
const HIST_ID = /^hist-[a-z0-9][a-z0-9-]{2,70}$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates one "Footprints of History" asset (docs/32, Phase 1). Mirrors validatePack's shape (Issue[], one
 * function per content kind) but checks sourcing/rights fields that have no equivalent in LocationPack: this is
 * institutional, rights-cleared material, not owner-supplied video, so "is this actually reusable" is itself
 * part of what must be validated, not assumed.
 */
export function validateHistoricalAsset(a: HistoricalAsset, out: Issue[]) {
  const err = (m: string) => out.push({ entryId: a.id, level: 'error', message: m });
  const warn = (m: string) => out.push({ entryId: a.id, level: 'warning', message: m });
  if (!a.id || !HIST_ID.test(a.id)) err('id must look like "hist-<source>-<slug>" (lowercase)');
  for (const k of ['title', 'description', 'institution', 'collectionUrl', 'originalAssetUrl', 'attribution', 'relevance', 'imageAlt'] as const) {
    if (!a[k] || !String(a[k]).trim()) err(`${k} is required`);
  }
  if (!a.license || !APPROVED_LICENSES.has(a.license)) err(`license must be one of: ${[...APPROVED_LICENSES].join(', ')} (no noncommercial/editorial-only/all-rights-reserved material)`);
  if (a.license && a.license !== 'CC0' && a.license !== 'Public Domain' && !a.attribution.trim()) err('attribution is required for any CC BY/CC BY-SA license');
  if (!a.licenseVerifiedOn || !ISO_DATE.test(a.licenseVerifiedOn)) err('licenseVerifiedOn must be an ISO date (YYYY-MM-DD) recording when the rights were actually checked');
  try { if (a.originalAssetUrl && !/^https:\/\//.test(new URL(a.originalAssetUrl).toString())) err('originalAssetUrl must be https'); } catch { err('originalAssetUrl is not a valid URL'); }
  try { if (a.collectionUrl) new URL(a.collectionUrl); } catch { err('collectionUrl is not a valid URL'); }
  if (a.description.trim().length < 40) warn('description is very short for an educational caption');
  if (a.relevance.trim().length < 30) warn('relevance is very short \u2014 explain why this matters to the biblical story, not just what it is');
  if (!a.period && !a.uncertainties) warn('no period given and no uncertainty noted \u2014 if the date is genuinely unknown, say so in `uncertainties` rather than leaving it silently blank');
  if (a.checksum && !a.optimizedAssetPath) err('checksum without optimizedAssetPath makes no sense (nothing for it to check)');
  if (/\b(definitely|proven|undoubtedly|certainly belonged to|conclusively)\b/i.test(a.relevance)) warn('relevance reads as more certain than historical/archaeological evidence usually allows \u2014 distinguish biblical account, documented fact, archaeological evidence and tradition');
}
