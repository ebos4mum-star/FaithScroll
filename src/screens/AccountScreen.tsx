import React, { useEffect, useState } from 'react';
import { Platform, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { clearAuthStorage, getKeepSignedIn, setKeepSignedIn } from '../community/webSession';
import { Alert } from '../ui/alert';
import { useCommunity } from '../community/context';
import { checkHandle } from '../community/guard';
import { Banner, Button, Card, Empty, Eyebrow, Pill, Section } from '../ui/kit';
import { GuidelinesGate } from './GuidelinesScreen';
import { colors, lazyStyles, serif, space, type, radius } from '../theme';

const msg = (e: unknown) => String((e as Error)?.message ?? e);

/** Optional account. Guests never need this: notes, saved items, history and the private prayer list stay on the device. */
export function AccountScreen() {
  const { community, session, profile, refresh, notice } = useCommunity();
  const web = Platform.OS === 'web';
  const [keep, setKeep] = useState(() => web && getKeepSignedIn());
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [handle, setHandle] = useState('');
  const [display, setDisplay] = useState('');
  const [bio, setBio] = useState('');
  const [info, setInfo] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<string[]>([]);

  useEffect(() => { if (profile) { setHandle(profile.handle); setDisplay(profile.displayName); setBio(profile.bio); } }, [profile]);
  useEffect(() => {
    if (!session) return;
    community.listBlocked().then(setBlocked).catch(() => {});
  }, [community, session]);

  const run = async (fn: () => Promise<unknown>, done?: string) => { try { setErr(null); setInfo(null); await fn(); if (done) setInfo(done); } catch (e) { setErr(msg(e)); } };

  if (community.status === 'unconfigured') {
    return (
      <View>
        <Eyebrow>Optional</Eyebrow>
        <Text style={st.hero}>Accounts are not switched on yet</Text>
        <Text style={st.lead}>You do not need an account to use FaithScroll. When the community service is activated, you will be able to create an optional account to post prayer requests, respond to others, like and comment. Everything private stays on your phone either way.</Text>
      </View>
    );
  }

  if (!session) {
    return (
      <View>
        <Eyebrow>Optional</Eyebrow>
        <Text style={st.hero}>Join the prayer community</Text>
        <Text style={st.lead}>An account is only for community features: the Prayer Wall, public likes and comments, and following. Sign in with an email code, no password. Your notes, reflections, history and private prayers are never uploaded.</Text>
        {notice && <Banner title="Signed out" text={notice} />}
        {web && <KeepSwitch keep={keep} onChange={(v) => { setKeepSignedIn(v); setKeep(v); }} />}
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email address" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Email address" />
        {!sent ? (
          <Button label="Email me a sign-in code" onPress={() => void run(async () => { await community.sendEmailCode(email.trim()); setSent(true); }, 'Code sent. Check your email.')} />
        ) : (
          <View>
            <TextInput value={code} onChangeText={setCode} autoCapitalize="none" keyboardType="number-pad" placeholder="Code from the email" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Sign-in code" />
            <Button label="Sign in" onPress={() => void run(async () => { await community.verifyEmailCode(email.trim(), code.trim()); await refresh(); })} />
          </View>
        )}
        {info && <Text style={st.ok}>{info}</Text>}
        {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
      </View>
    );
  }

  return (
    <View>
      <Eyebrow>Signed in</Eyebrow>
      <Text style={st.hero}>{profile?.displayName || 'Your account'}</Text>
      <Text style={st.lead}>{session.email ?? 'Signed in with an email code'}</Text>
      <Section title="Public profile">
        <Text style={st.fine}>Your handle and display name are what other people see. Anonymous prayer requests hide them.</Text>
        <TextInput value={handle} onChangeText={setHandle} autoCapitalize="none" placeholder="handle (letters, numbers, _)" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Handle" />
        <TextInput value={display} onChangeText={setDisplay} maxLength={40} placeholder="Display name" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Display name" />
        <TextInput value={bio} onChangeText={setBio} maxLength={160} multiline placeholder="A short bio (optional)" placeholderTextColor={colors.textFaint} style={st.input} accessibilityLabel="Bio" />
        <Button label="Save profile" onPress={() => { const p = checkHandle(handle); if (p) { setErr(p); return; } void run(async () => { await community.saveProfile({ handle, displayName: display, bio }); await refresh(); }, 'Profile saved.'); }} />
      </Section>
      <Section title="Blocked people">
        {blocked.length === 0 ? <Empty text="You have not blocked anyone." /> : blocked.map((id) => (
          <Card key={id}><Text style={st.lead}>A blocked member</Text><Pill label="Unblock" onPress={() => void run(async () => { await community.unblock(id); setBlocked((b) => b.filter((x) => x !== id)); })} /></Card>
        ))}
      </Section>
      <Section title="Account">
        {web && <KeepSwitch keep={keep} onChange={(v) => { setKeepSignedIn(v); setKeep(v); }} />}
        <Button label="Sign out" kind="ghost" onPress={() => void run(async () => { await community.signOut(); if (web) clearAuthStorage(); await refresh(); })} />
        <Button label="Delete my account" kind="danger" onPress={() => Alert.alert('Delete your account?', 'This permanently removes your profile, public requests, responses, comments, likes and follows from the community. Things stored only on this device are not affected.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Delete account', style: 'destructive', onPress: () => void run(async () => { await community.deleteAccount(); if (web) clearAuthStorage(); await refresh(); }, 'Your account was deleted.') },
        ])} />
      </Section>
      {info && <Text style={st.ok}>{info}</Text>}
      {err && <Text style={st.err} accessibilityRole="alert">{err}</Text>}
    </View>
  );
}

/** Browser only: by default the sign-in ends when the tab closes. Persisting it is a choice for your own device. */
function KeepSwitch({ keep, onChange }: { keep: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={{ marginVertical: space.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
        <Switch value={keep} onValueChange={onChange} accessibilityLabel="Keep me signed in on this browser" />
        <Text style={st.lead}>Keep me signed in on this browser</Text>
      </View>
      <Text style={st.fine}>{keep ? 'Stays signed in for up to 30 days on this browser. Turn this off on shared or public computers.' : 'Off: you are signed out when you close this tab, or after 30 minutes without activity. Recommended on shared computers.'}</Text>
    </View>
  );
}

const st = lazyStyles(() => StyleSheet.create({
  lead: { color: colors.textDim, fontSize: type.body, lineHeight: 21, marginVertical: space.xs },
  hero: { color: colors.text, fontFamily: serif, fontSize: type.title, marginTop: space.xs },
  fine: { color: colors.textDim, fontSize: type.small, lineHeight: 19, marginBottom: space.xs },
  input: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, paddingHorizontal: space.lg, paddingVertical: space.md, minHeight: 52, marginVertical: space.xs, fontSize: type.bodyLg },
  ok: { color: colors.olive, fontWeight: '600', marginVertical: space.xs, fontSize: type.small },
  err: { color: colors.danger, marginVertical: space.xs },
}));
