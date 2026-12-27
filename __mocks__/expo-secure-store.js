// jest-expo's own automatic native-module mock silently no-ops every call (writes vanish, reads return
// undefined), which would make any test relying on real persistence (see src/pin/store.ts, PinStore) pass
// for the wrong reason or fail for a misleading one. This manual mock backs the same API with a real
// in-memory Map, so PIN create/verify/lockout tests exercise actual persistence semantics under Jest.
const mem = new Map();

module.exports = {
  WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'WHEN_UNLOCKED_THIS_DEVICE_ONLY',
  ALWAYS: 'ALWAYS',
  ALWAYS_THIS_DEVICE_ONLY: 'ALWAYS_THIS_DEVICE_ONLY',
  AFTER_FIRST_UNLOCK: 'AFTER_FIRST_UNLOCK',
  AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY: 'AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY',
  WHEN_PASSCODE_SET_THIS_DEVICE_ONLY: 'WHEN_PASSCODE_SET_THIS_DEVICE_ONLY',
  WHEN_UNLOCKED: 'WHEN_UNLOCKED',
  isAvailableAsync: async () => true,
  getItemAsync: async (key) => (mem.has(key) ? mem.get(key) : null),
  setItemAsync: async (key, value) => { mem.set(key, value); },
  deleteItemAsync: async (key) => { mem.delete(key); },
  getItem: (key) => (mem.has(key) ? mem.get(key) : null),
  setItem: (key, value) => { mem.set(key, value); },
  canUseBiometricAuthentication: () => false,
  __reset: () => mem.clear(),
};
