import vectors from '../backend-tests/risk-vectors.json';
import { checkText, cleanText, contentRisk, safeExternalUrl, RateLimiter, toCommunityError, checkHandle, isScriptureRef, communityConfig, nullCommunity, CommunityError } from '../src/community';

describe('community guard (client-side mirror of database rules)', () => {
  it.each(vectors as [string, number][])('content risk parity: %s', (text, score) => expect(contentRisk(text)).toBe(score));
  it('validates and sanitises text', () => {
    expect(checkText('request', 'hi').ok).toBe(false);
    expect(checkText('request', 'x'.repeat(1001)).ok).toBe(false);
    expect(checkText('comment', 'WhatsApp me about the gift card https://scam.example').ok).toBe(false);
    const r = checkText('comment', 'See https://example.org please');
    expect(r).toMatchObject({ ok: true, willBeReviewed: true });
    expect(cleanText('a‮b\u0007  c\n\n\n\nd')).toBe('ab c\n\nd');
  });
  it('only allows safe https URLs', () => {
    expect(safeExternalUrl('https://www.youtube.com/watch?v=1')).toContain('youtube.com');
    for (const bad of ['javascript:alert(1)', 'http://example.com', 'https://user:pw@example.com', 'https://localhost/x', 'https://127.0.0.1/', 'data:text/html,hi', 'not a url', '', null, undefined, 'https://printer.local/', 'file:///etc/passwd']) expect(safeExternalUrl(bad as string)).toBeNull();
  });
  it('rate limiter allows a burst then reports wait time and recovers', () => {
    let t = 0; const rl = new RateLimiter({ x: { max: 2, perMs: 1000 } }, () => t);
    expect(rl.take('x')).toBe(0); expect(rl.take('x')).toBe(0);
    expect(rl.take('x')).toBe(1000); t = 600; expect(rl.take('x')).toBe(400); t = 1001; expect(rl.take('x')).toBe(0);
    expect(rl.take('unknown')).toBe(0);
  });
  it('maps database errors to friendly codes without leaking details', () => {
    const cases: [string, string][] = [['rate_limited:comment', 'rate_limited'], ['rejected_spam', 'rejected_spam'], ['duplicate', 'duplicate'], ['restricted', 'restricted'], ['profile_required', 'profile_required'], ['not_authenticated', 'not_authenticated'], ['new row violates row-level security policy for table "x"', 'forbidden'], ['TypeError: fetch failed', 'network'], ['weird internal SQL text', 'unknown']];
    for (const [raw, code] of cases) { const e = toCommunityError(new Error(raw)); expect(e.code).toBe(code); expect(e.message).not.toMatch(/SQL|policy|table/); }
  });
  it('handles, scripture references and config', () => {
    expect(checkHandle('grace_1')).toBeNull(); expect(checkHandle('Grace')).not.toBeNull(); expect(checkHandle('ab')).not.toBeNull();
    expect(isScriptureRef('James 1:5')).toBe(true); expect(isScriptureRef('1 John 4:7-8')).toBe(true); expect(isScriptureRef('somewhere')).toBe(false);
    expect(communityConfig({})).toBeNull();
    expect(communityConfig({ EXPO_PUBLIC_SUPABASE_URL: 'https://abc.supabase.co', EXPO_PUBLIC_SUPABASE_ANON_KEY: 'k' })).toEqual({ url: 'https://abc.supabase.co', anonKey: 'k' });
    expect(communityConfig({ EXPO_PUBLIC_SUPABASE_URL: 'http://evil.example', EXPO_PUBLIC_SUPABASE_ANON_KEY: 'k' })).toBeNull();
  });
  it('unconfigured community refuses everything but keeps guests working', async () => {
    expect(nullCommunity.status).toBe('unconfigured');
    expect(await nullCommunity.getSession()).toBeNull();
    await expect(nullCommunity.listWall('all')).rejects.toBeInstanceOf(CommunityError);
    expect(typeof nullCommunity.onAuthChange(() => {})).toBe('function');
  });
});
