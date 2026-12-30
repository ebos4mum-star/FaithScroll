import { CommunityError, type AppNotification, type CommentNode, type CommunityService, type Engagement, type FollowTarget, type PrayerResponse, type Profile, type Session, type WallRequest } from './types';
import { checkText } from './guard';

/**
 * In-page DEMO community for the private preview build only (EXPO_PUBLIC_PREVIEW=1). It implements the same
 * CommunityService interface as the real backend, holds everything in memory (gone on reload), shares nothing with anyone,
 * and every seeded person is fictional. The preview shows a banner saying so. It is never selected in a production build.
 */
const iso = (minsAgo: number) => new Date(Date.now() - minsAgo * 60_000).toISOString();
let seq = 0;
const nid = (p: string) => `${p}-${++seq}`;

export function createDemoCommunity(): CommunityService {
  let session: Session | null = null;
  let profile: Profile | null = null;
  const listeners = new Set<(s: Session | null) => void>();
  const emit = () => listeners.forEach((l) => l(session));
  const anon = (): Session => { session = { userId: 'demo-me', email: null, isAnonymous: true }; profile = profile ?? { id: 'demo-me', handle: `guest_${nid('g')}`, displayName: 'Guest', bio: '', nickname: null }; emit(); return session; };
  let guidelinesAccepted = false;
  /** Mirrors the real backend: any participating call establishes an anonymous identity on its own. */
  const me = () => session ?? anon();

  // Everyone is publicly Anonymous (docs/21): no seeded or created request, response or comment ever shows
  // a real handle or display name to anyone but its own author.
  type Req = Omit<WallRequest, 'isMine' | 'prayedByMe' | 'prayedCount' | 'responseCount'> & { owner: string | null };
  const reqs: Req[] = [
    { id: 'demo-r1', category: 'Healing', body: 'Please pray for my mother as she recovers from surgery this week. We are hopeful and a little afraid.', status: 'open', testimony: null, anonymous: true, createdAt: iso(55), answeredAt: null, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', owner: 'demo-a' },
    { id: 'demo-r2', category: 'Guidance', body: 'I have a big decision about a new job. I would love prayer for wisdom and peace, whichever way it goes.', status: 'open', testimony: null, anonymous: true, createdAt: iso(180), answeredAt: null, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', owner: 'demo-b' },
    { id: 'demo-r3', category: 'Gratitude', body: 'Three months ago I asked for prayer about my brother coming home. He walked in last night. Thank you all.', status: 'answered', testimony: 'He is home and we sat and talked until midnight. God is faithful.', anonymous: true, createdAt: iso(60 * 24 * 90), answeredAt: iso(600), authorId: null, authorHandle: null, authorDisplay: 'Anonymous', owner: 'demo-c' },
    { id: 'demo-r4', category: 'Peace', body: 'Anxiety has been loud lately. Praying for quiet in my mind tonight.', status: 'open', testimony: null, anonymous: true, createdAt: iso(300), answeredAt: null, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', owner: 'demo-d' },
  ];
  const prayed = new Map<string, Set<string>>([['demo-r1', new Set(['x1', 'x2', 'x3'])], ['demo-r2', new Set(['x1'])], ['demo-r3', new Set(['x1', 'x2', 'x3', 'x4', 'x5'])]]);
  const responses = new Map<string, PrayerResponse[]>([
    ['demo-r1', [{ id: 'demo-p1', kind: 'scripture', body: 'The Lord is near to all who call on him.', scriptureRef: 'Psalm 145:18', authorHandle: '', authorDisplay: 'Anonymous', createdAt: iso(40), isMine: false }]],
    ['demo-r3', [{ id: 'demo-p2', kind: 'encouragement', body: 'Rejoicing with you! What a gift.', scriptureRef: null, authorHandle: '', authorDisplay: 'Anonymous', createdAt: iso(500), isMine: false }]],
  ]);
  const likes = new Map<string, Set<string>>();
  const commentLikes = new Map<string, Set<string>>();
  const comments = new Map<string, CommentNode[]>();
  const follows: FollowTarget[] = [];
  const blocked = new Set<string>();
  const notes: AppNotification[] = [];
  const view = (r: Req): WallRequest => ({ ...r, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', isMine: !!session && r.owner === session.userId, prayedCount: prayed.get(r.id)?.size ?? 0, prayedByMe: !!session && !!prayed.get(r.id)?.has(session.userId), responseCount: responses.get(r.id)?.length ?? 0 });
  const guard = (kind: 'request' | 'comment' | 'response' | 'testimony', text: string) => { const c = checkText(kind, text); if (!c.ok) throw new CommunityError('invalid', c.message ?? 'Please check your text.'); };
  const withOne = (c: CommentNode): CommentNode => ({ ...c, likeCount: commentLikes.get(c.id)?.size ?? 0, likedByMe: !!session && !!commentLikes.get(c.id)?.has(session.userId), replyCount: c.replies.length, replies: c.replies.map(withOne) });
  const withLikeState = (l: CommentNode[]): CommentNode[] => l.map(withOne);

  const svc: CommunityService = {
    status: 'ready',
    async getSession() { return session; },
    onAuthChange(cb) { listeners.add(cb); return () => listeners.delete(cb); },
    async signInAnonymously() { return anon(); },
    async signInWithPassword(email) { throw new CommunityError('invalid', 'This preview has no administrator account.'); void email; },
    async signOut() { session = null; profile = null; emit(); },
    async getMyProfile() { return profile; },
    async saveProfile(p) { me(); profile = { id: 'demo-me', handle: p.handle, displayName: p.displayName, bio: p.bio, nickname: profile?.nickname ?? null }; return profile; },
    async setNickname(nickname) { me(); profile = profile ? { ...profile, nickname } : profile; return profile!; },
    async acceptCommunityGuidelines() { me(); guidelinesAccepted = true; },
    async deleteAccount() { me(); for (const r of reqs.filter((x) => x.owner === 'demo-me')) reqs.splice(reqs.indexOf(r), 1); session = null; profile = null; emit(); },
    async listWall(filter, opts) {
      let list = [...reqs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).filter((r) => !(r.owner && blocked.has(r.owner)));
      if (filter === 'open') list = list.filter((r) => r.status === 'open'); else if (filter === 'answered') list = list.filter((r) => r.status === 'answered'); else if (filter === 'mine') list = list.filter((r) => session && r.owner === session.userId);
      if (opts?.before) list = list.filter((r) => r.createdAt < opts.before!);
      return list.slice(0, opts?.limit ?? 20).map(view);
    },
    async createRequest(i) {
      const s = me();
      guard('request', i.body);
      const r: Req = { id: nid('demo-req'), category: i.category, body: i.body.trim(), status: 'open', testimony: null, anonymous: true, createdAt: new Date().toISOString(), answeredAt: null, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', owner: s.userId };
      reqs.unshift(r); return view(r);
    },
    async updateRequest(id, patch) { const r = reqs.find((x) => x.id === id); if (!r) throw new CommunityError('not_found', 'Not found.'); if (patch.body) { guard('request', patch.body); r.body = patch.body.trim(); } if (patch.category) r.category = patch.category; },
    async deleteRequest(id) { const i = reqs.findIndex((x) => x.id === id); if (i >= 0) reqs.splice(i, 1); },
    async markAnswered(id, testimony) { const r = reqs.find((x) => x.id === id); if (!r) throw new CommunityError('not_found', 'Not found.'); if (testimony) guard('testimony', testimony); r.status = 'answered'; r.testimony = testimony ?? null; r.answeredAt = new Date().toISOString(); },
    async setPrayed(id, on) { const s = me(); const set = prayed.get(id) ?? new Set<string>(); on ? set.add(s.userId) : set.delete(s.userId); prayed.set(id, set); },
    async listResponses(id) { return [...(responses.get(id) ?? [])]; },
    async addResponse(id, r) { me(); guard('response', r.body); const list = responses.get(id) ?? []; list.push({ id: nid('demo-resp'), kind: r.kind, body: r.body.trim(), scriptureRef: r.scriptureRef ?? null, authorHandle: '', authorDisplay: 'Anonymous', createdAt: new Date().toISOString(), isMine: true }); responses.set(id, list); },
    async engagement(ids) {
      const out: Record<string, Engagement> = {};
      for (const id of ids) out[id] = { postId: id, likes: likes.get(id)?.size ?? 0, comments: countComments(comments.get(id) ?? []), likedByMe: !!session && !!likes.get(id)?.has(session.userId) };
      return out;
    },
    async catalogHeld() { return []; },
    async setLike(postId, liked) { const s = me(); const set = likes.get(postId) ?? new Set<string>(); liked ? set.add(s.userId) : set.delete(s.userId); likes.set(postId, set); },
    async setCommentLike(commentId, liked) { const s = me(); const set = commentLikes.get(commentId) ?? new Set<string>(); liked ? set.add(s.userId) : set.delete(s.userId); commentLikes.set(commentId, set); },
    async listComments(postId) { return withLikeState(comments.get(postId) ?? []); },
    async listCommentsPage(postId, opts) { const all = withLikeState(comments.get(postId) ?? []); const start = opts?.after ? all.findIndex((c) => c.id === opts.after) + 1 : 0; const items = all.slice(start, start + (opts?.limit ?? 20)); return { items, next: start + items.length < all.length ? items[items.length - 1]?.id ?? null : null }; },
    async addComment(postId, body, parentId) {
      const s = me(); guard('comment', body);
      if (!guidelinesAccepted) throw new CommunityError('guidelines_required', 'Please accept the community guidelines first.');
      const node: CommentNode = { id: nid('demo-c'), parentId: parentId ?? null, authorId: s.userId, authorHandle: '', authorDisplay: profile?.nickname ?? 'Anonymous', body: body.trim(), createdAt: new Date().toISOString(), isMine: true, likeCount: 0, likedByMe: false, replyCount: 0, replies: [] };
      const list = comments.get(postId) ?? [];
      if (parentId) { const parent = list.find((c) => c.id === parentId); if (parent) parent.replies.push(node); } else list.push(node);
      comments.set(postId, list);
    },
    async deleteComment(id) { for (const list of comments.values()) { const i = list.findIndex((c) => c.id === id); if (i >= 0) list.splice(i, 1); else list.forEach((c) => { c.replies = c.replies.filter((r) => r.id !== id); }); } },
    async follow(t) { me(); if (!follows.some((f) => f.type === t.type && f.key === t.key)) follows.push(t); },
    async unfollow(t) { const i = follows.findIndex((f) => f.type === t.type && f.key === t.key); if (i >= 0) follows.splice(i, 1); },
    async listFollowing() { return [...follows]; },
    async report() { me(); },
    async block(userId) { me(); blocked.add(userId); },
    async blockRequestAuthor(requestId) { me(); const r = reqs.find((x) => x.id === requestId); if (r?.owner) blocked.add(r.owner); if (r) reqs.splice(reqs.indexOf(r), 1); },
    // This preview never seeds another person's comment (every comment here is one the viewer just posted),
    // so there is nothing to look up; it still requires a session, matching the real backend's contract.
    async blockCommentAuthor() { me(); },
    async unblock(userId) { blocked.delete(userId); },
    async listBlocked() { return [...blocked]; },
    async listNotifications() { return [...notes]; },
    async unreadCount() { return notes.filter((n) => !n.read).length; },
    async markNotificationsRead(ids) { notes.forEach((n) => { if (ids.includes(n.id)) n.read = true; }); },
  };
  return svc;
}
const countComments = (l: CommentNode[]): number => l.reduce((a, c) => a + 1 + c.replies.length, 0);
