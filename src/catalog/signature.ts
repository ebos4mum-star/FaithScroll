import { ed25519 } from '@noble/curves/ed25519';

/**
 * Catalog signatures (audit SEC-06). The owner signs the exact bytes of manifest.json with an Ed25519 key kept OFFLINE;
 * the app ships only the public key(s). A hash-only manifest proves integrity, not origin: anyone who can write to the
 * static host could replace both. A signature closes that.
 */
export interface TrustedKey { id: string; /** base64 of the 32-byte raw Ed25519 public key */ publicKey: string }
export interface SignatureFile { alg: 'ed25519'; keyId: string; /** base64 of the 64-byte signature over the manifest text (UTF-8) */ signature: string }

const b64 = (s: string): Uint8Array => {
  const bin = typeof atob === 'function' ? atob(s) : Buffer.from(s, 'base64').toString('binary');
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const utf8 = (s: string): Uint8Array => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s) : Uint8Array.from(Buffer.from(s, 'utf8')));

/** "id:base64,id2:base64" (the EXPO_PUBLIC_CATALOG_PUBLIC_KEYS build variable). Malformed entries are dropped. */
export function parseTrustedKeys(raw: string | undefined): TrustedKey[] {
  return (raw ?? '').split(',').map((x) => x.trim()).filter(Boolean).flatMap((x) => {
    const i = x.indexOf(':');
    const id = x.slice(0, i), publicKey = x.slice(i + 1);
    return i > 0 && /^[A-Za-z0-9._-]{1,32}$/.test(id) && /^[A-Za-z0-9+/]{43}=$/.test(publicKey) ? [{ id, publicKey }] : [];
  });
}

export function parseSignatureFile(text: string): SignatureFile {
  const s = JSON.parse(text);
  if (!s || s.alg !== 'ed25519' || typeof s.keyId !== 'string' || typeof s.signature !== 'string' || !/^[A-Za-z0-9+/]{86}==$/.test(s.signature)) throw new Error('bad signature file');
  return s as SignatureFile;
}

/** True only if `signature` is a valid signature over `manifestText` by one of the trusted keys (the one named by keyId). */
export function verifyManifestSignature(manifestText: string, sig: SignatureFile, keys: TrustedKey[]): boolean {
  const key = keys.find((k) => k.id === sig.keyId);
  if (!key) return false;
  try { return ed25519.verify(b64(sig.signature), utf8(manifestText), b64(key.publicKey)); } catch { return false; }
}
