import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, LayoutAnimation, PanResponder, Platform, Pressable, StyleSheet, Text, TextInput, UIManager, View } from 'react-native';
import type { Stores } from '../db/open';
import type { TimeCapsuleEntry } from '../db/library';
import { parseRef } from '../scripture/ref';
import { Alert } from '../ui/alert';
import { Button, Card, Empty, Pill } from '../ui/kit';
import { Icon } from '../ui/Icon';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { FadeIn, haptic, useReducedMotion } from '../ui/motion';
import { EnvelopeFace, FlapArt, GlowBurst, Starfield, capsuleAccent } from './CapsuleArt';
import { TimeKeeperScene } from './world/TimeKeeperScene';
import { cancelCapsuleReminder, expoCapsuleReminderAdapter, scheduleCapsuleReminder, type CapsuleReminderAdapter } from './reminders';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

const DAY = 24 * 60 * 60 * 1000;
/** Owner-approved presets (docs/32 Phase 7): a simple duration picker, not a full date picker -- kept free, no
 * new dependency, consistent with the rest of the app's Pill-based option pickers (e.g. Settings' Appearance). */
const PRESETS: [string, number][] = [['1 month', 30 * DAY], ['3 months', 91 * DAY], ['6 months', 182 * DAY], ['1 year', 365 * DAY], ['5 years', 5 * 365 * DAY]];

const fmt = (t: number) => new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

type CapsuleView = 'list' | 'compose' | 'sealing' | { detail: string };

/**
 * Spiritual Time Capsule (docs/32 Phase 7, redesigned Batch 7): write a private letter to your future self
 * today, sealed until a chosen date. Free for everyone -- this screen never checks an entitlement. Reuses
 * the same on-device storage as every other personal-library feature; nothing here is ever sent anywhere.
 *
 * Batch 7 gives this its own motion identity -- a digital-stationery landing with a gesture-tiltable
 * envelope and a drifting starfield, a multi-stage sealing sequence (lift, fold, slide into the envelope,
 * flap close, wax seal, stamp press, a time-travel flash, settle into the collection) and a mirrored
 * opening sequence -- rather than the app's shared gradient-hero + FadeIn-card formula. Every write
 * (`createCapsule`/`openCapsule`/`openCapsuleEarly`) happens first and is already durably saved before any
 * animation plays, so an interrupted animation, a backgrounded app or a killed process can never lose or
 * duplicate a letter -- the animation is pure decoration layered on top of already-persisted state.
 */
export function CapsuleHome({ stores, onOpenScripture, reminderAdapter }: { stores: Stores; onOpenScripture?: (ref: string) => void; reminderAdapter?: CapsuleReminderAdapter }) {
  const [view, setView] = useState<CapsuleView>('list');
  const [list, setList] = useState<TimeCapsuleEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [justSealed, setJustSealed] = useState<string | null>(null);
  const reload = React.useCallback(() => { stores.library.listCapsules().then((l) => { setList(l); setLoaded(true); }).catch(() => setLoaded(true)); }, [stores]);
  useEffect(reload, [reload]);

  if (view === 'compose') {
    return (
      <CapsuleCompose
        stores={stores}
        reminderAdapter={reminderAdapter}
        onSealed={(uid) => { setView('sealing'); setJustSealed(uid); }}
        onCancel={() => setView('list')}
      />
    );
  }
  if (view === 'sealing') {
    return <SealSequence accent={justSealed ? capsuleAccent(justSealed) : colors.gold} onDone={() => { reload(); setView('list'); }} />;
  }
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
      <CapsuleHero onWrite={() => setView('compose')} doveState={list.length === 0 ? 'empty' : ready.length > 0 ? 'ready' : opened.length > 0 && sealed.length === 0 ? 'opened' : 'sealed'} />
      {!loaded ? null : list.length === 0 ? (
        <Empty text="No time capsules yet. Write one above and seal it for a future date." />
      ) : (
        <>
          {ready.length > 0 && <Stack title="Ready to open" entries={ready} readyGlow onOpen={(uid) => setView({ detail: uid })} />}
          {sealed.length > 0 && <Stack title="Still sealed" entries={sealed} onOpen={(uid) => setView({ detail: uid })} />}
          {opened.length > 0 && <Stack title="Opened" entries={opened} onOpen={(uid) => setView({ detail: uid })} />}
        </>
      )}
    </View>
  );
}

