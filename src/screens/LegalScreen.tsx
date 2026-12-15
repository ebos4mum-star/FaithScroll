import { openExternal } from '../web/openExternal';
import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text } from 'react-native';
import { contactConfig, LEGAL_APPROVED, LEGAL_DOCS, LEGAL_DRAFT_NOTICE, type LegalDoc } from '../legal/content';
import { Banner, Card } from '../ui/kit';
import { colors, lazyStyles, space, type } from '../theme';
import { clearEmbedConsent } from '../media/embedConsent';
import { wipeBrowserData } from '../web/wipe';
import { Alert } from '../ui/alert';

/** Renders one legal/safety document. Shows an unmistakable draft banner until the owner marks the text approved. */
export function LegalScreen({ doc }: { doc: LegalDoc['id'] }) {
  const [reset, setReset] = React.useState(false);
  const d = LEGAL_DOCS[doc];
  const c = contactConfig();
  const url = doc === 'privacy' ? c.privacyUrl : doc === 'terms' ? c.termsUrl : doc === 'contact' ? c.appealsUrl : null;
  return (
    <>
      {!LEGAL_APPROVED && <Banner title="Draft text" text={LEGAL_DRAFT_NOTICE} />}
      {d.sections.map((s) => <Card key={s.title}><Text style={st.h} accessibilityRole="header">{s.title}</Text><Text style={st.p}>{s.text}</Text></Card>)}
      {doc === 'contact' && (c.email
        ? <Pressable accessibilityRole="link" accessibilityLabel={`Email ${c.email}`} onPress={() => void Linking.openURL(`mailto:${c.email}`).catch(() => {})}><Card><Text style={st.link}>{c.email}</Text></Card></Pressable>
        : <Card><Text style={st.p}>No contact address is configured in this build yet. [OWNER: set EXPO_PUBLIC_SUPPORT_EMAIL.]</Text></Card>)}
      {doc === 'privacy' && Platform.OS === 'web' && (
        <Pressable accessibilityRole="button" accessibilityLabel="Forget my video choices" onPress={() => { clearEmbedConsent(); setReset(true); }}><Card><Text style={st.link}>{reset ? 'Done. Videos will ask before loading again.' : 'Forget my video choices (ask before loading again)'}</Text></Card></Pressable>
      )}
      {doc === 'privacy' && Platform.OS === 'web' && (
        <Pressable accessibilityRole="button" accessibilityLabel="Clear FaithScroll data from this browser" onPress={() => Alert.alert('Clear all FaithScroll data from this browser?', 'This signs you out here and permanently deletes the notes, reflections, saved items, history and settings stored in this browser. Your community account is not deleted. Export a backup first if you want to keep your notes.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear data', style: 'destructive', onPress: () => void wipeBrowserData().then(() => { if (typeof location !== 'undefined') location.assign('/'); }) }])}><Card><Text style={[st.link, { color: colors.danger }]}>Clear FaithScroll data from this browser (shared computers)</Text></Card></Pressable>
      )}
      {url && <Pressable accessibilityRole="link" accessibilityLabel={`Open the full ${d.title} page`} onPress={() => openExternal(url)}><Card><Text style={st.link}>Read the full {d.title.toLowerCase()} online</Text></Card></Pressable>}
    </>
  );
}
const st = lazyStyles(() => StyleSheet.create({
  h: { color: colors.text, fontWeight: '700', fontSize: type.bodyLg, marginBottom: space.xs },
  p: { color: colors.textDim, fontSize: type.small, lineHeight: 19 },
  link: { color: colors.gold, fontSize: type.body, fontWeight: '600' },
}));
