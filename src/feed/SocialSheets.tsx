import { BottomSheet } from '../ui/kit';
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Alert } from '../ui/alert';
import type { Post } from '../types';
import { CommunityError, type CommentNode, type CommunityService, type ReportReason } from '../community/types';
import { REPORT_REASONS } from '../community/types';
import { checkText } from '../community/guard';
import { confirmGuidelines } from '../community/guidelines';
import { useCommunity } from '../community/context';
import { relatedPosts } from '../reco/engine';
import { colors, lazyStyles, serif, radius, space, type } from '../theme';
import { FadeIn, PressableScale } from '../ui/motion';
import { Icon } from '../ui/Icon';

const msg = (e: unknown) => String((e as Error)?.message ?? e);

const Shell = ({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) => <BottomSheet visible={visible} onClose={onClose} title={title}>{children}</BottomSheet>;

/** "More" menu: follow creator, not interested, related posts, report. Following, liking, commenting and
    reporting all quietly establish a private anonymous identity on first use — there is no separate sign-in. */
export function MoreSheet(p: {
  post: Post | null; all: Post[]; following: boolean; community: CommunityService;
  onClose: () => void; onFollow: () => void; onNotInterested: () => void; onOpenPost: (id: string) => void;
}) {
  const { guidelinesOk, acceptGuidelines } = useCommunity();
  const [view, setView] = useState<'menu' | 'related' | 'report'>('menu');
  const [msgOk, setMsgOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { setView('menu'); setMsgOk(null); setErr(null); }, [p.post?.id]);
  const post = p.post;
  const close = () => { setView('menu'); p.onClose(); };
  const report = async (reason: ReportReason) => {
    if (!post) return;
    try { setErr(null); await p.community.report({ type: 'post', id: post.id }, reason); setMsgOk(reason === 'self_harm' ? 'Thank you. Moderators will review this. If someone may be in danger, contact your local emergency number now; see Settings → Help & safety for crisis lines.' : 'Thank you. Moderators will review this.'); setView('menu'); } catch (e) { setErr(msg(e)); }
  };
  return (
    <Shell visible={!!post} onClose={close} title={view === 'related' ? 'Related posts' : view === 'report' ? 'Report this post' : 'More'}>
      <ScrollView contentContainerStyle={s.content}>
        <FadeIn k={view} duration={200} rise={6}>
        {post && view === 'menu' && (
          <View>
            <Row label={p.following ? `Unfollow ${post.creator.name}` : `Follow ${post.creator.name}`} hint="Follow creator" onPress={() => confirmGuidelines(guidelinesOk, acceptGuidelines, () => { p.onFollow(); setMsgOk(p.following ? 'Unfollowed.' : 'Following. You will see more from this creator.'); })} />
            <Row label="Not interested" hint="Show less like this" onPress={() => { p.onNotInterested(); close(); }} />
            <Row label="See related" hint="Related posts" onPress={() => setView('related')} />
            <Row label="Report" hint="Report this post" onPress={() => setView('report')} />
            <Text style={s.fine}>Following and “Not interested” tune your feed. Following a creator is also saved to a private identity FaithScroll creates for you automatically.</Text>
            {msgOk && <Text style={s.ok}>{msgOk}</Text>}
          </View>
        )}
        {post && view === 'related' && (relatedPosts(post, p.all).length === 0 ? <Text style={s.fine}>No related posts yet.</Text> : relatedPosts(post, p.all).map((r) => (
          <Row key={r.id} label={r.title} hint={`Open ${r.title}`} onPress={() => { p.onOpenPost(r.id); close(); }} />
        )))}
        {post && view === 'report' && (
          <View>
            {p.community.status !== 'ready' && <Text style={s.fine}>Reports go to FaithScroll moderators through the community service, which is not live in this build, so a report cannot be sent from here yet.</Text>}
            {REPORT_REASONS.map((r) => <Row key={r.id} label={r.label} hint={`Report: ${r.label}`} onPress={() => confirmGuidelines(guidelinesOk, acceptGuidelines, () => void report(r.id))} />)}
          </View>
        )}
        {err && <Text style={s.err} accessibilityRole="alert">{err}</Text>}
        </FadeIn>
      </ScrollView>
    </Shell>
  );
}
function Row({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} style={s.row}><Text style={s.rowText}>{label}</Text></PressableScale>;
}

/** Real comments with one level of replies. Only mounted when the community service is configured. Posting,
    replying and reporting quietly establish a private anonymous identity on first use. */
export function RemoteCommentSheet({ post, community, onClose, onChanged }: { post: Post | null; community: CommunityService; onClose: () => void; onChanged: () => void }) {
  const { guidelinesOk, acceptGuidelines } = useCommunity();
  const [list, setList] = useState<CommentNode[] | null>(null);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<CommentNode | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  // Which comment-like toggle is the latest in flight per comment, so a late failure from a SUPERSEDED
  // request (user tapped like/unlike again before the first settled) can't roll back a state that a newer,
  // already-resolved request already made correct -- see the identical guard for Reel likes in FeedScreen.tsx.
  const commentLikeSeq = useRef(new Map<string, number>());
  const load = async (id: string, append = false) => {
    try {
      setErr(null);
      const page = await community.listCommentsPage(id, { limit: 20, after: append ? next ?? undefined : undefined });
      setList((cur) => (append ? [...(cur ?? []), ...page.items.filter((n) => !(cur ?? []).some((c) => c.id === n.id))] : page.items));
      setNext(page.next);
    } catch (e) { setErr(msg(e)); if (!append) setList((cur) => cur ?? []); }
  };
  const loadMore = async () => { if (!post || more) return; setMore(true); await load(post.id, true); setMore(false); };
  useEffect(() => { if (post) { setList(null); setErr(null); setInfo(null); void load(post.id); } }, [post?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const submit = () => {
    if (!post) return;
    const c = checkText('comment', draft);
    if (!c.ok) { setErr(c.message ?? 'Please check your comment.'); return; }
    const post1 = post;
    confirmGuidelines(guidelinesOk, acceptGuidelines, () => void (async () => {
      try { setErr(null); await community.addComment(post1.id, c.text, replyTo?.id); setDraft(''); setReplyTo(null); setInfo(c.willBeReviewed ? 'Thanks. Your comment will appear after a quick review.' : null); await load(post1.id); onChanged(); } catch (e) {
        // The device's local "guidelines seen" flag can be stale (new install, cleared data, a different
        // account) while the server is the actual authority -- if it rejects for that reason, re-show the
        // guidelines and retry once accepted, instead of leaving the person stuck on a generic error.
        if (e instanceof CommunityError && e.code === 'guidelines_required') {
          confirmGuidelines(false, acceptGuidelines, () => void community.addComment(post1.id, c.text, replyTo?.id).then(() => { setDraft(''); setReplyTo(null); return load(post1.id); }).then(onChanged).catch((e2) => setErr(msg(e2))));
        } else setErr(msg(e));
      }
    })());
  };
  const del = async (id: string) => { try { await community.deleteComment(id); if (post) await load(post.id); onChanged(); } catch (e) { setErr(msg(e)); } };
  const blockAuthor = (c: CommentNode) => Alert.alert('Block this person?', 'You will no longer see their comments or requests. They are not told.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Block', style: 'destructive', onPress: () => void community.blockCommentAuthor(c.id).then(() => post && load(post.id)).then(() => setInfo('Blocked.')).catch((e) => setErr(msg(e))) },
  ]);
  const patch = (id: string, fn: (c: CommentNode) => CommentNode): void => {
    const go = (l: CommentNode[]): CommentNode[] => l.map((c) => (c.id === id ? fn(c) : c.replies.length ? { ...c, replies: go(c.replies) } : c));
    setList((cur) => (cur ? go(cur) : cur));
  };
  // Liking a comment never requires guidelines acceptance (same as liking the reel itself); optimistic with
  // rollback so a failed backend write is never shown as a like that was not actually saved.
  const toggleLike = (c: CommentNode) => {
    const liked = !c.likedByMe;
    patch(c.id, (x) => ({ ...x, likedByMe: liked, likeCount: Math.max(0, x.likeCount + (liked ? 1 : -1)) }));
    const mySeq = (commentLikeSeq.current.get(c.id) ?? 0) + 1;
    commentLikeSeq.current.set(c.id, mySeq);
    community.setCommentLike(c.id, liked).catch(() => {
      if (commentLikeSeq.current.get(c.id) !== mySeq) return;
      patch(c.id, (x) => ({ ...x, likedByMe: !liked, likeCount: Math.max(0, x.likeCount + (liked ? -1 : 1)) }));
      setErr("Couldn't save your like. Check your connection and try again.");
    });
  };
  const one = (c: CommentNode, reply = false) => (
    <View key={c.id} style={[s.comment, reply && { marginLeft: space.lg }]}>
      <Text style={s.who}>{c.isMine ? 'You' : c.authorDisplay}</Text>
      <Text style={s.body}>{c.body}</Text>
      <View style={s.inline}>
        <Pressable onPress={() => toggleLike(c)} style={s.likeRow} accessibilityRole="button" accessibilityLabel={c.likedByMe ? 'Unlike comment' : 'Like comment'} accessibilityState={{ selected: c.likedByMe }}>
          <Icon name="like" size={14} filled={c.likedByMe} color={c.likedByMe ? colors.gold : colors.textDim} />
          {c.likeCount > 0 && <Text style={[s.link, c.likedByMe && s.linkOn]}>{c.likeCount}</Text>}
        </Pressable>
        {!reply && <Pressable onPress={() => setReplyTo(c)} accessibilityRole="button" accessibilityLabel="Reply"><Text style={s.link}>Reply</Text></Pressable>}
        {c.isMine && <Pressable onPress={() => void del(c.id)} accessibilityRole="button" accessibilityLabel="Delete comment"><Text style={s.link}>Delete</Text></Pressable>}
        {!c.isMine && <Pressable onPress={() => confirmGuidelines(guidelinesOk, acceptGuidelines, () => void community.report({ type: 'comment', id: c.id }, 'other').then(() => setInfo('Reported. Thank you.')).catch((e) => setErr(msg(e))))} accessibilityRole="button" accessibilityLabel="Report comment"><Text style={s.link}>Report</Text></Pressable>}
        {!c.isMine && <Pressable onPress={() => confirmGuidelines(guidelinesOk, acceptGuidelines, () => blockAuthor(c))} accessibilityRole="button" accessibilityLabel="Block"><Text style={s.link}>Block</Text></Pressable>}
      </View>
      {c.replies.map((r) => one(r, true))}
    </View>
  );
  return (
    <Shell visible={!!post} onClose={onClose} title="Comments">
      <ScrollView contentContainerStyle={s.content}>
        {list === null && <Text style={s.fine}>Loading…</Text>}
        {list?.length === 0 && !err && <Text style={s.fine}>No comments yet.</Text>}
        {list?.map((c) => one(c))}
        {next && <Pressable onPress={() => void loadMore()} accessibilityRole="button" accessibilityLabel="Load more comments" style={s.row}><Text style={s.link}>{more ? 'Loading…' : 'Load more comments'}</Text></Pressable>}
        {err && <Pressable onPress={() => post && void load(post.id, list !== null && list.length > 0 && !!next)} accessibilityRole="button" accessibilityLabel="Retry loading comments" style={s.row}><Text style={s.link}>Try again</Text></Pressable>}
        {info && <Text style={s.ok}>{info}</Text>}
        {err && <Text style={s.err} accessibilityRole="alert">{err}</Text>}
      </ScrollView>
      <View style={s.compose}>
        <TextInput value={draft} onChangeText={setDraft} maxLength={500} placeholder={replyTo ? `Reply to ${replyTo.authorDisplay}…` : 'Add a comment…'} placeholderTextColor={colors.textFaint} style={s.input} multiline accessibilityLabel="Comment text" />
        <Pressable onPress={submit} style={s.send} accessibilityRole="button" accessibilityLabel="Post comment"><Text style={s.sendText}>Post</Text></Pressable>
      </View>
    </Shell>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  content: { paddingHorizontal: space.xl, paddingTop: space.sm, paddingBottom: space.xl },
  row: { paddingVertical: space.md, minHeight: 52, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line, justifyContent: 'center' },
  rowText: { color: colors.text, fontSize: type.bodyLg },
  fine: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginTop: space.sm },
  ok: { color: colors.olive, marginTop: space.sm, fontSize: type.small, fontWeight: '600' },
  err: { color: colors.danger, marginTop: space.sm },
  comment: { marginBottom: space.lg, paddingBottom: space.md, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  who: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 0.4 },
  body: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 24, marginTop: space.xs },
  inline: { flexDirection: 'row', gap: space.lg, marginTop: space.xs },
  link: { color: colors.textDim, fontSize: type.caption, fontWeight: '600', paddingVertical: space.sm },
  linkOn: { color: colors.gold },
  likeRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, paddingVertical: space.sm },
  compose: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.xl, paddingTop: space.sm, alignItems: 'flex-end' },
  input: { flex: 1, color: colors.text, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 48, maxHeight: 110 },
  send: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.xl, minHeight: 48, justifyContent: 'center' },
  sendText: { color: colors.onGold, fontWeight: '700' },
}));
