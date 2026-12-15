import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, Share, StyleSheet, Text, View } from 'react-native';
import type { Post } from '../types';
import { getRepository } from '../db/open';
import type { Repository, UserState } from '../db/repository';
import { POSTS } from '../data/posts';
import { colors } from '../theme';
import { DEFAULT_WINDOW, shouldMount } from '../media/windowing';
import { record } from '../diagnostics';
import { PostPage } from './PostPage';
import { CommentSheet, InfoSheet, type SheetKind } from './Sheets';

interface ViewToken {
  index?: number | null;
  isViewable: boolean;
}

const VIEWABILITY = { itemVisiblePercentThreshold: 60 }; // YouTube policy: autoplay only when >50% visible

export function FeedScreen({ muted, onMutedChange }: { muted: boolean; onMutedChange: (m: boolean) => void }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [states, setStates] = useState<Record<string, UserState>>({});
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [activeIndex, setActiveIndex] = useState(0);
  const [appActive, setAppActive] = useState(true);
  const [sheet, setSheet] = useState<{ post: Post; kind: SheetKind } | null>(null);
  const [commentPost, setCommentPost] = useState<Post | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  const repo = useRef<Repository | null>(null);

  useEffect(() => {
    let alive = true;
    getRepository()
      .then(async (r) => {
        repo.current = r;
        const [p, st] = await Promise.all([r.loadPosts(), r.getUserStates()]);
        if (alive) {
          setPosts(p);
          setStates(st);
        }
      })
      .catch((e) => {
        // Fall back to the in-memory catalog so playback testing never depends on SQLite.
        setDbError(String(e?.message ?? e));
        if (alive) setPosts(POSTS);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Pause everything when the app leaves the foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);

  const onViewable = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    const first = viewableItems.find((v) => v.isViewable && v.index != null);
    if (first?.index != null) setActiveIndex(first.index);
  }).current;

  const patchState = useCallback(async (post: Post, patch: Partial<UserState>) => {
    setStates((s) => ({ ...s, [post.id]: { ...{ liked: false, saved: false }, ...s[post.id], ...patch } }));
    await repo.current?.setUserState(post.id, patch).catch(() => {});
  }, []);

  const share = (post: Post) => Share.share({ message: `${post.title}\n${post.media.url}`, url: post.media.url }).catch(() => {});

  const sheetOpen = !!sheet || !!commentPost;

  return (
    <View style={styles.root} onLayout={(e) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {size.h > 0 && posts.length > 0 ? (
        <FlatList
          data={posts}
          keyExtractor={(p) => p.id}
          pagingEnabled
          snapToInterval={size.h}
          snapToAlignment="start"
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          getItemLayout={(_, i) => ({ length: size.h, offset: size.h * i, index: i })}
          onViewableItemsChanged={onViewable}
          viewabilityConfig={VIEWABILITY}
          windowSize={3}
          maxToRenderPerBatch={2}
          initialNumToRender={1}
          removeClippedSubviews
          extraData={{ activeIndex, muted, appActive, sheetOpen, states }}
          renderItem={({ item, index }) => (
            <PostPage
              post={item}
              width={size.w}
              height={size.h}
              mounted={shouldMount(index, activeIndex, DEFAULT_WINDOW)}
              active={index === activeIndex && appActive && !sheetOpen}
              muted={muted}
              liked={!!states[item.id]?.liked}
              saved={!!states[item.id]?.saved}
              onMutedChange={onMutedChange}
              onLike={() => patchState(item, { liked: !states[item.id]?.liked })}
              onSave={() => patchState(item, { saved: !states[item.id]?.saved })}
              onComment={() => setCommentPost(item)}
              onShare={() => share(item)}
              onOpenSheet={(kind) => setSheet({ post: item, kind })}
              onMetric={record}
            />
          )}
        />
      ) : (
        <View style={styles.center}>
          <ActivityIndicator color={colors.gold} />
        </View>
      )}
      {dbError && <Text style={styles.dbErr}>SQLite unavailable ({dbError}); using in-memory catalog.</Text>}
      <InfoSheet post={sheet?.post ?? null} kind={sheet?.kind ?? 'heritage'} onClose={() => setSheet(null)} onKind={(kind) => setSheet((s) => (s ? { ...s, kind } : s))} />
      <CommentSheet post={commentPost} repo={repo.current} onClose={() => setCommentPost(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dbErr: { position: 'absolute', bottom: 4, left: 8, right: 8, color: colors.danger, fontSize: 10 },
});
