/** @jest-environment node */
import { spawnSync } from 'child_process';

// PGlite (real Postgres in WASM) cannot load inside Jest's sandbox, so the SQL suite runs under Node's own test runner.
describe('Supabase migrations, RLS policies, triggers and moderation functions (real Postgres via PGlite)', () => {
  it('pass the full backend suite', () => {
    const r = spawnSync(process.execPath, ['--no-warnings', '--test', 'backend-tests/backend.test.ts', 'backend-tests/community.test.ts', 'backend-tests/hardening.test.ts'], { encoding: 'utf8', timeout: 170000 });
    if (r.status !== 0) throw new Error((r.stdout + r.stderr).split('\n').filter((l) => /not ok|Error|expected|Received|Expected|failures|duration_ms: [0-9.]+$/.test(l) === false || /not ok|Error/.test(l)).slice(0, 80).join('\n'));
    expect(r.stdout).toMatch(/[#ℹ] fail 0/);
  }, 180000);
});
