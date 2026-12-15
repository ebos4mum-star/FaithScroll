/// <reference lib="dom" />
/** Browser UI of the local admin dashboard. All user data is written with textContent (never innerHTML). */
import { LOCATIONS } from '../src/data/locations';
import { analyzeUrl, bulkImport, canMove, linksToText, packToText, planCatalog, previewEmbedUrl, textToLinks, textToPack, textToTrivia, triviaToText, tryMove, type PackText } from '../src/admin/logic';
import { formatRef, parseRef } from '../src/scripture/ref';
import { PUBLIC_DOMAIN_TRANSLATIONS } from '../src/scripture/license';
import type { LocationPack, PackReview } from '../src/types';
import { OWNER_STATUSES, validateOwnerFile, type Issue, type OwnerEntry, type OwnerFile, type OwnerStatus } from '../src/content/validate';
import type { Manifest } from '../src/catalog/types';

interface State { rev: string; file: OwnerFile; packs: { id: string; name: string; category: string; review?: PackReview }[]; postIds: string[]; dist: Manifest | null }
const token = document.querySelector<HTMLMetaElement>('meta[name=admin-token]')!.content;
let S: State; let sel: string | null = null; let filter: OwnerStatus | 'all' = 'all'; let dirty = false; let note = '';

const api = async (path: string, init: RequestInit = {}) => {
  const r = await fetch(path, { ...init, headers: { 'x-admin-token': token, 'content-type': 'application/json', ...(init.headers as Record<string, string> | undefined) } });
  const j = await r.json(); if (!r.ok) throw new Error(j.error ?? r.statusText); return j;
};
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
async function save() { const r = await api('/api/entries', { method: 'PUT', body: JSON.stringify(S.file), headers: { 'x-base-rev': S.rev } }); S.rev = r.rev; dirty = false; note = 'Saved.'; render(); }
const touch = () => { dirty = true; };

