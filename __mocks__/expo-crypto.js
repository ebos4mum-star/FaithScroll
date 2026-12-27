// jest-expo's own automatic native-module mock for expo-crypto silently no-ops digestStringAsync (always
// resolves ''), which breaks any code (see src/pin/security.ts's deriveHash) that relies on a real, varying
// digest. This manual mock backs the real algorithms with Node's own crypto module, so PIN hashing tests
// exercise genuine hash behavior under Jest instead of a collapsed-to-empty-string stub.
const nodeCrypto = require('crypto');

const ALGO_MAP = { SHA1: 'sha1', SHA256: 'sha256', SHA384: 'sha384', SHA512: 'sha512', MD5: 'md5' };

module.exports = {
  CryptoDigestAlgorithm: { SHA1: 'SHA1', SHA256: 'SHA256', SHA384: 'SHA384', SHA512: 'SHA512', MD5: 'MD5' },
  CryptoEncoding: { HEX: 'HEX', BASE64: 'BASE64' },
  digestStringAsync: async (algorithm, data) => nodeCrypto.createHash(ALGO_MAP[algorithm] || 'sha256').update(data, 'utf8').digest('hex'),
  digest: (algorithm, data) => {
    const buf = Buffer.from(data);
    return nodeCrypto.createHash(ALGO_MAP[algorithm] || 'sha256').update(buf).digest();
  },
  getRandomBytes: (n) => new Uint8Array(nodeCrypto.randomBytes(n)),
  getRandomBytesAsync: async (n) => new Uint8Array(nodeCrypto.randomBytes(n)),
  getRandomValues: (arr) => { nodeCrypto.randomBytes(arr.length).forEach((b, i) => { arr[i] = b; }); return arr; },
  randomUUID: () => nodeCrypto.randomUUID(),
};
