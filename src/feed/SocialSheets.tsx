import { SheetFrame } from '../ui/kit';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Post } from '../types';
import type { CommentNode, CommunityService, ReportReason } from '../community/types';
import { REPORT_REASONS } from '../community/types';
import { checkText } from '../community/guard';
import { relatedPosts } from '../reco/engine';
import { colors, lazyStyles, serif, radius, space, type } from '../theme';
import { GuidelinesGate } from '../screens/GuidelinesScreen';

const msg = (e: unknown) => String((e as Error)?.message ?? e);

function Shell({ visible, onClose, title, children }: { visible: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
<SheetFrame>
      <Pressable style={s.scrim} onPress={onClose} accessibilityLabel={`Close ${title}`} />
      <View style={s.sheet}>
        <View style={s.grab} />
        <Text style={s.h1}>{title}</Text>
        {children}
      </View>
    </SheetFrame>
</Modal>
  );
}

/** "More" menu: follow creator, not interested, related posts, report. */
export function MoreSheet(p: {
  post: Post | null; all: Post[]; following: boolean; community: CommunityService; signedIn: boolean;
  onClose: () => void; onFollow: () => void; onNotInterested: () => void; onOpenPost: (id: string) => void;
}) {
  const [view, setView] = useState<'menu' | 'related' | 'report'>('menu');
  const [msgOk, setMsgOk] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { setView('menu'); setMsgOk(null); setErr(null); }, [p.post?.id]);
  const post = p.post;
  const close = () => { setView('menu'); p.onClose(); };
  const report = async (reason: ReportReason) => {
    if (!post) return;
    try { setErr(null); await p.community.report({ type: 'post', id: post.id }, reason); setMsgOk(reason === 'self_harm' ? 'Thank you. Moderators will review this. If someone may be in danger, contact your local emergency number now; see Profile → Help & safety for crisis lines.' : 'Thank you. Moderators will review this.'); setView('menu'); } catch (e) { setErr(msg(e)); }
  };
  return (
    <Shell visible={!!post} onClose={close} title={view === 'related' ? 'Related posts' : view === 'report' ? 'Report this post' : 'More'}>
      <ScrollView contentContainerStyle={s.content}>
        {post && view === 'menu' && (
          <View>
            <Row label={p.following ? `Unfollow ${post.creator.name}` : `Follow ${post.creator.name}`} hint="Follow creator" onPress={() => { p.onFollow(); setMsgOk(p.following ? 'Unfollowed.' : 'Following. You will see more from this creator.'); }} />
            <Row label="Not interested" hint="Show less like this" onPress={() => { p.onNotInterested(); close(); }} />
            <Row label="See related" hint="Related posts" onPress={() => setView('related')} />
            <Row label="Report" hint="Report this post" onPress={() => setView('report')} />
            <Text style={s.fine}>Following and “Not interested” are stored on this device and only tune your own feed.{p.signedIn ? ' Following a creator is also saved to your account.' : ''}</Text>
            {msgOk && <Text style={s.ok}>{msgOk}</Text>}
          </View>
        )}
        {post && view === 'related' && (relatedPosts(post, p.all).length === 0 ? <Text style={s.fine}>No related posts yet.</Text> : relatedPosts(post, p.all).map((r) => (
          <Row key={r.id} label={r.title} hint={`Open ${r.title}`} onPress={() => { p.onOpenPost(r.id); close(); }} />
        )))}
        {post && view === 'report' && (
          <View>
            {p.community.status !== 'ready' && <Text style={s.fine}>Reports go to FaithScroll moderators through the community service, which is not live in this build, so a report cannot be sent from here yet.</Text>}
            {p.community.status === 'ready' && !p.signedIn && <Text style={s.fine}>Sign in from Profile → Community account to send a report.</Text>}
            {REPORT_REASONS.map((r) => <Row key={r.id} label={r.label} hint={`Report: ${r.label}`} onPress={() => void report(r.id)} />)}
          </View>
        )}
        {err && <Text style={s.err} accessibilityRole="alert">{err}</Text>}
      </ScrollView>
    </Shell>
  );
}
function Row({ label, hint, onPress }: { label: string; hint: string; onPress: () => void }) {
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} style={s.row}><Text style={s.rowText}>{label}</Text></Pressable>;
}

