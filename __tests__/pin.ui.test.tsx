import React from 'react';
import { Text } from 'react-native';
import { configure, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

configure({ asyncUtilTimeout: 10000 }); // PIN verification now runs real PBKDF2; generous under full-suite worker contention, and the library default (1000ms) was too tight even before PBKDF2_ITERATIONS was lowered
import { PinProvider, usePin } from '../src/pin/PinContext';
import { ProtectedGate } from '../src/pin/ProtectedGate';
import { GardenStoryScreen } from '../src/pin/GardenStoryScreen';
import { FREE_ATTEMPTS } from '../src/pin/security';

// expo-secure-store/expo-crypto/expo-local-authentication are native modules with no device here; PinContext's
// own lazy-require fallbacks (see src/pin/store.ts, src/pin/biometric.ts) already handle their absence by
// falling back to an in-memory store and "no biometrics available" — exactly what this test environment hits,
// and exactly the path real web/Jest has always used. This still exercises the real PinProvider/PinStore code,
// not a mock of it.
//
// Each GardenStoryScreen use below gets its own `key`, so switching between phases (create -> unlock, old pin
// -> new pin, etc.) remounts the screen fresh rather than reusing one instance across an unrelated `mode`
// change — exactly what happens in the real app, where every call site unmounts the screen between flows
// (see src/pin/PrivacyPinSettings.tsx and src/pin/ProtectedGate.tsx).

jest.setTimeout(40000); // several real (not faked) 1.1s success-transition delays stack up across a full create→confirm→next-flow sequence

// The mocked expo-secure-store (see __mocks__/expo-secure-store.js) keeps its data in a module-level Map so
// tests see real persistence semantics; reset it between tests so each test starts with a clean "keychain".
beforeEach(() => { (require('expo-secure-store') as { __reset: () => void }).__reset(); });

const type = async (digits: string) => {
  for (const d of digits) { fireEvent.press(screen.getByLabelText(`Digit ${d}`)); await new Promise((r) => setTimeout(r, 0)); }
};

function Protected() {
  return <ProtectedGate><Text>Secret garden contents</Text></ProtectedGate>;
}

describe('PIN security + storybook flow, end to end against the real PinProvider', () => {
  it('with no PIN set, protected content renders immediately — nothing is gated until a PIN exists', async () => {
    await render(<PinProvider><Protected /></PinProvider>);
    await screen.findByText('Secret garden contents');
  });

  it('creating a PIN (enter + confirm) actually protects content afterward, and a correct unlock reveals it', async () => {
    function Harness() {
      const pin = usePin();
      const [done, setDone] = React.useState(false);
      if (!pin.ready) return null;
      if (!done) return <GardenStoryScreen key="create" mode="create" onDone={() => setDone(true)} />;
      return <Protected />;
    }
    await render(<PinProvider><Harness /></PinProvider>);
    await screen.findByLabelText('Digit 1');
    await type('135790');
    await waitFor(() => screen.getByText('One more time, and this little space is yours.'));
    await type('135790');
    await waitFor(() => screen.getByText('Secret garden contents'), { timeout: 10000 });
  });

  it('a mismatched confirmation is rejected and never creates the PIN', async () => {
    function Harness() {
      const pin = usePin();
      if (!pin.ready) return null;
      return <GardenStoryScreen mode="create" onDone={() => {}} />;
    }
    await render(<PinProvider><Harness /></PinProvider>);
    await screen.findByLabelText('Digit 1');
    await type('111222');
    await waitFor(() => screen.getByText('One more time, and this little space is yours.'));
    await type('999888');
    await waitFor(() => screen.getByText(/didn.t match/));
    await screen.findByText("Let's create a little key for your private space.");
  });

  it('wrong PIN at unlock is rejected, then 3 free misses trigger a persisted lockout that blocks even the right PIN', async () => {
    function Harness() {
      const pin = usePin();
      const [created, setCreated] = React.useState(false);
      if (!pin.ready) return null;
      if (!created) return <GardenStoryScreen key="create" mode="create" onDone={() => setCreated(true)} />;
      return <GardenStoryScreen key="unlock" mode="unlock" onDone={() => { /* stays visible so we can keep testing */ }} />;
    }
    await render(<PinProvider><Harness /></PinProvider>);
    await screen.findByLabelText('Digit 1');
    await type('248163'); // create
    await waitFor(() => screen.getByText('One more time, and this little space is yours.'));
    await type('248163'); // confirm
    await waitFor(() => screen.getByText('Welcome back.'), { timeout: 10000 });
    for (let i = 0; i < FREE_ATTEMPTS; i++) {
      await type('000000');
      await waitFor(() => screen.getByText("That PIN didn't match."), { timeout: 10000 });
      // let the shake/incorrect-phase revert (650ms, real timers) settle before the next attempt, so a digit
      // press never races the screen's own failure-recovery timeout. Generous under CPU contention when the
      // full suite runs in parallel across many workers, since real PBKDF2 work competes for CPU time and
      // can delay this real (non-faked) setTimeout well past its nominal 650ms.
      await new Promise((r) => setTimeout(r, 2000));
    }
    await type('000000');
    await waitFor(() => screen.getByText(/Too many attempts/), { timeout: 10000 });
    // even the correct PIN is refused while the lockout window is active — digits aren't even accepted
    await type('248163');
    await waitFor(() => screen.getByText(/Too many attempts/), { timeout: 10000 });
  });

  it('ProtectedGate shows the unlock storybook (never the real content) once locked again, and reveals content once unlocked', async () => {
    function Harness() {
      const pin = usePin();
      const [created, setCreated] = React.useState(false);
      if (!pin.ready) return null;
      if (!created) return <GardenStoryScreen key="create" mode="create" onDone={() => setCreated(true)} />;
      return (
        <>
          <Protected />
          <Text accessibilityRole="button" accessibilityLabel="Simulate relock" onPress={pin.lock}>relock</Text>
        </>
      );
    }
    await render(<PinProvider><Harness /></PinProvider>);
    await screen.findByLabelText('Digit 1');
    await type('864209');
    await waitFor(() => screen.getByText('One more time, and this little space is yours.'));
    await type('864209');
    await waitFor(() => screen.getByText('Secret garden contents'), { timeout: 10000 });

    fireEvent.press(screen.getByLabelText('Simulate relock'));
    await waitFor(() => screen.getByText('Welcome back.'));
    expect(screen.queryByText('Secret garden contents')).toBeNull();

    await type('864209'); // unlocking again reveals the real content, not a cached copy
    await waitFor(() => screen.getByText('Secret garden contents'), { timeout: 10000 });
  });

  it('plays the gate-opening success animation through to the end on unlock, rather than cutting to the real content the instant the PIN is confirmed (regression: found via live simulator testing — ProtectedGate used to read pin.locked directly, which pin.unlock() already flips to false well before GardenStoryScreen\'s own ~1.1s success celebration finishes, so the real content used to replace the storybook mid-animation, every time, for every PIN-gated screen)', async () => {
    function Harness() {
      const pin = usePin();
      const [created, setCreated] = React.useState(false);
      if (!pin.ready) return null;
      if (!created) return <GardenStoryScreen key="create" mode="create" onDone={() => setCreated(true)} />;
      return (
        <>
          <Protected />
          <Text accessibilityRole="button" accessibilityLabel="Simulate relock" onPress={pin.lock}>relock</Text>
        </>
      );
    }
    await render(<PinProvider><Harness /></PinProvider>);
    await screen.findByLabelText('Digit 1');
    await type('864209');
    await waitFor(() => screen.getByText('One more time, and this little space is yours.'));
    await type('864209');
    await waitFor(() => screen.getByText('Secret garden contents'), { timeout: 10000 });

    fireEvent.press(screen.getByLabelText('Simulate relock'));
    await waitFor(() => screen.getByText('Welcome back.'));
    await type('864209'); // correct PIN

    // pin.unlock() resolves and flips pin.locked to false as soon as this headline appears (onComplete awaits
    // it before calling finish(true), which sets this phase) — the real content must still not be showing,
    // because the storybook's own success animation (GardenStoryScreen's internal setTimeout before onDone)
    // has not finished yet.
    await waitFor(() => screen.getByText('Your little sanctuary is ready.'), { timeout: 10000 });
    expect(screen.queryByText('Secret garden contents')).toBeNull();

    // once the animation's own onDone actually fires, the real content takes over
    await waitFor(() => screen.getByText('Secret garden contents'), { timeout: 10000 });
  });

  it('changing the PIN requires the current one first, then the new PIN actually unlocks afterward', async () => {
    function Harness() {
      const pin = usePin();
      const [phase, setPhase] = React.useState<'create' | 'change' | 'unlock' | 'done'>('create');
      if (!pin.ready) return null;
      if (phase === 'create') return <GardenStoryScreen key="create" mode="create" onDone={() => setPhase('change')} />;
      if (phase === 'change') return <GardenStoryScreen key="change" mode="change" onDone={() => setPhase('unlock')} />;
      if (phase === 'unlock') return <GardenStoryScreen key="unlock" mode="unlock" onDone={() => setPhase('done')} />;
      return <Text>unlocked with new pin</Text>;
    }
    await render(<PinProvider><Harness /></PinProvider>);
    await screen.findByLabelText('Digit 1');
    await type('112233'); // create
    await waitFor(() => screen.getByText('One more time, and this little space is yours.'));
    await type('112233'); // confirm
    await waitFor(() => screen.getByText('Enter your current PIN.'), { timeout: 10000 });
    await type('112233'); // old pin for change
    await waitFor(() => screen.getByText('Choose a new PIN.'));
    await type('445566'); // new
    await waitFor(() => screen.getByText('One more time to confirm.'));
    await type('445566'); // confirm new
    await waitFor(() => screen.getByText('Welcome back.'), { timeout: 10000 });
    await type('445566'); // unlock with the NEW pin
    await screen.findByText('unlocked with new pin', {}, { timeout: 10000 });
  });

  it('disabling the PIN requires the current PIN and then removes protection entirely', async () => {
    function Harness() {
      const pin = usePin();
      const [phase, setPhase] = React.useState<'create' | 'disable' | 'done'>('create');
      if (!pin.ready) return null;
      if (phase === 'create') return <GardenStoryScreen key="create" mode="create" onDone={() => setPhase('disable')} />;
      if (phase === 'disable') return <GardenStoryScreen key="disable" mode="disable" onDone={() => setPhase('done')} />;
      return <Protected />;
    }
    await render(<PinProvider><Harness /></PinProvider>);
    await screen.findByLabelText('Digit 1');
    await type('778899');
    await waitFor(() => screen.getByText('One more time, and this little space is yours.'));
    await type('778899');
    await waitFor(() => screen.getByText('Enter your PIN to turn off protection.'), { timeout: 10000 });
    await type('778899');
    await waitFor(() => screen.getByText('Secret garden contents'), { timeout: 10000 });
  });
});
