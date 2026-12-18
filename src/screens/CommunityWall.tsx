import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { Alert } from '../ui/alert';
import { useCommunity } from '../community/context';
import { PRAYER_CATEGORIES, REPORT_REASONS, type PrayerCategory, type PrayerResponse, type ReportReason, type WallFilter, type WallRequest } from '../community/types';
import { checkText as check, isScriptureRef } from '../community/guard';
import { Banner, Button, Card, Pill, StateCard, Skeleton } from '../ui/kit';
import { ActionRow, PrayAction, PrayerCard, QuietAction, Quote } from '../prayer/PrayerCard';
import { GuidelinesGate } from './GuidelinesScreen';
import { colors, lazyStyles, space, type, radius } from '../theme';

// 'answered' is deliberately not a Wall filter: shared answered testimonies have their own dedicated
// section (AnsweredPrayersWall below), per the three-section Prayer experience (My Prayers / Prayer Wall / Answered Prayers).
const FILTERS: [WallFilter, string][] = [['all', 'All'], ['open', 'Open'], ['mine', 'Mine']];
/** Client-side pre-check (the database enforces the same rules). Returns a message or null. */
const checkText = (raw: string, kind: 'request' | 'comment' | 'response' | 'testimony'): string | null => { const c = check(kind, raw); return c.ok ? null : c.message ?? null; };
const msg = (e: unknown) => String((e as Error)?.message ?? e);

