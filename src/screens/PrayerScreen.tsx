import React, { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { getStores } from '../db/open';
import type { LocalPrayerWall } from '../prayer/store';
import { PRAYER_CATEGORIES, sourceLabel, type PrayerFilter, type PrayerRequest } from '../prayer/contracts';
import { DEMO_EXPLANATION } from '../prayer/demo';
import { Banner, Button, Card, Empty, Page, Pill, ScreenTitle } from '../ui/kit';
import { colors, lazyStyles } from '../theme';

const FILTERS: [PrayerFilter, string][] = [['all', 'All'], ['open', 'Open'], ['answered', 'Answered'], ['mine', 'Mine']];

export function PrayerScreen() {
  const [wall, setWall] = useState<LocalPrayerWall | null>(null);
  const [filter, setFilter] = useState<PrayerFilter>('all');
  const [list, setList] = useState<PrayerRequest[]>([]);
  const [composing, setComposing] = useState(false);
  const [body, setBody] = useState('');
  const [cat, setCat] = useState<string>(PRAYER_CATEGORIES[0]);
  const [anon, setAnon] = useState(true);
  const [enc, setEnc] = useState<{ id: string; text: string } | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const reload = useCallback(async (w: LocalPrayerWall | null, f: PrayerFilter) => { if (w) setList(await w.list(f)); }, []);
  useEffect(() => { getStores().then((s) => { setWall(s.wall); return reload(s.wall, 'all'); }).catch((e) => setErr(String(e?.message ?? e))); }, [reload]);
  const run = async (fn: () => Promise<unknown>) => { try { setErr(null); await fn(); await reload(wall, filter); } catch (e) { setErr(String((e as Error).message)); } };

  return (
    <Page>
      <ScreenTitle title="Prayer Wall" subtitle="Carry one another's burdens" />
      <Banner title="Demonstration data — not a live community" text={DEMO_EXPLANATION} />
      <View style={st.row}>
        {FILTERS.map(([f, l]) => <Pill key={f} label={l} on={filter === f} onPress={() => { setFilter(f); void reload(wall, f); }} />)}
      </View>
      {!composing ? (
        <Button label="＋ Write a prayer request" onPress={() => setComposing(true)} />
      ) : (
        <Card>
          <Text style={st.lead}>Saved only on this device. Nobody else can see it yet.</Text>
          <TextInput value={body} onChangeText={setBody} multiline maxLength={1000} placeholder="How can we pray with you?" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Prayer request text" />
          <View style={st.row}>{PRAYER_CATEGORIES.map((c) => <Pill key={c} label={c} on={cat === c} onPress={() => setCat(c)} />)}</View>
          <View style={st.switchRow}>
            <Text style={st.lead}>Show as “Anonymous”</Text>
            <Switch value={anon} onValueChange={setAnon} accessibilityLabel="Show as anonymous" />
          </View>
          <View style={st.row}>
            <Button label="Save request" onPress={() => run(async () => { await wall!.create({ body, category: cat, anonymous: anon }); setBody(''); setComposing(false); })} />
            <Button label="Cancel" kind="ghost" onPress={() => setComposing(false)} />
          </View>
        </Card>
      )}
      {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
      {list.length === 0 && <Empty text={filter === 'mine' ? 'You have not written any requests yet.' : 'Nothing to show for this filter.'} />}
      {list.map((r) => (
        <Card key={r.id}>
          <Text style={st.tag}>{sourceLabel(r.source)?.toUpperCase()}</Text>
          <Text style={st.meta}>{r.authorDisplay} · {r.category}{r.status === 'answered' ? ' · Answered' : ''}</Text>
          <Text style={st.body}>{r.body}</Text>
          {r.answerNote ? <Text style={st.answer}>Answer: {r.answerNote}</Text> : null}
          {r.encouragements.map((e) => <Text key={e.id} style={st.enc}>“{e.body}” — {e.authorDisplay}</Text>)}
          <View style={st.row}>
            <Pill icon="prayer" label={r.prayedByMe ? 'You prayed' : 'I prayed for you'} on={r.prayedByMe} onPress={() => run(() => wall!.setPrayed(r.id, !r.prayedByMe))} />
            <Pill icon="comment" label="Encourage" onPress={() => setEnc({ id: r.id, text: '' })} />
            {r.source === 'local-mine' && r.status === 'open' && <Pill icon="check" label="Mark answered" onPress={() => run(() => wall!.markAnswered(r.id))} />}
            {r.source === 'local-mine' && <Pill label="Delete" onPress={() => Alert.alert('Delete this request?', 'It only exists on this device.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: () => void run(() => wall!.remove(r.id)) }])} />}
          </View>
          {enc?.id === r.id && (
            <View>
              <TextInput value={enc.text} onChangeText={(t) => setEnc({ id: r.id, text: t })} placeholder="A few words of encouragement" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Encouragement text" />
              <Button label="Send (saved on this device)" onPress={() => run(async () => { await wall!.addEncouragement(r.id, enc.text); setEnc(null); })} />
            </View>
          )}
        </Card>
      ))}
    </Page>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 4 },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 },
  lead: { color: colors.textDim, fontSize: 13 },
  input: { backgroundColor: colors.surfaceHi, color: colors.text, borderRadius: 12, padding: 12, minHeight: 48, marginVertical: 8, fontSize: 15 },
  tag: { color: colors.dawn, fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
  meta: { color: colors.textDim, fontSize: 12, marginTop: 4 },
  body: { color: colors.text, fontSize: 16, lineHeight: 24, marginTop: 6 },
  answer: { color: colors.evidence, marginTop: 6, fontSize: 14 },
  enc: { color: colors.textDim, fontStyle: 'italic', marginTop: 6, fontSize: 13 },
  err: { color: colors.danger, marginVertical: 6 },
}));
