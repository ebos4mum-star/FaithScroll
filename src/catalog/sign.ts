// NODE ONLY (owner's machine). Never import this from app code: the private key must never be in the app or the repository.
import { createPrivateKey, createPublicKey, generateKeyPairSync, sign } from 'node:crypto';
import type { SignatureFile } from './signature';

/** Generates an Ed25519 key pair. Store `privatePem` OFFLINE (password manager / hardware key). `publicKey` goes into EXPO_PUBLIC_CATALOG_PUBLIC_KEYS as "id:publicKey". */
export function generateSigningKey(): { privatePem: string; publicKey: string } {
  const { privateKey, publicKey } = generateKeyPairSync('ed25519');
  const der = publicKey.export({ type: 'spki', format: 'der' });
  return { privatePem: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(), publicKey: Buffer.from(der.subarray(der.length - 32)).toString('base64') };
}
export function publicKeyOf(privatePem: string): string {
  const der = createPublicKey(createPrivateKey(privatePem)).export({ type: 'spki', format: 'der' });
  return Buffer.from(der.subarray(der.length - 32)).toString('base64');
}
/** Signs the exact manifest text that will be published. */
export function signManifestText(manifestText: string, privatePem: string, keyId: string): SignatureFile {
  return { alg: 'ed25519', keyId, signature: sign(null, Buffer.from(manifestText, 'utf8'), createPrivateKey(privatePem)).toString('base64') };
}
