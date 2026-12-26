import { actionsFor, describeAction, validateProjectUrl, validateReason } from '../src/admin/moderation';
import type { QueueItem } from '../src/community/types';

const item = (o: Partial<QueueItem> = {}) => ({ targetType: 'prayer_request', targetState: 'visible', targetAuthor: null as string | null, ...o });
const ids = (r: 'admin' | 'moderator' | null, o: Partial<QueueItem> = {}) => actionsFor(r, item(o)).map((a) => a.id);

describe('moderator console rules', () => {
  it('offers nothing without a role', () => expect(ids(null)).toEqual([]));
  it('moderators cannot ban or reveal anonymous authors; admins can', () => {
    expect(ids('moderator')).not.toContain('ban');
    expect(ids('moderator')).not.toContain('reveal');
    expect(ids('admin')).toEqual(expect.arrayContaining(['ban', 'reveal']));
  });
  it('anonymous authors are not warnable from the list (no identity is shown); named authors are', () => {
    expect(ids('moderator', { targetAuthor: null })).not.toContain('warn');
    expect(ids('moderator', { targetAuthor: 'u1', targetType: 'comment' })).toContain('warn');
  });
  it('hidden content can be restored; visible content can be hidden', () => {
    expect(ids('moderator', { targetState: 'hidden' })).toContain('restore');
    expect(ids('moderator', { targetState: 'hidden' })).not.toContain('hide');
    expect(ids('moderator', { targetState: 'visible' })).toContain('hide');
  });
  it('catalog posts can only be dismissed or marked for unpublishing', () => {
    expect(ids('admin', { targetType: 'post', targetState: null })).toEqual(['dismiss', 'mark_post']);
  });
  it('reasons are mandatory except for dismissal, and reveals need a real explanation', () => {
    const a = (id: string) => actionsFor('admin', item({ targetAuthor: 'u' })).find((x) => x.id === id)!;
    expect(validateReason(a('dismiss'), '')).toBeNull();
    expect(validateReason(a('hide'), ' ')).not.toBeNull();
    expect(validateReason(a('hide'), 'harassment')).toBeNull();
    expect(validateReason(a('reveal'), 'scam')).not.toBeNull();
    expect(validateReason(a('reveal'), 'two members reported a scam')).toBeNull();
  });
  it('only genuine Supabase project URLs are accepted for sign-in', () => {
    expect(validateProjectUrl('https://abcd1234.supabase.co/')).toBe('https://abcd1234.supabase.co');
    for (const bad of ['http://abcd.supabase.co', 'https://abcd.supabase.co.evil.com', 'https://evil.com/abcd.supabase.co', 'https://user@abcd.supabase.co', '']) expect(validateProjectUrl(bad)).toBeNull();
  });
  it('audit actions are human-readable', () => { expect(describeAction('reveal_author')).toMatch(/Revealed/); expect(describeAction('something_new')).toBe('something new'); });
});
