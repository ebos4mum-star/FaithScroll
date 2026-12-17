import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Alert } from '../ui/alert';
import { getStores } from '../db/open';
import type { LocalPrayerWall } from '../prayer/store';
import { PRAYER_CATEGORIES, sourceLabel, type PrayerFilter, type PrayerRequest } from '../prayer/contracts';
import { DEMO_EXPLANATION } from '../prayer/demo';
import { Banner, Button, Card, Page, Pill, ScreenTitle, StateCard, Skeleton } from '../ui/kit';
import { ActionRow, PrayAction, PrayerCard, QuietAction, Quote } from '../prayer/PrayerCard';
import { Column } from '../feed/Publication';
import { useCommunity } from '../community/context';
import { CommunityWall } from './CommunityWall';
import { HAS_DEV_CONTENT, POSTS } from '../data/posts';
import { LOCATIONS } from '../data/locations';
import type { Post } from '../types';
import { colors, lazyStyles, space, type, radius } from '../theme';
import { offerPrivacyInvite } from '../security/privacyInvite';

const FILTERS: [PrayerFilter, string][] = [['all', 'All'], ['open', 'Open'], ['answered', 'Answered'], ['mine', 'Mine']];

export function PrayerScreen({ onOpenPost, onDiscover, embedded = false }: { onOpenPost?: (postId: string) => void; onDiscover?: () => void; /** Shown inside Daily Faith, which supplies the title */ embedded?: boolean } = {}) {
  const { community, ready } = useCommunity();
  // Until the community service is live there is nothing real on the wall, so the first thing shown is the person's own prayer list.
  const [pane, setPane] = useState<'community' | 'mine'>(ready && community.status === 'ready' ? 'community' : 'mine');
  const [chose, setChose] = useState(false);
  useEffect(() => { if (!chose && ready) setPane(community.status === 'ready' ? 'community' : 'mine'); }, [ready, community.status, chose]);
  const [wallStore, setWallStore] = useState<LocalPrayerWall | null>(null);
  useEffect(() => { getStores().then((s) => setWallStore(s.wall)).catch(() => {}); }, []);
  const isSaved = useCallback((id: string) => wallStore?.isSavedRemote(id) ?? Promise.resolve(false), [wallStore]);
  return (
    <Page>
      <Column>
      {!embedded && <ScreenTitle title="Prayer Wall" subtitle="Carry one another's burdens" />}
      <View style={st.row}>
        <Pill label="My prayer list" on={pane === 'mine'} onPress={() => { setChose(true); setPane('mine'); }} />
        <Pill label="Community" on={pane === 'community'} onPress={() => { setChose(true); setPane('community'); }} />
      </View>
      {pane === 'mine' ? <><SavedHeritagePrayers onOpenPost={onOpenPost} onDiscover={onDiscover} /><LocalList mode="mine" /></> : !ready ? <Skeleton height={120} radiusSize={radius.lg} /> : community.status === 'ready' ? (
        <CommunityWall isSaved={isSaved} onSave={async (r) => { await wallStore?.saveRemote(r); }} />
      ) : (
        <View>
          <Banner title={HAS_DEV_CONTENT ? "The community wall is not live in this build" : "The community wall opens soon"} text={HAS_DEV_CONTENT ? 'Real prayer requests from other people appear here only once the FaithScroll community service is switched on. Nothing below is from real people unless it says so. Your personal prayer list works fully offline.' : 'Prayer requests from other people will appear here once the FaithScroll community opens. Until then your personal prayer list, below “My prayer list”, works fully offline.'} />
          {HAS_DEV_CONTENT && <LocalList mode="sample" />}
        </View>
      )}
      </Column>
    </Page>
  );
}

