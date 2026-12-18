import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Alert } from '../ui/alert';
import { useCommunity } from '../community/context';
import { GUIDELINES } from '../community/guidelines';
import type { WallRequest } from '../community/types';
import { Button, Card, Empty, Eyebrow, Pill, Section } from '../ui/kit';
import { RequestCard } from './CommunityWall';
import { colors, lazyStyles, serif, space, type } from '../theme';

const msg = (e: unknown) => String((e as Error)?.message ?? e);

/**
 * Community Settings: everything about the optional, anonymous community identity in one place. There is no
 * email, password, OTP or registration form anywhere here — the identity itself is created the instant
 * someone first prays, posts or responds (see src/community/supabase.ts `uid()`), and everyone is publicly
 * Anonymous: there is no display name, handle or bio to choose or show. This screen only ever lets a person
 * look after what they have shared, manage notifications and blocked people, and delete their data.
 * FaithScroll's core experience (Bible, Reels, Daily Faith, personal prayers, For Your Heart, Walk Through
 * the Bible) never requires any of this.
 */
export function AccountScreen({ onOpenPrayerWall }: { onOpenPrayerWall?: () => void } = {}) {
  const { community, session, refresh } = useCommunity();
  const [info, setInfo] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<string[]>([]);
  const [mine, setMine] = useState<WallRequest[] | null>(null);
  const [unread, setUnread] = useState(0);

  const loadMine = useCallback(() => { if (session) community.listWall('mine', { limit: 50 }).then(setMine).catch(() => setMine([])); }, [community, session]);
  useEffect(() => {
    if (!session) { setBlocked([]); setMine(null); setUnread(0); return; }
    community.listBlocked().then(setBlocked).catch(() => {});
    loadMine();
    community.unreadCount().then(setUnread).catch(() => {});
  }, [community, session, loadMine]);

  const run = async (fn: () => Promise<unknown>, done?: string) => { try { setErr(null); setInfo(null); await fn(); if (done) setInfo(done); } catch (e) { setErr(msg(e)); } };

  if (community.status === 'unconfigured') {
    return (
      <View>
        <Eyebrow>Optional</Eyebrow>
        <Text style={st.hero}>Community settings are not switched on yet</Text>
        <Text style={st.lead}>You do not need any account to use FaithScroll. When the community service is activated, praying for someone, posting a prayer request or responding will quietly create a private identity for you — no email, password or form. Everything private stays on your phone either way.</Text>
      </View>
    );
  }

  const testimonies = mine?.filter((r) => r.status === 'answered' && r.testimony) ?? [];

  return (
    <View>
      <Eyebrow>Optional</Eyebrow>
      <Text style={st.hero}>Community settings</Text>
      <Text style={st.lead}>
        {session
          ? 'You are participating with a private, anonymous identity. You are publicly Anonymous to everyone else — there is no display name, handle or bio to set.'
          : 'You are browsing as a guest. The moment you pray for someone, post a request or respond, FaithScroll creates a private, publicly Anonymous identity for you automatically.'}
      </Text>

      {session && (
        <Section title="My shared prayer requests">
          {mine === null ? <Empty text="Loading…" /> : mine.length === 0 ? <Empty text="You have not shared anything on the Prayer Wall yet." /> : mine.map((r) => (
            <RequestCard key={r.id} r={r} onChanged={async () => loadMine()} onSave={async () => {}} isSaved={async () => false} />
          ))}
        </Section>
      )}

      {session && (
        <Section title="My testimonies">
          {testimonies.length === 0 ? <Empty text="When you mark a request answered and choose to share how, it appears here and in the Answered Prayers section." /> : testimonies.map((r) => (
            <Card key={r.id}><Text style={st.lead}>{r.testimony}</Text></Card>
          ))}
        </Section>
      )}

      <Section title="Community notifications">
        <Text style={st.fine}>{unread > 0 ? `${unread} unread. See Settings → Notifications for the full list.` : 'Replies, prayers and moderator notices about your own activity — see Settings → Notifications.'}</Text>
        {onOpenPrayerWall && <Pill label="Open the Prayer Wall" onPress={onOpenPrayerWall} />}
      </Section>

      <Section title="Blocked people">
        {blocked.length === 0 ? <Empty text="You have not blocked anyone." /> : blocked.map((id) => (
          <Card key={id}><Text style={st.lead}>A blocked member</Text><Pill label="Unblock" onPress={() => void run(async () => { await community.unblock(id); setBlocked((b) => b.filter((x) => x !== id)); })} /></Card>
        ))}
      </Section>

      <Section title="Community guidelines">
        {GUIDELINES.map((g) => <Text key={g.title} style={st.fine}>{g.title} — {g.text}</Text>)}
      </Section>

      <Section title="Privacy information">
        <Text style={st.fine}>Your community identity is anonymous by design: it is not tied to an email, phone number, display name or any other personal detail — everyone appears to everyone else as “Anonymous.” It is kept on this device and in FaithScroll's database only as long as you keep it.</Text>
        <Text style={st.fine}>Because nothing identifies you, there is no way to sign back in as the same identity on another device, or after uninstalling the app or clearing its data — it is gone for good. Your device PIN and the Export & restore backup are both separate, on-device features and do not recover a community identity.</Text>
        <Text style={st.fine}>There is no ordinary “sign out” here, since signing out of an identity that cannot be signed back into would mean losing it by accident. If you want it gone for good, use Delete my community data below.</Text>
        <Text style={st.fine}>Being publicly Anonymous does not remove accountability: your identity is still attached to everything you share internally, so abuse can be stopped and moderators can act on a serious report.</Text>
      </Section>

      {session && (
        <Section title="Community data">
          <Button label="Delete my community data" kind="danger" onPress={() => Alert.alert('Delete your community data?', 'This permanently removes your profile, public requests, responses, comments, likes and follows from the community. Things stored only on this device are not affected.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => void run(async () => { await community.deleteAccount(); await refresh(); }, 'Your community data was deleted.') },
          ])} />
        </Section>
      )}

      {info && <Text style={st.ok}>{info}</Text>}
      {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  lead: { color: colors.textDim, fontSize: type.body, lineHeight: 21, marginVertical: space.xs },
  hero: { color: colors.text, fontFamily: serif, fontSize: type.title, marginTop: space.xs },
  fine: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginBottom: space.xs },
  ok: { color: colors.olive, fontWeight: '600', marginVertical: space.xs, fontSize: type.small },
  err: { color: colors.danger, marginVertical: space.xs },
}));
