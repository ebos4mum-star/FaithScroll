import { coverImageGaps, slideshowGaps, slideshowMedia, videoGaps, videoMedia, MAX_SLIDES } from '../content/coverImage';
import { parseSignatureFile, verifyManifestSignature, type TrustedKey } from './signature';
import type { AuthorizedVideo, CoverImage, EventReview, LocationPack, Post, ScriptureLink, VerificationStatus } from '../types';
import { parseRef } from '../scripture/ref';
import type { TriviaQuestion } from '../data/trivia';
import { parseMediaUrl } from '../media/registry';
import { isVerticalEligible } from '../media/classification';
import { PLATFORM, validatePack, type Issue } from '../content/validate';
import { safeExternalUrl } from '../community/guard';
import { isCardApproved, isEventApproved } from '../content/review';
import type { EncouragementCard } from '../heart/cards';
import { sha256 } from './hash';
import { setHashOf } from './build';
import { CATALOG_FORMAT, CATALOG_SCHEMA, type ItemKind, type Manifest } from './types';
import type { CatalogStore } from './store';

const SLUG = /^[a-z0-9][a-z0-9-]{0,80}$/;
const MAX_MANIFEST = 2_000_000, MAX_ITEM = 300_000, MAX_ITEMS = 5000;

export function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) { const d = (pa[i] || 0) - (pb[i] || 0); if (d) return d < 0 ? -1 : 1; }
  return 0;
}

function sanitizeLinks(raw: unknown): ScriptureLink[] | null {
  if (!Array.isArray(raw)) return null;
  const out = raw.slice(0, 40).flatMap((l: any) => (l && typeof l.reference === 'string' && parseRef(l.reference) && (l.relation === 'direct' || l.relation === 'thematic')) // eslint-disable-line @typescript-eslint/no-explicit-any
    ? [{ reference: l.reference.slice(0, 60), relation: l.relation as 'direct' | 'thematic', ...(typeof l.note === 'string' && l.note.trim() ? { note: l.note.slice(0, 300) } : {}) }] : []);
  return out.length ? out : null;
}

