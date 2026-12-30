/** Shared (remote) community domain. Everything personal stays local; see docs/12-backend-architecture.md. */

export type CommunityErrorCode =
  | 'unavailable' | 'not_authenticated' | 'profile_required' | 'guidelines_required' | 'restricted' | 'rate_limited' | 'rejected_spam'
  | 'duplicate' | 'blocked' | 'forbidden' | 'not_found' | 'invalid' | 'network' | 'unknown';

export class CommunityError extends Error {
  constructor(readonly code: CommunityErrorCode, message: string) { super(message); this.name = 'CommunityError'; }
}

/** nickname is the only identity field ever shown to anyone else: null means "remain Anonymous" (the
    default); a non-null value is a free-text name the person chose, never a real name requirement. */
export interface Profile { id: string; handle: string; displayName: string; bio: string; nickname: string | null }
/** email is null for an anonymous identity (the normal case) and for every ordinary community member now that
    email/OTP sign-in is retired. isAnonymous is false only for the separate, dashboard-created administrator account. */
export interface Session { userId: string; email: string | null; isAnonymous: boolean }

export type PrayerCategory = 'Healing' | 'Family' | 'Guidance' | 'Grief' | 'Peace' | 'Gratitude' | 'Other';
export const PRAYER_CATEGORIES: PrayerCategory[] = ['Healing', 'Family', 'Guidance', 'Grief', 'Peace', 'Gratitude', 'Other'];
export type Moderation = 'visible' | 'pending_review' | 'hidden' | 'removed';

/** A request as other people see it. Everyone is publicly Anonymous: `authorId`/`authorHandle` are always
    null to anyone but the author (`isMine`); `anonymous` is kept only so existing rows still have a value
    and is no longer offered as a choice anywhere in the app. */
export interface WallRequest {
  id: string; category: string; body: string; status: 'open' | 'answered'; testimony: string | null;
  anonymous: boolean; createdAt: string; answeredAt: string | null;
  authorId: string | null; authorHandle: string | null; authorDisplay: string;
  isMine: boolean; prayedCount: number; prayedByMe: boolean; responseCount: number;
  /** Only present for the author's own requests that are not (yet) publicly visible. */
  moderation?: Moderation;
}
export type WallFilter = 'all' | 'open' | 'answered' | 'mine';

export interface PrayerResponse { id: string; kind: 'encouragement' | 'scripture'; body: string; scriptureRef: string | null; authorHandle: string; authorDisplay: string; createdAt: string; isMine: boolean }

export interface Engagement { postId: string; likes: number; comments: number; likedByMe: boolean }
export interface CommentNode { id: string; parentId: string | null; authorId: string; authorHandle: string; authorDisplay: string; body: string; createdAt: string; isMine: boolean; likeCount: number; likedByMe: boolean; replyCount: number; replies: CommentNode[] }

export type FollowTarget = { type: 'user' | 'creator'; key: string };
export type ReportReason = 'spam' | 'scam' | 'harassment' | 'hate' | 'sexual' | 'self_harm' | 'misinformation' | 'copyright' | 'other';
export const REPORT_REASONS: { id: ReportReason; label: string }[] = [
  { id: 'spam', label: 'Spam' }, { id: 'scam', label: 'Scam or fraud' }, { id: 'harassment', label: 'Harassment or bullying' },
  { id: 'hate', label: 'Hateful content' }, { id: 'sexual', label: 'Sexual content' }, { id: 'self_harm', label: 'Self-harm or crisis' },
  { id: 'misinformation', label: 'Misleading or false teaching' }, { id: 'copyright', label: 'Copyright / rights concern' }, { id: 'other', label: 'Something else' },
];
export type ReportTargetType = 'post' | 'comment' | 'prayer_request' | 'prayer_response' | 'user';

export interface AppNotification { id: string; kind: 'prayed' | 'response' | 'answered' | 'reply' | 'follow' | 'moderation'; actorId: string | null; refType: string; refId: string; data: Record<string, unknown>; read: boolean; createdAt: string }

