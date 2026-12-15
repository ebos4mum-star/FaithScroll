#!/usr/bin/env node
// Writes a NEW Ed25519 private key (PEM) to the file given as the first argument and prints ONLY the public key (base64) to stdout.
// Used by the "Create signing key" workflow so the private key never passes through a person, browser or log.
import { generateKeyPairSync } from 'node:crypto';
import { writeFileSync } from 'node:fs';
const out = process.argv[2];
if (!out) { console.error('usage: gen-signing-key.mjs <private-key-file>'); process.exit(2); }
const { privateKey, publicKey } = generateKeyPairSync('ed25519');
writeFileSync(out, privateKey.export({ type: 'pkcs8', format: 'pem' }), { mode: 0o600 });
const der = publicKey.export({ type: 'spki', format: 'der' });
process.stdout.write(der.subarray(der.length - 32).toString('base64') + '\n');
