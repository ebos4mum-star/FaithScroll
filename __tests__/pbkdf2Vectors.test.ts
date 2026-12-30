import { pbkdf2Async } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';

/**
 * Verifies @noble/hashes' PBKDF2-HMAC-SHA256 (the primitive src/pin/security.ts's deriveHashV2 is built on)
 * against known-answer vectors. These exact digests were independently cross-checked against Python's own
 * standard-library `hashlib.pbkdf2_hmac('sha256', ...)` — a separate implementation — rather than taken on
 * faith from either library's own docs, so a bug shared between two unrelated implementations is the only
 * way this test could pass while being wrong.
 */
describe('PBKDF2-HMAC-SHA256 published test vectors (@noble/hashes, cross-checked against Python hashlib)', () => {
  const vectors: Array<{ password: string; salt: string; c: number; dkLen: number; hex: string }> = [
    { password: 'password', salt: 'salt', c: 1, dkLen: 32, hex: '120fb6cffcf8b32c43e7225256c4f837a86548c92ccc35480805987cb70be17b' },
    { password: 'password', salt: 'salt', c: 2, dkLen: 32, hex: 'ae4d0c95af6b46d32d0adff928f06dd02a303f8ef3c251dfd6e2d85a95474c43' },
    { password: 'password', salt: 'salt', c: 4096, dkLen: 32, hex: 'c5e478d59288c841aa530db6845c4c8d962893a001ce4e11a4963873aa98134a' },
  ];

  it.each(vectors)('c=$c dkLen=$dkLen matches the independently cross-checked vector', async ({ password, salt, c, dkLen, hex }) => {
    const out = await pbkdf2Async(sha256, utf8ToBytes(password), utf8ToBytes(salt), { c, dkLen });
    expect(bytesToHex(out)).toHaveLength(dkLen * 2);
    expect(bytesToHex(out)).toBe(hex);
  });
});
