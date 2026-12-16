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
  it('no key or token files are tracked', () => {
    const { execSync } = require('node:child_process') as typeof import('node:child_process');
    const files = execSync('git ls-files', { cwd: root, encoding: 'utf8' }).split('\n');
    expect(files.filter((f) => /(^|\/)(\.env[^/]*|[^/]*\.pem|[^/]*\.key|keys\.env)$/.test(f))).toEqual([]);
  });
});