/** Real comments with one level of replies. Only mounted when the community service is configured. */
export function RemoteCommentSheet({ post, community, signedIn, onClose, onChanged }: { post: Post | null; community: CommunityService; signedIn: boolean; onClose: () => void; onChanged: () => void }) {
  const [list, setList] = useState<CommentNode[] | null>(null);
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<CommentNode | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [next, setNext] = useState<string | null>(null);
  const [more, setMore] = useState(false);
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
  const submit = async () => {
    if (!post) return;
    const c = checkText('comment', draft);
    if (!c.ok) { setErr(c.message ?? 'Please check your comment.'); return; }
    try { setErr(null); await community.addComment(post.id, c.text, replyTo?.id); setDraft(''); setReplyTo(null); setInfo(c.willBeReviewed ? 'Thanks. Your comment will appear after a quick review.' : null); await load(post.id); onChanged(); } catch (e) { setErr(msg(e)); }
  };
  const del = async (id: string) => { try { await community.deleteComment(id); if (post) await load(post.id); onChanged(); } catch (e) { setErr(msg(e)); } };
  const one = (c: CommentNode, reply = false) => (
    <View key={c.id} style={[s.comment, reply && { marginLeft: space.lg }]}>
      <Text style={s.who}>{c.isMine ? 'You' : c.authorDisplay}</Text>
      <Text style={s.body}>{c.body}</Text>
      <View style={s.inline}>
        {signedIn && !reply && <Pressable onPress={() => setReplyTo(c)} accessibilityRole="button" accessibilityLabel="Reply"><Text style={s.link}>Reply</Text></Pressable>}
        {c.isMine && <Pressable onPress={() => void del(c.id)} accessibilityRole="button" accessibilityLabel="Delete comment"><Text style={s.link}>Delete</Text></Pressable>}
        {!c.isMine && signedIn && <Pressable onPress={() => void community.report({ type: 'comment', id: c.id }, 'other').then(() => setInfo('Reported. Thank you.')).catch((e) => setErr(msg(e)))} accessibilityRole="button" accessibilityLabel="Report comment"><Text style={s.link}>Report</Text></Pressable>}
        {!c.isMine && signedIn && <Pressable onPress={() => void community.report({ type: 'user', id: c.authorId }, 'other', 'Profile name, bio or behaviour').then(() => setInfo('Person reported. Thank you.')).catch((e) => setErr(msg(e)))} accessibilityRole="button" accessibilityLabel={`Report ${c.authorHandle}`} hitSlop={8}><Text style={s.link}>Report person</Text></Pressable>}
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
      {signedIn ? (
        <GuidelinesGate><View style={s.compose}>
          <TextInput value={draft} onChangeText={setDraft} maxLength={500} placeholder={replyTo ? `Reply to ${replyTo.authorDisplay}…` : 'Add a comment…'} placeholderTextColor={colors.textFaint} style={s.input} multiline accessibilityLabel="Comment text" />
          <Pressable onPress={submit} style={s.send} accessibilityRole="button" accessibilityLabel="Post comment"><Text style={s.sendText}>Post</Text></Pressable>
        </View></GuidelinesGate>
      ) : <Text style={[s.fine, { paddingHorizontal: space.lg }]}>You are browsing as a guest. Sign in from Profile → Community account to comment. For private study notes, use Note.</Text>}
    </Shell>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  scrim: { flex: 1, backgroundColor: colors.scrim },
  sheet: { backgroundColor: colors.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '75%', paddingBottom: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  grab: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginVertical: space.sm },
  h1: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700', paddingHorizontal: space.lg },
  content: { padding: space.lg, paddingBottom: space.xl },
  row: { paddingVertical: space.md, minHeight: 48, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line, justifyContent: 'center' },
  rowText: { color: colors.text, fontSize: type.bodyLg },
  fine: { color: colors.textDim, fontSize: type.caption, lineHeight: 18, marginTop: space.sm },
  ok: { color: colors.evidence, marginTop: space.sm, fontSize: type.small },
  err: { color: colors.danger, marginTop: space.sm },
  comment: { marginBottom: space.md },
  who: { color: colors.gold, fontSize: type.caption, fontWeight: '700' },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 22, marginTop: 2 },
  inline: { flexDirection: 'row', gap: space.lg, marginTop: space.xs },
  link: { color: colors.textDim, fontSize: type.caption, fontWeight: '600' },
  compose: { flexDirection: 'row', gap: space.sm, paddingHorizontal: space.lg, alignItems: 'flex-end' },
  input: { flex: 1, color: colors.text, backgroundColor: colors.surfaceHi, borderRadius: radius.md, paddingHorizontal: space.md, paddingVertical: space.sm, maxHeight: 100 },
  send: { backgroundColor: colors.gold, borderRadius: radius.pill, paddingHorizontal: space.lg, paddingVertical: space.md },
  sendText: { color: colors.onGold, fontWeight: '700' },
}));