/** Immersive landing hero (brief 2A): a gesture-tiltable envelope drifting gently over a slow starfield.
 *  The tilt follows the finger (a small parallax, not a game control) and springs back to level on release.
 *  Ambient motion is subtle, skipped under Reduce Motion, and paused whenever the component is not mounted
 *  (this screen is only ever mounted while visible -- see the conditional-render navigation pattern used
 *  throughout the app -- so unmount cleanup already satisfies "pause when the screen is not visible"). */
function CapsuleHero({ onWrite, doveState }: { onWrite: () => void; doveState: 'empty' | 'sealed' | 'ready' | 'opened' }) {
  const reduced = useReducedMotion();
  const tiltX = useRef(new Animated.Value(0)).current;
  const tiltY = useRef(new Animated.Value(0)).current;
  const floatY = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(floatY, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(floatY, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, floatY]);
  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => !reduced,
    onMoveShouldSetPanResponder: () => !reduced,
    onPanResponderMove: (_, g) => {
      tiltY.setValue(Math.max(-1, Math.min(1, g.dx / 60)));
      tiltX.setValue(Math.max(-1, Math.min(1, -g.dy / 60)));
    },
    onPanResponderRelease: () => {
      Animated.spring(tiltX, { toValue: 0, friction: 5, useNativeDriver: true }).start();
      Animated.spring(tiltY, { toValue: 0, friction: 5, useNativeDriver: true }).start();
    },
  })).current;
  const rotateX = tiltX.interpolate({ inputRange: [-1, 1], outputRange: ['12deg', '-12deg'] });
  const rotateY = tiltY.interpolate({ inputRange: [-1, 1], outputRange: ['-16deg', '16deg'] });
  const translateY = floatY.interpolate({ inputRange: [0, 1], outputRange: [0, -7] });
  return (
    <View style={h.wrap} accessibilityLabel="Spiritual Time Capsule">
      <TimeKeeperScene doveState={doveState} />
      <Starfield />
      <Text style={h.title}>Spiritual Time Capsule</Text>
      <Text style={h.sub}>Write something to your future self -- a prayer, an encouragement, a hope for where you are headed. It stays sealed, unread even by you, until the date you choose.</Text>
      <View {...pan.panHandlers} style={h.envelopeWrap} accessibilityLabel="Tilt the envelope" accessibilityRole="image">
        <Animated.View style={{ transform: [{ perspective: 700 }, { rotateX }, { rotateY }, { translateY }] }}>
          <EnvelopeFace accent={colors.gold} size={132} />
        </Animated.View>
      </View>
      <Button label="Write a new time capsule" onPress={onWrite} />
    </View>
  );
}

/** A group of capsules presented as a layered, slightly fanned stack (brief 2D/3B): the top two or three
 *  envelopes peek out from behind one another; tapping the stack expands it into the full list with a
 *  staggered spring settle, and tapping again collapses it. Ready-to-open capsules get a soft golden halo
 *  (brief 2F) instead of artificial urgency. */
