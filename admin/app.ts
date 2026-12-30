/// <reference lib="dom" />
/** Browser UI of the local admin dashboard. All user data is written with textContent (never innerHTML). */
import { LOCATIONS } from '../src/data/locations';
import { checkConnection, configError, createRemoteApi, type RemoteConfig } from './remote';
import { analyzeUrl, approveEntry, confirmRelevance, entryDuration, markUnsuitable, replaceVideo, setDuration, bulkImport, canMove, discoveryLinks, findDuplicate, moveEntry, planCatalog, previewEmbedUrl, rejectEntry, requestRevision, setFeatured, SUGGESTED_PLACES, tryMove } from '../src/admin/logic';
import { CATALOG_POSTS, DEV_LOCATION_POSTS } from '../src/data/posts';
import { formatRef, parseRef } from '../src/scripture/ref';
import { PUBLIC_DOMAIN_TRANSLATIONS } from '../src/scripture/license';
import type { LocationPack, PackReview } from '../src/types';
import { OWNER_STATUSES, validateOwnerFile, type Issue, type OwnerEntry, type OwnerFile, type OwnerStatus } from '../src/content/validate';
import type { Manifest } from '../src/catalog/types';
import { CLAIM_BASES, cleanList, cleanTrivia, emptyClaim, emptyLink, emptyPassage, emptyScripture, emptyTrivia, moveItem, referenceHint, removeAt, type Trivia } from '../src/admin/form';
import { storyBody } from '../src/web/site';
import { coverImageGaps, slideshowGaps, MAX_SLIDES } from '../src/content/coverImage';
import { DURATION } from '../src/content/duration';
import { mediaReviewGaps, packReviewGaps } from '../src/content/review';
import type { CoverImage } from '../src/types';
import type { Claim, ScriptureLink, ScriptureRef } from '../src/types';

interface State { library?: (Partial<LocationPack> & { id: string })[]; rev: string; file: OwnerFile; packs: { id: string; name: string; category: string; review?: PackReview }[]; postIds: string[]; dist: Manifest | null }
const meta = (n: string) => document.querySelector<HTMLMetaElement>(`meta[name=${n}]`)?.content ?? '';
const token = meta('admin-token');
const REMOTE = meta('admin-mode') === 'remote';
const CFG_KEY = 'faithscroll-dashboard-connection';
interface RbPlan { ok: boolean; summary: string; fromVersion: number; newVersion: number; changed: boolean; republished: string[]; added: string[]; removed: string[]; issues: Issue[] }
interface Rel { version: number; generatedAt: string; published: number; current: boolean }
let releases: Rel[] = []; let rb: RbPlan | null = null;
let S: State; let sel: string | null = null; let filter: OwnerStatus | 'all' = 'all'; let dirty = false; let note = '';

const localApi = async (path: string, init: RequestInit = {}) => {
  const r = await fetch(path, { ...init, headers: { 'x-admin-token': token, 'content-type': 'application/json', ...(init.headers as Record<string, string> | undefined) } });
  const j = await r.json(); if (!r.ok) throw new Error(j.error ?? r.statusText); return j;
};
let api: (path: string, init?: RequestInit & { headers?: Record<string, string> }) => Promise<any> = localApi; // eslint-disable-line @typescript-eslint/no-explicit-any
type Child = string | Node | null | false | undefined;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener); else if (k === 'class') el.className = String(v); else if (v !== undefined && v !== false) (el as unknown as Record<string, unknown>)[k] = v; }
  for (const c of kids) if (c) el.append(c);
  return el;
}
const ids = () => S.file.entries.map((e) => e.id);
const packIds = () => S.packs.map((p) => p.id);
const lookupPack = (id: string) => { const p = S.packs.find((x) => x.id === id); return p ? ({ id: p.id, review: p.review } as LocationPack) : undefined; };
const validate = (): Issue[] => validateOwnerFile(S.file, packIds(), S.postIds, lookupPack).issues;
const cur = () => S.file.entries.find((e) => e.id === sel) ?? null;
function tidy() {
  for (const e of S.file.entries) {
    if (e.newPack?.coverImage && !e.newPack.coverImage.url && !e.newPack.coverImage.alt && !e.newPack.coverImage.credit && !e.newPack.coverImage.licence) delete e.newPack.coverImage;
    if (e.newPack) { const np = e.newPack; for (const k of ['story', 'application', 'prayerAnchors', 'reflectionQuestions'] as const) if (np[k]) np[k] = cleanList(np[k]!); np.heritage = np.heritage?.filter((c) => c.text.trim()); np.historicalContext = np.historicalContext?.filter((c) => c.text.trim()); np.scripture = np.scripture?.filter((r) => r.reference.trim() || r.summary.trim()); }
    if (e.scriptureLinks) e.scriptureLinks = e.scriptureLinks.filter((l) => l.reference.trim());
    if (e.trivia) e.trivia = cleanTrivia(e.trivia);
  }
}
async function save() {
  tidy(); const r = await api('/api/entries', { method: 'PUT', body: JSON.stringify(S.file), headers: { 'x-base-rev': S.rev } }); S.rev = r.rev; dirty = false; note = 'Saved.'; render(); }
const touch = () => {
  dirty = true;
  // Keep the publishing checklist current while typing (no full re-render, so focus is kept).
  const e = cur(); const old = document.getElementById('publish-checklist');
  if (e && old) old.replaceWith(checklist(e, validate().filter((i) => i.entryId === e.id), (e.slides ? slideshowGaps(e.slides).length === 0 : analyzeUrl(e.url).ok)));
};