/** Heritage prayers the person kept from a place, shown beside their own requests, each linked back to its place. */
function SavedHeritagePrayers({ onOpenPost, onDiscover }: { onOpenPost?: (id: string) => void; onDiscover?: () => void }) {
  const [list, setList] = useState<{ packId: string; savedAt: number }[] | null>(null);
  const [err, setErr] = useState(false);
  const [lib, setLib] = useState<import('../db/library').LibraryStore | null>(null);
  const load = useCallback(async (l: import('../db/library').LibraryStore) => setList(await l.savedPrayers()), []);
  useEffect(() => { getStores().then((s) => { setLib(s.library); return load(s.library); }).catch(() => setErr(true)); }, [load]);
  if (err) return <StateCard icon="prayer" title="Saved prayers could not be loaded" text="Your library did not open. Your own prayer requests below still work." />;
  if (!list) return <Skeleton height={90} radiusSize={radius.lg} />;
  // A saved prayer is keyed by its location, not its video post — a post can later become ineligible (e.g. its
  // only video is withheld for not being vertical) without the person's own saved prayer disappearing from view.
  const items = list.flatMap((sp) => {
    const post: Post | undefined = POSTS.find((p) => p.pack.id === sp.packId);
    const pack = post?.pack ?? LOCATIONS[sp.packId];
    return pack ? [{ sp, post, pack }] : [];
  });
  return (
    <View>
      <Text style={st.section}>Prayers from the places you have visited</Text>
      {items.length === 0 ? (
        <StateCard icon="prayer" title="No saved place prayers yet" text="Open a story from Home or Discover, choose Prayer, and keep the prayer. It will wait for you here." action={onDiscover ? { label: 'Explore places', onPress: onDiscover } : undefined} />
      ) : items.map(({ sp, post, pack }) => (
        <PrayerCard key={sp.packId} who={pack.name} anonymous={false} category="Heritage prayer" answered={false} contemplative body={pack.prayer}>
          <ActionRow>
            {onOpenPost && post && <QuietAction icon="heritage" label="Open the place" onPress={() => onOpenPost(post.id)} />}
            <QuietAction label="Remove" onPress={() => { void lib?.unsavePrayer(sp.packId).then(() => lib && load(lib)); }} />
          </ActionRow>
        </PrayerCard>
      ))}
      <Text style={st.section}>Your own requests</Text>
    </View>
  );
}

/** Local prayers (private list) or, behind an explicit toggle, clearly labelled fictional samples. */
function LocalList({ mode }: { mode: 'mine' | 'sample' }) {
  const [showSamples, setShowSamples] = useState(false);
  if (mode === 'sample' && !showSamples) {
    return <Button label="Show sample requests (fictional)" kind="ghost" onPress={() => setShowSamples(true)} />;
  }
  return <LocalWall mode={mode} onHideSamples={mode === 'sample' ? () => setShowSamples(false) : undefined} />;
}

