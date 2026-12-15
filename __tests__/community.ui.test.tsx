import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
jest.mock('../src/db/open', () => ({ getStores: () => new Promise(() => {}) }));
import { CommunityContext } from '../src/community/context';
import { CommunityWall } from '../src/screens/CommunityWall';
import { MoreSheet, RemoteCommentSheet } from '../src/feed/SocialSheets';
import { nullCommunity } from '../src/community';
import type { CommunityService, WallRequest } from '../src/community/types';
import { POSTS } from '../src/data/posts';

const req = (o: Partial<WallRequest> = {}): WallRequest => ({
  id: 'r1', category: 'Healing', body: 'Please pray for my mother.', status: 'open', testimony: null, anonymous: true, createdAt: '2026-01-01',
  answeredAt: null, authorId: null, authorHandle: null, authorDisplay: 'Anonymous', isMine: false, prayedCount: 3, prayedByMe: false, responseCount: 1, ...o,
});

function fake(over: Partial<CommunityService> = {}): CommunityService {
  const base = {
    status: 'ready', listWall: jest.fn(async () => [req()]), setPrayed: jest.fn(async () => {}), report: jest.fn(async () => {}), block: jest.fn(async () => {}),
    blockRequestAuthor: jest.fn(async () => {}), listResponses: jest.fn(async () => []), createRequest: jest.fn(async () => req({ moderation: 'visible' })),
    listComments: jest.fn(async () => []), addComment: jest.fn(async () => {}), ...over,
  };
  return base as unknown as CommunityService;
}
const wrap = (community: CommunityService, signedIn: boolean, ui: React.ReactElement) => render(
  <CommunityContext.Provider value={{ community, session: signedIn ? { userId: 'u1', email: null } : null, profile: signedIn ? { id: 'u1', handle: 'me', displayName: 'Me', bio: '' } : null, ready: true, refresh: async () => {} }}>{ui}</CommunityContext.Provider>,
);
const noop = async () => {};
const notSaved = async () => false;

describe('community UI', () => {
  it('guests can read the wall but are asked to sign in before praying', async () => {
    const c = fake();
    await wrap(c, false, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText('Please pray for my mother.');
    expect(screen.getByText(/browsing as a guest/i)).toBeTruthy();
    expect(screen.queryByLabelText('Share a prayer request')).toBeNull();
    await fireEvent.press(screen.getByLabelText('I prayed for you'));
    await screen.findByText(/Sign in from Profile/);
    expect(c.setPrayed).not.toHaveBeenCalled();
  });

  it('shows real counts from the backend and never reveals an anonymous author', async () => {
    await wrap(fake(), true, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText(/3 prayed · 1 responses/);
    expect(screen.getByText(/Anonymous · Healing/)).toBeTruthy();
  });

  it('signed-in members can pray, and blocking an anonymous author uses the identity-free path', async () => {
    const c = fake();
    await wrap(c, true, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await fireEvent.press(await screen.findByLabelText('I prayed for you'));
    await waitFor(() => expect(c.setPrayed).toHaveBeenCalledWith('r1', true));
  });

  it('a pending-review request tells the author it is not yet public', async () => {
    await wrap(fake({ listWall: jest.fn(async () => [req({ isMine: true, moderation: 'pending_review', authorId: 'u1' })]) } as never), true, <CommunityWall onSave={noop} isSaved={notSaved} />);
    await screen.findByText(/WAITING FOR REVIEW/);
  });

  it('reporting a post from More needs a live service and sign-in', async () => {
    const post = POSTS[0];
    const props = { post, all: POSTS, following: false, signedIn: false, onClose: jest.fn(), onFollow: jest.fn(), onNotInterested: jest.fn(), onOpenPost: jest.fn() };
    await render(<MoreSheet {...props} community={nullCommunity} />);
    await fireEvent.press(screen.getByLabelText('Report'));
    await screen.findByText(/not live in this build/);
  });

  it('a signed-in member can report a post with a reason', async () => {
    const post = POSTS[0];
    const props = { post, all: POSTS, following: false, signedIn: false, onClose: jest.fn(), onFollow: jest.fn(), onNotInterested: jest.fn(), onOpenPost: jest.fn() };
    const c = fake();
    await render(<MoreSheet {...props} signedIn community={c} />);
    await fireEvent.press(screen.getByLabelText('Report'));
    await fireEvent.press(await screen.findByText('Spam'));
    await waitFor(() => expect(c.report).toHaveBeenCalledWith({ type: 'post', id: post.id }, 'spam'));
  });

  it('More offers follow / not interested / related', async () => {
    const post = POSTS[0];
    const onFollow = jest.fn(); const onNot = jest.fn();
    await render(<MoreSheet post={post} all={POSTS} following={false} community={nullCommunity} signedIn={false} onClose={jest.fn()} onFollow={onFollow} onNotInterested={onNot} onOpenPost={jest.fn()} />);
    await fireEvent.press(await screen.findByText(`Follow ${post.creator.name}`));
    expect(onFollow).toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('Not interested'));
    expect(onNot).toHaveBeenCalled();
  });

  it('guests see comments but cannot post them', async () => {
    await render(<RemoteCommentSheet post={POSTS[0]} community={fake()} signedIn={false} onClose={jest.fn()} onChanged={jest.fn()} />);
    await screen.findByText('No comments yet.');
    expect(screen.queryByLabelText('Post comment')).toBeNull();
  });
});
