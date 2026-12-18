import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useCommunity } from '../community/context';
import type { AppNotification } from '../community/types';
import { Button, StateCard, Pill } from '../ui/kit';
import { colors, lazyStyles, radius, space, type } from '../theme';

const PAGE = 20;
const TEXT: Record<AppNotification['kind'], string> = {
  prayed: 'Someone prayed for your request.', response: 'Someone responded to your request.', answered: 'A request you prayed for was marked answered.',
  reply: 'Someone replied to your comment.', follow: 'Someone followed you.', moderation: 'A moderator updated something of yours.',
};
export function describeNotification(n: AppNotification): string {
  if (n.kind === 'moderation') {
    const d = n.data as { warning?: boolean; restriction?: string; status?: string };
    if (d.warning) return 'You received a warning about the community guidelines.';
    if (d.restriction) return d.restriction === 'banned' ? 'Your account was restricted by a moderator.' : 'Your account was muted for a short time.';
    if (d.status) return `A moderator ${d.status === 'visible' ? 'restored' : d.status} something you posted.`;
  }
  return TEXT[n.kind] ?? 'Update';
}

/** In-app inbox. Fetched when opened (no push, no email, no realtime). */
export function NotificationsScreen({ onOpenPrayerWall, onOpenPost, onChanged }: { onOpenPrayerWall: () => void; onOpenPost: (id: string) => void; onChanged?: () => void }) {
  const { community, session } = useCommunity();
  const [items, setItems] = useState<AppNotification[] | null>(null);
  const [more, setMore] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async (reset: boolean, before?: string) => {
    try {
      setErr(null);
      const page = await community.listNotifications(PAGE, before);
      setMore(page.length >= PAGE);
      setItems((cur) => (reset || !cur ? page : [...cur, ...page]));
    } catch (e) { setErr(String((e as Error).message)); setItems((c) => c ?? []); }
  }, [community]);
  useEffect(() => { if (session) void load(true); }, [session, load]);

  if (community.status !== 'ready') return <StateCard icon="bell" title="Notifications are not switched on" text="They appear here once the community service is on. Nothing is sent to your phone as push or email." />;
  if (!session) return <StateCard icon="bell" title="Nothing yet" text="Notifications are about your own prayer requests, responses and comments. Once you pray for someone, post or respond, FaithScroll quietly creates a private identity for you and activity will appear here." />;

  const markRead = async (ids: string[]) => {
    try { await community.markNotificationsRead(ids); setItems((cur) => cur?.map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)) ?? cur); onChanged?.(); } catch (e) { setErr(String((e as Error).message)); }
  };
  const open = (n: AppNotification) => {
    if (!n.read) void markRead([n.id]);
    if (n.refType === 'prayer_request') onOpenPrayerWall();
    else if (n.kind === 'reply' && typeof (n.data as { post_id?: string }).post_id === 'string') onOpenPost((n.data as { post_id: string }).post_id);
  };
  const unread = items?.filter((n) => !n.read) ?? [];
  return (
    <View>
      <View style={st.row}>
        <Pill label="Refresh" onPress={() => void load(true)} />
        {unread.length > 0 && <Pill label={`Mark all read (${unread.length})`} onPress={() => void markRead(unread.map((n) => n.id))} />}
      </View>
      {err && <View><Text style={st.err} accessibilityRole="alert">{err}</Text><Button label="Try again" kind="ghost" onPress={() => void load(true)} /></View>}
      {items === null && <StateCard icon="bell" title="Loading…" />}
      {items?.length === 0 && !err && <StateCard icon="bell" title="All quiet" text="You will see activity on your requests and comments here." />}
      {items?.map((n) => (
        <Pressable key={n.id} onPress={() => open(n)} accessibilityRole="button" accessibilityLabel={`${n.read ? '' : 'Unread. '}${describeNotification(n)}`}>
          <View style={[st.item, !n.read && st.unread]}>
            {!n.read && <View style={st.dot} />}
            <View style={{ flex: 1 }}>
              <Text style={[st.t, !n.read && { fontWeight: '700', color: colors.text }]}>{describeNotification(n)}</Text>
              <Text style={st.when}>{new Date(n.createdAt).toLocaleString()}</Text>
            </View>
          </View>
        </Pressable>
      ))}
      {more && items && items.length > 0 && <Button label="Load more" kind="ghost" onPress={() => void load(false, items[items.length - 1].createdAt)} />}
    </View>
  );
}
const st = lazyStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: space.xs },
  t: { color: colors.textDim, fontSize: type.bodyLg, lineHeight: 22 },
  when: { color: colors.textFaint, fontSize: type.caption, marginTop: space.xs },
  item: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: space.md, minHeight: 56, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  unread: { backgroundColor: colors.surface, paddingHorizontal: space.md, borderRadius: radius.md },
  dot: { width: 8, height: 8, borderRadius: radius.pill, backgroundColor: colors.gold, marginTop: 7 },
  err: { color: colors.danger, marginVertical: space.xs },
}));