function LocalWall({ mode, onHideSamples }: { mode: 'mine' | 'sample'; onHideSamples?: () => void }) {
  const [wall, setWall] = useState<LocalPrayerWall | null>(null);
  const [filter, setFilter] = useState<PrayerFilter>('all');
  const [list, setList] = useState<PrayerRequest[]>([]);
  const [composing, setComposing] = useState(false);
  const [body, setBody] = useState('');
  const [cat, setCat] = useState<string>(PRAYER_CATEGORIES[0]);
  const [enc, setEnc] = useState<{ id: string; text: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const reload = useCallback(async (w: LocalPrayerWall | null, f: PrayerFilter) => {
    if (!w) return;
    const all = await w.list(f);
    setList(all.filter((r) => (mode === 'sample' ? r.source === 'local-demo' : r.source !== 'local-demo')));
  }, [mode]);
  useEffect(() => { getStores().then((s) => { setWall(s.wall); return reload(s.wall, 'all'); }).catch((e) => setErr(String(e?.message ?? e))); }, [reload]);
  const run = async (fn: () => Promise<unknown>) => { try { setErr(null); await fn(); await reload(wall, filter); } catch (e) { setErr(String((e as Error).message)); } };

  return (
    <View>
      {mode === 'sample' && <Banner title="Demonstration data — not a live community" text={DEMO_EXPLANATION} />}
      {onHideSamples && <Button label="Hide sample requests" kind="ghost" onPress={onHideSamples} />}
      <View style={st.row}>
        {FILTERS.map(([f, l]) => <Pill key={f} label={l} on={filter === f} onPress={() => { setFilter(f); void reload(wall, f); }} />)}
      </View>
      {mode === 'mine' && (!composing ? (
        <Button label="＋ Write a private prayer" onPress={() => setComposing(true)} />
      ) : (
        <Card>
          <Text style={st.lead}>Saved only on this device. This is your private prayer list; to ask the community, post on the Community wall.</Text>
          <TextInput value={body} onChangeText={setBody} multiline maxLength={1000} placeholder="How can we pray with you?" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Prayer request text" />
          <View style={st.row}>{PRAYER_CATEGORIES.map((c) => <Pill key={c} label={c} on={cat === c} onPress={() => setCat(c)} />)}</View>
          <View style={st.row}>
            <Button label="Save request" onPress={() => run(async () => { await wall!.create({ body, category: cat, anonymous: false }); setBody(''); setComposing(false); void getStores().then((s) => offerPrivacyInvite(s.repo)); })} />
            <Button label="Cancel" kind="ghost" onPress={() => setComposing(false)} />
          </View>
        </Card>
      ))}
      {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
      {list.length === 0 && <StateCard icon="prayer" title={mode === 'mine' ? 'Your prayer list is empty' : 'Nothing to show'} text={mode === 'mine' ? 'Write a private prayer, or save a request from the Community wall.' : 'Nothing matches this filter.'} />}
      {list.map((r) => (
        <PrayerCard key={r.id} who={r.authorDisplay} anonymous={r.authorDisplay.toLowerCase().includes('anonymous')} category={r.category} answered={r.status === 'answered'} tag={sourceLabel(r.source) ?? undefined} body={r.body} testimony={r.answerNote ?? undefined}>
          {r.encouragements.map((e) => <Quote key={e.id} by={e.authorDisplay}>{e.body}</Quote>)}
          <ActionRow>
            <PrayAction done={r.prayedByMe} onPress={() => run(() => wall!.setPrayed(r.id, !r.prayedByMe))} />
            <QuietAction icon="comment" label="Encourage" onPress={() => setEnc({ id: r.id, text: '' })} />
            {r.source === 'local-mine' && r.status === 'open' && <QuietAction icon="check" label="Mark answered" onPress={() => run(() => wall!.markAnswered(r.id))} />}
            {(r.source === 'local-mine' || r.source === 'saved-remote') && <QuietAction label={r.source === 'local-mine' ? 'Delete' : 'Remove'} onPress={() => Alert.alert('Delete this request?', 'It only exists on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => void run(() => wall!.remove(r.id)) }])} />}
          </ActionRow>
          {enc?.id === r.id && (
            <View>
              <TextInput value={enc.text} onChangeText={(t) => setEnc({ id: r.id, text: t })} placeholder="A few words of encouragement" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Encouragement text" />
              <Button label="Send (saved on this device)" onPress={() => run(async () => { await wall!.addEncouragement(r.id, enc.text); setEnc(null); })} />
            </View>
          )}
        </PrayerCard>
      ))}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: space.xs },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: space.sm },
  section: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: space.lg, marginBottom: space.xs },
  lead: { color: colors.textDim, fontSize: type.small },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md, minHeight: 48, marginVertical: space.sm, fontSize: type.bodyLg },
  tag: { color: colors.dawn, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2 },
  meta: { color: colors.textDim, fontSize: type.caption, marginTop: space.xs },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 24, marginTop: space.xs },
  answer: { color: colors.evidence, marginTop: space.xs, fontSize: type.body },
  enc: { color: colors.textDim, fontStyle: 'italic', marginTop: space.xs, fontSize: type.small },
  err: { color: colors.danger, marginVertical: space.xs },
}));