/** The live community wall. Only mounted when a backend is configured; every authorization decision is made server-side. */
const PAGE = 20;
export function CommunityWall({ onSave, isSaved }: { onSave: (r: WallRequest) => Promise<void>; isSaved: (id: string) => Promise<boolean> }) {
  const { community, session, profile } = useCommunity();
  const [filter, setFilter] = useState<WallFilter>('all');
  const [list, setList] = useState<WallRequest[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [body, setBody] = useState('');
  const [cat, setCat] = useState<PrayerCategory>('Guidance');
  const [anon, setAnon] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [exhausted, setExhausted] = useState(false);

  const reload = useCallback(async (f: WallFilter) => {
    try { setErr(null); const page = await community.listWall(f, { limit: PAGE }); setList(page); setExhausted(page.length < PAGE); } catch (e) { setErr(msg(e)); setList((cur) => cur ?? []); }
  }, [community]);
  useEffect(() => { void reload(filter); }, [reload, filter, session?.userId]);

  const loadMore = async () => {
    const last = list?.[list.length - 1];
    if (!last || more) return;
    setMore(true);
    try {
      setErr(null);
      const page = await community.listWall(filter, { limit: PAGE, before: last.createdAt });
      setList((cur) => [...(cur ?? []), ...page.filter((p) => !(cur ?? []).some((c) => c.id === p.id))]);
      setExhausted(page.length < PAGE);
    } catch (e) { setErr(msg(e)); }
    setMore(false);
  };
  const canPost = !!session && !!profile;
  const submit = async () => {
    const problem = checkText(body, 'request');
    if (problem) { setErr(problem); return; }
    try {
      setErr(null);
      const r = await community.createRequest({ body, category: cat, anonymous: anon });
      setBody(''); setComposing(false);
      setNote(r.moderation === 'pending_review' ? 'Thank you. Your request is waiting for a quick review before others can see it.' : 'Your request is on the wall.');
      await reload(filter);
    } catch (e) { setErr(msg(e)); }
  };

  return (
    <View>
      {!session && <Banner title="You are browsing as a guest" text="You can read the wall. To post, pray for someone or respond, create a free account in Settings → Community account. Your private notes and prayer list never need one." />}
      {session && !profile && <Banner title="Choose a name first" text="Open Settings → Community account and pick a handle. It is the only thing other people see unless you post anonymously." />}
      <View style={st.row}>{FILTERS.map(([f, l]) => <Pill key={f} label={l} on={filter === f} onPress={() => setFilter(f)} />)}</View>
      {canPost && !composing && <Button label="＋ Request a Prayer" onPress={() => setComposing(true)} />}
      {composing && (
        <Card><GuidelinesGate>
          <Text style={st.lead}>This will be visible to the community. Please do not include phone numbers, addresses or other private details. If you are in crisis or in danger, please contact your local emergency number or a crisis line (Settings → Help & safety) rather than waiting for replies.</Text>
          <TextInput value={body} onChangeText={setBody} multiline maxLength={1000} placeholder="How can we pray with you?" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Prayer request text" />
          <View style={st.row}>{PRAYER_CATEGORIES.map((c) => <Pill key={c} label={c} on={cat === c} onPress={() => setCat(c)} />)}</View>
          <View style={st.switchRow}><Text style={st.lead}>Show as “Anonymous”</Text><Switch value={anon} onValueChange={setAnon} accessibilityLabel="Show as anonymous" /></View>
          <Text style={st.fine}>Anonymous hides your name from other members. It does not remove accountability: your account is still tied to the post so abuse can be stopped, and moderators can identify it when a serious report requires it.</Text>
          <View style={st.row}><Button label="Post request" onPress={submit} /><Button label="Cancel" kind="ghost" onPress={() => setComposing(false)} /></View>
        </GuidelinesGate></Card>
      )}
      {note && <Text style={st.ok}>{note}</Text>}
      {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
      {err && <Button label="Try again" kind="ghost" onPress={() => void reload(filter)} />}
      {list === null && <View accessibilityLabel="Loading the wall">{[0, 1, 2].map((i) => <Skeleton key={i} height={120} radiusSize={radius.lg} style={{ marginBottom: space.lg }} />)}</View>}
      {list?.length === 0 && !err && <StateCard icon="prayer" title={filter === 'mine' ? 'Nothing shared yet' : 'The wall is quiet'} text={filter === 'mine' ? 'You have not shared any requests.' : 'No requests here yet. Be the first to share one.'} />}
      {list?.map((r) => <RequestCard key={r.id} r={r} signedIn={canPost} onChanged={() => reload(filter)} onSave={onSave} isSaved={isSaved} />)}
      {list && list.length > 0 && !exhausted && <Button label={more ? 'Loading…' : 'Load more requests'} kind="ghost" onPress={() => void loadMore()} />}
      {list !== null && <Button label="Refresh" kind="ghost" onPress={() => void reload(filter)} />}
    </View>
  );
}

function RequestCard({ r, signedIn, onChanged, onSave, isSaved }: { r: WallRequest; signedIn: boolean; onChanged: () => Promise<void>; onSave: (r: WallRequest) => Promise<void>; isSaved: (id: string) => Promise<boolean> }) {
  const { community } = useCommunity();
  const [mode, setMode] = useState<null | 'respond' | 'edit' | 'answer' | 'report'>(null);
  const [text, setText] = useState('');
  const [kind, setKind] = useState<'encouragement' | 'scripture'>('encouragement');
  const [ref, setRef] = useState('');
  const [responses, setResponses] = useState<PrayerResponse[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  useEffect(() => { void isSaved(r.id).then(setSaved).catch(() => {}); }, [r.id, isSaved]);

  const run = async (fn: () => Promise<unknown>, done?: string) => {
    try { setErr(null); await fn(); if (done) setInfo(done); await onChanged(); } catch (e) { setErr(msg(e)); }
  };
  const openResponses = async () => {
    setMode(mode === 'respond' ? null : 'respond');
    if (mode !== 'respond') await community.listResponses(r.id).then(setResponses).catch((e) => setErr(msg(e)));
  };
  const sendResponse = () => {
    const problem = checkText(text, 'response') ?? (kind === 'scripture' && !isScriptureRef(ref) ? 'Add a Scripture reference such as “Psalm 23:1”.' : null);
    if (problem) { setErr(problem); return; }
    void run(async () => { await community.addResponse(r.id, { kind, body: text, scriptureRef: kind === 'scripture' ? ref : undefined }); setText(''); setRef(''); setResponses(await community.listResponses(r.id)); }, 'Sent. Thank you for encouraging them.');
  };
  const block = () => Alert.alert('Block this person?', 'You will no longer see their requests or responses. They are not told.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Block', style: 'destructive', onPress: () => void run(() => (r.authorId ? community.block(r.authorId) : community.blockRequestAuthor(r.id)), 'Blocked.') },
  ]);
  const remove = () => Alert.alert('Delete this request?', 'It is removed for everyone, including its responses.', [
    { text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => void run(() => community.deleteRequest(r.id)) },
  ]);

  const pend = r.moderation && r.moderation !== 'visible' ? (r.moderation === 'pending_review' ? 'Waiting for review · only you can see this for now' : r.moderation === 'hidden' ? 'Hidden by moderators · only you can see this' : 'Removed') : undefined;
  return (
    <PrayerCard who={r.isMine ? 'You' : r.authorDisplay} anonymous={r.anonymous} category={`${r.category}${r.anonymous && r.isMine ? ' · shown as Anonymous' : ''}`} answered={r.status === 'answered'} tag={pend}
      body={mode === 'edit' ? '' : r.body} testimony={r.testimony ?? undefined}
      footnote={r.prayedCount || r.responseCount ? `Prayed for by ${r.prayedCount} · ${r.responseCount} ${r.responseCount === 1 ? 'response' : 'responses'}` : undefined}>
      {mode === 'edit' && (
        <View>
          <TextInput value={text} onChangeText={setText} multiline maxLength={1000} style={st.input} accessibilityLabel="Edit request text" />
          <View style={st.row}><Button label="Save changes" onPress={() => { const p = checkText(text, 'request'); if (p) setErr(p); else void run(async () => { await community.updateRequest(r.id, { body: text }); setMode(null); }); }} /><Button label="Cancel" kind="ghost" onPress={() => setMode(null)} /></View>
        </View>
      )}
      <ActionRow>
        <PrayAction done={r.prayedByMe} onPress={() => signedIn ? void run(() => community.setPrayed(r.id, !r.prayedByMe)) : setErr('Sign in from Settings → Community account to let them know you prayed.')} />
        <QuietAction icon="comment" label="Respond" onPress={openResponses} />
        <QuietAction icon="save" label={saved ? 'Saved to my list' : 'Save to my list'} on={saved} onPress={() => void run(async () => { await onSave(r); setSaved(true); }, 'Saved privately on this device.')} />
        {r.isMine && <QuietAction icon="edit" label="Edit" onPress={() => { setText(r.body); setMode('edit'); }} />}
        {r.isMine && r.status === 'open' && <QuietAction icon="check" label="Mark answered" onPress={() => { setText(''); setMode('answer'); }} />}
        {r.isMine && <QuietAction label="Delete" onPress={remove} />}
        {!r.isMine && <QuietAction icon="more" label="Report" onPress={() => setMode(mode === 'report' ? null : 'report')} />}
        {!r.isMine && signedIn && <QuietAction label="Block" onPress={block} />}
      </ActionRow>
      {mode === 'answer' && (
        <View>
          <TextInput value={text} onChangeText={setText} multiline maxLength={1000} placeholder="Optional: share how God answered" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Testimony text" />
          <Button label="Mark as answered" onPress={() => void run(async () => { await community.markAnswered(r.id, text.trim() || undefined); setMode(null); })} />
        </View>
      )}
      {mode === 'report' && (
        <View>
          <Text style={st.lead}>Why are you reporting this?</Text>
          <View style={st.row}>{REPORT_REASONS.map((x) => <Pill key={x.id} label={x.label} onPress={() => signedIn ? void run(async () => { await community.report({ type: 'prayer_request', id: r.id }, x.id as ReportReason); setMode(null); }, 'Thank you. Moderators will review this.') : setErr('Sign in from Settings → Community account to send a report.')} />)}</View>
        </View>
      )}
      {mode === 'respond' && (
        <View>
          {responses?.length === 0 && <Text style={st.lead}>No responses yet.</Text>}
          {responses?.map((x) => (
            <Quote key={x.id} by={`${x.isMine ? 'You' : x.authorDisplay}${x.kind === 'scripture' ? ` · ${x.scriptureRef}` : ''}`}>{x.body}</Quote>
          ))}
          {signedIn ? (
            <View>
              <View style={st.row}><Pill label="Encouragement" on={kind === 'encouragement'} onPress={() => setKind('encouragement')} /><Pill label="Scripture" on={kind === 'scripture'} onPress={() => setKind('scripture')} /></View>
              {kind === 'scripture' && <TextInput value={ref} onChangeText={setRef} placeholder="Reference, e.g. Psalm 46:1" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Scripture reference" />}
              <TextInput value={text} onChangeText={setText} multiline maxLength={500} placeholder={kind === 'scripture' ? 'The verse or a few words about it' : 'A few words of encouragement'} placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Response text" />
              <Button label="Send response" onPress={sendResponse} />
            </View>
          ) : <Text style={st.lead}>Sign in from Settings → Community account to respond.</Text>}
        </View>
      )}
      {info && <Text style={st.ok}>{info}</Text>}
      {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
    </PrayerCard>
  );
}

/** Dedicated Answered Prayers section: shared testimonies only (the person's own private answered prayers, in
    "My Prayers", are never shown here — nothing local is ever automatically published). Reuses `RequestCard` so
    "I prayed for you", encouragement/Scripture responses, saving, reporting and blocking all work the same way
    they do on the Wall. Only mounted when a backend is configured. */
export function AnsweredPrayersWall({ onSave, isSaved }: { onSave: (r: WallRequest) => Promise<void>; isSaved: (id: string) => Promise<boolean> }) {
  const { community, session, profile } = useCommunity();
  const [list, setList] = useState<WallRequest[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [exhausted, setExhausted] = useState(false);
  const canAct = !!session && !!profile;

  const reload = useCallback(async () => {
    try { setErr(null); const page = await community.listWall('answered', { limit: PAGE }); setList(page); setExhausted(page.length < PAGE); } catch (e) { setErr(msg(e)); setList((cur) => cur ?? []); }
  }, [community]);
  useEffect(() => { void reload(); }, [reload]);

  const loadMore = async () => {
    const last = list?.[list.length - 1];
    if (!last || more) return;
    setMore(true);
    try {
      setErr(null);
      const page = await community.listWall('answered', { limit: PAGE, before: last.createdAt });
      setList((cur) => [...(cur ?? []), ...page.filter((p) => !(cur ?? []).some((c) => c.id === p.id))]);
      setExhausted(page.length < PAGE);
    } catch (e) { setErr(msg(e)); }
    setMore(false);
  };

  return (
    <View>
      {!session && <Banner title="You are browsing as a guest" text="You can read these testimonies and see how God has answered prayer. To respond, pray for someone or share your own testimony, create a free account in Settings → Community account." />}
      {err && <View><Text style={st.err} accessibilityRole="alert">{err}</Text><Button label="Try again" kind="ghost" onPress={() => void reload()} /></View>}
      {list === null && <View accessibilityLabel="Loading answered prayers">{[0, 1].map((i) => <Skeleton key={i} height={120} radiusSize={radius.lg} style={{ marginBottom: space.lg }} />)}</View>}
      {list?.length === 0 && !err && <StateCard icon="prayer" title="No answered prayers shared yet" text="When someone marks a Prayer Wall request answered, their testimony — if they choose to share one — appears here to encourage others." />}
      {list?.map((r) => <RequestCard key={r.id} r={r} signedIn={canAct} onChanged={reload} onSave={onSave} isSaved={isSaved} />)}
      {list && list.length > 0 && !exhausted && <Button label={more ? 'Loading…' : 'Load more'} kind="ghost" onPress={() => void loadMore()} />}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: space.xs },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: space.sm },
  lead: { color: colors.textDim, fontSize: type.small },
  fine: { color: colors.textFaint, fontSize: type.caption, lineHeight: 17, marginVertical: space.xs },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md, minHeight: 48, marginVertical: space.sm, fontSize: type.bodyLg },
  meta: { color: colors.textDim, fontSize: type.caption, marginTop: 2 },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 24, marginTop: space.xs },
  answer: { color: colors.evidence, marginTop: space.xs, fontSize: type.body },
  enc: { color: colors.textDim, fontStyle: 'italic', marginTop: space.xs, fontSize: type.small },
  pending: { color: colors.dawn, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2 },
  ok: { color: colors.evidence, marginVertical: space.xs, fontSize: type.small },
  err: { color: colors.danger, marginVertical: space.xs },
}));
