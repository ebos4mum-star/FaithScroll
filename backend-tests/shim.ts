/* eslint-disable @typescript-eslint/no-explicit-any */
import type { TestDb } from './pg.ts';

/** A tiny PostgREST/supabase-js look-alike over PGlite: enough of the query-builder API that SupabaseCommunity uses. */
class Query implements PromiseLike<any> {
  private op: 'select' | 'insert' | 'update' | 'delete' = 'select';
  private cols = '*'; private payload: any = null; private wheres: [string, string, unknown][] = [];
  private order_: string | null = null; private limit_: number | null = null; private mode: 'many' | 'single' | 'maybe' = 'many'; private returning = false;
  private t: TestDb; private getUid: () => string | null; private table: string;
  // `getUid` is read lazily, in run(), not captured at construction: a chain like
  // `.from(t).insert({ col: await uid() })` calls `.from()` before the inserted row's own `await uid()`
  // resolves, so a snapshot taken at `.from()` time could still be the pre-sign-in null -- exactly like real
  // supabase-js, which only reads the current session when the request is actually sent, not when the query
  // builder is constructed.
  constructor(t: TestDb, getUid: () => string | null, table: string) { this.t = t; this.getUid = getUid; this.table = table; }
  select(cols = '*') { if (this.op === 'select') this.cols = cols; else { this.returning = true; this.cols = cols; } return this; }
  insert(row: any) { this.op = 'insert'; this.payload = row; return this; }
  update(row: any) { this.op = 'update'; this.payload = row; return this; }
  delete() { this.op = 'delete'; return this; }
  eq(c: string, v: unknown) { this.wheres.push([c, '=', v]); return this; }
  lt(c: string, v: unknown) { this.wheres.push([c, '<', v]); return this; }
  is(c: string, v: null) { this.wheres.push([c, 'is', v]); return this; }
  in(c: string, v: unknown[]) { this.wheres.push([c, 'in', v]); return this; }
  order(c: string, o: { ascending: boolean }) { this.order_ = `${c} ${o.ascending ? 'asc' : 'desc'}`; return this; }
  limit(n: number) { this.limit_ = n; return this; }
  single() { this.mode = 'single'; return this; }
  maybeSingle() { this.mode = 'maybe'; return this; }
  then<R1 = any, R2 = never>(ok?: ((v: any) => R1 | PromiseLike<R1>) | null, err?: ((e: any) => R2 | PromiseLike<R2>) | null) { return this.run().then(ok, err); }
  private async run() {
    const params: unknown[] = []; const p = (v: unknown) => (params.push(v), `$${params.length}`);
    const where = this.wheres.length ? ' where ' + this.wheres.map(([c, o, v]) => (o === 'is' ? `${c} is null` : o === 'in' ? `${c} = any(${p(v)})` : `${c} ${o} ${p(v)}`)).join(' and ') : '';
    let sql: string;
    if (this.op === 'insert') { const k = Object.keys(this.payload); sql = `insert into ${this.table} (${k.join(',')}) values (${k.map((c) => p(this.payload[c])).join(',')})${this.returning ? ` returning ${this.cols}` : ''}`; }
    else if (this.op === 'update') { const k = Object.keys(this.payload); sql = `update ${this.table} set ${k.map((c) => `${c} = ${p(this.payload[c])}`).join(',')}${where}${this.returning ? ` returning ${this.cols}` : ''}`; }
    else if (this.op === 'delete') sql = `delete from ${this.table}${where}`;
    else sql = `select ${this.cols} from ${this.table}${where}${this.order_ ? ` order by ${this.order_}` : ''}${this.limit_ ? ` limit ${this.limit_}` : ''}`;
    try {
      const rows = await this.t.as(this.getUid(), (q) => q(sql, params));
      if (this.mode === 'single') return rows.length === 1 ? { data: rows[0], error: null } : { data: null, error: { message: 'PGRST116 not_found' } };
      if (this.mode === 'maybe') return { data: rows[0] ?? null, error: null };
      return { data: rows, error: null };
    } catch (e: any) { return { data: null, error: { message: String(e.message) } }; }
  }
}

export function shimClient(t: TestDb, uid: string | null): any {
  // `cur` is mutable so a guest client (uid === null) can become a real anonymous user mid-test, exactly
  // like SupabaseCommunity's uid() establishing a session on first write against the real backend.
  let cur = uid;
  let curAnon = false;
  return {
    auth: {
      getSession: async () => ({ data: { session: cur ? { user: { id: cur, email: `${cur}@x.test`, is_anonymous: curAnon } } : null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      signOut: async () => ({ error: null }),
      signInAnonymously: async () => {
        const id = t.uuid();
        await t.q('insert into auth.users(id, is_anonymous) values ($1, true)', [id]);
        cur = id; curAnon = true;
        return { data: { user: { id, email: null, is_anonymous: true } }, error: null };
      },
    },
    from: (table: string) => new Query(t, () => cur, table),
    rpc: (fn: string, args: Record<string, unknown> = {}) => ({
      then: (ok: any, err: any) => (async () => {
        const keys = Object.keys(args);
        try {
          const rows = await t.as(cur, (q) => q(`select * from ${fn}(${keys.map((k, i) => `${k} => $${i + 1}`).join(', ')})`, keys.map((k) => args[k])));
          return { data: rows.length === 1 && Object.keys(rows[0]).length === 1 && Object.keys(rows[0])[0] === fn ? rows[0][fn] : rows, error: null };
        } catch (e: any) { return { data: null, error: { message: String(e.message) } }; }
      })().then(ok, err),
    }),
  };
}
