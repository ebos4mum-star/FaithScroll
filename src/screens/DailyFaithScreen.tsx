import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import type { Post } from '../types';
import { getStores, type Stores } from '../db/open';
import { POSTS } from '../data/posts';
import { withoutHeld } from '../catalog/holds';
import { useCommunity } from '../community/context';
import { loadPrefs, savePrefs, type Prefs, DEFAULT_PREFS } from '../state/prefs';
import { buildJourney, isComplete, JOURNEY_STEPS, localDate, pickJourneyPack, STEP_LABEL, type JourneyStep } from '../daily/journey';
import { applyReminder, expoReminderAdapter, parseTime } from '../daily/reminders';
import type { DayProgress, ReflectionRecord } from '../db/library';
import { EmbedPlayer } from '../media/EmbedPlayer';
import { Banner, Button, Card, Empty, Page, Pill, ScreenTitle, Section } from '../ui/kit';
import { colors, lazyStyles, serif, space, type, radius } from '../theme';

export function DailyFaithScreen({ active, muted, onMutedChange, onOpenPost, onChanged }: { active: boolean; muted: boolean; onMutedChange: (m: boolean) => void; onOpenPost: (id: string) => void; onChanged: () => void }) {
  const { community } = useCommunity();
  const { width } = useWindowDimensions();
  const [stores, setStores] = useState<Stores | null>(null);
  const [posts, setPosts] = useState<Post[]>(POSTS);
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [day, setDay] = useState<DayProgress | null>(null);
  const [history, setHistory] = useState<DayProgress[]>([]);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [step, setStep] = useState<JourneyStep>('scripture');
  const [text, setText] = useState('');
  const [time, setTime] = useState('');
  const [remMsg, setRemMsg] = useState<string | null>(null);
  const today = localDate();

  const refresh = useCallback(async (s: Stores) => {
    const [d, h, r] = await Promise.all([s.library.getDay(today), s.library.listDays(), s.library.listReflections()]);
    setDay(d); setHistory(h); setReflections(r);
  }, [today]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const s = await getStores();
      const [p, pr] = await Promise.all([s.repo.loadPosts().then((ps) => withoutHeld(ps, community)), loadPrefs(s.repo)]);
      if (!alive) return;
      setStores(s); setPosts(p); setPrefs(pr); setTime(pr.reminder ?? '');
      let d = await s.library.getDay(today);
      if (!d) {
        const past = (await s.library.listDays()).map((x) => x.packId);
        d = await s.library.startDay(today, pickJourneyPack(today, p, pr.interests, past).id);
      }
      await refresh(s);
      const first = JOURNEY_STEPS.find((x) => !d!.steps[x]);
      if (first) setStep(first);
    })().catch(() => {});
    return () => { alive = false; };
  }, [today, refresh]);

  const journey = useMemo(() => {
    if (!day) return null;
    const pack = posts.find((p) => p.pack.id === day.packId)?.pack;
    return pack ? buildJourney(today, pack, posts) : null;
  }, [day, posts, today]);

  const finish = async (s: JourneyStep) => {
    if (!stores || !day) return;
    const upd = await stores.library.setStep(today, s, true);
    if (upd && isComplete(upd.steps)) await stores.library.completeDay(today);
    await refresh(stores);
    const next = JOURNEY_STEPS[JOURNEY_STEPS.indexOf(s) + 1];
    if (next) setStep(next);
    onChanged();
  };
  const saveReflection = async () => {
    if (!stores || !journey || !text.trim()) return;
    await stores.library.createReflection({ kind: 'daily', refDate: today, packId: journey.pack.id, prompt: journey.reflectionPrompt, body: text });
    setText('');
    await finish('reflect');
  };
  const setReminder = async (value: string | null) => {
    if (!stores) return;
    const res = await applyReminder(expoReminderAdapter(), value).catch(() => ({ ok: false, reason: 'Reminders are not available in this build.' }));
    if (res.ok) { await savePrefs(stores.repo, { reminder: value }); setPrefs((p) => ({ ...p, reminder: value })); setRemMsg(value ? `Daily reminder set for ${value}.` : 'Reminder turned off.'); }
    else setRemMsg(res.reason ?? 'Could not set the reminder.');
  };

  if (!journey || !day) return <Page><ScreenTitle title="Five Minutes with God" /><Empty text="Preparing today’s journey…" /></Page>;
  const p = journey.pack;
  const done = isComplete(day.steps);
  const mediaH = Math.round(Math.min(width * 1.05, 440));

  return (
    <Page>
      <ScreenTitle title="Five Minutes with God" subtitle={`${today} · ${p.name}`} />
      <View style={st.steps} accessibilityRole="tablist">
        {JOURNEY_STEPS.map((s) => <Pill key={s} icon={day.steps[s] ? 'check' : undefined} label={STEP_LABEL[s]} a11y={day.steps[s] ? `${STEP_LABEL[s]}, done` : STEP_LABEL[s]} on={step === s} onPress={() => setStep(s)} />)}
      </View>
      {done && <Banner title="Journey complete" text="Well done. There is no streak to protect — come back whenever you can." />}

      <Card>
        {step === 'scripture' && (
          <>
            <Text style={st.kicker}>SCRIPTURE</Text>
            <Text style={st.h}>{journey.scripture.reference}</Text>
            <Text style={st.body}>{journey.scripture.summary}</Text>
            <Text style={st.note}>Open your own Bible to read the passage in your preferred translation.</Text>
          </>
        )}
        {step === 'watch' && (
          <>
            <Text style={st.kicker}>WATCH</Text>
            {journey.post ? (
              <>
                <View style={{ height: mediaH, backgroundColor: '#000', alignItems: 'center', overflow: 'hidden', borderRadius: radius.md }}>
                  <EmbedPlayer media={journey.post.media} width={width - 32} height={mediaH} active={active && step === 'watch'} muted={muted} onMutedChange={onMutedChange} onStatus={() => {}} onMetric={() => {}} />
                </View>
                <Text style={st.note}>{journey.post.title} · {journey.post.sourcePlatform} (third-party embed)</Text>
                <Button label="Open in Home feed" kind="ghost" onPress={() => onOpenPost(journey.post!.id)} />
              </>
            ) : <Text style={st.body}>No media available for this journey.</Text>}
          </>
        )}
        {step === 'teaching' && (
          <>
            <Text style={st.kicker}>TEACHING</Text>
            <Text style={st.h}>{p.name}</Text>
            {p.story.slice(0, 2).map((para, i) => <Text key={i} style={st.body}>{para}</Text>)}
            <Text style={st.body}>{p.spiritual}</Text>
          </>
        )}
        {step === 'prayer' && (
          <>
            <Text style={st.kicker}>PRAYER</Text>
            <Text style={[st.body, { fontStyle: 'italic', fontFamily: serif, fontSize: type.bodyLg, lineHeight: 28 }]}>{p.prayer}</Text>
            <Text style={st.note}>This prayer draws on: {p.prayerAnchors.join(' · ')}</Text>
          </>
        )}
        {step === 'reflect' && (
          <>
            <Text style={st.kicker}>REFLECT</Text>
            <Text style={st.h}>{journey.reflectionPrompt}</Text>
            <TextInput value={text} onChangeText={setText} multiline placeholder="Write privately — saved only on this device" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Your reflection" />
            <Button label="Save reflection & finish" onPress={saveReflection} disabled={!text.trim()} />
          </>
        )}
        {step !== 'reflect' && <Button label={day.steps[step] ? 'Next ›' : 'Done — next step ›'} onPress={() => (day.steps[step] ? setStep(JOURNEY_STEPS[JOURNEY_STEPS.indexOf(step) + 1]) : finish(step))} />}
        {step === 'reflect' && !day.steps.reflect && <Button label="Skip reflection" kind="ghost" onPress={() => finish('reflect')} />}
      </Card>

      {Platform.OS !== 'web' ? <Section title="Daily reminder (optional)">
        <Card>
          <Text style={st.note}>A single local notification on this device. No server, no account.</Text>
          <TextInput value={time} onChangeText={setTime} placeholder="HH:MM, e.g. 07:30" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Reminder time" keyboardType="numbers-and-punctuation" />
          <View style={st.steps}>
            <Button label="Set reminder" onPress={() => (parseTime(time) ? setReminder(time.trim()) : setRemMsg('Use a 24-hour time like 07:30.'))} />
            {prefs.reminder && <Button label="Turn off" kind="ghost" onPress={() => setReminder(null)} />}
          </View>
          {remMsg && <Text style={st.note}>{remMsg}</Text>}
        </Card>
      </Section> : (
        <Section title="Daily reminder"><Card><Text style={st.note}>Scheduled reminders are available in the iOS and Android apps. In a browser, add FaithScroll to your home screen or bookmark this page to keep your daily time.</Text></Card></Section>
      )}

      <Section title="Previous journeys">
        {history.filter((h) => h.date !== today).length === 0 && <Empty text="Your past journeys will appear here." />}
        {history.filter((h) => h.date !== today).map((h) => {
          const r = reflections.find((x) => x.refDate === h.date);
          return (
            <Card key={h.date}>
              <Text style={st.h}>{h.date} · {posts.find((x) => x.pack.id === h.packId)?.pack.name ?? h.packId}</Text>
              <Text style={st.note}>{h.completedAt ? 'Completed' : `${Object.values(h.steps).filter(Boolean).length}/5 steps`}</Text>
              {r ? <Text style={st.body}>“{r.body}”</Text> : null}
            </Card>
          );
        })}
      </Section>
    </Page>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  steps: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' },
  kicker: { color: colors.dawn, fontSize: type.caption, letterSpacing: 1.6, fontWeight: '800' },
  h: { color: colors.text, fontFamily: serif, fontSize: type.title, marginTop: space.xs, lineHeight: 28 },
  body: { color: colors.text, fontSize: type.bodyLg, lineHeight: 24, marginTop: space.sm },
  note: { color: colors.textDim, fontSize: type.caption, lineHeight: 18, marginTop: space.sm },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: radius.md, padding: space.md, minHeight: 80, marginVertical: space.sm, fontSize: type.bodyLg, textAlignVertical: 'top' },
}));