function Stack({ title, entries, readyGlow, onOpen }: { title: string; entries: TimeCapsuleEntry[]; readyGlow?: boolean; onOpen: (uid: string) => void }) {
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = useState(entries.length <= 2);
  const toggle = () => {
    if (!reduced && Platform.OS !== 'web') LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
    setExpanded((e) => !e);
  };
  const peek = entries.slice(0, 3);
  return (
    <View style={{ marginTop: space.lg }}>
      <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel={`${title}, ${entries.length} ${entries.length === 1 ? 'capsule' : 'capsules'}, ${expanded ? 'tap to collapse' : 'tap to expand'}`} style={h.stackHeader}>
        <Text style={h.groupTitle}>{title.toUpperCase()} · {entries.length}</Text>
        <View style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}><Icon name="next" size={16} color={colors.textFaint} /></View>
      </Pressable>
      {!expanded && (
        <Pressable onPress={toggle} accessibilityRole="button" accessibilityLabel="Expand this stack" style={h.fanWrap}>
          {peek.map((e, i) => (
            <View key={e.uid} style={[h.fanCard, { left: i * 18, zIndex: peek.length - i, transform: [{ rotate: `${(i - 1) * 4}deg` }] }]}>
              {readyGlow && i === 0 && <ReadyHalo />}
              <EnvelopeFace accent={capsuleAccent(e.uid)} size={76} />
            </View>
          ))}
        </Pressable>
      )}
      {expanded && entries.map((e, i) => (
        <FadeIn key={e.uid} delay={Math.min(i, 6) * 45}>
          <EnvelopeRow entry={e} readyGlow={!!readyGlow} onOpen={() => onOpen(e.uid)} />
        </FadeIn>
      ))}
    </View>
  );
}