/** Untrusted-input validation: nothing from the network is stored unless it passes. Media is re-parsed locally, never trusted. */
export function validateRemotePost(x: any): Post | null { // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    if (!x || typeof x.id !== 'string' || !SLUG.test(x.id) || typeof x.title !== 'string' || !x.title.trim() || x.title.length > 160) return null;
    if (typeof x.creator?.name !== 'string' || !x.creator.name.trim()) return null;
    let slides: CoverImage[] | undefined = undefined;
    let video: AuthorizedVideo | undefined = undefined;
    let media;
    if (Array.isArray(x.slides) && x.slides.length) {
      // Untrusted: every slide must be completely authorized or the whole post is dropped (never shown half-credited).
      if (slideshowGaps(x.slides).length) return null;
      slides = x.slides.slice(0, MAX_SLIDES).map((c: CoverImage) => ({ url: c.url, alt: c.alt.trim().slice(0, 300), credit: c.credit.trim().slice(0, 200), licence: c.licence.trim().slice(0, 200), ...(c.sourceUrl ? { sourceUrl: c.sourceUrl } : {}), rightsConfirmed: true, confirmedBy: c.confirmedBy.trim().slice(0, 120), confirmedOn: c.confirmedOn }));
      media = slideshowMedia(x.id, slides!);
    } else if (x.video && typeof x.video === 'object') {
      // Untrusted: FaithScroll's own native video is dropped entirely unless its rights record is complete,
      // exactly like a slideshow photo \u2014 never shown with a missing credit or an unconfirmed licence.
      if (videoGaps(x.video).length) return null;
      const v = x.video;
      video = { url: v.url, alt: String(v.alt).trim().slice(0, 300), credit: String(v.credit).trim().slice(0, 200), licence: String(v.licence).trim().slice(0, 200), ...(v.sourceUrl ? { sourceUrl: v.sourceUrl } : {}), rightsConfirmed: true, confirmedBy: String(v.confirmedBy).trim().slice(0, 120), confirmedOn: v.confirmedOn, permittedModifications: String(v.permittedModifications).trim().slice(0, 300), commercialUseConfirmed: true };
      media = videoMedia(x.id, video);
    } else media = parseMediaUrl(String(x.media?.url ?? ''));
    if (!media) return null;
    // Vertical-only video standard: a regular (non-Reel/non-Short) provider embed is dropped at sync, never stored
    // or shown, even if a signed catalog somehow listed one (e.g. an older signed version, before this standard).
    if (!slides && !video && !isVerticalEligible(media)) return null;
    const issues: Issue[] = [];
    // An incomplete cover image never blocks a story; it is simply not shown (usableCoverImage re-checks at display time).
    if (x.pack && typeof x.pack === 'object' && x.pack.coverImage && coverImageGaps(x.pack.coverImage).length) x = { ...x, pack: { ...x.pack, coverImage: undefined } };
    validatePack(x.pack ?? {}, x.id, issues);
    if (issues.some((i) => !/reflectionQuestions/.test(i.message))) return null;
    const pack = { ...(x.pack as LocationPack), language: typeof x.pack.language === 'string' ? x.pack.language : 'en' };
    const status: VerificationStatus = x.verification?.status === 'oembed-verified' ? 'oembed-verified' : 'unverified';
    return {
      id: x.id, title: x.title.trim(), media, ...(slides ? { slides } : {}), ...(video ? { video } : {}),
      creator: { name: x.creator.name.trim().slice(0, 120), profileUrl: safeExternalUrl(x.creator.profileUrl) ?? undefined },
      sourcePlatform: video ? 'Authorized native file' : PLATFORM[media.provider],
      verification: { status, checkedOn: String(x.verification?.checkedOn ?? '').slice(0, 10), method: String(x.verification?.method ?? '').slice(0, 300) },
      biblicalLocation: pack.name, pack,
      ...(x.featured === true ? { featured: true } : {}),
      ...(Number.isFinite(x.rank) ? { rank: Math.max(0, Math.min(100000, Math.trunc(x.rank))) } : {}),
      ...(sanitizeLinks(x.scriptureLinks) ? { scriptureLinks: sanitizeLinks(x.scriptureLinks)! } : {}),
    };
  } catch { return null; }
}
export function validateRemoteTrivia(x: any): TriviaQuestion | null { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!x || typeof x.id !== 'string' || !SLUG.test(x.id) || typeof x.packId !== 'string' || typeof x.question !== 'string' || !x.question.trim()) return null;
  if (!Array.isArray(x.options) || x.options.length !== 4 || new Set(x.options).size !== 4 || x.options.some((o: unknown) => typeof o !== 'string' || !o.trim())) return null;
  if (!Number.isInteger(x.correctIndex) || x.correctIndex < 0 || x.correctIndex > 3) return null;
  if (typeof x.explanation !== 'string' || x.explanation.length < 20 || typeof x.reference !== 'string' || !/\d/.test(x.reference)) return null;
  return { id: x.id, packId: x.packId, question: x.question.trim(), options: x.options, correctIndex: x.correctIndex, explanation: x.explanation, reference: x.reference };
}

const SIGNOFF_DATE = /^\d{4}-\d{2}-\d{2}$/;
function sanitizeSignoff(s: any): { by: string; on: string } | undefined { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!s || typeof s.by !== 'string' || typeof s.on !== 'string' || !SIGNOFF_DATE.test(s.on) || s.by.trim().length < 3) return undefined;
  return { by: s.by.trim().slice(0, 120), on: s.on };
}
/** Untrusted-input validation for item 3's 'event-review' kind. Never trusts the network for anything beyond the
 * attestation shape itself, and defensively re-checks isEventApproved (CT-01) — a network response can never
 * deliver a partial sign-off that would show as reviewed, even if it somehow passed signature verification. */
export function validateRemoteEventReview(x: any): { id: string; review: EventReview } | null { // eslint-disable-line @typescript-eslint/no-explicit-any
  if (!x || typeof x.id !== 'string' || !SLUG.test(x.id) || !x.review || typeof x.review !== 'object') return null;
  const review: EventReview = {};
  for (const k of ['biblical', 'historical', 'theological'] as const) { const s = sanitizeSignoff(x.review[k]); if (s) review[k] = s; }
  if (!isEventApproved(review)) return null;
  return { id: x.id, review };
}
/** Untrusted-input validation for item 3's 'card' kind: the catalog carries the whole card (unlike event-review)
 * since a card's draft text is dev-only in the bundle — defensively re-checks isCardApproved the same way. */
