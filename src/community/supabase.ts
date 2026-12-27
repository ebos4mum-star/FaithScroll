import type { SupabaseClient } from '@supabase/supabase-js';
import { CommunityError, type AppNotification, type CommentNode, type CommunityService, type Engagement, type FollowTarget, type ModerationService, type PrayerResponse, type Profile, type QueueItem, type Session, type WallFilter, type WallRequest } from './types';
import { checkHandle, checkNickname, checkText, cleanText, isScriptureRef, toCommunityError } from './guard';

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

/** Throws a friendly CommunityError for any backend failure. */
async function ok<T>(p: PromiseLike<{ data: T; error: { message: string } | null }>): Promise<T> {
  let r;
  try { r = await p; } catch (e) { throw toCommunityError(e); }
  if (r.error) throw toCommunityError(r.error);
  return r.data;
}

const mapWall = (r: Row, moderation?: string): WallRequest => ({
  id: r.id, category: r.category, body: r.body, status: r.status, testimony: r.testimony ?? null, anonymous: !!r.anonymous,
  createdAt: r.created_at, answeredAt: r.answered_at ?? null, authorId: r.author_id ?? null, authorHandle: r.author_handle ?? null,
  authorDisplay: r.author_display ?? 'Anonymous', isMine: !!r.is_mine, prayedCount: Number(r.prayed_count ?? 0), prayedByMe: !!r.prayed_by_me,
  responseCount: Number(r.response_count ?? 0), ...(moderation ? { moderation: moderation as WallRequest['moderation'] } : {}),
});

/**
 * Supabase implementation. Pure integration code: it only talks to the tables, views and RPCs in supabase/migrations.
 * Authorization is enforced by Postgres (RLS + triggers), never by this client.
 */
export class SupabaseCommunity implements CommunityService, ModerationService {
  readonly status = 'ready' as const;
  private signingIn: Promise<string> | null = null;
  constructor(private readonly c: SupabaseClient) {}

  /** Returns the current session's user id, establishing a brand-new anonymous identity first if there is
      none yet. Called by every write method below, never by a read of someone else's data, so an anonymous
      account is created only the instant a person actually prays, posts, responds, likes, comments, follows,
      reports or blocks — never from merely opening the app or browsing the wall.

      `signingIn` single-flights the sign-in: two write actions tapped in the same moment (e.g. praying and
      liking a Reel together) both call uid() before either has a session, and without this they would each
      start their own signInAnonymously() and end up as two different anonymous identities instead of one. */
  private async uid(): Promise<string> {
    const { data } = await this.c.auth.getSession();
    const existing = data.session?.user.id;
    if (existing) return existing;
    if (this.signingIn) return this.signingIn;
    this.signingIn = (async () => {
      try {
        const { data: a, error } = await this.c.auth.signInAnonymously();
        if (error || !a.user) throw toCommunityError(error ?? new Error('not_authenticated'));
        return a.user.id;
      } finally { this.signingIn = null; }
    })();
    return this.signingIn;
  }