function renderSide() {
  const issues = validate();
  const side = document.getElementById('side')!; side.replaceChildren();
  const counts = (s: OwnerStatus) => S.file.entries.filter((e) => e.status === s).length;
  const urlIn = h('input', { placeholder: 'Paste a video/post link to start a draft…', ariaLabel: 'New entry URL' });
  const msg = h('div', { class: 'small' });
  // Instant detection while pasting: platform, format and whether the video is already in the dashboard or the app.
  urlIn.addEventListener('input', () => {
    const t = urlIn.value.trim();
    if (!t || t.includes('\n')) { msg.textContent = ''; msg.className = 'small'; return; }
    const info = analyzeUrl(t);
    if (!info.ok) { msg.textContent = info.error ?? ''; msg.className = 'small err'; return; }
    const dup = findDuplicate(t, S.file, [...DEV_LOCATION_POSTS, ...CATALOG_POSTS]);
    msg.textContent = dup ? `Already ${dup.where === 'app' ? 'in the app' : 'in the dashboard'}: “${dup.title}”` : `${info.platform} · ${info.formatLabel} · new`;
    msg.className = dup ? 'small warn' : 'small ok';
  });
  urlIn.addEventListener('keydown', (ev) => {
    if ((ev as KeyboardEvent).key !== 'Enter') return;
    const dup = urlIn.value.trim() && !urlIn.value.includes('\n') ? findDuplicate(urlIn.value.trim(), S.file, [...DEV_LOCATION_POSTS, ...CATALOG_POSTS]) : null;
    if (dup) { msg.textContent = `Not added: this video is already ${dup.where === 'app' ? 'in the app' : 'in the dashboard'} (“${dup.title}”).`; msg.className = 'small err'; return; }
    const r = bulkImport(urlIn.value, ids(), packIds());
    if (!r.added.length) { msg.textContent = r.skipped[0]?.reason ?? 'Nothing to add'; msg.className = 'small err'; return; }
    S.file.entries.push(...r.added); sel = r.added[0].id; urlIn.value = ''; touch(); render();
  });
  const bulk = h('textarea', { placeholder: 'Bulk import: one link per line, CSV (url,title,creator,profileUrl,pack) or a JSON array. Creates DRAFTS only.', rows: 4 });
  const bulkBtn = h('button', { onclick: () => {
    const r = bulkImport(bulk.value, ids(), packIds());
    S.file.entries.push(...r.added); touch(); bulk.value = '';
    note = `Imported ${r.added.length} draft(s)` + (r.skipped.length ? `; skipped ${r.skipped.length}: ${r.skipped.slice(0, 3).map((s) => s.reason).join(' / ')}` : ''); render();
  } }, 'Import as drafts');
  side.append(h('h1', {}, 'FaithScroll content'), h('div', { class: 'small' }, REMOTE ? 'Saved to your private repository' : 'Local only · nothing is uploaded'), ...(REMOTE ? [btn('Disconnect this device', () => window.dispatchEvent(new Event('faithscroll-disconnect')))] : []), h('h2', {}, 'Add'), urlIn, msg, btn('New photo slideshow', () => { let n = 1; while (ids().includes(`slideshow-${n}`)) n++; S.file.entries.push({ id: `slideshow-${n}`, status: 'draft', url: '', slides: [blankPhoto(), blankPhoto()], title: '', creator: { name: '' }, ownerConfirmedEmbedRights: false }); sel = `slideshow-${n}`; touch(); render(); }), h('div', { style: 'margin-top:8px' }, bulk, bulkBtn));
  const place = h('select', { ariaLabel: 'Place to search for' }, ...SUGGESTED_PLACES.map((p) => h('option', { value: p }, p)));
  const found = h('div', {});
  const drawLinks = () => found.replaceChildren(...discoveryLinks(place.value + ' holy land').map((l) => h('a', { href: l.url, target: '_blank', rel: 'noopener noreferrer', style: 'display:block;padding:8px 0' }, `Search ${l.label} ↗`)));
  place.addEventListener('change', drawLinks); drawLinks();
  side.append(h('h2', {}, 'Discover'), h('div', { class: 'small' }, 'Opens each platform’s own public search. Open a video there, copy its link, and paste it under Add. FaithScroll never scrapes, downloads or re-hosts videos.'), place, found);
  side.append(h('h2', {}, 'Entries'), h('div', { class: 'row' }, ...(['all', ...OWNER_STATUSES] as const).map((s) => h('button', { class: s === filter ? 'p' : '', onclick: () => { filter = s; render(); } }, s === 'all' ? `All ${S.file.entries.length}` : `${s === 'ready' ? 'published' : s === 'approved' ? 'approved, private' : s} ${counts(s)}`))));
  for (const e of S.file.entries.filter((x) => filter === 'all' || x.status === filter)) {
    const n = issues.filter((i) => i.entryId === e.id && i.level === 'error').length;
    side.append(h('div', { class: 'item' + (e.id === sel ? ' on' : ''), onclick: () => { sel = e.id; render(); } },
      h('div', { class: 'row' }, h('b', { class: 'grow' }, (e.featured ? '★ ' : '') + (e.title || '(untitled)')), h('span', { class: 'b ' + e.status }, e.status === 'ready' ? 'published' : e.status)),
      h('div', { class: 'small' }, `${e.id}${n ? ` · ${n} error(s)` : ''}${e.slides?.length ? '' : ` · ${entryDuration(e).label}`}`),
      filter === 'all' ? h('div', { class: 'row' }, btn('↑', () => { S.file = moveEntry(S.file, e.id, -1); touch(); render(); }, '', `Move ${e.title || e.id} up`), btn('↓', () => { S.file = moveEntry(S.file, e.id, 1); touch(); render(); }, '', `Move ${e.title || e.id} down`)) : null));
  }
  side.append(h('h2', {}, 'Release'), h('button', { class: 'p', onclick: () => void release(false) }, 'Check catalog'), ' ', h('button', { onclick: () => void release(true) }, 'Generate catalog'));
  side.append(h('h2', {}, REMOTE ? 'Saved states (history)' : 'Release history'), h('div', { class: 'small' }, 'Restoring an earlier state publishes it as a NEW, higher-numbered, freshly signed release. Apps never go backwards.'));
  for (const r of releases) side.append(h('div', { class: 'item' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, `${REMOTE ? 'Saved state' : 'Version'} ${r.version}${r.current ? (REMOTE ? ' (latest)' : ' (live)') : ''}`), r.current ? null : btn('Restore…', () => void previewRollback(r.version), '', `Preview restoring version ${r.version}`)), h('div', { class: 'small' }, `${r.generatedAt.slice(0, 10)} · ${r.published} published`)));
  side.append(h('div', { class: 'small', style: 'margin-top:8px', id: 'rel' }, S.dist ? `Current release: version ${S.dist.version}, ${S.dist.items.length} items, ${S.dist.removed.length} withdrawn.` : 'No catalog generated yet.'));
}
async function loadReleases() { releases = await api('/api/releases').catch(() => []); }
async function previewRollback(v: number) {
  if (dirty) { note = 'Save or discard your unsaved changes before restoring a release.'; render(); return; }
  try { rb = await api(`/api/rollback?version=${v}`, { method: 'POST' }); } catch (e) { rb = null; note = String((e as Error).message); }
  render();
}
async function applyRollback() {
  if (!rb) return;
  const confirm = rb.republished.length ? '&confirm=1' : '';
  try {
    const r = await api(`/api/rollback?version=${rb.fromVersion}&write=1${confirm}`, { method: 'POST', headers: { 'x-base-rev': S.rev } });
    note = r.written ? REMOTE ? `Restore saved: version ${r.newVersion} is being published (a restore of saved state ${rb.fromVersion}). Cloudflare validates, signs and deploys it in about a minute.` : `Published version ${r.newVersion} (a restore of version ${rb.fromVersion}). Upload content/dist/ to your host.` : r.summary;
  } catch (e) { note = String((e as Error).message); }
  rb = null; S = await api('/api/state'); await loadReleases(); sel = null; render();
}
async function release(write: boolean) {
  if (dirty) await save();
  const r = await api('/api/generate' + (write ? '?write=1' : ''), { method: 'POST' });
  S = await api('/api/state'); await loadReleases();
  note = r.summary + (r.written && !REMOTE ? ' Written to content/dist/.' : '') + (r.issues.filter((i: Issue) => i.level === 'error').length ? ' ' + r.issues.filter((i: Issue) => i.level === 'error').map((i: Issue) => `${i.entryId}: ${i.message}`).join(' | ') : '');
  render();
}
let fieldSeq = 0;
/** Label and control are linked (for/id) so screen readers announce the label. */
function field(label: string, input: HTMLElement) { const id = input.id || `f${++fieldSeq}`; if (/^(INPUT|TEXTAREA|SELECT)$/.test(input.tagName)) input.id = id; return h('div', {}, h('label', { htmlFor: id }, label), input); }
function textField(label: string, value: string, set: (v: string) => void, area = false) {
  const el = area ? h('textarea', { value }) : h('input', { value });
  el.addEventListener('input', () => { set((el as HTMLInputElement).value); touch(); });
  return field(label, el);
}