function renderSide() {
  const issues = validate();
  const side = document.getElementById('side')!; side.replaceChildren();
  const counts = (s: OwnerStatus) => S.file.entries.filter((e) => e.status === s).length;
  const urlIn = h('input', { placeholder: 'Paste a video/post link to start a draft…', ariaLabel: 'New entry URL' });
  const msg = h('div', { class: 'small' });
  urlIn.addEventListener('keydown', (ev) => {
    if ((ev as KeyboardEvent).key !== 'Enter') return;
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
  side.append(h('h1', {}, 'FaithScroll content'), h('div', { class: 'small' }, 'Local only · nothing is uploaded'), h('h2', {}, 'Add'), urlIn, msg, h('div', { style: 'margin-top:8px' }, bulk, bulkBtn));
  side.append(h('h2', {}, 'Entries'), h('div', { class: 'row' }, ...(['all', ...OWNER_STATUSES] as const).map((s) => h('button', { class: s === filter ? 'p' : '', onclick: () => { filter = s; render(); } }, s === 'all' ? `All ${S.file.entries.length}` : `${s === 'ready' ? 'published' : s} ${counts(s)}`))));
  for (const e of S.file.entries.filter((x) => filter === 'all' || x.status === filter)) {
    const n = issues.filter((i) => i.entryId === e.id && i.level === 'error').length;
    side.append(h('div', { class: 'item' + (e.id === sel ? ' on' : ''), onclick: () => { sel = e.id; render(); } },
      h('div', { class: 'row' }, h('b', { class: 'grow' }, e.title || '(untitled)'), h('span', { class: 'b ' + e.status }, e.status === 'ready' ? 'published' : e.status)),
      h('div', { class: 'small' }, `${e.id}${n ? ` · ${n} error(s)` : ''}`)));
  }
  side.append(h('h2', {}, 'Release'), h('button', { class: 'p', onclick: () => void release(false) }, 'Check catalog'), ' ', h('button', { onclick: () => void release(true) }, 'Generate catalog'));
  side.append(h('div', { class: 'small', style: 'margin-top:8px', id: 'rel' }, S.dist ? `Current release: version ${S.dist.version}, ${S.dist.items.length} items, ${S.dist.removed.length} withdrawn.` : 'No catalog generated yet.'));
}
async function release(write: boolean) {
  if (dirty) await save();
  const r = await api('/api/generate' + (write ? '?write=1' : ''), { method: 'POST' });
  S = await api('/api/state');
  note = r.summary + (r.written ? ' Written to content/dist/.' : '') + (r.issues.filter((i: Issue) => i.level === 'error').length ? ' ' + r.issues.filter((i: Issue) => i.level === 'error').map((i: Issue) => `${i.entryId}: ${i.message}`).join(' | ') : '');
  render();
}
function field(label: string, input: HTMLElement) { return h('div', {}, h('label', {}, label), input); }
function textField(label: string, value: string, set: (v: string) => void, area = false) {
  const el = area ? h('textarea', { value }) : h('input', { value });
  el.addEventListener('input', () => { set((el as HTMLInputElement).value); touch(); });
  return field(label, el);
}
function renderMain() {
  const main = document.getElementById('main')!; main.replaceChildren();
  if (note) main.append(h('div', { class: 'card' }, note));
  const e = cur();
  if (!e) { main.append(h('p', { class: 'small' }, 'Paste a link on the left to begin, or pick an entry. Drafts can be incomplete; publishing requires every check to pass.')); return; }
  const info = analyzeUrl(e.url);
  const issues = validate().filter((i) => i.entryId === e.id);
  main.append(h('h1', {}, e.title || 'Untitled entry'),
    h('div', { class: 'row' }, h('span', { class: 'b ' + e.status }, e.status === 'ready' ? 'published' : e.status), dirty ? h('span', { class: 'warn' }, 'unsaved changes') : null,
      h('div', { class: 'grow' }),
      ...OWNER_STATUSES.filter((s) => canMove(e.status, s)).map((s) => h('button', { onclick: () => {
        const r = tryMove(S.file, e.id, s, packIds(), S.postIds, lookupPack);
        if (!r.ok) { note = `Cannot move to ${s}: ${r.reason}`; render(); return; }
        S.file = r.file; touch(); note = `Moved to ${s === 'ready' ? 'published' : s}. Save, then Generate catalog to release it.`; render();
      } }, s === 'ready' ? 'Publish' : s === 'unpublished' ? 'Unpublish' : `Move to ${s}`)),
      h('button', { class: 'p', onclick: () => void save().catch((x) => { note = String(x.message); render(); }) }, 'Save')));
  const u = h('input', { value: e.url });
  const badge = h('div', { class: info.ok ? 'ok' : 'err' }, info.ok ? `${info.platform} · ${info.formatLabel} · id ${info.id}` : info.error);
  u.addEventListener('change', () => { e.url = u.value.trim(); touch(); render(); });
  main.append(h('h2', {}, 'Source'), field('Link (YouTube, TikTok, Instagram or Facebook)', u), badge);
  main.append(textField('Your own title (not the creator’s caption)', e.title, (v) => (e.title = v)));
  main.append(textField('Creator name (attribution)', e.creator?.name ?? '', (v) => (e.creator = { ...e.creator, name: v })), textField('Creator profile link', e.creator?.profileUrl ?? '', (v) => (e.creator = { ...e.creator, profileUrl: v || undefined })));
  const rights = h('input', { type: 'checkbox', checked: !!e.ownerConfirmedEmbedRights, style: 'width:auto' });
  rights.addEventListener('change', () => { e.ownerConfirmedEmbedRights = rights.checked; touch(); });
  main.append(h('label', {}, rights, ' I have reviewed this provider’s embed terms and have any permission I need (required to publish)'));

  // CT-01: human review attestations. Only enter these once the named person has actually done the review.
  const mr = (e.mediaReview ??= { watchedBy: '', watchedOn: '', attributionConfirmed: false, embeddingRightsConfirmed: false });
  const chk = (label: string, key: 'attributionConfirmed' | 'embeddingRightsConfirmed') => { const c = h('input', { type: 'checkbox', checked: mr[key], style: 'width:auto' }); c.addEventListener('change', () => { mr[key] = c.checked; touch(); }); return h('label', {}, c, ' ' + label); };
  main.append(h('h2', {}, 'Human review (required to publish)'), h('p', { class: 'small' }, 'Record these only after a real person has done the review. Software never fills them in. Unreviewed items stay development-only and cannot enter a production catalog.'),
    textField('Reviewer who WATCHED this media (name)', mr.watchedBy, (v) => (mr.watchedBy = v)), textField('Date watched (YYYY-MM-DD)', mr.watchedOn, (v) => (mr.watchedOn = v)),
    chk('Creator attribution confirmed', 'attributionConfirmed'), chk('Embedding rights confirmed for this media', 'embeddingRightsConfirmed'));
  if (e.newPack) {
    const rv = (e.newPack.review ??= {});
    for (const [k, label] of [['biblical', 'Biblical accuracy'], ['historical', 'Historical / archaeological'], ['theological', 'Theological']] as const) {
      const cur = rv[k]; const set = (by: string, on: string) => { if (by || on) rv[k] = { by, on }; else delete rv[k]; touch(); };
      main.append(textField(`${label} reviewer — name | YYYY-MM-DD`, cur ? `${cur.by} | ${cur.on}` : '', (v) => { const [by = '', on = ''] = v.split('|').map((x) => x.trim()); set(by, on); }));
    }
  }

  main.append(h('h2', {}, 'Heritage & teaching'));
  const mode = h('select', {}, h('option', { value: 'existing' }, 'Use an existing location pack'), h('option', { value: 'new' }, 'Write a new pack'));
  mode.value = e.pack ? 'existing' : 'new';
  mode.addEventListener('change', () => { if (mode.value === 'existing') { e.pack = S.packs[0].id; delete e.newPack; } else { delete e.pack; e.newPack = { id: `${e.id}-pack`, language: 'en' }; } touch(); render(); });
  main.append(mode);
  if (e.pack !== undefined) {
    const sel2 = h('select', {}, ...S.packs.map((p) => h('option', { value: p.id }, `${p.name} — ${p.category}`)));
    sel2.value = e.pack; sel2.addEventListener('change', () => { e.pack = sel2.value; touch(); render(); }); main.append(sel2);
  } else {
    const t: PackText = packToText(e.newPack);
    const sync = () => { const review = e.newPack?.review; e.newPack = { ...textToPack(t), ...(review ? { review } : {}) }; touch(); };
    const f = (k: keyof PackText, label: string, area = false) => textField(label, t[k], (v) => { t[k] = v; sync(); }, area);
    main.append(f('id', 'Pack id (lowercase-slug)'), f('name', 'Place name'), f('region', 'Region'), f('modernSetting', 'Modern setting'), f('category', 'Category (e.g. Miracles)'), f('language', 'Language (BCP-47, e.g. en)'),
      f('story', 'Story: original retelling, paragraphs separated by a blank line (≈100+ words)', true), f('heritage', 'Heritage claims, one per line: "account | tradition | evidence | disputed | application: text". account = what the Bible says · evidence = supported by archaeology/ancient sources · tradition = church tradition · disputed = scholars disagree (never state as fact) · application = spiritual application', true), f('historicalContext', 'Historical context claims (same format). Mark uncertain archaeological identifications as disputed and say who disputes them', true),
      f('spiritual', 'Spiritual meaning', true), f('application', 'Living it today (one per line)', true), f('topics', 'Topics (comma separated)'), f('characters', 'Characters (comma separated)'), f('miracles', 'Miracles (comma separated)'), f('events', 'Events (comma separated)'),
      f('scripture', 'Scripture, one per line: "Mark 1:21-28 | your own paraphrase" (real book/chapter/verse references)', true), f('passages', `Optional licensed quotations (short, verses only), one per line: "reference | translation | public-domain or permission | attribution | text". Public-domain translations allowed: ${PUBLIC_DOMAIN_TRANSLATIONS.join('; ')}. Never paste chapters.`, true), f('prayer', 'Heritage-connected prayer (≥30 words)', true), f('prayerAnchors', 'Prayer anchors: ≥2 phrases (one per line) that appear in the prayer', true), f('reflection', 'Reflection', true), f('reflectionQuestions', 'Reflection questions (one per line)', true));
  }
  main.append(h('h2', {}, 'Scripture connections'), textField('Extra passages this post is connected to, one per line: "1 Kings 6:1-14 | direct" or "Psalms 48 | thematic | why it is related (required for thematic)". Add as many books, chapters, verses and ranges as needed', linksToText(e.scriptureLinks), (v) => { const l = textToLinks(v); if (l.length) e.scriptureLinks = l; else delete e.scriptureLinks; }, true),
    h('ul', {}, ...(e.scriptureLinks ?? []).map((l) => { const p = parseRef(l.reference); return h('li', { class: p ? 'ok' : 'err' }, p ? `${formatRef(p)} — ${l.relation}${l.relation === 'thematic' ? ' (shown to users as thematic, not direct)' : ''}` : `${l.reference}: not a valid reference`); })));
  main.append(h('h2', {}, 'Bible trivia (optional)'), textField('One per line: id | question | A ; B ; C ; D | correct option number (1–4) | explanation | reference', triviaToText(e.trivia), (v) => { const q = textToTrivia(v); if (q.length) e.trivia = q; else delete e.trivia; }, true));

  main.append(h('h2', {}, 'Checks'));
  main.append(issues.length ? h('ul', {}, ...issues.map((i) => h('li', { class: i.level === 'error' ? 'err' : 'warn' }, `${i.level}: ${i.message}`))) : h('div', { class: 'ok' }, 'All checks pass.'));

  main.append(h('h2', {}, 'Preview (as people will see it)'));
  const pack = e.pack ? LOCATIONS[e.pack as keyof typeof LOCATIONS] : e.newPack;
  const embed = previewEmbedUrl(e.url);
  main.append(h('div', { class: 'card' },
    embed ? h('iframe', { src: embed, allow: 'encrypted-media', referrerPolicy: 'strict-origin-when-cross-origin', title: 'Preview player' }) : h('div', { class: 'small' }, info.ok ? `${info.platform} previews need the provider’s own player script; they are verified on a device, not here.` : ''),
    h('div', { class: 'row', style: 'margin-top:10px' }, h('span', { class: 'b ready' }, info.platform ?? '—'), h('span', { class: 'small' }, `by ${e.creator?.name || '(creator needed)'}`), pack?.name ? h('span', { class: 'small' }, `· ${pack.name}`) : null),
    h('h2', {}, e.title || '(title)'),
    ...(pack ? [h('div', { class: 'small' }, 'Heritage'), ...(pack.heritage ?? []).map((c) => h('p', {}, `[${c.basis}] ${c.text}`)), h('div', { class: 'small' }, 'Scripture'), ...(pack.scripture ?? []).map((s) => h('p', {}, `${s.reference} — ${s.summary}`)), h('div', { class: 'small' }, 'Prayer'), h('p', {}, pack.prayer ?? '')] : [])));

  if (e.status === 'draft') main.append(h('p', {}, h('button', { class: 'd', onclick: () => { if (confirm('Delete this draft?')) { S.file.entries = S.file.entries.filter((x) => x !== e); sel = null; touch(); render(); } } }, 'Delete draft')));
}
function render() { renderSide(); renderMain(); note = note && !dirty ? note : note; }
api('/api/state').then((s) => { S = s; render(); }).catch((e) => { document.getElementById('main')!.textContent = 'Could not load: ' + e.message; });
window.addEventListener('beforeunload', (ev) => { if (dirty) ev.preventDefault(); });
void planCatalog; // shared with the server; imported so the browser bundle type-checks the same API
