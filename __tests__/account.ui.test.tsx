// Component tests against a mocked CommunityService (jest.fn). These verify AccountScreen's behaviour and error mapping;
// the real service/database behaviour is verified separately in backend-tests/ (PGlite) and against the real Supabase project.
import React from 'react';
jest.mock('../src/db/open', () => ({ getStores: () => new Promise(() => {}) }));
import { Alert } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { CommunityContext } from '../src/community/context';
import { AccountScreen } from '../src/screens/AccountScreen';
import type { CommunityService } from '../src/community/types';

function svc(over: Partial<CommunityService> = {}) {
  return { status: 'ready', signInAnonymously: jest.fn(async () => ({ userId: 'u1', email: null, isAnonymous: true })), saveProfile: jest.fn(async () => ({})), signOut: jest.fn(async () => {}),
    deleteAccount: jest.fn(async () => {}), listBlocked: jest.fn(async () => ['b1']), unblock: jest.fn(async () => {}), listWall: jest.fn(async () => []), unreadCount: jest.fn(async () => 0), ...over } as unknown as CommunityService & Record<string, jest.Mock>;
}
const show = (community: CommunityService, signedIn: boolean, refresh = jest.fn(async () => {})) => render(
  <CommunityContext.Provider value={{ community, session: signedIn ? { userId: 'u1', email: null, isAnonymous: true } : null, profile: signedIn ? { id: 'u1', handle: 'me_one', displayName: 'Me', bio: '' } : null, ready: true, refresh, guidelinesOk: true, acceptGuidelines: async () => {} } as never}>
    <AccountScreen />
  </CommunityContext.Provider>,
);

describe('AccountScreen (Community Settings)', () => {
  it('explains that community settings are off when the service is unconfigured', async () => {
    await show(svc({ status: 'unconfigured' } as never), false);
    expect(screen.getByText(/not switched on yet/i)).toBeTruthy();
    expect(screen.queryByLabelText('Email address')).toBeNull();
  });
  it('has no email, password or OTP field anywhere', async () => {
    await show(svc(), false);
    expect(screen.queryByLabelText('Email address')).toBeNull();
    expect(screen.queryByLabelText('Sign-in code')).toBeNull();
    expect(screen.getByText(/browsing as a guest/i)).toBeTruthy();
  });
  it('saving a display name establishes a session if needed, then saves the profile', async () => {
    const c = svc(); const refresh = jest.fn(async () => {});
    await show(c, false, refresh);
    await fireEvent.changeText(screen.getByLabelText('Display name'), 'Grace');
    await fireEvent.changeText(screen.getByLabelText('Handle'), 'grace_one');
    await fireEvent.press(screen.getByLabelText('Save'));
    await waitFor(() => expect(c.signInAnonymously).toHaveBeenCalled());
    await waitFor(() => expect(c.saveProfile).toHaveBeenCalledWith({ handle: 'grace_one', displayName: 'Grace', bio: '' }));
    expect(refresh).toHaveBeenCalled();
  });
  it('validates the handle before calling the service', async () => {
    const c = svc();
    await show(c, true);
    await fireEvent.changeText(screen.getByLabelText('Handle'), 'Bad Handle!');
    await fireEvent.press(screen.getByLabelText('Save'));
    expect(await screen.findByText(/3–24 lowercase letters/)).toBeTruthy();
    expect(c.saveProfile).not.toHaveBeenCalled();
  });
  it('surfaces a reserved-handle rejection from the server', async () => {
    await show(svc({ saveProfile: jest.fn(async () => { throw new Error('That name is reserved. Please choose another handle.'); }) } as never), true);
    await fireEvent.press(screen.getByLabelText('Save'));
    expect(await screen.findByText(/reserved/)).toBeTruthy();
  });
  it('lists blocked people and unblocks them', async () => {
    const c = svc();
    await show(c, true);
    await fireEvent.press(await screen.findByLabelText('Unblock'));
    await waitFor(() => expect(c.unblock).toHaveBeenCalledWith('b1'));
    await screen.findByText(/not blocked anyone/);
  });
  it('shows my shared prayer requests and my testimonies separately', async () => {
    const list = jest.fn(async () => [
      { id: 'r1', category: 'Healing', body: 'Please pray', status: 'open', testimony: null, anonymous: false, createdAt: '2026-01-01', answeredAt: null, authorId: 'u1', authorHandle: 'me_one', authorDisplay: 'Me', isMine: true, prayedCount: 0, prayedByMe: false, responseCount: 0 },
      { id: 'r2', category: 'Gratitude', body: 'Thank you', status: 'answered', testimony: 'God provided.', anonymous: false, createdAt: '2026-01-02', answeredAt: '2026-01-03', authorId: 'u1', authorHandle: 'me_one', authorDisplay: 'Me', isMine: true, prayedCount: 0, prayedByMe: false, responseCount: 0 },
    ]);
    await show(svc({ listWall: list } as never), true);
    await screen.findByText('Please pray');
    expect(screen.getAllByText('God provided.').length).toBeGreaterThan(0);
  });
  it('explains the anonymous identity cannot be recovered after losing it', async () => {
    await show(svc(), true);
    expect(screen.getByText(/no way to sign back in as the same identity/)).toBeTruthy();
  });
  it('signing out warns the identity cannot be recovered, then signs out', async () => {
    const c = svc(); const refresh = jest.fn(async () => {});
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await show(c, true, refresh);
    await fireEvent.press(screen.getByLabelText('Sign out'));
    const buttons = alert.mock.calls[0][2]!;
    expect(c.signOut).not.toHaveBeenCalled();
    buttons.find((b) => b.text === 'Sign out')!.onPress!();
    await waitFor(() => expect(c.signOut).toHaveBeenCalled());
    expect(refresh).toHaveBeenCalled();
    alert.mockRestore();
  });
  it('deleting community data needs explicit confirmation, and cancelling does nothing', async () => {
    const c = svc();
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await show(c, true);
    await fireEvent.press(screen.getByLabelText('Delete my community data'));
    const buttons = alert.mock.calls[0][2]!;
    expect(c.deleteAccount).not.toHaveBeenCalled();
    buttons.find((b) => b.text === 'Cancel')?.onPress?.();
    expect(c.deleteAccount).not.toHaveBeenCalled();
    buttons.find((b) => b.text === 'Delete')!.onPress!();
    await waitFor(() => expect(c.deleteAccount).toHaveBeenCalledTimes(1));
    alert.mockRestore();
  });
});
