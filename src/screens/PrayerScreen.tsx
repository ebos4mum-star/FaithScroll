import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Alert } from '../ui/alert';
import { getStores } from '../db/open';
import type { LocalPrayerWall } from '../prayer/store';
import { PRAYER_CATEGORIES, sourceLabel, type PrayerFilter, type PrayerRequest } from '../prayer/contracts';
import { Banner, Button, Card, Page, Pill, ScreenTitle, StateCard, Skeleton } from '../ui/kit';
import { usePinnedNav } from '../nav/scrollNav';
import { ActionRow, PrayAction, PrayerCard, QuietAction, Quote } from '../prayer/PrayerCard';
import { PrayerHeaven } from '../prayer/world/PrayerHeaven';
import { Column } from '../feed/Publication';
import { FadeIn, useReducedMotion } from '../ui/motion';
import { SanctumScene } from '../sanctum/SanctumScene';
import { useCommunity } from '../community/context';
import { CommunityWall, AnsweredPrayersWall } from './CommunityWall';
import { HAS_DEV_CONTENT, POSTS } from '../data/posts';
import { LOCATIONS } from '../data/locations';
import type { Post } from '../types';
import { colors, lazyStyles, serif, space, type, radius } from '../theme';

const FILTERS: [PrayerFilter, string][] = [['all', 'All'], ['open', 'Open'], ['answered', 'Answered'], ['mine', 'Mine']];

type Pane = 'mine' | 'wall' | 'answered';
const SECTION_HEADING: Record<Pane, { title: string; subtitle: string }> = {
  mine: { title: 'My Prayers', subtitle: 'Private, and always yours' },
  wall: { title: 'Let us pray with you.', subtitle: "Whatever you are going through, you don't have to carry it alone." },
  answered: { title: 'Answered Prayers', subtitle: 'Shared testimonies from the Prayer Wall' },
};

export function PrayerScreen({ onOpenPost, onDiscover, embedded = false }: { onOpenPost?: (postId: string) => void; onDiscover?: () => void; /** Shown inside Daily Faith, which supplies the title */ embedded?: boolean } = {}) {
  const { community, ready } = useCommunity();
  // Until the community service is live there is nothing real on the wall, so the first thing shown is the person's own prayer list.
  const [pane, setPane] = useState<Pane>(ready && community.status === 'ready' ? 'wall' : 'mine');
  const [chose, setChose] = useState(false);
  useEffect(() => { if (!chose && ready) setPane(community.status === 'ready' ? 'wall' : 'mine'); }, [ready, community.status, chose]);
  const [wallStore, setWallStore] = useState<LocalPrayerWall | null>(null);
  useEffect(() => { getStores().then((s) => setWallStore(s.wall)).catch(() => {}); }, []);
  const isSaved = useCallback((id: string) => wallStore?.isSavedRemote(id) ?? Promise.resolve(false), [wallStore]);
  const onSaveRemote = useCallback(async (r: Parameters<LocalPrayerWall['saveRemote']>[0]) => { await wallStore?.saveRemote(r); }, [wallStore]);
  return (
    <Page>
      <Column>
      {/* Three sections of one Prayer experience: a private journal, the shared wall, and shared answered testimonies. */}
      <ScreenTitle title={SECTION_HEADING[pane].title} subtitle={SECTION_HEADING[pane].subtitle} />
      <View style={st.row}>
        <Pill label="My Prayers" on={pane === 'mine'} onPress={() => { setChose(true); setPane('mine'); }} />
        <Pill label="Prayer Wall" on={pane === 'wall'} onPress={() => { setChose(true); setPane('wall'); }} />
        <Pill label="Answered Prayers" on={pane === 'answered'} onPress={() => { setChose(true); setPane('answered'); }} />
      </View>
      <FadeIn k={pane}>
      {pane === 'mine' && <><SavedHeritagePrayers onOpenPost={onOpenPost} onDiscover={onDiscover} /><LocalList /></>}
      {pane === 'wall' && (!ready ? <Skeleton height={120} radiusSize={radius.lg} /> : community.status === 'ready' ? (
        <CommunityWall isSaved={isSaved} onSave={onSaveRemote} />
      ) : (
        <View>
          <Banner title={HAS_DEV_CONTENT ? "The Prayer Wall is not live in this build" : "The Prayer Wall opens soon"} text={HAS_DEV_CONTENT ? 'Real prayer requests from other people appear here only once the FaithScroll community service is switched on. Your personal prayer list, under My Prayers, works fully offline.' : 'Prayer requests from other people will appear here once the FaithScroll community opens. Until then your personal prayer list, under My Prayers, works fully offline.'} />
        </View>
      ))}
      {pane === 'answered' && (!ready ? <Skeleton height={120} radiusSize={radius.lg} /> : community.status === 'ready' ? (
        <AnsweredPrayersWall isSaved={isSaved} onSave={onSaveRemote} />
      ) : (
        <Banner title={HAS_DEV_CONTENT ? "Answered Prayers is not live in this build" : "Answered Prayers opens soon"} text="Shared answered-prayer testimonies appear here once the FaithScroll community service is switched on. Your own private answered prayers always stay under My Prayers, and are never published automatically." />
      ))}
      </FadeIn>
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
      ) : items.map(({ sp, post, pack }, i) => (
        <FadeIn key={sp.packId} delay={Math.min(i, 6) * 40}>
          <PrayerCard who={pack.name} anonymous={false} category="Heritage prayer" answered={false} contemplative body={pack.prayer}>
            <ActionRow>
              {onOpenPost && post && <QuietAction icon="heritage" label="Open the place" onPress={() => onOpenPost(post.id)} />}
              <QuietAction label="Remove" onPress={() => { void lib?.unsavePrayer(sp.packId).then(() => lib && load(lib)); }} />
            </ActionRow>
          </PrayerCard>
        </FadeIn>
      ))}
      <Text style={st.section}>Your own requests</Text>
    </View>
  );
}