  // ---- accounts ----
  async getSession(): Promise<Session | null> {
    const { data } = await this.c.auth.getSession();
    return data.session ? { userId: data.session.user.id, email: data.session.user.email ?? null, isAnonymous: !!data.session.user.is_anonymous } : null;
  }
  onAuthChange(cb: (s: Session | null) => void): () => void {
    const { data } = this.c.auth.onAuthStateChange((_e, s) => cb(s ? { userId: s.user.id, email: s.user.email ?? null, isAnonymous: !!s.user.is_anonymous } : null));
    return () => data.subscription.unsubscribe();
  }
  async signInAnonymously(): Promise<Session> {
    const { data, error } = await this.c.auth.signInAnonymously();
    if (error || !data.user) throw toCommunityError(error ?? new Error('could not start a session'));
    return { userId: data.user.id, email: data.user.email ?? null, isAnonymous: !!data.user.is_anonymous };
  }
  async signInWithPassword(email: string, password: string): Promise<Session> {
    const { data, error } = await this.c.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) throw toCommunityError(error ?? new Error('invalid credentials'));
    return { userId: data.user.id, email: data.user.email ?? null, isAnonymous: !!data.user.is_anonymous };
  }
  async signOut(): Promise<void> { await this.c.auth.signOut(); }
  async getMyProfile(): Promise<Profile | null> {
    const id = await this.uid();
    const r = await ok<Row | null>(this.c.from('profiles').select('*').eq('id', id).maybeSingle() as any);
    return r ? { id: r.id, handle: r.handle, displayName: r.display_name, bio: r.bio, nickname: r.nickname ?? null } : null;
  }
  async saveProfile(p: { handle: string; displayName: string; bio: string }): Promise<Profile> {
    const id = await this.uid();
    const bad = checkHandle(p.handle);
    if (bad) throw new CommunityError('invalid', bad);
    const row = { handle: p.handle, display_name: cleanText(p.displayName).slice(0, 60) || p.handle, bio: cleanText(p.bio).slice(0, 280) };
    const existing = await ok<Row | null>(this.c.from('profiles').select('id').eq('id', id).maybeSingle() as any);
    const r = existing
      ? await ok<Row>(this.c.from('profiles').update(row).eq('id', id).select().single() as any)
      : await ok<Row>(this.c.from('profiles').insert({ id, ...row }).select().single() as any);
    return { id: r.id, handle: r.handle, displayName: r.display_name, bio: r.bio, nickname: r.nickname ?? null };
  }
  async setNickname(nickname: string | null): Promise<Profile> {
    const bad = checkNickname(nickname);
    if (bad) throw new CommunityError('invalid', bad);
    const id = await this.uid();
    const r = await ok<Row>(this.c.from('profiles').update({ nickname: nickname === null ? null : cleanText(nickname) }).eq('id', id).select().single() as any);
    return { id: r.id, handle: r.handle, displayName: r.display_name, bio: r.bio, nickname: r.nickname ?? null };
  }
  async acceptCommunityGuidelines(): Promise<void> { await ok(this.c.rpc('accept_guidelines') as any); }
  async deleteAccount(): Promise<void> {
    await ok(this.c.rpc('delete_my_account') as any);
    await this.c.auth.signOut();
  }

  // ---- prayer wall ----
  async listWall(filter: WallFilter, opts: { limit?: number; before?: string } = {}): Promise<WallRequest[]> {
    let rows: WallRequest[];
    if (filter === 'mine') {
      // Viewing "Mine" is browsing, not participating: a guest who has never posted has nothing to show, so
      // this never creates an anonymous identity just because someone tapped the filter.
      const { data } = await this.c.auth.getSession();
      if (!data.session) return [];
      const id = data.session.user.id;
      let oq: any = this.c.from('prayer_requests').select('*').eq('author_id', id).is('deleted_at', null).order('created_at', { ascending: false }).limit(opts.limit ?? 30);
      if (opts.before) oq = oq.lt('created_at', opts.before);
      const own = await ok<Row[]>(oq);
      const wall = await ok<Row[]>(this.c.from('prayer_wall').select('*').eq('is_mine', true) as any);
      const byId = new Map(wall.map((w) => [w.id, w]));
      rows = own.map((r) => (byId.has(r.id) ? mapWall(byId.get(r.id)!) : mapWall({ ...r, author_display: r.anonymous ? 'Anonymous' : 'You', is_mine: true }, r.moderation_status)));
      return rows;
    }
    let q: any = this.c.from('prayer_wall').select('*').order('created_at', { ascending: false }).limit(opts.limit ?? 30);
    if (filter === 'open') q = q.eq('status', 'open');
    if (filter === 'answered') q = q.eq('status', 'answered');
    if (opts.before) q = q.lt('created_at', opts.before);
    return (await ok<Row[]>(q)).map((r) => mapWall(r));
  }
  async createRequest(i: { body: string; category: any; anonymous: boolean }): Promise<WallRequest> {
    const t = checkText('request', i.body);
    if (!t.ok) throw new CommunityError('invalid', t.message!);
    const id = await this.uid();
    const r = await ok<Row>(this.c.from('prayer_requests').insert({ author_id: id, body: t.text, category: i.category, anonymous: i.anonymous }).select().single() as any);
    return mapWall({ ...r, author_display: r.anonymous ? 'Anonymous' : 'You', is_mine: true }, r.moderation_status);
  }
  async updateRequest(id: string, patch: { body?: string; category?: any; anonymous?: boolean }): Promise<void> {
    const row: Row = {};
    if (patch.body !== undefined) { const t = checkText('request', patch.body); if (!t.ok) throw new CommunityError('invalid', t.message!); row.body = t.text; }
    if (patch.category) row.category = patch.category;
    if (patch.anonymous !== undefined) row.anonymous = patch.anonymous;
    const rows = await ok<Row[]>(this.c.from('prayer_requests').update(row).eq('id', id).select('id') as any);
    if (!rows.length) throw new CommunityError('forbidden', 'You can’t edit that request.');
  }
  async deleteRequest(id: string): Promise<void> {
    const rows = await ok<Row[]>(this.c.from('prayer_requests').update({ deleted_at: new Date().toISOString() }).eq('id', id).select('id') as any);
    if (!rows.length) throw new CommunityError('forbidden', 'You can’t delete that request.');
  }
  async markAnswered(id: string, testimony?: string): Promise<void> {
    const row: Row = { status: 'answered' };
    if (testimony?.trim()) { const t = checkText('testimony', testimony); if (!t.ok) throw new CommunityError('invalid', t.message!); row.testimony = t.text; }
    const rows = await ok<Row[]>(this.c.from('prayer_requests').update(row).eq('id', id).select('id') as any);
    if (!rows.length) throw new CommunityError('forbidden', 'Only the author can mark a request answered.');
  }
  async setPrayed(id: string, prayed: boolean): Promise<void> {
    const uid = await this.uid();
    if (prayed) await ok(this.c.from('prayer_prayers').insert({ request_id: id, user_id: uid }) as any).catch((e) => { if ((e as CommunityError).code !== 'duplicate') throw e; });
    else await ok(this.c.from('prayer_prayers').delete().eq('request_id', id).eq('user_id', uid) as any);
  }
  async listResponses(id: string): Promise<PrayerResponse[]> {
    return (await ok<Row[]>(this.c.rpc('request_responses', { p_request: id }) as any)).map((r) => ({ id: r.id, kind: r.kind, body: r.body, scriptureRef: r.scripture_ref ?? null, authorHandle: r.author_handle, authorDisplay: r.author_display, createdAt: r.created_at, isMine: !!r.is_mine }));
  }
  async addResponse(id: string, r: { kind: 'encouragement' | 'scripture'; body: string; scriptureRef?: string }): Promise<void> {
    const t = checkText('response', r.body);
    if (!t.ok) throw new CommunityError('invalid', t.message!);
    if (r.kind === 'scripture' && !(r.scriptureRef && isScriptureRef(r.scriptureRef))) throw new CommunityError('invalid', 'Enter a reference like “James 1:5”.');
    await ok(this.c.from('prayer_responses').insert({ request_id: id, author_id: await this.uid(), kind: r.kind, body: t.text, scripture_ref: r.kind === 'scripture' ? r.scriptureRef!.trim() : null }) as any);
  }

  // ---- feed ----
  async engagement(postIds: string[]): Promise<Record<string, Engagement>> {
    if (!postIds.length) return {};
    const rows = await ok<Row[]>(this.c.rpc('post_engagement', { ids: postIds }) as any);
    return Object.fromEntries(rows.map((r) => [r.post_id, { postId: r.post_id, likes: Number(r.likes), comments: Number(r.comments), likedByMe: !!r.liked_by_me }]));
  }
  async catalogHeld(): Promise<string[]> {
    return (await ok<Row[]>(this.c.rpc('catalog_held') as any)).map((r) => String(r.post_id));
  }
  async setLike(postId: string, liked: boolean): Promise<void> {
    const uid = await this.uid();
    if (liked) await ok(this.c.from('post_likes').insert({ user_id: uid, post_id: postId }) as any).catch((e) => { if ((e as CommunityError).code !== 'duplicate') throw e; });
    else await ok(this.c.from('post_likes').delete().eq('user_id', uid).eq('post_id', postId) as any);
  }
  async setCommentLike(commentId: string, liked: boolean): Promise<void> {
    const uid = await this.uid();
    if (liked) await ok(this.c.from('comment_likes').insert({ user_id: uid, comment_id: commentId }) as any).catch((e) => { if ((e as CommunityError).code !== 'duplicate') throw e; });
    else await ok(this.c.from('comment_likes').delete().eq('user_id', uid).eq('comment_id', commentId) as any);
  }
  async listComments(postId: string): Promise<CommentNode[]> {
    const rows = await ok<Row[]>(this.c.rpc('post_comments', { p_post: postId }) as any);
    const nodes = new Map<string, CommentNode>(rows.map((r) => [r.id, { id: r.id, parentId: r.parent_id ?? null, authorId: r.author_id, authorHandle: r.author_handle, authorDisplay: r.author_display, body: r.body, createdAt: r.created_at, isMine: !!r.is_mine, likeCount: Number(r.like_count ?? 0), likedByMe: !!r.liked_by_me, replyCount: Number(r.reply_count ?? 0), replies: [] }]));
    const roots: CommentNode[] = [];
    for (const n of nodes.values()) (n.parentId && nodes.get(n.parentId) ? nodes.get(n.parentId)!.replies : roots).push(n);
    return roots;
  }
  async listCommentsPage(postId: string, opts: { limit?: number; after?: string } = {}) {
    const limit = Math.min(Math.max(opts.limit ?? 20, 1), 50);
    const rows = await ok<Row[]>(this.c.rpc('post_comments_page', { p_post: postId, p_limit: limit, p_after: opts.after ?? null }) as any);
    const nodes = new Map<string, CommentNode>(rows.map((r) => [r.id, { id: r.id, parentId: r.parent_id ?? null, authorId: r.author_id, authorHandle: r.author_handle, authorDisplay: r.author_display, body: r.body, createdAt: r.created_at, isMine: !!r.is_mine, likeCount: Number(r.like_count ?? 0), likedByMe: !!r.liked_by_me, replyCount: Number(r.reply_count ?? 0), replies: [] }]));
    const roots: CommentNode[] = [];
    for (const r of rows) { const n = nodes.get(r.id)!; if (r.is_root || !n.parentId || !nodes.get(n.parentId)) roots.push(n); else nodes.get(n.parentId)!.replies.push(n); }
    return { items: roots, next: roots.length >= limit ? roots[roots.length - 1].createdAt : null };
  }
  async addComment(postId: string, body: string, parentId?: string): Promise<void> {
    const t = checkText('comment', body);
    if (!t.ok) throw new CommunityError('invalid', t.message!);
    await ok(this.c.from('comments').insert({ post_id: postId, author_id: await this.uid(), body: t.text, parent_id: parentId ?? null }) as any);
  }
  async deleteComment(id: string): Promise<void> {
    const rows = await ok<Row[]>(this.c.from('comments').update({ deleted_at: new Date().toISOString() }).eq('id', id).select('id') as any);
    if (!rows.length) throw new CommunityError('forbidden', 'You can’t delete that comment.');
  }

  // ---- social graph + safety ----
  async follow(t: FollowTarget): Promise<void> {
    await ok(this.c.from('follows').insert({ follower_id: await this.uid(), target_type: t.type, target_key: t.key }) as any).catch((e) => { if ((e as CommunityError).code !== 'duplicate') throw e; });
  }
  async unfollow(t: FollowTarget): Promise<void> {
    await ok(this.c.from('follows').delete().eq('follower_id', await this.uid()).eq('target_type', t.type).eq('target_key', t.key) as any);
  }
  async listFollowing(): Promise<FollowTarget[]> {
    return (await ok<Row[]>(this.c.from('follows').select('target_type,target_key') as any)).map((r) => ({ type: r.target_type, key: r.target_key }));
  }
  async report(target: { type: any; id: string }, reason: any, details = ''): Promise<void> {
    await ok(this.c.from('reports').insert({ reporter_id: await this.uid(), target_type: target.type, target_id: target.id, reason, details: cleanText(details).slice(0, 500) }) as any).catch((e) => { if ((e as CommunityError).code !== 'duplicate') throw e; });
  }
  async block(userId: string): Promise<void> {
    await ok(this.c.from('blocks').insert({ blocker_id: await this.uid(), blocked_id: userId }) as any).catch((e) => { if ((e as CommunityError).code !== 'duplicate') throw e; });
  }
  async blockRequestAuthor(requestId: string): Promise<void> { await ok(this.c.rpc('block_request_author', { p_request: requestId }) as any); }
  async blockCommentAuthor(commentId: string): Promise<void> { await ok(this.c.rpc('block_comment_author', { p_comment: commentId }) as any); }
  async unblock(userId: string): Promise<void> {
    await ok(this.c.from('blocks').delete().eq('blocker_id', await this.uid()).eq('blocked_id', userId) as any);
  }
  async listBlocked(): Promise<string[]> {
    return (await ok<Row[]>(this.c.from('blocks').select('blocked_id') as any)).map((r) => r.blocked_id);
  }

  // ---- notifications ----
  async listNotifications(limit = 30, before?: string): Promise<AppNotification[]> {
    let q: any = this.c.from('notifications').select('*').order('created_at', { ascending: false }).limit(Math.min(limit, 100));
    if (before) q = q.lt('created_at', before);
    return (await ok<Row[]>(q)).map((r) => ({ id: r.id, kind: r.kind, actorId: r.actor_id ?? null, refType: r.ref_type, refId: r.ref_id, data: r.data ?? {}, read: !!r.read_at, createdAt: r.created_at }));
  }
  async unreadCount(): Promise<number> {
    return (await ok<Row[]>(this.c.from('notifications').select('id').is('read_at', null).limit(100) as any)).length;
  }
  async markNotificationsRead(ids: string[]): Promise<void> {
    if (ids.length) await ok(this.c.from('notifications').update({ read_at: new Date().toISOString() }).in('id', ids) as any);
  }

  // ---- moderation (callable only by moderators; enforced in SQL) ----
  async queue(status: 'open' | 'actioned' | 'dismissed' = 'open'): Promise<QueueItem[]> {
    return (await ok<Row[]>(this.c.rpc('mod_queue', { p_status: status }) as any)).map((r) => ({ reportId: r.report_id, targetType: r.target_type, targetId: r.target_id, reason: r.reason, details: r.details, createdAt: r.created_at, reportCount: Number(r.report_count), targetBody: r.target_body ?? null, targetAuthor: r.target_author ?? null, targetState: r.target_state ?? null }));
  }
  async myRole() { const r = await ok<string | null>(this.c.rpc('my_role') as any); return r === 'admin' || r === 'moderator' ? r : null; }
  async warnUser(userId: string, reason: string) { await ok(this.c.rpc('mod_warn_user', { p_user: userId, p_reason: reason }) as any); }
  async userSummary(userId: string) {
    const r = await ok<Row>(this.c.rpc('mod_user_summary', { p_user: userId }) as any);
    return { handle: r.handle ?? null, joined: r.joined ?? null, warnings: Number(r.warnings ?? 0), restrictions: r.restrictions ?? [], reportsAgainst: Number(r.reports_against ?? 0) };
  }
  async audit(limit = 50, before?: string) {
    return (await ok<Row[]>(this.c.rpc('mod_audit', { p_limit: limit, p_before: before ?? null }) as any)).map((r) => ({ id: r.id, moderatorHandle: r.moderator_handle ?? null, action: r.action, targetType: r.target_type, targetId: r.target_id, reason: r.reason, createdAt: r.created_at }));
  }
  async hidden(limit = 50) {
    return (await ok<Row[]>(this.c.rpc('mod_hidden', { p_limit: limit }) as any)).map((r) => ({ targetType: r.target_type, targetId: r.target_id, body: r.body, state: r.state, authorId: r.author_id ?? null, createdAt: r.created_at }));
  }
  async pending() {
    return (await ok<Row[]>(this.c.rpc('mod_pending') as any)).map((r) => ({ targetType: r.target_type, targetId: r.target_id, body: r.body, authorId: r.author_id, createdAt: r.created_at }));
  }
  async holdPost(postId: string, reason: string) { await ok(this.c.rpc('mod_hold_post', { p_post: postId, p_reason: reason }) as any); }
  async releasePost(postId: string, reason: string) { await ok(this.c.rpc('mod_release_post', { p_post: postId, p_reason: reason }) as any); }
  async heldPosts() { return (await ok<Row[]>(this.c.rpc('mod_held_posts') as any)).map((r) => ({ postId: String(r.post_id), reason: String(r.reason), heldAt: String(r.held_at) })); }
  async setStatus(type: any, id: string, status: any, reason = '') { await ok(this.c.rpc('mod_set_status', { p_type: type, p_id: id, p_status: status, p_reason: reason }) as any); }
  async resolveReport(reportId: string, action: any, reason = '') { await ok(this.c.rpc('mod_resolve_report', { p_report: reportId, p_action: action, p_reason: reason }) as any); }
  async restrictUser(userId: string, kind: any, until: string | null, reason = '') { await ok(this.c.rpc('mod_restrict_user', { p_user: userId, p_kind: kind, p_until: until, p_reason: reason }) as any); }
  async liftRestrictions(userId: string, reason = '') { await ok(this.c.rpc('mod_lift_restrictions', { p_user: userId, p_reason: reason }) as any); }
  async revealAuthor(requestId: string, reason: string): Promise<string> { return ok<string>(this.c.rpc('mod_reveal_author', { p_request: requestId, p_reason: reason }) as any); }
}
