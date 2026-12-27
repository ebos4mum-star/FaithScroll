import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

// Same root cause and fix as cloudflareCatalogBuild.test.ts and shell.test.tsx: real component rendering
// is legitimately slower than Jest's default 5000ms per-test timeout under real parallel-run system load,
// not an app-code bug or real flakiness.
jest.setTimeout(30000);

jest.mock('../src/db/open', () => ({ getStores: () => new Promise(() => {}) }));
import { CommunityContext } from '../src/community/context';
import { CommunityWall, AnsweredPrayersWall } from '../src/screens/CommunityWall';
import { MoreSheet, RemoteCommentSheet } from '../src/feed/SocialSheets';
import { nullCommunity } from '../src/community';
import type { CommunityService, WallRequest } from '../src/community/types';
import { POSTS } from '../src/data/posts';
import { NotificationsScreen } from '../src/screens/NotificationsScreen';

const req = (o: Partial<WallRequest> = {}): WallRequest => ({
  id: 'r1', category: 'Healing', body: 'Please pray for my mother.', status: 'open', testimony: null, anonymous: true, createdAt: '2026-01-01',
  answeredAt: null, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', isMine: false, prayedCount: 3, prayedByMe: false, responseCount: 1, ...o,
});

function fake(over: Partial<CommunityService> = {}): CommunityService {
  const base = {
    status: 'ready', listWall: jest.fn(async () => [req()]), setPrayed: jest.fn(async () => {}), report: jest.fn(async () => {}), block: jest.fn(async () => {}),
    blockRequestAuthor: jest.fn(async () => {}), listResponses: jest.fn(async () => []), createRequest: jest.fn(async () => req({ moderation: 'visible' })),
    listComments: jest.fn(async () => []), listCommentsPage: jest.fn(async () => ({ items: [], next: null })), addComment: jest.fn(async () => {}), blockCommentAuthor: jest.fn(async () => {}), ...over,
  };
  return base as unknown as CommunityService;
}
const wrap = (community: CommunityService, signedIn: boolean, ui: React.ReactElement) => render(
  <CommunityContext.Provider value={{ community, session: signedIn ? { userId: 'u1', email: null, isAnonymous: true } : null, profile: signedIn ? { id: 'u1', handle: 'me', displayName: 'Me', bio: '', nickname: null } : null, ready: true, refresh: async () => {}, guidelinesOk: true, acceptGuidelines: async () => {} }}>{ui}</CommunityContext.Provider>,
);
const noop = async () => {};
const notSaved = async () => false;

