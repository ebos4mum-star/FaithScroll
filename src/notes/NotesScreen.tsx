import { BottomSheet, Eyebrow, ScreenTitle, StateCard } from '../ui/kit';
import { Column } from '../feed/Publication';
import { shareText } from '../web/download';
import { pickBackupText } from '../web/pickFile';
import { openExternal } from '../web/openExternal';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import { capsuleClearance } from '../ui/FloatingTabBar';
import { getRepository } from '../db/open';
import type { Repository } from '../db/repository';
import { POSTS } from '../data/posts';
import { colors, lazyStyles, radius, serif, space, type } from '../theme';
import { BackupError, buildBackup, notesToMarkdown, parseBackup } from './backup';
import { NoteEditor } from './NoteEditor';
import { isPassageNote } from './snapshot';
import { safeExternalUrl } from '../community/guard';
import { useBibleNav } from '../scripture/nav';
import type { NoteFacets, NoteRecord } from './types';
import { BibleHero, LibraryFrame } from '../scripture/world/BibleWorld';

const when = (t: number) => new Date(t).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
const CATALOG_IDS = new Set(POSTS.map((p) => p.id));

type FacetKind = 'location' | 'scripture' | 'topic';

/** My Bible Notes: view, search, filter, edit, delete, return to post, export and restore. */
export function NotesScreen({ onOpenPost, refreshKey, onExperience }: { onOpenPost: (postId: string) => void; refreshKey: number; onExperience?: (reference: string) => void }) {
  const { openBible } = useBibleNav();
  // Without this, the "Backup & export" row at the very bottom of this screen (and the last note's own "Edit"
  // button) sat behind the floating tab bar capsule, whose real footprint (`capsuleClearance`) is taller than
  // the fixed bottom padding this screen used before.
  const insets = useContext(SafeAreaInsetsContext);
  const bottomClearance = capsuleClearance(insets?.bottom ?? 0, space.lg);
  const [repo, setRepo] = useState<Repository | null>(null);
  const [failed, setFailed] = useState(false);
  const [notes, setNotes] = useState<NoteRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [facets, setFacets] = useState<NoteFacets>({ scripture: [], locations: [], topics: [] });
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<{ kind: FacetKind; value: string } | null>(null);
  const [facetKind, setFacetKind] = useState<FacetKind>('location');
  const [editing, setEditing] = useState<string | null>(null);
  const [restoreOpen, setRestoreOpen] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [catalogIds, setCatalogIds] = useState(CATALOG_IDS);
  // Include downloaded catalog posts so a note on one can still open it (withdrawn posts keep their note and snapshot).
  useEffect(() => { repo?.loadPosts().then((ps) => setCatalogIds(new Set(ps.map((p) => p.id)))).catch(() => {}); }, [repo]);

  useEffect(() => {
    getRepository().then(setRepo).catch(() => setFailed(true));
  }, []);

  // Guards against a stale search winning a race: typing in the search box or tapping a facet chip fires a new
  // reload() on every change, with no debounce. Without this, a slower earlier query (e.g. a broad, unfiltered
  // search) resolving AFTER a faster later one (e.g. the next keystroke's narrower search) would overwrite the
  // list/facets/total with results that no longer match what is on screen. Only the most recently started
  // query is ever applied.
  const reloadSeq = useRef(0);
  const reload = useCallback(async () => {
    if (!repo) return;
    const mySeq = ++reloadSeq.current;
    const [list, f, all] = await Promise.all([
      repo.searchNotes({
        text,
        location: filter?.kind === 'location' ? filter.value : null,
        scripture: filter?.kind === 'scripture' ? filter.value : null,
        topic: filter?.kind === 'topic' ? filter.value : null,
      }),
      repo.getNoteFacets(),
      repo.exportNotes(),
    ]);
    if (reloadSeq.current !== mySeq) return;
    setNotes(list);
    setFacets(f);
    setTotal(all.length);
  }, [repo, text, filter]);
  useEffect(() => void reload(), [reload, refreshKey]);

  const chips = facetKind === 'location' ? facets.locations : facetKind === 'scripture' ? facets.scripture : facets.topics;

  const exportJson = async () => {
    if (!repo) return;
    await shareText('FaithScroll notes backup', buildBackup(await repo.exportNotes()), 'faithscroll-notes.json');
  };
  const exportText = async () => {
    if (!repo) return;
    await shareText('My Bible Notes', notesToMarkdown(await repo.exportNotes()), 'my-bible-notes.md');
  };
  const restore = async () => {
    if (!repo) return;
    try {
      const r = await repo.importNotes(parseBackup(restoreText));
      setMessage(`Restored: ${r.added} added, ${r.updated} updated, ${r.skipped} unchanged.`);
      setRestoreOpen(false);
      setRestoreText('');
      await reload();
    } catch (e) {
      setMessage(e instanceof BackupError ? e.message : 'Could not restore this backup.');
    }
  };

  if (failed) return <Centered text="Storage is unavailable on this device, so notes cannot be shown." />;
  if (!repo) return <Centered text="Opening your notes…" />;

  return (
    <View style={s.root}>
      <ScrollView contentContainerStyle={{ padding: space.lg, paddingBottom: bottomClearance }} keyboardShouldPersistTaps="handled">
       <Column>
        <View style={{ gap: space.md }}>
        <BibleHero pose={total > 0 ? 'nuzzle' : 'think'} />
        <ScreenTitle title="My Bible Notes" subtitle={`${total} note${total === 1 ? '' : 's'} · private to this device · no account or cloud`} />
        <TextInput value={text} onChangeText={setText} placeholder="Search notes, Scripture, places, topics…" placeholderTextColor={colors.textFaint} style={s.search} accessibilityLabel="Search notes" autoCapitalize="none" />

        <View style={s.tabs}>
          {(['location', 'scripture', 'topic'] as FacetKind[]).map((k) => (
            <Pressable key={k} onPress={() => setFacetKind(k)} style={[s.tab, facetKind === k && s.tabOn]} accessibilityRole="tab" accessibilityState={{ selected: facetKind === k }} aria-selected={facetKind === k}>
              <Text style={[s.tabText, facetKind === k && { color: colors.text }]}>{k === 'location' ? 'Location' : k === 'scripture' ? 'Scripture' : 'Topic'}</Text>
            </Pressable>
          ))}
          {filter && (
            <Pressable onPress={() => setFilter(null)} accessibilityRole="button"><Text style={s.clear}>Clear “{filter.value}”</Text></Pressable>
          )}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: space.sm }}>
          {chips.length === 0 && <Text style={s.sub}>Filters appear when you have notes.</Text>}
          {chips.map((c) => {
            const on = filter?.kind === facetKind && filter.value === c.value;
            return (
              <Pressable key={c.value} onPress={() => setFilter(on ? null : { kind: facetKind, value: c.value })} style={[s.chip, on && s.chipOn]} accessibilityRole="button" accessibilityState={{ selected: on }}>
                <Text style={[s.chipText, on && { color: colors.onGold }]}>{c.value} · {c.count}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {message && <Text style={s.msg}>{message}</Text>}
        {notes.length === 0 && (
          total === 0 ? (
            <StateCard icon="note" title="A place for your thoughts." text="Capture what God's Word means to you." action={{ label: 'Read the Bible', onPress: () => openBible() }} />
          ) : (
            <StateCard icon="note" title="No notes match" text="Try a different search or clear the filter." />
          )
        )}

        {notes.map((n) => {
          const inCatalog = catalogIds.has(n.postId);
          return editing === n.uid ? (
            <NoteEditor
              key={n.uid}
              initialBody={n.body}
              initialTopics={n.topics}
              savedWith={`${n.postTitle} · ${n.biblicalLocation ?? 'no location'} · created ${when(n.createdAt)}`}
              saveLabel="Save changes"
              onSave={async (body, topics) => {
                await repo.updateNote(n.uid, { body, topics });
                setEditing(null);
                await reload();
              }}
              onCancel={() => setEditing(null)}
              onDelete={async () => {
                await repo.deleteNote(n.uid);
                setEditing(null);
                await reload();
              }}
            />
          ) : (
            <LibraryFrame key={n.uid} color={isPassageNote(n) ? colors.gold : colors.olive} style={s.card}>
              <Eyebrow>{isPassageNote(n) ? 'Bible passage' : 'Story note'}</Eyebrow>
              <Text style={s.body}>{n.body}</Text>
              <Text style={s.title}>{n.postTitle}</Text>
              <Text style={s.meta}>
                {[n.biblicalLocation && n.biblicalLocation, n.scripture.length ? n.scripture.join(', ') : null, n.topics.length ? `# ${n.topics.join(', ')}` : null].filter(Boolean).join('\n')}
              </Text>
              <Text style={s.meta}>{isPassageNote(n) ? 'Bible passage note' : `${n.creatorName} · ${n.mediaProvider}`} · written {when(n.createdAt)}{n.updatedAt !== n.createdAt ? ` · edited ${when(n.updatedAt)}` : ''}</Text>
              {!inCatalog && !isPassageNote(n) && <Text style={s.warn}>This post is no longer in the app. Your note and its references are kept.</Text>}
              <View style={s.row}>
                {inCatalog ? <Btn label="Go to post" onPress={() => onOpenPost(n.postId)} /> : null}
                {isPassageNote(n) ? (onExperience ? <Btn label="Experience this Scripture" onPress={() => onExperience(n.scripture[0] ?? n.postTitle)} /> : null) : <Btn label="Open original ↗" onPress={() => { const u = safeExternalUrl(n.mediaUrl); if (u) openExternal(u); }} />}
                <Btn label="Edit" onPress={() => setEditing(n.uid)} />
              </View>
            </LibraryFrame>
          );
        })}

        <Text style={s.h2}>Backup & export</Text>
        <Text style={s.sub}>Exports are saved as a file you choose where to keep (share sheet on phones, download in a browser). Nothing is uploaded by FaithScroll.</Text>
        <View style={s.row}>
          <Btn label="Backup (JSON)" onPress={exportJson} />
          <Btn label="Export (readable)" onPress={exportText} />
          <Btn label="Restore…" onPress={() => { setMessage(null); setRestoreOpen(true); }} />
        </View>
        </View>
       </Column>
      </ScrollView>

      <BottomSheet visible={restoreOpen} onClose={() => setRestoreOpen(false)} title="Restore from backup" subtitle="Paste a FaithScroll JSON backup. Notes are merged by their unique id; the most recently edited copy wins, and nothing is duplicated.">
        <View style={{ paddingHorizontal: space.xl, gap: space.sm, paddingTop: space.sm }}>
          <TextInput value={restoreText} onChangeText={setRestoreText} multiline placeholder='{"format":"faithscroll-notes", …}' placeholderTextColor={colors.textFaint} style={[s.search, { minHeight: 140 }]} autoCapitalize="none" autoCorrect={false} textAlignVertical="top" accessibilityLabel="Backup text" />
          {message && <Text style={s.msg}>{message}</Text>}
          <View style={s.row}>
            <Btn label="Choose backup file…" onPress={() => { pickBackupText().then((t) => { if (t !== null) setRestoreText(t); }).catch((e: Error) => setMessage(e.message)); }} />
            <Btn label="Restore" primary onPress={restore} />
            <Btn label="Cancel" onPress={() => setRestoreOpen(false)} />
          </View>
        </View>
      </BottomSheet>
    </View>
  );
}

const Btn = ({ label, onPress, primary }: { label: string; onPress: () => void; primary?: boolean }) => (
  <Pressable onPress={onPress} style={[s.btn, primary && { backgroundColor: colors.gold }]} accessibilityRole="button"><Text style={[s.btnText, primary && { color: colors.onGold }]}>{label}</Text></Pressable>
);
const Centered = ({ text }: { text: string }) => (
  <View style={[s.root, { alignItems: 'center', justifyContent: 'center', padding: space.xl }]}><Text style={s.sub}>{text}</Text></View>
);

const s = lazyStyles(() => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  h2: { color: colors.gold, fontSize: type.caption, fontWeight: '700', letterSpacing: 1.6, textTransform: 'uppercase', marginTop: space.lg },
  sub: { color: colors.textDim, fontSize: type.small, lineHeight: 19 },
  search: { backgroundColor: colors.surface, color: colors.text, borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, paddingHorizontal: space.lg, minHeight: 48, fontSize: type.body },
  tabs: { flexDirection: 'row', gap: space.lg, alignItems: 'center', flexWrap: 'wrap', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  tab: { minHeight: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabOn: { borderBottomColor: colors.gold },
  tabText: { color: colors.textDim, fontWeight: '600', fontSize: type.body },
  clear: { color: colors.gold, fontSize: type.small, fontWeight: '600' },
  chip: { paddingHorizontal: space.md, minHeight: 36, justifyContent: 'center', borderRadius: radius.pill, backgroundColor: colors.surfaceHi },
  chipOn: { backgroundColor: colors.gold },
  chipText: { color: colors.text, fontSize: type.small, fontWeight: '600' },
  msg: { color: colors.olive, fontSize: type.small, fontWeight: '600' },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.lg, gap: space.xs },
  body: { color: colors.text, fontFamily: serif, fontSize: type.bodyLg, lineHeight: 25 },
  title: { color: colors.text, fontSize: type.small, fontWeight: '700', marginTop: space.xs },
  meta: { color: colors.textDim, fontSize: type.caption, lineHeight: 17 },
  warn: { color: colors.danger, fontSize: type.caption },
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap', marginTop: space.xs },
  btn: { backgroundColor: colors.surfaceHi, borderRadius: radius.pill, paddingHorizontal: space.lg, minHeight: 44, justifyContent: 'center' },
  btnText: { color: colors.text, fontSize: type.small, fontWeight: '700' },
}));
