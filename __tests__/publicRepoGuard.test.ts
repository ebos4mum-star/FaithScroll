import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Editorial records are confidential and live in the PRIVATE content repository. This public repository must carry none (the repo stays public until development ends). */
describe('public repository holds no editorial records', () => {
  const root = join(__dirname, '..');
  it('content/entries.json is an empty skeleton', () => {
    const f = JSON.parse(readFileSync(join(root, 'content', 'entries.json'), 'utf8'));
    expect(f).toEqual({ version: 1, entries: [] });
  });
  it('the sourcing candidate list and release snapshots are not here', () => {
    expect(existsSync(join(root, 'content', 'sources'))).toBe(false);
    expect(existsSync(join(root, 'content', 'releases'))).toBe(false);
    expect(existsSync(join(root, 'content', 'dist'))).toBe(false);
  });
  it('no key or token files are tracked, except the one reviewed public .env (checked below for actual secrets)', () => {
    const { execSync } = require('node:child_process') as typeof import('node:child_process');
    const files = execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n');
    const matches = files.filter((f) => /(^|\/)(\.env[^/]*|[^/]*\.pem|[^/]*\.key|keys\.env)$/.test(f));
    expect(matches).toEqual(['.env']); // the ONLY allowed exception; any other match still fails this test
  });
  it('the one allowed .env holds only the four documented public values, nothing resembling a secret', () => {
    const text = readFileSync(join(root, '.env'), 'utf8');
    const lines = text.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#'));
    // The Supabase URL and anon/publishable key are public by design too (docs/21): every request carries
    // the anon key anyway, and Postgres RLS, not secrecy of this key, is what protects the data. The
    // service-role key must never appear here or in any client build.
    expect(lines.sort()).toEqual(
      ['EXPO_PUBLIC_CATALOG_URL=https://faithscroll-catalog.pages.dev/', 'EXPO_PUBLIC_CATALOG_PUBLIC_KEYS=k1:k+jTLLurWvs9Qpj1RBB2giDf6NVpsS3omnKLsgTXOSc=',
        'EXPO_PUBLIC_SUPABASE_URL=https://omytcclzlksuoyilmhhg.supabase.co',
        'EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9teXRjY2x6bGtzdW95aWxtaGhnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNjM3MzgsImV4cCI6MjExMjkzOTczOH0.lOkgqFTdLvTS0_Fgz2E3w8bqejaPB24zR8SGwMX10So'].sort(),
    );
    expect(lines.join('\n')).not.toMatch(/PRIVATE KEY|SECRET|TOKEN|PASSWORD|service_role/i); // checks the actual values only; the surrounding comments may discuss secrets without being one
  });
});
