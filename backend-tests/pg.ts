import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { PGlite } from '@electric-sql/pglite';

/** Real Postgres (WASM) with Supabase-like roles and auth stubs; runs the actual migration files. */
export async function makeDb() {
  const db = new PGlite();
  await db.exec(`
    create role anon nologin; create role authenticated nologin; create role supabase_auth_admin nologin;
    create schema auth;
    create table auth.users (id uuid primary key, email text, is_anonymous boolean not null default false);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(coalesce(current_setting('request.jwt.claim.sub', true), ''), '')::uuid $$;
    grant usage on schema auth to anon, authenticated;
    grant usage on schema public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;`);
  const dir = join(import.meta.dirname, '..', 'supabase', 'migrations');
  for (const f of readdirSync(dir).sort()) await db.exec(readFileSync(join(dir, f), 'utf8'));
  let n = 0;
  const uuid = () => `00000000-0000-4000-8000-${String(++n).padStart(12, '0')}`;
  const q = async (sql: string, p: unknown[] = []) => (await db.query(sql, p as any[])).rows as Record<string, any>[]; // eslint-disable-line @typescript-eslint/no-explicit-any

  /** Run as an authenticated user (RLS applies), or as `anon` when id is null. Always restores the superuser. */
  async function as<T>(id: string | null, fn: (q: (sql: string, p?: unknown[]) => Promise<Record<string, any>[]>) => Promise<T>): Promise<T> { // eslint-disable-line @typescript-eslint/no-explicit-any
    await db.exec(`set role ${id ? 'authenticated' : 'anon'}; select set_config('request.jwt.claim.sub', '${id ?? ''}', false)`);
    try { return await fn(q); } finally { await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false)`); }
  }
  async function user(handle: string, opts: { old?: boolean; role?: 'moderator' | 'admin'; guidelinesAccepted?: boolean } = {}) {
    const id = uuid();
    await q('insert into auth.users(id, email) values ($1, $2)', [id, `${handle}@example.test`]);
    await q(
      'insert into profiles(id, handle, display_name, created_at, guidelines_accepted_at) values ($1, $2, $3, now() - $4::interval, case when $5 then now() else null end)',
      [id, handle, handle.toUpperCase(), opts.old === false ? '0 minutes' : '3 days', opts.guidelinesAccepted ?? true],
    );
    if (opts.role) await q('insert into user_roles(user_id, role) values ($1, $2)', [id, opts.role]);
    return id;
  }
  return { db, q, as, user, uuid };
}
export type TestDb = Awaited<ReturnType<typeof makeDb>>;