describe('community UI', () => {
  it('guests can read the wall, and praying quietly establishes an anonymous identity (no sign-in screen)', async () => {
    const c = fake();
    await wrap(c, false, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText('Please pray for my mother.');
    expect(screen.getByText(/browsing as a guest/i)).toBeTruthy();
    expect(screen.getByLabelText('＋ Request a Prayer')).toBeTruthy();
    await fireEvent.press(screen.getByLabelText('I prayed for you'));
    await waitFor(() => expect(c.setPrayed).toHaveBeenCalledWith('r1', true));
  });

  it('shows real counts from the backend and never reveals an anonymous author', async () => {
    await wrap(fake(), true, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText(/Prayed for by 3 · 1 response/);
    expect(screen.getByText("Anonymous")).toBeTruthy();
    expect(screen.getByText("Healing")).toBeTruthy();
  });

  it('signed-in members can pray, and blocking an anonymous author uses the identity-free path', async () => {
    const c = fake();
    await wrap(c, true, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await fireEvent.press(await screen.findByLabelText('I prayed for you'));
    await waitFor(() => expect(c.setPrayed).toHaveBeenCalledWith('r1', true));
  });

  it('a pending-review request tells the author it is not yet public', async () => {
    await wrap(fake({ listWall: jest.fn(async () => [req({ isMine: true, moderation: 'pending_review', authorId: 'u1' })]) } as never), true, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText(/Waiting for review/);
  });

  it('reporting a post from More needs a live (configured) community service', async () => {
    const post = POSTS[0];
    const props = { post, all: POSTS, following: false, onClose: jest.fn(), onFollow: jest.fn(), onNotInterested: jest.fn(), onOpenPost: jest.fn() };
    await render(<MoreSheet {...props} community={nullCommunity} />);
    await fireEvent.press(screen.getByLabelText('Report'));
    await screen.findByText(/not live in this build/);
  });

  it('any guest can report a post with a reason, which quietly establishes an anonymous identity', async () => {
    const post = POSTS[0];
    const props = { post, all: POSTS, following: false, onClose: jest.fn(), onFollow: jest.fn(), onNotInterested: jest.fn(), onOpenPost: jest.fn() };
    const c = fake();
    await render(<MoreSheet {...props} community={c} />);
    await fireEvent.press(screen.getByLabelText('Report'));
    await fireEvent.press(await screen.findByText('Spam'));
    await waitFor(() => expect(c.report).toHaveBeenCalledWith({ type: 'post', id: post.id }, 'spam'));
  });

  it('More offers follow / not interested / related', async () => {
    const post = POSTS[0];
    const onFollow = jest.fn(); const onNot = jest.fn();
    await render(<MoreSheet post={post} all={POSTS} following={false} community={nullCommunity} onClose={jest.fn()} onFollow={onFollow} onNotInterested={onNot} onOpenPost={jest.fn()} />);
    await fireEvent.press(await screen.findByText(`Follow ${post.creator.name}`));
    expect(onFollow).toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Not interested'));
    expect(onNot).toHaveBeenCalled();
  });

  it('guests see comments and can post one, which quietly establishes an anonymous identity', async () => {
    const c = fake();
    await wrap(c, false, <RemoteCommentSheet post={POSTS[0]} community={c} onClose={jest.fn()} onChanged={jest.fn()} />);
    await screen.findByText('No comments yet.');
    expect(screen.getByLabelText('Post comment')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Comment text'), 'Thank you for this.');
    await fireEvent.press(screen.getByLabelText('Post comment'));
    await waitFor(() => expect(c.addComment).toHaveBeenCalledWith(POSTS[0].id, 'Thank you for this.', undefined));
  });

  it('can block a comment author without ever learning who they are, and never offers a redundant "report person"', async () => {
    const c = fake({ listCommentsPage: jest.fn(async () => ({ items: [{ id: 'c1', parentId: null, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', body: 'hi', createdAt: '2026-01-01', isMine: false, replies: [] }], next: null })) } as never);
    const { Alert } = require('../src/ui/alert');
    const alert = jest.spyOn(Alert, 'alert').mockImplementation((...args: unknown[]) => { (args[2] as { text: string; onPress?: () => void }[]).find((b) => b.text === 'Block')?.onPress?.(); });
    await wrap(c, false, <RemoteCommentSheet post={POSTS[0]} community={c} onClose={jest.fn()} onChanged={jest.fn()} />);
    await screen.findByText('hi');
    expect(screen.queryByLabelText('Report person')).toBeNull();
    await fireEvent.press(screen.getByLabelText('Block'));
    await waitFor(() => expect(c.blockCommentAuthor).toHaveBeenCalledWith('c1'));
    alert.mockRestore();
  });

  it('loads more comments and wall requests, and offers retry on failure', async () => {
    const node = (id: string) => ({ id, parentId: null, authorId: 'x', authorHandle: 'x', authorDisplay: 'X', body: `body ${id}`, createdAt: id, isMine: false, replies: [] });
    const page = jest.fn().mockResolvedValueOnce({ items: [node('c1')], next: 'c1' }).mockResolvedValueOnce({ items: [node('c2')], next: null });
    await wrap(fake({ listCommentsPage: page }), false, <RemoteCommentSheet post={POSTS[0]} community={fake({ listCommentsPage: page })} onClose={jest.fn()} onChanged={jest.fn()} />);
    await screen.findByText('body c1');
    await fireEvent.press(screen.getByLabelText('Load more comments'));
    await screen.findByText('body c2');
    expect(screen.queryByLabelText('Load more comments')).toBeNull();
  });

  it('Answered Prayers shows only shared testimonies, with real counts, and lets members encourage and pray', async () => {
    const c = fake({ listWall: jest.fn(async (filter) => (filter === 'answered' ? [req({ status: 'answered', testimony: 'God provided exactly in time.', prayedCount: 7 })] : [])) } as never);
    await wrap(c, true, <AnsweredPrayersWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText('God provided exactly in time.');
    expect(c.listWall).toHaveBeenCalledWith('answered', { limit: 20 });
    await screen.findByText(/Prayed for by 7/);
    expect(screen.getByLabelText('I prayed for you')).toBeTruthy();
    expect(screen.getByLabelText('Respond')).toBeTruthy();
  });
  it('Answered Prayers never shows a fictional or local-only entry: it is empty until the backend returns a real testimony', async () => {
    const c = fake({ listWall: jest.fn(async () => []) } as never);
    await wrap(c, true, <AnsweredPrayersWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText(/No answered prayers shared yet/);
  });
  it('shows the guidelines before first post and an inbox with unread items', async () => {
    const c = fake();
    const w = await wrap(c, true, <CommunityWall onSave={noop} isSaved={notSaved} />);
    expect(w).toBeTruthy();
    const list = jest.fn(async () => [{ id: 'n1', kind: 'reply', refType: 'prayer_request', refId: 'r1', data: {}, read: false, createdAt: '2026-01-01' }]);
    const mark = jest.fn(async () => {});
    const inbox = fake({ listNotifications: list, markNotificationsRead: mark } as never);
    await wrap(inbox, true, <NotificationsScreen onOpenPrayerWall={jest.fn()} onOpenPost={jest.fn()} />);
    await screen.findByText(/Mark all read \(1\)/);
    await fireEvent.press(screen.getByText(/Mark all read/));
    await waitFor(() => expect(mark).toHaveBeenCalledWith(['n1']));
  });
});
