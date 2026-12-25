import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Stores } from '../db/open';
import type { TimeCapsuleEntry } from '../db/library';
import { parseRef } from '../scripture/ref';
import { Alert } from '../ui/alert';
import { Button, Card, Empty, Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, space, type } from '../theme';
import { cancelCapsuleReminder, expoCapsuleReminderAdapter, scheduleCapsuleReminder, type CapsuleReminderAdapter } from './reminders';

const DAY = 24 * 60 * 60 * 1000;
/** Owner-approved presets (docs/32 Phase 7): a simple duration picker, not a full date picker -- kept free, no
 * new dependency, consistent with the rest of the app's Pill-based option pickers (e.g. Settings' Appearance). */
const PRESETS: [string, number][] = [['1 month', 30 * DAY], ['3 months', 91 * DAY], ['6 months', 182 * DAY], ['1 year', 365 * DAY], ['5 years', 5 * 365 * DAY]];

const fmt = (t: number) => new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

type CapsuleView = 'list' | 'compose' | { detail: string };

/** Spiritual Time Capsule (docs/32 Phase 7): write a private letter to your future self today, sealed until a
 * chosen date. Free for everyone -- this screen never checks an entitlement. Reuses the same on-device
 * storage as every other personal-library feature; nothing here is ever sent anywhere. */
export function CapsuleHome({ stores, onOpenScripture, reminderAdapter }: { stores: Stores; onOpenScripture?: (ref: string) => void; reminderAdapter?: CapsuleReminderAdapter }) {
  const [view, setView] = useState<CapsuleView>('list');
  const [list, setList] = useState<TimeCapsuleEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const reload = React.useCallback(() => { stores.library.listCapsules().then((l) => { setList(l); setLoaded(true); }).catch(() => setLoaded(true)); }, [stores]);
  React.useEffect(reload, [reload]);

  if (view === 'compose') return <CapsuleCompose stores={stores} reminderAdapter={reminderAdapter} onDone={() => { reload(); setView('list'); }} onCancel={() => setView('list')} />;
  if (typeof view === 'object') {
    const entry = list.find((e) => e.uid === view.detail);
    if (!entry) { setView('list'); return null; }
    return <CapsuleDetail stores={stores} entry={entry} reminderAdapter={reminderAdapter} onOpenScripture={onOpenScripture} onChanged={reload} back={() => setView('list')} />;
  }

  const now = Date.now();
  // `!e.openedAt` guards "Still sealed" and "Ready to open" so a capsule opened early (openedAt set while
  // unlockAt is still in the future, possible only since the Round 3 early-open path) is never shown in
  // both its original group and "Opened" at once.
  const sealed = list.filter((e) => e.unlockAt > now && !e.openedAt);
  const ready = list.filter((e) => e.unlockAt <= now && !e.openedAt);
  const opened = list.filter((e) => e.openedAt);

  return (
    <View>
      <Text style={s.intro}>Write something to your future self -- a prayer, an encouragement, a hope for where you are headed. It stays sealed, unread even by you, until the date you choose.</Text>
      <Button label="Write a new time capsule" onPress={() => setView('compose')} />
      {!loaded ? null : list.length === 0 ? (
        <Empty text="No time capsules yet. Write one above and seal it for a future date." />
      ) : (
        <>
          {ready.length > 0 && <Group title="Ready to open" entries={ready} onOpen={(uid) => setView({ detail: uid })} />}
          {sealed.length > 0 && <Group title="Still sealed" entries={sealed} onOpen={(uid) => setView({ detail: uid })} />}
          {opened.length > 0 && <Group title="Opened" entries={opened} onOpen={(uid) => setView({ detail: uid })} />}
        </>
      )}
    </View>
  );
}

