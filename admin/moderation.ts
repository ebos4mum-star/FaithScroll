/// <reference lib="dom" />
/**
 * Moderator console (browser). Talks directly to the owner's Supabase project through the same ModerationService the backend tests cover.
 * Access control is entirely server-side (roles in Postgres). Nothing here can read personal notes, reflections or viewing history: they are never uploaded.
 * The sign-in session lives in this tab only (sessionStorage) and is gone when the tab closes. All data is rendered with textContent.
 */
import { CATALOG_POSTS } from '../src/data/posts';
const POST_TITLES = new Map(CATALOG_POSTS.map((p) => [p.id, p.title]));
import { createClient } from '@supabase/supabase-js';
import { SupabaseCommunity } from '../src/community/supabase';
import type { AuditEntry, HiddenItem, ModRole, QueueItem } from '../src/community/types';
import { actionsFor, describeAction, validateProjectUrl, validateReason, type ModAction } from '../src/admin/moderation';

const app = document.getElementById('app')!;
let svc: SupabaseCommunity | null = null; let role: ModRole = null; let tab: 'queue' | 'pending' | 'hidden' | 'audit' = 'queue'; let note = ''; let noteErr = false;
type Child = string | Node | null | false | undefined;
function h<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) { if (k.startsWith('on')) el.addEventListener(k.slice(2), v as EventListener); else if (k === 'class') el.className = String(v); else if (v !== undefined && v !== false) (el as unknown as Record<string, unknown>)[k] = v; }
  for (const c of kids) if (c) el.append(c);
  return el;
}
const say = (m: string, err = false) => { note = m; noteErr = err; };
const when = (s: string) => new Date(s).toLocaleString();

