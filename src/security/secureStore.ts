import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import type { SecretStore } from './pin';

/** The real platform keychain/keystore-backed store. iOS: Keychain. Android: Keystore-backed EncryptedSharedPreferences.
 * Web has no keychain — expo-secure-store is unavailable there, so FaithScroll's web build treats PIN protection as
 * unsupported (see pinSupported) rather than falling back to a weaker store. */
export const deviceSecretStore: SecretStore = {
  getItem: (key) => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  deleteItem: (key) => SecureStore.deleteItemAsync(key),
};

export function pinSupported(): boolean {
  return Platform.OS !== 'web';
}