function Group({ title, entries, onOpen }: { title: string; entries: TimeCapsuleEntry[]; onOpen: (uid: string) => void }) {
  return (
    <View style={{ marginTop: space.lg }}>
      <Text style={s.groupTitle}>{title.toUpperCase()}</Text>
      {entries.map((e) => (
        <Pressable key={e.uid} onPress={() => onOpen(e.uid)} accessibilityRole="button" accessibilityLabel={e.title} style={s.row}>
          <View style={s.rowIcon}><Icon name={e.openedAt ? 'check' : e.unlockAt <= Date.now() ? 'sparkle' : 'hourglass'} size={18} color={colors.gold} /></View>
          <View style={{ flex: 1 }}>
            <Text style={s.rowTitle} numberOfLines={1}>{e.title}</Text>
            <Text style={s.rowSub}>{e.openedAt ? `Opened ${fmt(e.openedAt)}` : e.unlockAt <= Date.now() ? 'Ready to open' : `Sealed until ${fmt(e.unlockAt)}`}</Text>
          </View>
          <Icon name="next" size={18} color={colors.textFaint} />
        </Pressable>
      ))}
    </View>
  );
}

function CapsuleCompose({ stores, reminderAdapter, onDone, onCancel }: { stores: Stores; reminderAdapter?: CapsuleReminderAdapter; onDone: () => void; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [scriptureRef, setScriptureRef] = useState('');
  const [presetMs, setPresetMs] = useState<number | null>(null);
  const [remind, setRemind] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const refValid = !scriptureRef.trim() || !!parseRef(scriptureRef.trim());
  const save = async () => {
    setErr(null);
    if (!presetMs) { setErr('Choose when this should unlock.'); return; }
    if (!refValid) { setErr('That does not look like a Scripture reference (e.g. "John 3:16").'); return; }
    try {
      const unlockAt = Date.now() + presetMs;
      const entry = await stores.library.createCapsule({ title, body, scriptureRef: scriptureRef.trim() || null, unlockAt });
      // Reminders are purely additive and never block sealing: a denied permission or scheduling failure
      // here is swallowed, not surfaced as an error, since the capsule itself already saved successfully.
      if (remind) await scheduleCapsuleReminder(reminderAdapter ?? expoCapsuleReminderAdapter(), entry.uid, unlockAt).catch(() => ({ ok: false }));
      onDone();
    } catch (e) { setErr((e as Error).message); }
  };
  return (
    <View>
      <Text style={s.groupTitle}>NEW TIME CAPSULE</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder="Give it a title…" placeholderTextColor={colors.textFaint} style={s.input} accessibilityLabel="Time capsule title" />
      <TextInput value={body} onChangeText={setBody} multiline placeholder="Write to your future self…" placeholderTextColor={colors.textFaint} style={[s.input, { minHeight: 140 }]} accessibilityLabel="Time capsule letter" />
      <TextInput value={scriptureRef} onChangeText={setScriptureRef} placeholder="Attach a Scripture reference (optional)" placeholderTextColor={colors.textFaint} style={s.input} accessibilityLabel="Attach a Scripture reference (optional)" />
      <Text style={s.groupTitle}>UNLOCK IN</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {PRESETS.map(([label, ms]) => <Pill key={label} label={label} on={presetMs === ms} onPress={() => setPresetMs(ms)} />)}
      </View>
      <Pressable onPress={() => setRemind((r) => !r)} accessibilityRole="button" accessibilityLabel="Remind me when this unlocks" accessibilityState={{ checked: remind }} style={s.reminderRow}>
        <Icon name={remind ? 'check' : 'hourglass'} size={16} color={remind ? colors.gold : colors.textFaint} />
        <Text style={s.reminderText}>Remind me when this unlocks (optional)</Text>
      </Pressable>
      {err && <Text style={s.err} accessibilityLiveRegion="polite">{err}</Text>}
      <View style={{ flexDirection: 'row', marginTop: space.md }}>
        <Button label="Seal this time capsule" disabled={!title.trim() || !body.trim()} onPress={() => void save()} />
        <Button label="Cancel" kind="ghost" onPress={onCancel} />
      </View>
    </View>
  );
}

function CapsuleDetail({ stores, entry, reminderAdapter, onOpenScripture, onChanged, back }: { stores: Stores; entry: TimeCapsuleEntry; reminderAdapter?: CapsuleReminderAdapter; onOpenScripture?: (ref: string) => void; onChanged: () => void; back: () => void }) {
  const canOpen = entry.unlockAt <= Date.now();
  const open = async () => { await stores.library.openCapsule(entry.uid); onChanged(); };
  const openEarly = () => Alert.alert(
    'Open this time capsule now?',
    `It is still sealed until ${fmt(entry.unlockAt)}. Opening it early cannot be undone -- this capsule will be marked as opened early, and the seal will not hold for it again.`,
    [
      { text: 'Keep it sealed', style: 'cancel' },
      { text: 'Open early', style: 'destructive', onPress: async () => {
        await stores.library.openCapsuleEarly(entry.uid);
        await cancelCapsuleReminder(reminderAdapter ?? expoCapsuleReminderAdapter(), entry.uid).catch(() => {});
        onChanged();
      } },
    ],
  );
  const del = () => Alert.alert('Delete this time capsule?', undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => {
    await stores.library.deleteCapsule(entry.uid);
    await cancelCapsuleReminder(reminderAdapter ?? expoCapsuleReminderAdapter(), entry.uid).catch(() => {});
    onChanged(); back();
  } }]);
  return (
    <View>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back to Time Capsule" style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.md }}>
        <Icon name="back" size={18} color={colors.text} /><Text style={s.backT}>Time Capsule</Text>
      </Pressable>
      <Card>
        <Text style={s.rowTitle}>{entry.title}</Text>
        {!canOpen && !entry.openedAt ? (
          <>
            <Icon name="hourglass" size={28} color={colors.textFaint} />
            <Text style={s.rowSub}>Sealed until {fmt(entry.unlockAt)}. It is meant to stay closed until then -- but it is your own letter, so you can choose to open it early if you need to.</Text>
            <Button label="Open early…" kind="ghost" onPress={openEarly} />
          </>
        ) : !entry.openedAt ? (
          <>
            <Text style={s.rowSub}>This time capsule has been ready since {fmt(entry.unlockAt)}. Open it when you are ready.</Text>
            <Button label="Open now" onPress={() => void open()} />
          </>
        ) : (
          <>
            <Text style={s.rowSub}>
              Written {fmt(entry.createdAt)} · {entry.openedEarly ? `opened early on ${fmt(entry.openedAt)} (originally sealed until ${fmt(entry.unlockAt)})` : `opened ${fmt(entry.openedAt)}`}
            </Text>
            <Text style={s.body}>{entry.body}</Text>
            {entry.scriptureRef && (
              <Pressable onPress={() => onOpenScripture?.(entry.scriptureRef!)} accessibilityRole="button" style={s.scriptureBtn}>
                <Icon name="scripture" size={16} color={colors.textDim} /><Text style={s.scriptureT}>{entry.scriptureRef}</Text>
              </Pressable>
            )}
          </>
        )}
        <Button label="Delete" kind="danger" onPress={del} />
      </Card>
    </View>
  );
}

