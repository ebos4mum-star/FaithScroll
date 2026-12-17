import { getRandomValues } from 'expo-crypto';

/**
 * React Native's Hermes runtime has no Web Crypto API, so @noble/hashes' randomBytes() (crypto.getRandomValues)
 * throws at runtime even though it type-checks and passes under Jest (Node provides the real thing there).
 * expo-crypto is the first-party, already-native-linked source of cryptographically secure randomness on both
 * iOS and Android; this file's only job is to make it look like the standard global so @noble/hashes can find it.
 * Side-effect import only — this file must be imported (for its effect) before any code calls randomBytes().
 */
const g = globalThis as { crypto?: { getRandomValues?: unknown } };
if (typeof g.crypto === 'undefined') g.crypto = {};
if (typeof g.crypto.getRandomValues !== 'function') g.crypto.getRandomValues = getRandomValues;