function ReadyHalo() {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 0.5 : 0.3)).current;
  useEffect(() => {
    if (reduced) return;
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 0.75, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(v, { toValue: 0.3, duration: 1400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [reduced, v]);
  return <GlowBurst opacity={v} size={110} color={colors.gold} />;
}

function EnvelopeRow({ entry, readyGlow, onOpen }: { entry: TimeCapsuleEntry; readyGlow: boolean; onOpen: () => void }) {
  const reduced = useReducedMotion();
  const press = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      onPress={onOpen}
      onPressIn={() => !reduced && Animated.timing(press, { toValue: 0.97, duration: 100, useNativeDriver: true }).start()}
      onPressOut={() => !reduced && Animated.timing(press, { toValue: 1, duration: 100, useNativeDriver: true }).start()}
      accessibilityRole="button" accessibilityLabel={entry.title}
      style={h.row}
    >
      <Animated.View style={[h.rowEnvelope, { transform: [{ scale: press }] }]}>
        {readyGlow && <ReadyHalo />}
        <EnvelopeFace accent={capsuleAccent(entry.uid)} size={60} />
      </Animated.View>
      <View style={{ flex: 1 }}>
        <Text style={h.rowTitle} numberOfLines={1}>{entry.title}</Text>
        <Text style={h.rowSub}>{entry.openedAt ? `Opened ${fmt(entry.openedAt)}` : entry.unlockAt <= Date.now() ? 'Ready to open' : `Sealed until ${fmt(entry.unlockAt)}`}</Text>
      </View>
      <Icon name="next" size={18} color={colors.textFaint} />
    </Pressable>
  );
}

function CapsuleCompose({ stores, reminderAdapter, onSealed, onCancel }: { stores: Stores; reminderAdapter?: CapsuleReminderAdapter; onSealed: (uid: string) => void; onCancel: () => void }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [scriptureRef, setScriptureRef] = useState('');
  const [presetMs, setPresetMs] = useState<number | null>(null);
  const [remind, setRemind] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const refValid = !scriptureRef.trim() || !!parseRef(scriptureRef.trim());
  const save = async () => {
    if (busy) return;
    setErr(null);
    if (!presetMs) { setErr('Choose when this should unlock.'); return; }
    if (!refValid) { setErr('That does not look like a Scripture reference (e.g. "John 3:16").'); return; }
    setBusy(true);
    try {
      const unlockAt = Date.now() + presetMs;
      // The letter is durably saved BEFORE any animation plays (brief 7: "persist data independently of
      // animation completion") -- the SealSequence that follows is pure decoration over already-saved state.
      const entry = await stores.library.createCapsule({ title, body, scriptureRef: scriptureRef.trim() || null, unlockAt });
      if (remind) await scheduleCapsuleReminder(reminderAdapter ?? expoCapsuleReminderAdapter(), entry.uid, unlockAt).catch(() => ({ ok: false }));
      haptic('success');
      onSealed(entry.uid);
    } catch (e) { setErr((e as Error).message); setBusy(false); }
  };
  return (
    <FadeIn rise={16}>
      <View style={h.letterCard}>
        <Text style={h.letterEyebrow}>A LETTER TO YOUR FUTURE SELF</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder="Give it a title…" placeholderTextColor={colors.textFaint} style={h.titleInput} accessibilityLabel="Time capsule title" />
        <TextInput value={body} onChangeText={setBody} multiline placeholder="Write to your future self…" placeholderTextColor={colors.textFaint} style={[h.input, { minHeight: 160 }]} accessibilityLabel="Time capsule letter" />
        <TextInput value={scriptureRef} onChangeText={setScriptureRef} placeholder="Attach a Scripture reference (optional)" placeholderTextColor={colors.textFaint} style={h.input} accessibilityLabel="Attach a Scripture reference (optional)" />
        <Text style={h.groupTitle}>UNLOCK IN</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {PRESETS.map(([label, ms]) => <Pill key={label} label={label} on={presetMs === ms} onPress={() => setPresetMs(ms)} />)}
        </View>
        <Pressable onPress={() => setRemind((r) => !r)} accessibilityRole="button" accessibilityLabel="Remind me when this unlocks" accessibilityState={{ checked: remind }} style={h.reminderRow}>
          <Icon name={remind ? 'check' : 'hourglass'} size={16} color={remind ? colors.gold : colors.textFaint} />
          <Text style={h.reminderText}>Remind me when this unlocks (optional)</Text>
        </Pressable>
        {err && <Text style={h.err} accessibilityLiveRegion="polite">{err}</Text>}
        <View style={{ flexDirection: 'row', marginTop: space.md }}>
          <Button label={busy ? 'Sealing…' : 'Seal this time capsule'} disabled={busy || !title.trim() || !body.trim()} onPress={() => void save()} />
          <Button label="Cancel" kind="ghost" onPress={onCancel} />
        </View>
      </View>
    </FadeIn>
  );
}

/** The coordinated multi-stage sealing sequence (brief 2C): the letter lifts, folds, slides into the
 *  envelope, the flap closes, a wax seal appears, a stamp presses the seal, and the capsule briefly
 *  travels through a flash of light before the overlay calls `onDone` -- at which point the caller reloads
 *  the already-saved list, and the new row settles in with the shared `FadeIn` stagger (reusing an existing
 *  primitive for that final, ordinary step rather than reinventing it). Interruptible at any point by the
 *  always-visible "Skip" control; a hard failsafe timer guarantees `onDone` fires even if an animation
 *  callback is somehow never reached, so this can never become a permanent overlay. */
function SealSequence({ accent, onDone }: { accent: string; onDone: () => void }) {
  const reduced = useReducedMotion();
  const done = useRef(false);
  const finish = () => { if (done.current) return; done.current = true; onDone(); };

  const liftY = useRef(new Animated.Value(0)).current;
  const liftScale = useRef(new Animated.Value(1)).current;
  const foldRotateX = useRef(new Animated.Value(0)).current;
  const slideY = useRef(new Animated.Value(0)).current;
  const slideOpacity = useRef(new Animated.Value(1)).current;
  const slideScale = useRef(new Animated.Value(1)).current;
  const flapRotateX = useRef(new Animated.Value(-130)).current; // flap "open" at rest
  const sealScale = useRef(new Animated.Value(0)).current;
  const stampScale = useRef(new Animated.Value(0)).current;
  const inkRing = useRef(new Animated.Value(0)).current;
  const travelY = useRef(new Animated.Value(0)).current;
  const travelScale = useRef(new Animated.Value(1)).current;
  const travelOpacity = useRef(new Animated.Value(1)).current;
  const burst = useRef(new Animated.Value(0)).current;
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const failsafe = setTimeout(finish, reduced ? 1400 : 6000);
    if (reduced) {
      // Meaningful reduced-motion alternative: no motion, but a brief, legible confirmation still appears
      // and then clears -- never literally nothing, per "reliable animation interruption" + "no permanent overlays".
      setStage(8);
      const t = setTimeout(finish, 900);
      return () => { clearTimeout(t); clearTimeout(failsafe); };
    }
    const seq = Animated.sequence([
      Animated.parallel([
        Animated.timing(liftY, { toValue: -16, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(liftScale, { toValue: 0.96, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.timing(foldRotateX, { toValue: 78, duration: 260, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(slideY, { toValue: 46, duration: 340, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(slideScale, { toValue: 0.32, duration: 340, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(slideOpacity, { toValue: 0, duration: 300, delay: 60, useNativeDriver: true }),
      ]),
      Animated.timing(flapRotateX, { toValue: 0, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(sealScale, { toValue: 1, friction: 5, tension: 90, useNativeDriver: true }),
      Animated.parallel([
        Animated.sequence([
          Animated.timing(stampScale, { toValue: 1.5, duration: 1, useNativeDriver: true }),
          Animated.spring(stampScale, { toValue: 1, friction: 4, tension: 110, useNativeDriver: true }),
        ]),
        Animated.timing(inkRing, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(travelY, { toValue: -240, duration: 520, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(travelScale, { toValue: 0.12, duration: 520, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(travelOpacity, { toValue: 0, duration: 420, delay: 100, useNativeDriver: true }),
        Animated.sequence([
          Animated.timing(burst, { toValue: 1, duration: 220, useNativeDriver: true }),
          Animated.timing(burst, { toValue: 0, duration: 300, useNativeDriver: true }),
        ]),
      ]),
    ]);
    const stageTimers = [0, 260, 520, 860, 1180, 1270, 1700, 2220].map((t, i) => setTimeout(() => setStage(i + 1), t));
    seq.start(({ finished }) => { if (finished) setTimeout(finish, 120); });
    return () => { seq.stop(); clearTimeout(failsafe); stageTimers.forEach(clearTimeout); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <View style={h.sealWrap} accessibilityViewIsModal accessibilityLiveRegion="polite">
      <TimeKeeperScene moonGlow={false} />
      <Starfield count={8} />
      <GlowBurst opacity={burst} size={260} color={accent} />
      <View style={h.sealStage}>
        {stage < 7 && (
          <Animated.View style={{ transform: [{ perspective: 800 }, { translateY: liftY }, { rotateX: foldRotateX.interpolate({ inputRange: [0, 90], outputRange: ['0deg', '90deg'] }) }, { scale: liftScale }], opacity: slideOpacity, marginBottom: -20 }}>
            <Animated.View style={{ transform: [{ translateY: slideY }, { scale: slideScale }] }}>
              <View style={h.letterPaper}>
                <View style={h.paperLine} /><View style={[h.paperLine, { width: '70%' }]} /><View style={[h.paperLine, { width: '85%' }]} />
              </View>
            </Animated.View>
          </Animated.View>
        )}
        <Animated.View style={{ transform: [{ scale: travelScale }, { translateY: travelY }], opacity: travelOpacity }}>
          <View>
            <EnvelopeFace accent={accent} size={140} showSeal={false} drawFlap={false} />
            <Animated.View style={[h.flapOverlay, { transform: [{ perspective: 700 }, { translateY: -26 }, { rotateX: flapRotateX.interpolate({ inputRange: [-130, 0], outputRange: ['-75deg', '0deg'] }) }, { translateY: 26 }] }]}>
              <FlapArt accent={accent} size={140} />
            </Animated.View>
            {stage >= 4 && (
              <Animated.View style={[h.sealDot, { backgroundColor: accent, transform: [{ scale: sealScale }] }]}>
                <Animated.View style={[h.inkRing, { opacity: inkRing.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0] }), transform: [{ scale: inkRing.interpolate({ inputRange: [0, 1], outputRange: [0.4, 2.4] }) }] }]} />
                {stage >= 5 && (
                  <Animated.View style={{ transform: [{ scale: stampScale }] }}>
                    <Icon name="stamp" size={18} color={colors.onGold} />
                  </Animated.View>
                )}
              </Animated.View>
            )}
          </View>
        </Animated.View>
      </View>
      <Text style={h.sealCaption}>
        {stage < 4 ? 'Folding your letter…' : stage < 6 ? 'Sealing with wax…' : stage < 7 ? 'Sending it through time…' : 'Sealed.'}
      </Text>
      <Pressable onPress={finish} accessibilityRole="button" accessibilityLabel="Skip this animation" style={h.skip}>
        <Text style={h.skipT}>Skip</Text>
      </Pressable>
    </View>
  );
}

/** The mirrored opening sequence (brief 2G): the envelope expands into focus, the wax seal separates, the
 *  flap unfolds, and the letter emerges, unfolds and grows into the stationary reading surface beneath it.
 *  Plays once, only at the moment `entry.openedAt` is actually first set during this visit -- revisiting an
 *  already-opened capsule shows the static reading view directly, so nobody waits for a replay (brief: "make
 *  the experience emotionally meaningful without making users wait unnecessarily"). */
function OpenSequence({ accent, onDone }: { accent: string; onDone: () => void }) {
  const reduced = useReducedMotion();
  const done = useRef(false);
  const finish = () => { if (done.current) return; done.current = true; onDone(); };
  const scale = useRef(new Animated.Value(0.6)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const rotateY = useRef(new Animated.Value(reduced ? 0 : -18)).current;
  const sealScale = useRef(new Animated.Value(1)).current;
  const flapRotateX = useRef(new Animated.Value(0)).current;
  const letterY = useRef(new Animated.Value(14)).current;
  const letterOpacity = useRef(new Animated.Value(0)).current;
  const foldRotateX = useRef(new Animated.Value(78)).current;
  const letterScale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    const failsafe = setTimeout(finish, reduced ? 1200 : 5500);
    if (reduced) { const t = setTimeout(finish, 500); return () => { clearTimeout(t); clearTimeout(failsafe); }; }
    const seq = Animated.sequence([
      Animated.parallel([
        Animated.timing(scale, { toValue: 1, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
        Animated.spring(rotateY, { toValue: 0, friction: 6, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.timing(sealScale, { toValue: 1.18, duration: 140, useNativeDriver: true }),
        Animated.timing(sealScale, { toValue: 0, duration: 200, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.timing(flapRotateX, { toValue: -70, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.parallel([
        Animated.timing(letterY, { toValue: -18, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(letterOpacity, { toValue: 1, duration: 260, useNativeDriver: true }),
        Animated.timing(letterScale, { toValue: 0.9, duration: 300, useNativeDriver: true }),
      ]),
      Animated.timing(foldRotateX, { toValue: 0, duration: 280, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
      Animated.timing(letterScale, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]);
    seq.start(({ finished }) => { if (finished) setTimeout(finish, 160); });
    return () => { seq.stop(); clearTimeout(failsafe); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  return (
    <View style={h.sealWrap} accessibilityViewIsModal accessibilityLiveRegion="polite">
      <TimeKeeperScene moonGlow={false} />
      <Starfield count={8} />
      <View style={h.sealStage}>
        <Animated.View style={{ transform: [{ perspective: 700 }, { scale }, { rotateY: rotateY.interpolate({ inputRange: [-18, 0], outputRange: ['-18deg', '0deg'] }) }], opacity }}>
          <View>
            <EnvelopeFace accent={accent} size={140} showSeal={false} drawFlap={false} />
            <Animated.View style={[h.flapOverlay, { transform: [{ perspective: 700 }, { translateY: -26 }, { rotateX: flapRotateX.interpolate({ inputRange: [-70, 0], outputRange: ['-70deg', '0deg'] }) }, { translateY: 26 }] }]}>
              <FlapArt accent={accent} size={140} />
            </Animated.View>
            <Animated.View style={[h.sealDot, { backgroundColor: accent, transform: [{ scale: sealScale }] }]} />
          </View>
        </Animated.View>
        <Animated.View style={{ transform: [{ perspective: 800 }, { translateY: letterY }, { scale: letterScale }, { rotateX: foldRotateX.interpolate({ inputRange: [0, 90], outputRange: ['0deg', '90deg'] }) }], opacity: letterOpacity, marginTop: -30 }}>
          <View style={h.letterPaper}>
            <View style={h.paperLine} /><View style={[h.paperLine, { width: '70%' }]} /><View style={[h.paperLine, { width: '85%' }]} />
          </View>
        </Animated.View>
      </View>
      <Text style={h.sealCaption}>Opening your letter…</Text>
      <Pressable onPress={finish} accessibilityRole="button" accessibilityLabel="Skip this animation" style={h.skip}>
        <Text style={h.skipT}>Skip</Text>
      </Pressable>
    </View>
  );
}

function CapsuleDetail({ stores, entry, reminderAdapter, onOpenScripture, onChanged, back }: { stores: Stores; entry: TimeCapsuleEntry; reminderAdapter?: CapsuleReminderAdapter; onOpenScripture?: (ref: string) => void; onChanged: () => void; back: () => void }) {
  const canOpen = entry.unlockAt <= Date.now();
  const [local, setLocal] = useState(entry);
  const [revealing, setRevealing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const accent = useMemo(() => capsuleAccent(entry.uid), [entry.uid]);
  const open = async () => {
    if (busy) return;
    setErr(null);
    setBusy(true);
    try {
      // Persisted first, animation second -- see the module note above.
      await stores.library.openCapsule(entry.uid);
      setLocal((e) => ({ ...e, openedAt: Date.now() }));
      haptic('success');
      setRevealing(true);
    } catch (e) { setErr((e as Error).message || 'Could not open this time capsule.'); setBusy(false); }
  };
  const openEarly = () => Alert.alert(
    'Open this time capsule now?',
    `It is still sealed until ${fmt(entry.unlockAt)}. Opening it early cannot be undone -- this capsule will be marked as opened early, and the seal will not hold for it again.`,
    [
      { text: 'Keep it sealed', style: 'cancel' },
      { text: 'Open early', style: 'destructive', onPress: async () => {
        if (busy) return;
        setErr(null);
        setBusy(true);
        try {
          await stores.library.openCapsuleEarly(entry.uid);
          await cancelCapsuleReminder(reminderAdapter ?? expoCapsuleReminderAdapter(), entry.uid).catch(() => {});
          setLocal((e) => ({ ...e, openedAt: Date.now(), openedEarly: true }));
          haptic('success');
          setRevealing(true);
        } catch (e) { setErr((e as Error).message || 'Could not open this time capsule.'); setBusy(false); }
      } },
    ],
  );
  const del = () => Alert.alert('Delete this time capsule?', undefined, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => {
    setErr(null);
    try {
      await stores.library.deleteCapsule(entry.uid);
      await cancelCapsuleReminder(reminderAdapter ?? expoCapsuleReminderAdapter(), entry.uid).catch(() => {});
      onChanged(); back();
    } catch (e) { setErr((e as Error).message || 'Could not delete this time capsule.'); }
  } }]);

  if (revealing) return <OpenSequence accent={accent} onDone={() => { setRevealing(false); onChanged(); }} />;

  return (
    <View>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel="Back to Time Capsule" style={{ flexDirection: 'row', alignItems: 'center', marginBottom: space.md }}>
        <Icon name="back" size={18} color={colors.text} /><Text style={h.backT}>Time Capsule</Text>
      </Pressable>
      <Card>
        <Text style={h.rowTitle}>{local.title}</Text>
        {!canOpen && !local.openedAt ? (
          <>
            <Icon name="hourglass" size={28} color={colors.textFaint} />
            <Text style={h.rowSub}>Sealed until {fmt(local.unlockAt)}. It is meant to stay closed until then -- but it is your own letter, so you can choose to open it early if you need to.</Text>
            <Button label="Open early…" kind="ghost" onPress={openEarly} />
          </>
        ) : !local.openedAt ? (
          <>
            <Text style={h.rowSub}>This time capsule has been ready since {fmt(local.unlockAt)}. Open it when you are ready.</Text>
            <Button label={busy ? 'Opening…' : 'Open now'} disabled={busy} onPress={() => void open()} />
          </>
        ) : (
          <>
            <Text style={h.rowSub}>
              Written {fmt(local.createdAt)} · {local.openedEarly ? `opened early on ${fmt(local.openedAt)} (originally sealed until ${fmt(local.unlockAt)})` : `opened ${fmt(local.openedAt)}`}
            </Text>
            <Text style={h.body}>{local.body}</Text>
            {local.scriptureRef && (
              <Pressable onPress={() => onOpenScripture?.(local.scriptureRef!)} accessibilityRole="button" style={h.scriptureBtn}>
                <Icon name="scripture" size={16} color={colors.textDim} /><Text style={h.scriptureT}>{local.scriptureRef}</Text>
              </Pressable>
            )}
          </>
        )}
        {err && <Text style={h.err} accessibilityLiveRegion="polite">{err}</Text>}
        <Button label="Delete" kind="danger" onPress={del} />
      </Card>
    </View>
  );
}

const h = lazyStyles(() => StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: space.xl, paddingHorizontal: space.lg, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, overflow: 'hidden', marginBottom: space.md },
  title: { color: colors.text, fontFamily: serif, fontSize: type.title, fontWeight: '700', marginBottom: space.xs, textAlign: 'center' },
  sub: { color: colors.textDim, fontSize: type.body, textAlign: 'center', marginBottom: space.lg, maxWidth: 320 },
  envelopeWrap: { marginBottom: space.lg, padding: space.md },
  stackHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: space.xs },
  groupTitle: { color: colors.textFaint, fontSize: type.small, letterSpacing: 0.6, marginBottom: space.xs, marginTop: space.sm },
  fanWrap: { height: 64, marginTop: space.sm, marginLeft: space.sm },
  fanCard: { position: 'absolute', top: 0 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: colors.line },
  rowEnvelope: { width: 60, marginRight: space.sm },
  rowTitle: { color: colors.text, fontSize: type.body, fontWeight: '600' },
  rowSub: { color: colors.textDim, fontSize: type.small, marginTop: space.xs, marginBottom: space.sm },
  letterCard: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.line, padding: space.lg },
  letterEyebrow: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase', marginBottom: space.md },
  titleInput: { borderBottomWidth: 1, borderBottomColor: colors.line, paddingVertical: space.sm, color: colors.text, fontFamily: serif, fontSize: type.bodyLg, fontWeight: '600', marginBottom: space.md },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: space.sm, color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 24, marginBottom: space.sm, backgroundColor: colors.bg },
  err: { color: colors.danger, fontSize: type.small, marginTop: space.xs },
  backT: { color: colors.text, fontSize: type.body, marginLeft: space.xs },
  body: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 26, marginVertical: space.sm },
  scriptureBtn: { flexDirection: 'row', alignItems: 'center' },
  scriptureT: { color: colors.textDim, fontSize: type.small, marginLeft: space.xs },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: space.xs, marginTop: space.sm },
  reminderText: { color: colors.textDim, fontSize: type.small },
  sealWrap: { minHeight: 420, alignItems: 'center', justifyContent: 'center', paddingVertical: space.xl, backgroundColor: colors.bg, borderRadius: radius.lg, overflow: 'hidden' },
  sealStage: { alignItems: 'center', justifyContent: 'center', height: 200 },
  letterPaper: { width: 108, height: 72, backgroundColor: colors.surface, borderRadius: radius.sm, borderWidth: 1, borderColor: colors.line, padding: space.sm, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 6 },
  paperLine: { height: 3, borderRadius: 2, backgroundColor: colors.line, marginBottom: 7, width: '100%' },
  flapOverlay: { position: 'absolute', top: 0, left: 0, width: 140, height: 40 },
  sealDot: { position: 'absolute', left: 60, top: 30, width: 24, height: 24, marginLeft: -space.md, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  inkRing: { position: 'absolute', width: 24, height: 24, borderRadius: radius.pill, backgroundColor: colors.gold },
  sealCaption: { color: colors.textDim, fontSize: type.small, marginTop: space.md },
  skip: { position: 'absolute', bottom: space.lg, right: space.lg, padding: space.sm },
  skipT: { color: colors.textFaint, fontSize: type.small, textDecorationLine: 'underline' },
}));