export function validateRemoteCard(x: any): EncouragementCard | null { // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    if (!x || typeof x.id !== 'string' || !SLUG.test(x.id) || !Array.isArray(x.topicIds) || !x.topicIds.length || x.topicIds.some((t: unknown) => typeof t !== 'string')) return null;
    if (typeof x.title !== 'string' || !x.title.trim() || typeof x.scriptureRef !== 'string' || !parseRef(x.scriptureRef)) return null;
    if (typeof x.encouragement !== 'string' || !x.encouragement.trim()) return null;
    const review: import('../types').CardReview = {};
    for (const k of ['biblical', 'theological'] as const) { const s = sanitizeSignoff(x.review?.[k]); if (s) (review as any)[k] = s; } // eslint-disable-line @typescript-eslint/no-explicit-any
    if (!isCardApproved(review)) return null;
    return {
      id: x.id, topicIds: x.topicIds.slice(0, 20), title: x.title.trim().slice(0, 160), scriptureRef: x.scriptureRef,
      encouragement: x.encouragement.trim().slice(0, 2000),
      ...(typeof x.context === 'string' && x.context.trim() ? { context: x.context.trim().slice(0, 2000) } : {}),
      ...(typeof x.prayer === 'string' && x.prayer.trim() ? { prayer: x.prayer.trim().slice(0, 2000) } : {}),
      ...(typeof x.reflection === 'string' && x.reflection.trim() ? { reflection: x.reflection.trim().slice(0, 2000) } : {}),
      ...(typeof x.relatedLocationId === 'string' ? { relatedLocationId: x.relatedLocationId } : {}),
      ...(typeof x.relatedJourneyId === 'string' ? { relatedJourneyId: x.relatedJourneyId } : {}),
      review,
    };
  } catch { return null; }
}

export function parseManifest(text: string): Manifest {
  if (text.length > MAX_MANIFEST) throw new Error('manifest too large');
  const m = JSON.parse(text);
  if (!m || m.format !== CATALOG_FORMAT || typeof m.schema !== 'number') throw new Error('not a FaithScroll catalog');
  if (m.schema > CATALOG_SCHEMA) throw new Error('catalog schema is newer than this app');
  if (!Number.isInteger(m.version) || m.version < 1) throw new Error('bad version');
  if (typeof m.minAppVersion !== 'string' || !/^\d+\.\d+\.\d+$/.test(m.minAppVersion)) throw new Error('bad minAppVersion');
  if (!Array.isArray(m.items) || m.items.length > MAX_ITEMS || !Array.isArray(m.removed)) throw new Error('bad item lists');
  const KINDS = new Set(['post', 'trivia', 'event-review', 'card']);
  for (const i of m.items) {
    if (!KINDS.has(i.kind) || typeof i.id !== 'string' || !SLUG.test(i.id) || !/^[0-9a-f]{64}$/.test(i.hash) || typeof i.path !== 'string' || !/^items\/(post|trivia|event-review|card)\/[A-Za-z0-9._-]+\.json$/.test(i.path) || i.path.includes('..')) throw new Error(`bad item ${i?.id}`);
  }
  for (const r of m.removed) if (!KINDS.has(r.kind) || typeof r.id !== 'string') throw new Error('bad removed entry');
  if (setHashOf(m.items) !== m.setHash) throw new Error('manifest integrity check failed');
  return m as Manifest;
}

export interface SyncDeps {
  fetchText: (url: string) => Promise<string>; baseUrl: string;
  /** Trusted Ed25519 public keys. Required unless `allowUnsigned` (development builds only). */
  trustedKeys?: TrustedKey[]; allowUnsigned?: boolean; store: CatalogStore; appVersion: string; now?: () => number; concurrency?: number }
export interface SyncResult { status: 'up-to-date' | 'updated' | 'offline' | 'rejected'; version: number; downloaded: number; removed: number; reason?: string }

