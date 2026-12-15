// Component tests against a mocked CommunityService (jest.fn). These verify AccountScreen's behaviour and error mapping;
// the real service/database behaviour is verified separately in backend-tests/ (PGlite) and still needs a staging pass on real Supabase.
import React from 'react';
jest.mock('../src/db/open', () => ({ getStores: () => new Promise(() => {}) }));
import { Alert } from 'react-native';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { CommunityContext } from '../src/community/context';
import { AccountScreen } from '../src/screens/AccountScreen';
import type { CommunityService } from '../src/community/types';

function svc(over: Partial<CommunityService> = {}) {
  return { status: 'ready', sendEmailCode: jest.fn(async () => {}), verifyEmailCode: jest.fn(async () => {}), saveProfile: jest.fn(async () => ({})), signOut: jest.fn(async () => {}),
    deleteAccount: jest.fn(async () => {}), listBlocked: jest.fn(async () => ['b1']), unblock: jest.fn(async () => {}), ...over } as unknown as CommunityService & Record<string, jest.Mock>;
}
const show = (community: CommunityService, signedIn: boolean, refresh = jest.fn(async () => {})) => render(
  <CommunityContext.Provider value={{ community, session: signedIn ? { userId: 'u1', email: 'me@example.org' } : null, profile: signedIn ? { id: 'u1', handle: 'me_one', displayName: 'Me', bio: '' } : null, ready: true, refresh, guidelinesOk: true, acceptGuidelines: async () => {} } as never}>
    <AccountScreen />
  </CommunityContext.Provider>,
);

describe('AccountScreen', () => {
  it('explains that accounts are off when the service is unconfigured', async () => {
    await show(svc({ status: 'unconfigured' } as never), false);
    expect(screen.getByText(/not switched on in this build/i)).toBeTruthy();
    expect(screen.queryByLabelText('Email address')).toBeNull();
  });
  it('signs in with an emailed code in two steps and refreshes the session', async () => {
    const c = svc(); const refresh = jest.fn(async () => {});
    await show(c, false, refresh);
    await fireEvent.changeText(screen.getByLabelText('Email address'), '  me@example.org ');
    await fireEvent.press(screen.getByLabelText('Email me a sign-in code'));
    await waitFor(() => expect(c.sendEmailCode).toHaveBeenCalledWith('me@example.org'));
    await fireEvent.changeText(await screen.findByLabelText('Sign-in code'), ' 123456 ');
    await fireEvent.press(screen.getByLabelText('Sign in'));
    await waitFor(() => expect(c.verifyEmailCode).toHaveBeenCalledWith('me@example.org', '123456'));
    expect(refresh).toHaveBeenCalled();
  });
  it('shows a friendly error and keeps the form when sending the code fails', async () => {
    await show(svc({ sendEmailCode: jest.fn(async () => { throw new Error('Too many attempts. Please wait a few minutes.'); }) } as never), false);
    await fireEvent.changeText(screen.getByLabelText('Email address'), 'me@example.org');
    await fireEvent.press(screen.getByLabelText('Email me a sign-in code'));
    expect((await screen.findByRole('alert')).props.children).toMatch(/Too many attempts/);
    expect(screen.queryByLabelText('Sign-in code')).toBeNull();
  });
  it('validates the handle before calling the service, then saves the profile', async () => {
    const c = svc();
    await show(c, true);
    await fireEvent.changeText(screen.getByLabelText('Handle'), 'Bad Handle!');
    await fireEvent.press(screen.getByLabelText('Save profile'));
    expect(await screen.findByText(/3–24 lowercase letters/)).toBeTruthy();
    expect(c.saveProfile).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText('Handle'), 'grace_one');
    await fireEvent.changeText(screen.getByLabelText('Bio'), 'Hello');
    await fireEvent.press(screen.getByLabelText('Save profile'));
    await waitFor(() => expect(c.saveProfile).toHaveBeenCalledWith({ handle: 'grace_one', displayName: 'Me', bio: 'Hello' }));
    await screen.findByText('Profile saved.');
  });
  it('surfaces a reserved-handle rejection from the server', async () => {
    await show(svc({ saveProfile: jest.fn(async () => { throw new Error('That name is reserved. Please choose another handle.'); }) } as never), true);
    await fireEvent.press(screen.getByLabelText('Save profile'));
    expect(await screen.findByText(/reserved/)).toBeTruthy();
  });
  it('lists blocked people and unblocks them', async () => {
    const c = svc();
    await show(c, true);
    await fireEvent.press(await screen.findByLabelText('Unblock'));
    await waitFor(() => expect(c.unblock).toHaveBeenCalledWith('b1'));
    await screen.findByText(/not blocked anyone/);
  });
  it('signs out', async () => {
    const c = svc(); const refresh = jest.fn(async () => {});
    await show(c, true, refresh);
    await fireEvent.press(screen.getByLabelText('Sign out'));
    await waitFor(() => expect(c.signOut).toHaveBeenCalled());
    expect(refresh).toHaveBeenCalled();
  });
  it('deleting the account needs explicit confirmation, and cancelling does nothing', async () => {
    const c = svc();
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await show(c, true);
    await fireEvent.press(screen.getByLabelText('Delete my account'));
    const buttons = alert.mock.calls[0][2]!;
    expect(c.deleteAccount).not.toHaveBeenCalled();
    buttons.find((b) => b.text === 'Cancel')?.onPress?.();
    expect(c.deleteAccount).not.toHaveBeenCalled();
    buttons.find((b) => b.text === 'Delete account')!.onPress!();
    await waitFor(() => expect(c.deleteAccount).toHaveBeenCalledTimes(1));
    alert.mockRestore();
  });
});