/* ---------- structured editors (AD-01): no delimiter text anywhere ---------- */
function btn(label: string, fn: () => void, cls = '', title?: string) { return h('button', { type: 'button', class: cls, title, ariaLabel: title ?? label, onclick: fn }, label); }
function listEditor(label: string, help: string, items: string[], set: (v: string[]) => void, o: { area?: boolean; add: string } = { add: 'Add' }) {
  const box = h('div', { class: 'card sub' }, h('label', {}, label), help ? h('div', { class: 'small' }, help) : null);
  items.forEach((v, i) => {
    const inp = o.area ? h('textarea', { value: v }) : h('input', { value: v });
    inp.addEventListener('input', () => { items[i] = (inp as HTMLInputElement).value; set(items); touch(); });
    box.append(h('div', { class: 'row top' }, h('div', { class: 'grow' }, inp), btn('↑', () => { set(moveItem(items, i, -1)); touch(); render(); }, '', 'Move up'), btn('↓', () => { set(moveItem(items, i, 1)); touch(); render(); }, '', 'Move down'), btn('✕', () => { set(removeAt(items, i)); touch(); render(); }, 'd', 'Remove')));
  });
  box.append(btn(o.add, () => { set([...items, '']); touch(); render(); }));
  return box;
}
function chipsEditor(label: string, items: string[], set: (v: string[]) => void) {
  const inp = h('input', { placeholder: 'Type and press Enter', ariaLabel: label });
  inp.addEventListener('keydown', (ev) => { const k = ev as KeyboardEvent; if (k.key === 'Enter' && inp.value.trim()) { k.preventDefault(); set([...items, inp.value.trim()]); touch(); render(); } });
  return h('div', {}, h('label', {}, label), h('div', { class: 'row' }, ...items.map((t, i) => h('span', { class: 'chip' }, t, ' ', btn('✕', () => { set(removeAt(items, i)); touch(); render(); }, 'x', `Remove ${t}`)))), inp);
}
function claimsEditor(label: string, claims: Claim[], set: (v: Claim[]) => void) {
  const box = h('div', { class: 'card sub' }, h('label', {}, label), h('div', { class: 'small' }, 'Pick what kind of statement each one is. Disputed and tradition claims are labelled for readers; they are never presented as fact.'));
  claims.forEach((c, i) => {
    const sel = h('select', { ariaLabel: 'Claim type', title: CLAIM_BASES.find((b) => b.id === c.basis)?.help }, ...CLAIM_BASES.map((b) => h('option', { value: b.id }, b.label)));
    sel.value = c.basis; sel.addEventListener('change', () => { c.basis = sel.value as Claim['basis']; set(claims); touch(); render(); });
    const t = h('textarea', { value: c.text, ariaLabel: 'Claim text' }); t.addEventListener('input', () => { c.text = t.value; set(claims); touch(); });
    box.append(h('div', { class: 'row top' }, sel, h('div', { class: 'grow' }, t), btn('✕', () => { set(removeAt(claims, i)); touch(); render(); }, 'd', 'Remove claim')), h('div', { class: 'small' }, CLAIM_BASES.find((b) => b.id === c.basis)?.help ?? ''));
  });
  box.append(btn('Add claim', () => { set([...claims, emptyClaim()]); touch(); render(); }));
  return box;
}
function refInput(value: string, set: (v: string) => void, label: string) {
  const hint = h('div', { class: 'small' });
  const inp = h('input', { value, placeholder: 'e.g. Mark 1:21-28', ariaLabel: label });
  const upd = () => { const r = referenceHint(inp.value); hint.textContent = r.text; hint.className = 'small ' + (r.ok ? 'ok' : 'err'); };
  inp.addEventListener('input', () => { set(inp.value); touch(); upd(); }); upd();
  return h('div', { class: 'grow' }, inp, hint);
}
function scriptureEditor(refs: ScriptureRef[], set: (v: ScriptureRef[]) => void) {
  const box = h('div', { class: 'card sub' }, h('label', {}, 'Scripture this story draws on'), h('div', { class: 'small' }, 'A real book, chapter and verses, plus your own paraphrase. Do not paste Bible chapters. A short licensed quotation is optional.'));
  refs.forEach((r, i) => {
    const sum = h('textarea', { value: r.summary, ariaLabel: 'Your paraphrase' }); sum.addEventListener('input', () => { r.summary = sum.value; set(refs); touch(); });
    const parts: (Node | null)[] = [h('div', { class: 'row top' }, refInput(r.reference, (v) => { r.reference = v; set(refs); }, 'Scripture reference'), btn('✕', () => { set(removeAt(refs, i)); touch(); render(); }, 'd', 'Remove passage')), field('Your own paraphrase of the passage', sum)];
    if (r.passage) {
      const q = r.passage;
      const tr = h('select', { ariaLabel: 'Translation' }, ...PUBLIC_DOMAIN_TRANSLATIONS.map((t) => h('option', { value: t }, t)), h('option', { value: q.translation }, q.translation)); tr.value = q.translation;
      tr.addEventListener('change', () => { q.translation = tr.value; set(refs); touch(); });
      const lic = h('select', { ariaLabel: 'Licence' }, h('option', { value: 'public-domain' }, 'Public domain'), h('option', { value: 'permission' }, 'By written permission')); lic.value = q.license; lic.addEventListener('change', () => { q.license = lic.value as typeof q.license; set(refs); touch(); });
      parts.push(h('div', { class: 'card sub2' }, h('div', { class: 'row' }, field('Translation', tr), field('Licence', lic)), textField('Attribution', q.attribution, (v) => { q.attribution = v; set(refs); }), textField('Quoted verses (short; never a chapter)', q.text, (v) => { q.text = v; set(refs); }, true), btn('Remove quotation', () => { delete r.passage; set(refs); touch(); render(); }, 'd')));
    } else parts.push(btn('Add licensed quotation', () => { r.passage = emptyPassage(); set(refs); touch(); render(); }));
    box.append(h('div', { class: 'card sub2' }, ...parts));
  });
  box.append(btn('Add passage', () => { set([...refs, emptyScripture()]); touch(); render(); }));
  return box;
}
function linksEditor(links: ScriptureLink[], set: (v: ScriptureLink[]) => void) {
  const box = h('div', { class: 'card sub' }, h('div', { class: 'small' }, 'Extra passages this post connects to (any book, chapter, verse or range). “Thematic” links are shown to people as thematic, not direct, and need a short reason.'));
  links.forEach((l, i) => {
    const rel = h('select', { ariaLabel: 'Relation' }, h('option', { value: 'direct' }, 'Direct'), h('option', { value: 'thematic' }, 'Thematic')); rel.value = l.relation;
    rel.addEventListener('change', () => { l.relation = rel.value as ScriptureLink['relation']; set(links); touch(); render(); });
    const row: Node[] = [h('div', { class: 'row top' }, refInput(l.reference, (v) => { l.reference = v; set(links); }, 'Linked reference'), rel, btn('✕', () => { set(removeAt(links, i)); touch(); render(); }, 'd', 'Remove link'))];
    if (l.relation === 'thematic') row.push(textField('Why it is related (required)', l.note ?? '', (v) => { l.note = v || undefined; set(links); }));
    box.append(h('div', { class: 'card sub2' }, ...row));
  });
  box.append(btn('Add connection', () => { set([...links, emptyLink()]); touch(); render(); }));
  return box;
}
function triviaEditor(qs: Trivia[], prefix: string, set: (v: Trivia[]) => void) {
  const box = h('div', { class: 'card sub' });
  qs.forEach((q, i) => {
    const opts = q.options.map((o, k) => {
      const radio = h('input', { type: 'radio', name: `correct-${q.id}`, checked: q.correctIndex === k, style: 'width:auto', ariaLabel: `Option ${k + 1} is correct` });
      radio.addEventListener('change', () => { q.correctIndex = k; set(qs); touch(); });
      const inp = h('input', { value: o, placeholder: `Option ${k + 1}`, ariaLabel: `Option ${k + 1}` }); inp.addEventListener('input', () => { q.options[k] = inp.value; set(qs); touch(); });
      return h('div', { class: 'row' }, radio, h('div', { class: 'grow' }, inp));
    });
    box.append(h('div', { class: 'card sub2' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, `Question ${i + 1}`), btn('✕', () => { set(removeAt(qs, i)); touch(); render(); }, 'd', 'Remove question')),
      textField('Question', q.question, (v) => { q.question = v; set(qs); }), h('label', {}, 'Answers (select the correct one)'), ...opts,
      textField('Explanation (what the passage shows)', q.explanation, (v) => { q.explanation = v; set(qs); }, true), field('Scripture reference', refInput(q.reference, (v) => { q.reference = v; set(qs); }, 'Trivia reference'))));
  });
  box.append(btn('Add trivia question', () => { set([...qs, emptyTrivia(qs.map((x) => x.id), prefix)]); touch(); render(); }));
  return box;
}
function signoff(label: string, rv: PackReview, k: keyof PackReview) {
  const cur = rv[k]; const by = h('input', { value: cur?.by ?? '', placeholder: 'Reviewer name', ariaLabel: `${label} reviewer` }); const on = h('input', { type: 'date', value: cur?.on ?? '', ariaLabel: `${label} date` });
  const upd = () => { if (by.value.trim() || on.value) rv[k] = { by: by.value.trim(), on: on.value }; else delete rv[k]; touch(); };
  by.addEventListener('input', upd); on.addEventListener('input', upd);
  return h('div', {}, h('label', {}, `${label} — reviewer and date`), h('div', { class: 'row' }, h('div', { class: 'grow' }, by), on));
}
/** The fields that record one authorized photograph and who confirmed the rights. Shared by the cover photo and every slideshow photo. */
function photoFields(ci: CoverImage, refresh: () => void): Node[] {
  const t = (label: string, k: 'url' | 'alt' | 'credit' | 'licence' | 'sourceUrl' | 'confirmedBy' | 'confirmedOn') => textField(label, (ci[k] as string | undefined) ?? '', (v) => { if (v.trim() || k !== 'sourceUrl') (ci as unknown as Record<string, string>)[k] = v; else delete ci.sourceUrl; show(); refresh(); });
  const c = h('input', { type: 'checkbox', checked: ci.rightsConfirmed, style: 'width:auto' }); c.addEventListener('change', () => { ci.rightsConfirmed = c.checked; touch(); refresh(); });
  // Preview straight from the owner's https link (the browser loads it; nothing is copied). Lets you check on your phone that the link really shows the picture.
  const pv = h('img', { alt: 'Preview of the photo', referrerPolicy: 'no-referrer', loading: 'lazy', style: 'max-width:100%;max-height:200px;border-radius:10px;margin-top:6px;display:' + (/^https:\/\//i.test(ci.url) ? 'block' : 'none') });
  if (/^https:\/\//i.test(ci.url)) pv.src = ci.url;
  const show = () => { if (/^https:\/\/[^\s]+$/i.test(ci.url)) { if (pv.src !== ci.url) pv.src = ci.url; pv.style.display = 'block'; } else pv.style.display = 'none'; };
  return [t('Image link (https)', 'url'), pv, t('Alt text (what the picture shows)', 'alt'), t('Credit line shown on the image', 'credit'), t('Licence or permission', 'licence'), t('Where the licence can be checked (link, optional)', 'sourceUrl'),
    h('label', {}, c, ' A person has checked that this image may be used in FaithScroll'), t('Checked by (name)', 'confirmedBy'), t('Date checked (YYYY-MM-DD)', 'confirmedOn')];
}
const blankPhoto = (): CoverImage => ({ url: '', alt: '', credit: '', licence: '', rightsConfirmed: false, confirmedBy: '', confirmedOn: '' });
/** Optional authorized cover photograph. Shown in the app only when every field is complete and the rights box is ticked. */
function coverEditor(np: Partial<LocationPack>) {
  const ci = (np.coverImage ??= blankPhoto());
  const status = h('div', { class: 'small' });
  const refresh = () => {
    const gaps = coverImageGaps(ci); const empty = !ci.url && !ci.alt && !ci.credit && !ci.licence;
    status.className = empty ? 'small' : gaps.length ? 'warn' : 'ok';
    status.textContent = empty ? 'No photograph: the original cover art is used.' : gaps.length ? 'Will not be shown yet. Missing: ' + gaps.join('; ') : 'Complete: this photograph will be shown on Discover.';
  };
  refresh();
  return h('div', { class: 'card sub' }, h('b', {}, 'Cover photograph (optional)'),
    h('p', { class: 'small' }, 'Use only an image you own, have licensed or that is public domain. FaithScroll never fetches or copies images for you. Leave empty to use the original cover art.'),
    ...photoFields(ci, refresh), status);
}
/** Authorized photo slideshow: 2–12 photos, each with its own credit, licence and a named person who confirmed the rights. */
function slideshowEditor(e: OwnerEntry) {
  const slides = e.slides!;
  const status = h('div', { class: 'small', id: 'slide-status' });
  const refresh = () => { const g = slideshowGaps(slides); status.className = g.length ? 'warn' : 'ok'; status.textContent = g.length ? 'Not ready to publish. Missing: ' + g.join('; ') : `Complete: ${slides.length} authorized photos.`; };
  refresh();
  const box = h('div', { class: 'card sub' }, h('b', {}, `Photo slideshow (${slides.length} of ${MAX_SLIDES} photos)`),
    h('p', { class: 'small' }, 'Use only images you own, have licensed or that are public domain. FaithScroll never downloads or re-hosts them: the app loads each photo from the https link you give. Every photo is credited on screen.'));
  slides.forEach((sl, i) => {
    box.append(h('div', { class: 'card sub' }, h('b', {}, `Photo ${i + 1}`), ...photoFields(sl, refresh),
      h('div', { class: 'row' },
        i > 0 ? btn('Move earlier', () => { [slides[i - 1], slides[i]] = [slides[i], slides[i - 1]]; touch(); render(); }) : null,
        i < slides.length - 1 ? btn('Move later', () => { [slides[i + 1], slides[i]] = [slides[i], slides[i + 1]]; touch(); render(); }) : null,
        btn('Remove photo', () => { slides.splice(i, 1); touch(); render(); }))));
  });
  box.append(h('div', { class: 'row' }, slides.length < MAX_SLIDES ? btn('Add photo', () => { slides.push(blankPhoto()); touch(); render(); }) : null), status);
  return box;
}


/** Duration and suitability under the main-feed policy, plus the "unsuitable → replace" actions. Shown during review. */
function durationPanel(e: OwnerEntry) {
  const a = entryDuration(e);
  const sec = h('input', { type: 'number', min: '1', step: '1', value: e.durationSec ? String(e.durationSec) : '', ariaLabel: 'Video length in seconds', placeholder: 'seconds, e.g. 45' }) as HTMLInputElement;
  const exBy = h('input', { value: e.durationException?.by ?? '', placeholder: 'Approver name', ariaLabel: 'Short-video approver' }) as HTMLInputElement;
  const exWhy = h('input', { value: e.durationException?.reason ?? '', placeholder: 'Why this short video is worth keeping', ariaLabel: 'Short-video reason' }) as HTMLInputElement;
  const save = () => { const r = setDuration(S.file, e.id, Number(sec.value), 'staff', { by: exBy.value, on: new Date().toISOString().slice(0, 10), reason: exWhy.value }); if (!r.ok) { note = r.reason ?? ''; render(); return; } S.file = r.file; touch(); note = 'Duration saved.'; render(); };
  const newUrl = h('input', { placeholder: 'Paste the replacement link', ariaLabel: 'Replacement video link' }) as HTMLInputElement;
  return h('div', { class: 'card', id: 'sec-duration' },
    h('div', { class: 'row' }, h('b', { class: 'grow' }, 'Duration and suitability'), h('span', { class: a.suitable ? 'ok' : a.level === 'unknown' ? 'warn' : 'err', id: 'duration-badge' }, a.label)),
    h('p', { class: 'small' }, a.message),
    h('p', { class: 'small' }, `Policy: preferred ${DURATION.preferredMin}–${DURATION.preferredMax} s · recommended minimum ${DURATION.recommendedMin} s · main-feed maximum ${DURATION.max} s. Under ${DURATION.recommendedMin} s needs a manual exception. Take the length from the player or the original post${e.durationSource ? ` (recorded as ${e.durationSource === 'official' ? 'official player metadata' : 'entered by staff'})` : ''}.`),
    h('div', { class: 'row' }, field('Length (seconds)', sec), btn('Save duration', save, 'p')),
    h('div', { class: 'row' }, field('Exception: approved by (only if under 15 s)', exBy), field('Reason', exWhy)),
    e.replacedOn ? h('div', { class: 'row' }, h('span', { class: e.relevanceReview ? 'ok' : 'warn', id: 'relevance-badge' }, e.relevanceReview ? `Relevance confirmed by ${e.relevanceReview.by}` : 'Video replaced: confirm the explanation, Scripture and prayer fit the new video before approval'), e.relevanceReview ? null : btn('Confirm relevance reviewed', () => { const who = window.prompt('Reviewer name: you read the explanation, Scripture and prayer against the NEW video and they still fit (edit them first if not).') ?? ''; const r = confirmRelevance(S.file, e.id, who, new Date().toISOString().slice(0, 10)); if (!r.ok) { note = r.reason ?? ''; render(); return; } S.file = r.file; touch(); render(); })) : null,
    e.unsuitableReason ? h('p', { class: 'err' }, `Marked unsuitable: ${e.unsuitableReason}`) : null,
    h('div', { class: 'row' },
      e.status !== 'rejected' && e.status !== 'unpublished' ? btn('Mark unsuitable', () => { const why = window.prompt('Why is this video unsuitable? (e.g. embedding restricted, removed, wrong place). You will replace it; no debugging needed.') ?? ''; const r = markUnsuitable(S.file, e.id, why); if (!r.ok) { note = `Not marked: ${r.reason}`; render(); return; } S.file = r.file; touch(); note = 'Marked unsuitable. Paste a replacement video below.'; render(); }) : null),
    e.status !== 'ready' ? h('div', { class: 'row' }, field('Replace this video (keeps the teaching text; review and approval start over)', newUrl), btn('Replace video', () => { const r = replaceVideo(S.file, e.id, newUrl.value, [...DEV_LOCATION_POSTS, ...CATALOG_POSTS]); if (!r.ok) { note = `Not replaced: ${r.reason}`; render(); return; } S.file = r.file; touch(); note = 'Video replaced. The entry is a draft again: enter its duration and send it to review.'; render(); })) : null);
}

/** Publishing checklist: the order a story is prepared in, each step ticked from the entry itself. Software never ticks a human step on its own. */
function checklist(e: OwnerEntry, issues: Issue[], urlOk: boolean) {
  const pk = (e.pack ? S.packs.find((p) => p.id === e.pack) : e.newPack) as { review?: PackReview; scripture?: unknown[] } | undefined;
  const packErrors = issues.filter((i) => i.level === 'error' && /^newPack:/.test(i.message));
  const mr = e.mediaReview;
  const steps: { n: number; label: string; hint: string; done: boolean; jump: string }[] = [
    { n: 1, label: 'Link', hint: 'A YouTube, TikTok, Instagram or Facebook link that the app can embed.', done: urlOk, jump: 'sec-source' },
    { n: 2, label: 'Title and creator', hint: 'Your own title, and the creator’s name for attribution.', done: !!e.title.trim() && !!e.creator?.name?.trim(), jump: 'sec-source' },
    { n: 3, label: 'Context', hint: 'Story, heritage and historical claims labelled by basis, spiritual meaning and application.', done: !!e.pack || (!!e.newPack && packErrors.length === 0), jump: 'sec-teaching' },
    { n: 4, label: 'Scripture', hint: 'At least one passage connected to the story.', done: !!e.pack || ((e.newPack?.scripture?.length ?? 0) > 0), jump: 'sec-scripture' },
    { n: 5, label: 'Prayer', hint: 'A prayer that echoes the story’s own wording (prayer anchors).', done: !!e.pack || (!!e.newPack?.prayer?.trim() && (e.newPack?.prayerAnchors?.length ?? 0) > 0), jump: 'sec-teaching' },
    { n: 6, label: 'Rights and attribution', hint: 'You reviewed the provider’s embed terms, and a person confirmed attribution and embedding rights.', done: !!e.ownerConfirmedEmbedRights && !!mr && !!mr.attributionConfirmed && !!mr.embeddingRightsConfirmed, jump: 'sec-review' },
    { n: 7, label: 'Human review', hint: 'A named person watched the media; biblical, historical and theological reviewers signed off the teaching text.', done: mediaReviewGaps(mr).length === 0 && (pk ? packReviewGaps({ review: pk.review }).length === 0 : false), jump: 'sec-review' },
    { n: 8, label: 'All checks pass', hint: 'No errors in the checks list below.', done: issues.every((i) => i.level !== 'error'), jump: 'sec-checks' },
  ];
  const left = steps.filter((x) => !x.done).length;
  const row = (x: (typeof steps)[number]) => h('button', { class: 'step ' + (x.done ? 'done' : ''), title: x.hint, onclick: () => document.getElementById(x.jump)?.scrollIntoView({ behavior: 'smooth' }) },
    h('span', { class: 'mark' }, x.done ? '✓' : String(x.n)), h('span', {}, x.label));
  return h('div', { class: 'card', id: 'publish-checklist' }, h('div', { class: 'row' }, h('b', { class: 'grow' }, 'Publishing checklist'), h('span', { class: left ? 'warn' : 'ok' }, left ? `${left} step${left === 1 ? '' : 's'} left` : 'Ready to publish')),
    h('div', { class: 'steps' }, ...steps.map(row)),
    h('p', { class: 'small' }, left ? 'Select a step to jump to it. Hover for what it needs. Publish becomes available when every step is done.' : 'Every step is complete. Use Publish above, Save, then Generate catalog to release it.'));
}
function renderMain() {
  const main = document.getElementById('main')!; main.replaceChildren();
  if (note) main.append(h('div', { class: 'card' }, note));
  if (rb) {
    const names = (l: string[]) => l.map((k) => k.replace(/^post:/, '').replace(/^trivia:/, 'trivia ')).join(', ') || 'none';
    main.append(h('div', { class: 'card' }, h('h2', {}, `Restore version ${rb.fromVersion}`), h('p', {}, rb.summary),
      rb.ok && rb.changed ? h('div', {}, h('p', { class: 'small' }, `Goes live again or is added: ${names([...rb.added, ...rb.republished])}`), h('p', { class: 'small' }, `Taken down: ${names(rb.removed)}`)) : null,
      rb.republished.length ? h('p', { class: 'warn' }, `Warning: ${names(rb.republished)} had been taken down since. Restoring puts them back in front of everyone. Only continue if that is intended (for example, it was not a creator or legal removal).`) : null,
      ...rb.issues.filter((i) => i.level === 'error').map((i) => h('p', { class: 'err' }, `${i.entryId}: ${i.message}`)),
      h('div', { class: 'row' }, rb.ok && rb.changed ? btn(rb.republished.length ? `Restore and republish as version ${rb.newVersion}` : `Restore as version ${rb.newVersion}`, () => void applyRollback(), 'p') : null, btn('Cancel', () => { rb = null; render(); }))));
  }
  const e = cur();
  if (!e) { main.append(h('p', { class: 'small' }, 'Paste a link on the left to begin, or pick an entry. Drafts can be incomplete; publishing requires every check to pass.')); return; }
  const isShow = !!e.slides;
  const info = isShow ? ({ ok: slideshowGaps(e.slides).length === 0 } as ReturnType<typeof analyzeUrl>) : analyzeUrl(e.url);
  const issues = validate().filter((i) => i.entryId === e.id);
  main.append(h('h1', {}, e.title || 'Untitled entry'),
    h('div', { class: 'row' }, h('span', { class: 'b ' + e.status }, e.status === 'ready' ? 'published' : e.status), dirty ? h('span', { class: 'warn' }, 'unsaved changes') : null,
      h('div', { class: 'grow' }),
      ...OWNER_STATUSES.filter((s) => canMove(e.status, s)).map((s) => h('button', { onclick: () => {
        if (s === 'approved') { const who = window.prompt('Approver’s name (kept privately). Approving does NOT publish.') ?? ''; const r = approveEntry(S.file, e.id, who, new Date().toISOString().slice(0, 10), packIds(), S.postIds, lookupPack); if (!r.ok) { note = `Not approved: ${r.reason}`; render(); return; } S.file = r.file; touch(); note = 'Approved and still private. Publish it when you are ready.'; render(); return; }
        if (s === 'rejected') { const why = window.prompt('Why is this entry rejected? (kept privately, shown only to staff)') ?? ''; const r = rejectEntry(S.file, e.id, why); if (!r.ok) { note = `Not rejected: ${r.reason}`; render(); return; } S.file = r.file; touch(); note = 'Rejected. It will never ship unless moved back to draft.'; render(); return; }
        if (s === 'draft' && e.status === 'review') { const why = window.prompt('What needs to change? (this note stays on the entry until it is resubmitted)') ?? ''; const r = requestRevision(S.file, e.id, why); if (!r.ok) { note = `Not sent back: ${r.reason}`; render(); return; } S.file = r.file; touch(); note = 'Sent back for revision with your note.'; render(); return; }
        const r = tryMove(S.file, e.id, s, packIds(), S.postIds, lookupPack);
        if (!r.ok) { note = `Cannot move to ${s}: ${r.reason}`; render(); return; }
        S.file = r.file; touch(); note = `Moved to ${s === 'ready' ? 'published' : s}. ${REMOTE ? 'Save to ' + (s === 'ready' ? 'publish it' : 'record it') + '.' : 'Save, then Generate catalog to release it.'}`; render();
      } }, s === 'ready' ? 'Publish' : s === 'approved' ? 'Approve (stays private)' : s === 'unpublished' ? 'Unpublish' : s === 'rejected' ? 'Reject' : s === 'draft' && e.status === 'review' ? 'Send back for revision' : `Move to ${s}`)),
      e.status === 'ready' ? btn(e.featured ? 'Unfeature' : 'Feature', () => { const r = setFeatured(S.file, e.id, !e.featured); if (!r.ok) { note = r.reason ?? ''; render(); return; } S.file = r.file; touch(); render(); }) : null,
      h('button', { class: 'p', onclick: () => void save().catch((x) => { note = String(x.message); render(); }) }, 'Save')));
  const dupOf = !isShow && e.url ? findDuplicate(e.url, S.file, [...DEV_LOCATION_POSTS, ...CATALOG_POSTS], e.id) : null;
  if (e.revisionNote) main.append(h('div', { class: 'warn', style: 'padding:8px 0' }, (e.status === 'rejected' ? 'Rejected: ' : 'Revision requested: ') + e.revisionNote));
  if (dupOf) main.append(h('div', { class: 'err' }, `Duplicate: this video is already ${dupOf.where === 'app' ? 'in the app' : 'in the dashboard'} (“${dupOf.title}”). Reject or delete one of them.`));
  const u = h('input', { value: e.url });
  const badge = h('div', { class: info.ok ? 'ok' : 'err' }, info.ok ? `${info.platform} · ${info.formatLabel} · id ${info.id}` : info.error);
  u.addEventListener('change', () => { e.url = u.value.trim(); touch(); render(); });
  main.append(checklist(e, issues, info.ok));
  main.append(h('h2', { id: 'sec-source' }, 'Source'));
  if (isShow) main.append(slideshowEditor(e), btn('Use a video link instead', () => { delete e.slides; touch(); render(); }));
  else main.append(field('Link (YouTube, TikTok, Instagram or Facebook)', u), badge, btn('Make this a photo slideshow instead', () => { e.url = ''; e.slides = [blankPhoto(), blankPhoto()]; touch(); render(); }));

  if (!isShow) main.append(durationPanel(e));
  main.append(textField('Your own title (not the creator’s caption)', e.title, (v) => (e.title = v)));
  main.append(textField('Creator name (attribution)', e.creator?.name ?? '', (v) => (e.creator = { ...e.creator, name: v })), textField('Creator profile link', e.creator?.profileUrl ?? '', (v) => (e.creator = { ...e.creator, profileUrl: v || undefined })));
  const rights = h('input', { type: 'checkbox', checked: !!e.ownerConfirmedEmbedRights, style: 'width:auto' });
  rights.addEventListener('change', () => { e.ownerConfirmedEmbedRights = rights.checked; touch(); });
  main.append(h('label', {}, rights, ' I have reviewed this provider’s embed terms and have any permission I need (required to publish)'));

  // CT-01: human review attestations. Only enter these once the named person has actually done the review.
  const mr = (e.mediaReview ??= { watchedBy: '', watchedOn: '', attributionConfirmed: false, embeddingRightsConfirmed: false });
  const chk = (label: string, key: 'attributionConfirmed' | 'embeddingRightsConfirmed') => { const c = h('input', { type: 'checkbox', checked: mr[key], style: 'width:auto' }); c.addEventListener('change', () => { mr[key] = c.checked; touch(); }); return h('label', {}, c, ' ' + label); };
  main.append(h('h2', { id: 'sec-review' }, 'Human review (required to publish)'), h('p', { class: 'small' }, 'Record these only after a real person has done the review. Software never fills them in. Unreviewed items stay development-only and cannot enter a production catalog.'),
    textField('Reviewer who WATCHED this media (name)', mr.watchedBy, (v) => (mr.watchedBy = v)), textField('Date watched (YYYY-MM-DD)', mr.watchedOn, (v) => (mr.watchedOn = v)),
    chk('Creator attribution confirmed', 'attributionConfirmed'), chk('Embedding rights confirmed for this media', 'embeddingRightsConfirmed'),
    textField('Rights evidence (where the permission or the provider’s embed terms were checked: link, e-mail date, licence)', mr.evidence ?? '', (v) => { if (v.trim()) mr.evidence = v; else delete mr.evidence; }, true));
  if (e.newPack) {
    const rv = (e.newPack.review ??= {});
    for (const [k, label] of [['biblical', 'Biblical accuracy'], ['historical', 'Historical / archaeological'], ['theological', 'Theological']] as const) main.append(signoff(label, rv, k));
  }

  main.append(h('h2', { id: 'sec-teaching' }, 'Heritage & teaching'));
  const mode = h('select', {}, h('option', { value: 'existing' }, 'Use an existing location pack'), h('option', { value: 'new' }, 'Write a new pack'));
  mode.value = e.pack ? 'existing' : 'new';
  mode.addEventListener('change', () => { if (mode.value === 'existing') { e.pack = S.packs[0].id; delete e.newPack; } else { delete e.pack; e.newPack = { id: `${e.id}-pack`, language: 'en' }; } touch(); render(); });
  main.append(mode);
  if (e.pack !== undefined) {
    const sel2 = h('select', {}, ...S.packs.map((p) => h('option', { value: p.id }, `${p.name} — ${p.category}`)));
    sel2.value = e.pack; sel2.addEventListener('change', () => { e.pack = sel2.value; touch(); render(); }); main.append(sel2);
  } else {
    const np = (e.newPack ??= { language: 'en' }) as Partial<LocationPack> & { id?: string };
    if (S.library?.length) {
      const lib = h('select', { ariaLabel: 'Fill from library pack' }, h('option', { value: '' }, `Fill from the content library (${S.library.length} unreviewed drafts)…`), ...S.library.map((l) => h('option', { value: l.id }, `${l.name} — ${l.category}`)));
      lib.addEventListener('change', () => {
        const src = S.library!.find((l) => l.id === lib.value); if (!src) return;
        const used = new Set(S.file.entries.map((x) => x.newPack?.id).filter(Boolean));
        const copy = JSON.parse(JSON.stringify(src)) as Partial<LocationPack> & { id: string };
        copy.id = used.has(copy.id) ? `${copy.id}-${e.id}`.slice(0, 60) : copy.id; delete copy.review;
        e.newPack = copy; touch(); note = 'Library text copied in. It is an unreviewed draft: have it reviewed by named people, then attach real, rights-checked media.'; render();
      });
      main.append(field('Start from a prepared pack', lib));
    }
    const T = (k: 'id' | 'name' | 'region' | 'modernSetting' | 'category' | 'language' | 'spiritual' | 'prayer' | 'reflection', label: string, area = false) => textField(label, (np[k] as string | undefined) ?? '', (v) => { (np as Record<string, unknown>)[k] = v; }, area);
    const L = (k: 'story' | 'application' | 'prayerAnchors' | 'reflectionQuestions') => (np[k] ?? []) as string[];
    const setL = (k: 'story' | 'application' | 'prayerAnchors' | 'reflectionQuestions') => (v: string[]) => { np[k] = v; };
    const C = (k: 'topics' | 'characters' | 'miracles' | 'events', label: string) => chipsEditor(label, (np[k] ?? []) as string[], (v) => { np[k] = v; });
    main.append(h('div', { class: 'row' }, T('name', 'Place name'), T('region', 'Region'), T('modernSetting', 'Modern setting')), h('div', { class: 'row' }, T('id', 'Pack id (lowercase-slug)'), T('category', 'Category (e.g. Miracles)'), T('language', 'Language (BCP-47, e.g. en)')),
      listEditor('Story', 'Your own retelling, one paragraph per box (about 100+ words in total).', L('story'), setL('story'), { area: true, add: 'Add paragraph' }),
      claimsEditor('Biblical heritage', np.heritage ?? [], (v) => { np.heritage = v; }), claimsEditor('Historical context', np.historicalContext ?? [], (v) => { np.historicalContext = v; }),
      T('spiritual', 'Spiritual meaning', true), listEditor('Living it today', 'Concrete everyday applications.', L('application'), setL('application'), { area: true, add: 'Add application' }),
      C('topics', 'Topics'), C('characters', 'Characters'), C('miracles', 'Miracles'), C('events', 'Events'),
      scriptureEditor(np.scripture ?? [], (v) => { np.scripture = v; }),
      T('prayer', 'Prayer', true), listEditor('Prayer anchors', 'Phrases the prayer must echo; each must also appear in the teaching text.', L('prayerAnchors'), setL('prayerAnchors'), { add: 'Add anchor' }),
      T('reflection', 'Reflection', true), listEditor('Reflection questions', '', L('reflectionQuestions'), setL('reflectionQuestions'), { area: true, add: 'Add reflection question' }), coverEditor(np));
  }
  main.append(h('h2', { id: 'sec-scripture' }, 'Scripture connections'), linksEditor(e.scriptureLinks ?? [], (v) => { if (v.length) e.scriptureLinks = v; else delete e.scriptureLinks; }));
  main.append(h('h2', {}, 'Bible trivia (optional)'), triviaEditor(e.trivia ?? [], e.id, (v) => { if (v.length) e.trivia = v; else delete e.trivia; }));

  main.append(h('h2', { id: 'sec-checks' }, 'Checks'));
  main.append(issues.length ? h('ul', {}, ...issues.map((i) => h('li', { class: i.level === 'error' ? 'err' : 'warn' }, `${i.level}: ${i.message}`))) : h('div', { class: 'ok' }, 'All checks pass.'));

  main.append(h('h2', {}, 'Preview (the same text the public story page shows)'));
  const embed = previewEmbedUrl(e.url);
  const pk = (e.pack ? LOCATIONS[e.pack as keyof typeof LOCATIONS] : e.newPack) as LocationPack | undefined;
  main.append(h('div', { class: 'card' }, embed ? h('iframe', { src: embed, allow: 'encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin', title: 'Preview player' }) : h('div', { class: 'small' }, info.ok ? `${info.platform} previews need the provider’s own player script; they are verified in a browser or on a device, not here.` : '')));
  if (pk?.story) {
    // Rendered by the same function as the public site, inside a script-less sandboxed frame (all text is escaped by that function).
    const doc = '<!doctype html><meta charset=utf-8><style>body{font:16px/1.6 \'Iowan Old Style\',Palatino,Georgia,serif;color:#23201A;background:#F6F1E6;margin:16px}</style>' + storyBody({ id: e.id, title: e.title || '(title)', media: { provider: 'youtube', format: 'video', id: '', url: e.url }, creator: { name: e.creator?.name || '(creator needed)' }, sourcePlatform: info.platform ?? '', verification: { status: 'unverified', checkedOn: '', method: '' }, biblicalLocation: null, pack: { ...pk, heritage: pk.heritage ?? [], historicalContext: pk.historicalContext ?? [], application: pk.application ?? [], scripture: pk.scripture ?? [], story: pk.story ?? [] } as LocationPack }, e.status === 'ready');
    main.append(h('iframe', { srcdoc: doc, sandbox: '', title: 'Story preview', style: 'aspect-ratio:auto;height:420px;background:#F6F1E6' }));
  }

  if (e.status === 'draft') main.append(h('p', {}, h('button', { class: 'd', onclick: () => { if (confirm('Delete this draft?')) { S.file.entries = S.file.entries.filter((x) => x !== e); sel = null; touch(); render(); } } }, 'Delete draft')));
}
function render() { renderSide(); renderMain(); note = note && !dirty ? note : note; }
async function boot() {
  try { S = await api('/api/state'); await loadReleases(); render(); }
  catch (e) { document.getElementById('main')!.textContent = 'Could not load: ' + (e as Error).message; if (REMOTE) { document.getElementById('main')!.append(h('p', {}, btn('Change connection', () => { forget(); void start(); }))); } }
}
const stored = (): RemoteConfig | null => { try { return JSON.parse(localStorage.getItem(CFG_KEY) ?? sessionStorage.getItem(CFG_KEY) ?? 'null'); } catch { return null; } };
function forget() { localStorage.removeItem(CFG_KEY); sessionStorage.removeItem(CFG_KEY); }
/** Phone mode: connect to the private content repository with a fine-grained token. The token stays on this device only. */
function connectScreen(msg = '') {
  document.getElementById('side')!.replaceChildren(h('h1', {}, 'FaithScroll content'), h('div', { class: 'small' }, 'Phone dashboard'));
  const prev = stored();
  const o = h('input', { value: prev?.owner ?? '', autocapitalize: 'none', autocomplete: 'off', placeholder: 'GitHub user or organisation' });
  const r = h('input', { value: prev?.repo ?? 'FaithScroll-content', autocapitalize: 'none', autocomplete: 'off' });
  const b = h('input', { value: prev?.branch ?? 'main', autocapitalize: 'none', autocomplete: 'off' });
  const t = h('input', { type: 'password', autocomplete: 'off', placeholder: 'github_pat_…' });
  const keep = h('input', { type: 'checkbox', checked: true, style: 'width:auto' });
  const out = h('p', { class: 'small' }, msg);
  const go = btn('Connect', async () => {
    const cfg: RemoteConfig = { owner: o.value.trim(), repo: r.value.trim(), branch: b.value.trim(), token: t.value.trim() };
    const bad = configError(cfg); if (bad) { out.className = 'err'; out.textContent = bad; return; }
    out.className = 'small'; out.textContent = 'Checking…';
    const chk = await checkConnection(cfg, (u, i) => fetch(u, i as RequestInit) as never).catch((e: Error) => ({ ok: false, message: e.message }));
    if (!chk.ok) { out.className = 'err'; out.textContent = chk.message; return; }
    forget(); (keep.checked ? localStorage : sessionStorage).setItem(CFG_KEY, JSON.stringify(cfg));
    void start();
  }, 'p');
  document.getElementById('main')!.replaceChildren(h('h1', {}, 'Connect your content repository'),
    h('p', { class: 'small' }, 'Your entries (including reviewer names and rights notes) are saved to your PRIVATE content repository, never to the public code repository, and published by a workflow in that repository that signs them. Create a fine-grained token limited to this one repository with “Contents: read and write” and “Actions: read and write”. The token is kept only on this device.'),
    field('Owner', o), field('Repository', r), field('Branch', b), field('Token', t),
    h('label', {}, keep, ' Remember on this device'), out, go);
}
async function start() {
  if (!REMOTE) return boot();
  const cfg = stored();
  if (!cfg || configError(cfg)) return connectScreen();
  api = createRemoteApi(cfg, (u, i) => fetch(u, i as RequestInit) as never) as typeof api;
  window.addEventListener('faithscroll-disconnect', () => { forget(); void start(); }, { once: true });
  return boot();
}
void start();
window.addEventListener('beforeunload', (ev) => { if (dirty) ev.preventDefault(); });
void planCatalog; // shared with the server; imported so the browser bundle type-checks the same API