export interface CommunityService {
  /** 'unconfigured' = no backend credentials in this build; every call fails with CommunityError('unavailable'). */
  readonly status: 'unconfigured' | 'ready';
  // accounts (optional; guests never need them)
  getSession(): Promise<Session | null>;
  onAuthChange(cb: (s: Session | null) => void): () => void;
  /** Establishes a persistent anonymous identity. Every write call below does this on its own if needed
      (so posting, praying, responding, etc. never show a registration form); call this directly only to
      let someone set a display name before their first post. */
  signInAnonymously(): Promise<Session>;
  /** Administrator sign-in only: a real, dashboard-created identity, never anonymous. Not used anywhere in
      the ordinary community UI; the separate moderator console is the only caller. */
  signInWithPassword(email: string, password: string): Promise<Session>;
  signOut(): Promise<void>;
  getMyProfile(): Promise<Profile | null>;
  saveProfile(p: { handle: string; displayName: string; bio: string }): Promise<Profile>;
  /** The only public identity choice: a free-text nickname shown instead of "Anonymous" on this account's own
      comments, or null to go back to (or stay) fully Anonymous. Never a real name requirement. */
  setNickname(nickname: string | null): Promise<Profile>;
  /** Records server-side that this account has read and agreed to the community guidelines -- required before
      a first public comment or reply publishes, enforced in Postgres regardless of what the client believes. */
  acceptCommunityGuidelines(): Promise<void>;
  deleteAccount(): Promise<void>;
  // prayer wall
  listWall(filter: WallFilter, opts?: { limit?: number; before?: string }): Promise<WallRequest[]>;
  createRequest(i: { body: string; category: PrayerCategory; anonymous: boolean }): Promise<WallRequest>;
  updateRequest(id: string, patch: { body?: string; category?: PrayerCategory; anonymous?: boolean }): Promise<void>;
  deleteRequest(id: string): Promise<void>;
  markAnswered(id: string, testimony?: string): Promise<void>;
  setPrayed(id: string, prayed: boolean): Promise<void>;
  listResponses(id: string): Promise<PrayerResponse[]>;
  addResponse(id: string, r: { kind: 'encouragement' | 'scripture'; body: string; scriptureRef?: string }): Promise<void>;
  // faith feed
  engagement(postIds: string[]): Promise<Record<string, Engagement>>;
  /** Catalog post ids that moderators have put on hold (hidden everywhere until released). Public, no personal data. */
  catalogHeld(): Promise<string[]>;
  setLike(postId: string, liked: boolean): Promise<void>;
  /** Likes a comment or reply (not the reel itself). Never requires guidelines acceptance, same as a post like. */
  setCommentLike(commentId: string, liked: boolean): Promise<void>;
  listComments(postId: string): Promise<CommentNode[]>;
  /** One page of top-level comments (oldest first, after `after`) with their replies. `next` is the cursor for the following page, or null at the end. */
  listCommentsPage(postId: string, opts?: { limit?: number; after?: string }): Promise<{ items: CommentNode[]; next: string | null }>;
  addComment(postId: string, body: string, parentId?: string): Promise<void>;
  deleteComment(id: string): Promise<void>;
  // social graph + safety
  follow(t: FollowTarget): Promise<void>;
  unfollow(t: FollowTarget): Promise<void>;
  listFollowing(): Promise<FollowTarget[]>;
  report(target: { type: ReportTargetType; id: string }, reason: ReportReason, details?: string): Promise<void>;
  block(userId: string): Promise<void>;
  /** Blocks the anonymous author of a request; their identity is never revealed to the caller. */
  blockRequestAuthor(requestId: string): Promise<void>;
  /** Blocks the anonymous author of a comment; their identity is never revealed to the caller. */
  blockCommentAuthor(commentId: string): Promise<void>;
  unblock(userId: string): Promise<void>;
  listBlocked(): Promise<string[]>;
  // notifications
  listNotifications(limit?: number, before?: string): Promise<AppNotification[]>;
  /** Unread count, capped at 100. */
  unreadCount(): Promise<number>;
  markNotificationsRead(ids: string[]): Promise<void>;
}

export interface QueueItem { reportId: string; targetType: string; targetId: string; reason: string; details: string; createdAt: string; reportCount: number; targetBody: string | null; targetAuthor: string | null; targetState: string | null }
export type ModRole = 'admin' | 'moderator' | null;
export interface AuditEntry { id: string; moderatorHandle: string | null; action: string; targetType: string; targetId: string; reason: string; createdAt: string }
export interface HiddenItem { targetType: string; targetId: string; body: string; state: string; authorId: string | null; createdAt: string }
export interface UserSummary { handle: string | null; joined: string | null; warnings: number; restrictions: { kind: string; until: string | null; reason: string }[]; reportsAgainst: number }
export interface ModerationService {
  /** 'admin' | 'moderator' | null. Used only to decide what to show; the database re-checks every action. */
  myRole(): Promise<ModRole>;
  warnUser(userId: string, reason: string): Promise<void>;
  userSummary(userId: string): Promise<UserSummary>;
  audit(limit?: number, before?: string): Promise<AuditEntry[]>;
  hidden(limit?: number): Promise<HiddenItem[]>;
  queue(status?: 'open' | 'actioned' | 'dismissed'): Promise<QueueItem[]>;
  pending(): Promise<{ targetType: string; targetId: string; body: string; authorId: string | null; createdAt: string }[]>;
  setStatus(type: 'comment' | 'prayer_request' | 'prayer_response', id: string, status: 'visible' | 'hidden' | 'removed', reason?: string): Promise<void>;
  resolveReport(reportId: string, action: 'dismiss' | 'hide' | 'remove' | 'mute_user' | 'ban_user', reason?: string): Promise<void>;
  restrictUser(userId: string, kind: 'muted' | 'banned', until: string | null, reason?: string): Promise<void>;
  liftRestrictions(userId: string, reason?: string): Promise<void>;
  revealAuthor(requestId: string, reason: string): Promise<string>;
  holdPost(postId: string, reason: string): Promise<void>;
  releasePost(postId: string, reason: string): Promise<void>;
  heldPosts(): Promise<{ postId: string; reason: string; heldAt: string }[]>;
}
