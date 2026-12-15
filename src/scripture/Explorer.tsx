import React, { useMemo } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import { browseScripture, experienceFor, groupByChapter, type Connection } from './index';
import { externalChapterUrl, formatRef, type Passage } from './ref';
import { safeExternalUrl } from '../community/guard';
import { BASIS_LABEL, colors, lazyStyles, serif } from '../theme';
import { Button, Card, Empty, Pill } from '../ui/kit';

const FORMAT = { video: 'Video', short: 'Short', reel: 'Reel', photo: 'Photo', carousel: 'Slideshow' } as const;

/**
 * "Experience this Scripture": everything in the catalog connected to a passage, with DIRECT and THEMATIC connections kept visibly apart.
 * No Bible text is shown here; only the explanations, prayers and reflections already attached to catalog posts.
 */
export function ScriptureExplorer({ passage, posts, onOpenPost, onPassage, onNote, onBack }: {
  passage: Passage; posts: Post[]; onOpenPost: (id: string) => void; onPassage?: (p: Passage) => void; onNote?: (p: Passage) => void; onBack?: () => void;
}) {
  const exp = useMemo(() => experienceFor(posts, passage), [posts, passage]);
  const chapters = useMemo(() => (passage.chapter === undefined ? browseScripture(posts).find((b) => b.book === passage.book)?.chapters ?? [] : []), [posts, passage]);
  const link = safeExternalUrl(externalChapterUrl(passage));
  const empty = exp.direct.length === 0 && exp.thematic.length === 0;
  return (
    <View>
      {onBack && <Pill label="‹ Back" onPress={onBack} a11y="Back from Scripture" />}
      <Text style={st.title} accessibilityRole="header">{exp.label}</Text>
      <View style={st.row}>
        {onNote && <Pill icon="note" label="Write a note on this passage" onPress={() => onNote(passage)} />}
        {link && <Pill icon="external" label="Read the full chapter (external site)" onPress={() => void Linking.openURL(link).catch(() => {})} />}
      </View>
      <Text style={st.fine}>FaithScroll does not contain the Bible text. The link opens a third-party website in your browser.</Text>

      {chapters.length > 0 && (
        <View>
          <Text style={st.h2}>Chapters with connected media</Text>
          <View style={st.row}>{chapters.map((c) => <Pill key={c.chapter} label={`${c.chapter} (${c.posts})`} a11y={`${passage.book} chapter ${c.chapter}`} onPress={() => onPassage?.({ book: passage.book, chapter: c.chapter })} />)}</View>
        </View>
      )}

      {empty && <Empty text={`Nothing in the catalog is connected to ${exp.label} yet. You can still write a note on it, read it through the link above, or explore related people and places in Discover.`} />}

      {exp.direct.length > 0 && (
        <View>
          <Text style={st.h2}>Direct connections</Text>
          <Text style={st.fine}>These posts are about this passage: its Scripture list includes it.</Text>
          {groupByChapter(exp.direct).map((g) => (
            <View key={g.key}>
              <Text style={st.group}>{g.key}</Text>
              {g.connections.map((c) => <Row key={c.post.id} c={c} onOpen={() => onOpenPost(c.post.id)} onPassage={onPassage} />)}
            </View>
          ))}
        </View>
      )}

      {exp.thematic.length > 0 && (
        <View>
          <Text style={st.h2}>Thematic connections</Text>
          <Text style={st.fine}>Related by person, event or theme. These are not passages of the post itself.</Text>
          {exp.thematic.map((c) => <Row key={c.post.id} c={c} onOpen={() => onOpenPost(c.post.id)} onPassage={onPassage} />)}
        </View>
      )}

      {exp.background.length > 0 && (
        <View>
          <Text style={st.h2}>Background, prayer and reflection</Text>
          {exp.background.map((b) => (
            <Card key={b.packId}>
              <Text style={st.group}>{b.name}</Text>
              {b.claims.map((c, i) => (
                <View key={i} style={{ marginTop: 6 }}>
                  <Text style={[st.badge, { color: colors[c.basis], borderColor: colors[c.basis] }]}>{BASIS_LABEL[c.basis]}</Text>
                  <Text style={st.body}>{c.text}</Text>
                </View>
              ))}
              <Text style={[st.body, st.prayer]}>{b.prayer}</Text>
              {b.question ? <Text style={[st.body, { fontStyle: 'italic' }]}>Reflect: {b.question}</Text> : null}
              <Button label="Open in Home" kind="ghost" onPress={() => onOpenPost(b.postId)} />
            </Card>
          ))}
        </View>
      )}
    </View>
  );
}

function Row({ c, onOpen, onPassage }: { c: Connection; onOpen: () => void; onPassage?: (p: Passage) => void }) {
  return (
    <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Open ${c.post.title}`}>
      <Card style={{ paddingVertical: 12 }}>
        <Text style={st.tag}>{c.relation === 'direct' ? 'DIRECT' : 'THEMATIC'} · {FORMAT[c.post.media.format]} · {c.post.sourcePlatform}</Text>
        <Text style={st.rowTitle}>{c.post.title}</Text>
        <Text style={st.fine}>{c.reason}</Text>
        <Text style={st.fine}>by {c.post.creator.name}</Text>
      </Card>
    </Pressable>
  );
}
export { formatRef };

const st = lazyStyles(() => StyleSheet.create({
  title: { color: colors.text, fontFamily: serif, fontSize: 26, fontWeight: '700', marginVertical: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap' },
  h2: { color: colors.gold, fontSize: 12, fontWeight: '800', letterSpacing: 1.2, textTransform: 'uppercase', marginTop: 20, marginBottom: 6 },
  group: { color: colors.text, fontFamily: serif, fontSize: 18, fontWeight: '700', marginTop: 8, marginBottom: 4 },
  fine: { color: colors.textDim, fontSize: 12, lineHeight: 18, marginVertical: 3 },
  body: { color: colors.text, fontSize: 14, lineHeight: 21, marginTop: 4 },
  prayer: { fontFamily: serif, fontStyle: 'italic', marginTop: 12 },
  badge: { alignSelf: 'flex-start', fontSize: 10, fontWeight: '700', letterSpacing: 0.6, textTransform: 'uppercase', borderWidth: 1, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  tag: { color: colors.dawn, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 },
  rowTitle: { color: colors.text, fontSize: 15, fontWeight: '700', marginTop: 3 },
}));