/** The person's own private prayer list: ongoing and answered requests, never shown or shared anywhere else.
    Fictional sample requests are never mixed in here or anywhere in the live app (see AnsweredPrayersWall/CommunityWall
    for the live, shared sections). */
function LocalList() {
  const [wall, setWall] = useState<LocalPrayerWall | null>(null);
  const [filter, setFilter] = useState<PrayerFilter>('all');
  const [list, setList] = useState<PrayerRequest[]>([]);
  const [composing, setComposing] = useState(false);
  const [body, setBody] = useState('');
  const [cat, setCat] = useState<string>(PRAYER_CATEGORIES[0]);
  const [enc, setEnc] = useState<{ id: string; text: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [bodyFocused, setBodyFocused] = useState(false);
  const reduced = useReducedMotion();
  const { width: winW } = useWindowDimensions();
  // A real answered-prayer transition (the real count rising while the list is already loaded, not merely
  // finishing its first real fetch) is the one moment loud enough for the heaven scene's one-shot celebration —
  // same guarded-ref idiom as the Spiritual Companion's `earnedRef` in SanctuaryScene.tsx.
  const answeredRef = useRef<number | null>(null);
  const [justAnswered, setJustAnswered] = useState(false);
  useEffect(() => {
    const answered = list.filter((r) => r.status === 'answered').length;
    if (answeredRef.current === null) { answeredRef.current = answered; return; }
    if (answered > answeredRef.current) {
      answeredRef.current = answered;
      setJustAnswered(true);
      const t = setTimeout(() => setJustAnswered(false), 1800);
      return () => clearTimeout(t);
    }
    answeredRef.current = answered;
  }, [list]);
  // "Active prayer entry" keeps the nav visible the whole time the compose card is open -- not just the instant
  // the text field itself has focus (the keyboard-driven lock already covers that moment on every screen) --
  // while the rest of Prayer (the Wall, Answered Prayers, and this own list before/after composing) keeps the
  // retractable nav a reading/discovery experience gets.
  usePinnedNav(composing || enc !== null);

  const reload = useCallback(async (w: LocalPrayerWall | null, f: PrayerFilter) => {
    if (!w) return;
    const all = await w.list(f);
    setList(all.filter((r) => r.source !== 'local-demo'));
  }, []);
  useEffect(() => { getStores().then((s) => { setWall(s.wall); return reload(s.wall, 'all'); }).catch((e) => setErr(String(e?.message ?? e))); }, [reload]);
  const run = async (fn: () => Promise<unknown>) => { try { setErr(null); await fn(); await reload(wall, filter); } catch (e) { setErr(String((e as Error).message)); } };

  return (
    <View>
      <View style={st.heaven}>
        <PrayerHeaven
          hasOpen={list.some((r) => r.status === 'open')}
          hasAnswered={list.some((r) => r.status === 'answered')}
          empty={list.length === 0}
          justAnswered={justAnswered}
          reduced={reduced}
          width={Math.min(winW - space.lg * 2, 560)}
        />
      </View>
      <View style={st.row}>
        {FILTERS.map(([f, l]) => <Pill key={f} label={l} on={filter === f} onPress={() => { setFilter(f); void reload(wall, f); }} />)}
      </View>
      {!composing ? (
        <Button label="＋ Write a private prayer" onPress={() => setComposing(true)} />
      ) : (
        <FadeIn>
          <Card style={st.journal}>
            {/* Calm the moment the person is actually writing -- never competing with their own words. */}
            <SanctumScene reduced={reduced} calm={bodyFocused || body.length > 0} />
            <Text style={st.journalLead}>Saved only on this device. This is your private prayer list; to ask the community, post on the Prayer Wall.</Text>
            <TextInput value={body} onChangeText={setBody} onFocus={() => setBodyFocused(true)} onBlur={() => setBodyFocused(false)} multiline maxLength={1000} placeholder="How can we pray with you?" placeholderTextColor={colors.textFaint} style={st.journalInput} accessibilityLabel="Prayer request text" />
            <View style={st.row}>{PRAYER_CATEGORIES.map((c) => <Pill key={c} label={c} on={cat === c} onPress={() => setCat(c)} />)}</View>
            <View style={st.row}>
              <Button label="Save request" onPress={() => run(async () => { await wall!.create({ body, category: cat, anonymous: false }); setBody(''); setComposing(false); })} />
              <Button label="Cancel" kind="ghost" onPress={() => setComposing(false)} />
            </View>
          </Card>
        </FadeIn>
      )}
      {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
      {list.length === 0 && <StateCard icon="prayer" title="Every prayer matters." text="Make space for what is on your heart today." action={{ label: 'Add a prayer', onPress: () => setComposing(true) }} />}
      {list.map((r, i) => (
        <FadeIn key={r.id} delay={Math.min(i, 6) * 40}>
        <PrayerCard who={r.authorDisplay} anonymous={r.authorDisplay.toLowerCase().includes('anonymous')} category={r.category} answered={r.status === 'answered'} tag={sourceLabel(r.source) ?? undefined} body={r.body} testimony={r.answerNote ?? undefined}>
          {r.encouragements.map((e) => <Quote key={e.id} by={e.authorDisplay}>{e.body}</Quote>)}
          <ActionRow>
            <PrayAction done={r.prayedByMe} onPress={() => run(() => wall!.setPrayed(r.id, !r.prayedByMe))} />
            <QuietAction icon="comment" label="Encourage" onPress={() => setEnc({ id: r.id, text: '' })} />
            {r.source === 'local-mine' && r.status === 'open' && <QuietAction icon="check" label="Mark answered" onPress={() => run(() => wall!.markAnswered(r.id))} />}
            {(r.source === 'local-mine' || r.source === 'saved-remote') && <QuietAction label={r.source === 'local-mine' ? 'Delete' : 'Remove'} onPress={() => Alert.alert('Delete this request?', 'It only exists on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => void run(() => wall!.remove(r.id)) }])} />}
          </ActionRow>
          {enc?.id === r.id && (
            <FadeIn>
              <TextInput value={enc.text} onChangeText={(t) => setEnc({ id: r.id, text: t })} placeholder="A few words of encouragement" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Encouragement text" />
              <Button label="Send (saved on this device)" onPress={() => run(async () => { await wall!.addEncouragement(r.id, enc.text); setEnc(null); })} />
            </FadeIn>
          )}
        </PrayerCard>
        </FadeIn>
      ))}
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: space.xs },
  heaven: { alignItems: 'center', marginTop: space.sm, marginBottom: space.sm },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: space.sm },
  section: { color: colors.gold, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: space.lg, marginBottom: space.xs },
  lead: { color: colors.textDim, fontSize: type.small },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md, minHeight: 48, marginVertical: space.sm, fontSize: type.bodyLg },
  journal: { borderLeftWidth: 3, borderLeftColor: colors.gold },
  journalLead: { color: colors.textDim, fontSize: type.small, fontStyle: 'italic', marginBottom: space.sm },
  journalInput: { backgroundColor: colors.surfaceHi, color: colors.text, fontFamily: serif, borderRadius: radius.md, padding: space.lg, minHeight: 120, marginVertical: space.sm, fontSize: type.bodyLg, lineHeight: 25, textAlignVertical: 'top' },
  tag: { color: colors.dawn, fontSize: type.caption, fontWeight: '800', letterSpacing: 1.2 },
  meta: { color: colors.textDim, fontSize: type.caption, marginTop: space.xs },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 24, marginTop: space.xs },
  answer: { color: colors.evidence, marginTop: space.xs, fontSize: type.body },
  enc: { color: colors.textDim, fontStyle: 'italic', marginTop: space.xs, fontSize: type.small },
  err: { color: colors.danger, marginVertical: space.xs },
}));