const s = lazyStyles(() => StyleSheet.create({
  intro: { color: colors.textDim, fontSize: type.body, marginBottom: space.md },
  groupTitle: { color: colors.textFaint, fontSize: type.small, letterSpacing: 0.6, marginBottom: space.xs, marginTop: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowIcon: { width: 32, height: 32, borderRadius: radius.pill, backgroundColor: colors.surfaceHi, alignItems: 'center', justifyContent: 'center', marginRight: space.sm },
  rowTitle: { color: colors.text, fontSize: type.body, fontWeight: '600' },
  rowSub: { color: colors.textDim, fontSize: type.small, marginTop: space.xs, marginBottom: space.sm },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: space.sm, color: colors.text, fontSize: type.body, marginBottom: space.sm },
  err: { color: colors.danger, fontSize: type.small, marginTop: space.xs },
  backT: { color: colors.text, fontSize: type.body, marginLeft: space.xs },
  body: { color: colors.text, fontSize: type.body, lineHeight: 22, marginVertical: space.sm },
  scriptureBtn: { flexDirection: 'row', alignItems: 'center' },
  scriptureT: { color: colors.textDim, fontSize: type.small, marginLeft: space.xs },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.sm },
  reminderText: { color: colors.textDim, fontSize: type.small },
}));