/** Incremental, atomic, integrity-checked catalog update. Any problem leaves the existing local catalog untouched. */
export async function syncCatalog(d: SyncDeps): Promise<SyncResult> {
  const now = (d.now ?? Date.now)();
  const local = await d.store.state();
  const base = safeExternalUrl(d.baseUrl.replace(/\/?$/, '/'));
  if (!base) return { status: 'rejected', version: local.version, downloaded: 0, removed: 0, reason: 'catalog URL must be https' };
  let manifest: Manifest;
  const keys = d.trustedKeys ?? [];
  if (!keys.length && !d.allowUnsigned) return { status: 'rejected', version: local.version, downloaded: 0, removed: 0, reason: 'no catalog signing key is configured in this build' };
  try {
    const text = await d.fetchText(base + 'manifest.json');
    if (keys.length) {
      let sig;
      try { sig = parseSignatureFile(await d.fetchText(base + 'manifest.sig.json')); } catch (e) { if (/fetch|network|timeout|abort|HTTP (?!404)/i.test(String((e as Error).message))) throw e; throw new Error('catalog is not signed'); }
      if (!verifyManifestSignature(text, sig, keys)) throw new Error('catalog signature is not valid');
    }
    manifest = parseManifest(text);
  } catch (e) {
    const msg = String((e as Error).message);
    const net = /fetch|network|timeout|abort|offline|HTTP/i.test(msg);
    return { status: net ? 'offline' : 'rejected', version: local.version, downloaded: 0, removed: 0, reason: msg };
  }
  if (compareSemver(manifest.minAppVersion, d.appVersion) > 0) return { status: 'rejected', version: local.version, downloaded: 0, removed: 0, reason: 'update the app to read this catalog' };
  if (manifest.expiresAt !== undefined && Date.parse(manifest.expiresAt) < now) return { status: 'rejected', version: local.version, downloaded: 0, removed: 0, reason: 'catalog has expired (the owner must re-publish)' };
  if (manifest.version === local.version && local.setHash && manifest.setHash !== local.setHash) return { status: 'rejected', version: local.version, downloaded: 0, removed: 0, reason: 'conflicting catalog for the same version ignored' };
  if (manifest.version < local.version) return { status: 'rejected', version: local.version, downloaded: 0, removed: 0, reason: 'older catalog ignored' };
  if (manifest.version === local.version && manifest.setHash === local.setHash) { await d.store.markChecked(now); return { status: 'up-to-date', version: local.version, downloaded: 0, removed: 0 }; }

  const have = await d.store.hashes();
  const need = manifest.items.filter((i) => have.get(`${i.kind}:${i.id}`) !== i.hash);
  const upserts: { kind: ItemKind; id: string; hash: string; body: string }[] = [];
  try {
    for (let i = 0; i < need.length; i += d.concurrency ?? 4) {
      const batch = need.slice(i, i + (d.concurrency ?? 4));
      const texts = await Promise.all(batch.map((it) => d.fetchText(base + it.path)));
      batch.forEach((it, k) => {
        const text = texts[k];
        if (text.length > MAX_ITEM) throw new Error(`item ${it.id} too large`);
        if (sha256(text) !== it.hash) throw new Error(`integrity check failed for ${it.id}`);
        const body = JSON.parse(text);
        if (body.kind !== it.kind) throw new Error(`kind mismatch for ${it.id}`);
        const ok = it.kind === 'post' ? validateRemotePost(body.post)
          : it.kind === 'trivia' ? validateRemoteTrivia(body.question)
          : it.kind === 'event-review' ? validateRemoteEventReview(body)
          : validateRemoteCard(body.card);
        if (!ok || (ok as { id: string }).id !== it.id) throw new Error(`invalid item ${it.id}`);
        const stored = it.kind === 'post' ? { post: ok } : it.kind === 'trivia' ? { question: ok } : it.kind === 'event-review' ? ok : { card: ok };
        upserts.push({ kind: it.kind, id: it.id, hash: it.hash, body: JSON.stringify(stored) });
      });
    }
  } catch (e) {
    const msg = String((e as Error).message);
    return { status: /fetch|network|timeout|abort|HTTP/i.test(msg) ? 'offline' : 'rejected', version: local.version, downloaded: 0, removed: 0, reason: msg };
  }
  const listed = new Set(manifest.items.map((i) => `${i.kind}:${i.id}`));
  const removed = [...manifest.removed];
  for (const k of have.keys()) if (!listed.has(k)) { const [kind, ...id] = k.split(':'); removed.push({ kind: kind as ItemKind, id: id.join(':') }); }
  await d.store.apply({ version: manifest.version, setHash: manifest.setHash, now, upserts, removed });
  return { status: 'updated', version: manifest.version, downloaded: upserts.length, removed: removed.length };
}

/** Real network transport with a timeout; rejects on non-2xx so callers treat it as offline. */
export function httpTextFetcher(timeoutMs = 15000): (url: string) => Promise<string> {
  return async (url) => {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { signal: ctl.signal, headers: { accept: 'application/json' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return await r.text();
    } finally { clearTimeout(t); }
  };
}