function signIn() {
  app.replaceChildren();
  const url = h('input', { placeholder: 'https://your-project.supabase.co', ariaLabel: 'Project URL' });
  const key = h('input', { placeholder: 'anon (public) key — never a service-role key', ariaLabel: 'Anon key', type: 'password' });
  const email = h('input', { placeholder: 'moderator email', ariaLabel: 'Email', type: 'email' });
  const code = h('input', { placeholder: 'code from the email', ariaLabel: 'Code' });
  const msg = h('div', { class: 'small' });
  let tmp: SupabaseCommunity | null = null;
  const make = () => {
    const u = validateProjectUrl(url.value);
    if (!u) { msg.textContent = 'That is not a Supabase project URL (https://<project>.supabase.co).'; msg.className = 'err'; return null; }
    if (/service_role/.test(atob((key.value.split('.')[1] ?? '').replace(/-/g, '+').replace(/_/g, '/') || 'e30=') )) { msg.textContent = 'That looks like a service-role key. Never use it here: use the anon key.'; msg.className = 'err'; return null; }
    const client = createClient(u, key.value.trim(), { auth: { storage: window.sessionStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    return (tmp = new SupabaseCommunity(client));
  };
  app.append(h('h1', {}, 'FaithScroll moderation'), h('p', { class: 'small' }, 'Sign in with a moderator or admin account. Roles are checked by the database on every action.'),
    h('div', { class: 'card' }, url, key, email,
      h('div', { class: 'row' }, h('button', { class: 'p', onclick: async () => { const s = make(); if (!s) return; try { await s.sendEmailCode(email.value.trim()); msg.textContent = 'Code sent.'; msg.className = 'ok'; } catch (e) { msg.textContent = String((e as Error).message); msg.className = 'err'; } } }, 'Email me a code')),
      code, h('button', { class: 'p', onclick: async () => {
        const s = tmp ?? make(); if (!s) return;
        try { await s.verifyEmailCode(email.value.trim(), code.value.trim()); role = await s.myRole(); svc = s; render(); } catch (e) { msg.textContent = String((e as Error).message); msg.className = 'err'; }
      } }, 'Sign in'), msg));
}

async function act(item: QueueItem, a: ModAction, reason: string) {
  const bad = validateReason(a, reason); if (bad) { say(bad, true); return render(); }
  try {
    const s = svc!;
    const r = reason.trim();
    if (a.id === 'dismiss') await s.resolveReport(item.reportId, 'dismiss', r);
    else if (a.id === 'hide') await s.resolveReport(item.reportId, 'hide', r);
    else if (a.id === 'remove' || a.id === 'mark_post') await s.resolveReport(item.reportId, 'remove', r);
    else if (a.id === 'mute') await s.resolveReport(item.reportId, 'mute_user', r);
    else if (a.id === 'ban') await s.resolveReport(item.reportId, 'ban_user', r);
    else if (a.id === 'restore') await s.setStatus(item.targetType as 'comment', item.targetId, 'visible', r);
    else if (a.id === 'warn' && item.targetAuthor) await s.warnUser(item.targetAuthor, r);
    else if (a.id === 'reveal') { const id = await s.revealAuthor(item.targetId, r); say(`Author account id: ${id} (this access was logged)`); return render(); }
    say(`${a.label}: done.`);
  } catch (e) { say(String((e as Error).message), true); }
  render();
}

function actionPanel(item: QueueItem): HTMLElement {
  const reason = h('input', { placeholder: 'Reason (recorded in the audit log)', ariaLabel: 'Reason' });
  return h('div', {}, reason, h('div', { class: 'row', style: 'margin-top:6px' }, ...actionsFor(role, item).map((a) => h('button', { class: a.danger ? 'd' : '', title: a.help ?? '', onclick: () => void act(item, a, reason.value) }, a.label))));
}

async function body(): Promise<HTMLElement> {
  const box = h('div', {});
  const s = svc!;
  if (tab === 'queue') {
    const q = await s.queue('open');
    if (!q.length) box.append(h('p', { class: 'small' }, 'No open reports.'));
    for (const it of q) box.append(h('div', { class: 'card' }, h('div', { class: 'row' }, h('span', { class: 'b' }, it.targetType.replace('_', ' ')), h('span', { class: 'b' }, it.reason), h('span', { class: 'small' }, `${it.reportCount} report(s) · ${when(it.createdAt)}`), it.targetState ? h('span', { class: 'b' }, it.targetState) : null),
      it.targetBody ? h('blockquote', {}, it.targetBody) : h('p', { class: 'small' }, it.targetType === 'post' ? `Catalog post: “${POST_TITLES.get(it.targetId) ?? 'not in this build'}” (${it.targetId}) — “Hold post” hides it in apps within about 10 minutes; withdraw it permanently from the content dashboard.` : '(content no longer available)'),
      it.details ? h('p', { class: 'small' }, `Reporter note: ${it.details}`) : null,
      it.targetType === 'prayer_request' && !it.targetAuthor ? h('p', { class: 'small' }, 'Author identity is restricted. Moderators can still act on the request; only an admin can reveal the account, with a written reason.') : null,
      actionPanel(it)));
  } else if (tab === 'pending') {
    const p = await s.pending();
    if (!p.length) box.append(h('p', { class: 'small' }, 'Nothing is waiting for review.'));
    for (const it of p) {
      const reason = h('input', { placeholder: 'Reason', ariaLabel: 'Reason' });
      box.append(h('div', { class: 'card' }, h('span', { class: 'b' }, it.targetType.replace('_', ' ')), h('blockquote', {}, it.body), reason,
        h('div', { class: 'row', style: 'margin-top:6px' },
          h('button', { class: 'p', onclick: async () => { try { await s.setStatus(it.targetType as 'comment', it.targetId, 'visible', reason.value.trim()); say('Approved.'); } catch (e) { say(String((e as Error).message), true); } render(); } }, 'Approve'),
          h('button', { class: 'd', onclick: async () => { try { await s.setStatus(it.targetType as 'comment', it.targetId, 'removed', reason.value.trim()); say('Removed.'); } catch (e) { say(String((e as Error).message), true); } render(); } }, 'Remove'))));
    }
  } else if (tab === 'hidden') {
    const items: HiddenItem[] = await s.hidden(50);
    const held = await s.heldPosts();
    for (const hp of held) {
      const reason = h('input', { placeholder: 'Reason for releasing', ariaLabel: 'Reason' });
      box.append(h('div', { class: 'card' }, h('span', { class: 'b' }, 'catalog post · held'), h('p', { class: 'small' }, `${hp.postId} — ${hp.reason} (${when(hp.heldAt)})`), reason,
        h('button', { class: 'p', onclick: async () => { try { await s.releasePost(hp.postId, reason.value.trim()); say('Released.'); } catch (e) { say(String((e as Error).message), true); } render(); } }, 'Release')));
    }
    if (!items.length && !held.length) box.append(h('p', { class: 'small' }, 'Nothing is hidden, removed or held.'));
    for (const it of items) {
      const reason = h('input', { placeholder: 'Reason for restoring', ariaLabel: 'Reason' });
      box.append(h('div', { class: 'card' }, h('span', { class: 'b' }, `${it.targetType.replace('_', ' ')} · ${it.state}`), h('blockquote', {}, it.body), reason,
        h('button', { class: 'p', onclick: async () => { try { await s.setStatus(it.targetType as 'comment', it.targetId, 'visible', reason.value.trim()); say('Restored.'); } catch (e) { say(String((e as Error).message), true); } render(); } }, 'Restore')));
    }
  } else {
    const a: AuditEntry[] = await s.audit(100);
    for (const e of a) box.append(h('div', { class: 'card' }, h('div', { class: 'row' }, h('b', {}, describeAction(e.action)), h('span', { class: 'small' }, `${e.moderatorHandle ?? 'unknown'} · ${when(e.createdAt)}`)), h('div', { class: 'small' }, `${e.targetType} ${e.targetId}`), h('div', {}, e.reason || '(no reason)')));
    if (!a.length) box.append(h('p', { class: 'small' }, 'No actions recorded yet.'));
  }
  return box;
}

async function render() {
  if (!svc) return signIn();
  if (!role) { app.replaceChildren(h('h1', {}, 'Not a moderator'), h('p', {}, 'This account has no moderator or admin role. Ask the project owner to add you to user_roles.'), h('button', { onclick: async () => { await svc!.signOut(); svc = null; render(); } }, 'Sign out')); return; }
  app.replaceChildren(h('h1', {}, 'FaithScroll moderation'), h('div', { class: 'row' }, h('span', { class: 'b' }, role), h('div', { class: 'grow' }), h('button', { onclick: async () => { await svc!.signOut(); svc = null; role = null; render(); } }, 'Sign out')),
    h('div', { class: 'row', style: 'margin-top:12px' }, ...(['queue', 'pending', 'hidden', 'audit'] as const).map((t) => h('button', { class: t === tab ? 'p' : '', onclick: () => { tab = t; note = ''; render(); } }, t === 'queue' ? 'Reports' : t === 'pending' ? 'Pending review' : t === 'hidden' ? 'Hidden / removed' : 'Audit history'))),
    h('p', { class: noteErr ? 'err' : 'ok', role: 'status' }, note));
  try { app.append(await body()); } catch (e) { app.append(h('p', { class: 'err' }, String((e as Error).message)), h('button', { onclick: () => render() }, 'Retry')); }
}
void render();
