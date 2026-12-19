import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { buildEnv } from '../src/config/buildEnv';
import { catalogBaseUrl } from '../src/catalog/auto';
import { communityConfig } from '../src/community';
import { contactConfig } from '../src/legal/content';

const walk = (d: string): string[] => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(p) ? [p] : []; });

describe('build-time configuration', () => {
  it('no app source reads process.env as a whole object (Expo inlines only static EXPO_PUBLIC_NAME reads)', () => {
    const bad = walk(join(__dirname, '..', 'src')).concat(join(__dirname, '..', 'App.tsx'))
      .filter((f) => /process\.env(?![.\w])/.test(readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
    expect(bad.map((f) => f.split('/src/')[1] ?? f)).toEqual([]);
  });
  it('buildEnv() reads the current values and the defaults of every reader use it', () => {
    const prev = { ...process.env };
    process.env.EXPO_PUBLIC_CATALOG_URL = 'https://catalog.example.test/';
    process.env.EXPO_PUBLIC_PRIVACY_URL = 'https://example.test/privacy';
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://abc.supabase.co'; process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'anon';
    try {
      expect(buildEnv().EXPO_PUBLIC_CATALOG_URL).toBe('https://catalog.example.test/');
      expect(catalogBaseUrl()).toBe('https://catalog.example.test/');
      expect(contactConfig().privacyUrl).toBe('https://example.test/privacy');
      expect(communityConfig()).toEqual({ url: 'https://abc.supabase.co', anonKey: 'anon' });
    } finally { process.env = prev; }
  });
});
