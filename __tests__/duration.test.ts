import { assessDuration, DURATION, fmtDuration } from '../src/content/duration';
import { confirmRelevance, markUnsuitable, replaceVideo, setDuration, approveEntry, tryMove } from '../src/admin/logic';
import { validateOwnerFile, type OwnerEntry, type OwnerFile } from '../src/content/validate';

const entry = (o: Partial<OwnerEntry> = {}): OwnerEntry => ({ id: 'e1', status: 'draft', url: 'https://www.youtube.com/shorts/2hyRFNAJ2js', title: 'T', creator: { name: 'C' }, ...o });
const file = (e: OwnerEntry): OwnerFile => ({ version: 1, entries: [e] });
const errs = (e: OwnerEntry) => validateOwnerFile(file(e), [], []).issues.filter((i) => i.level === 'error' && /second|duration|Duration/.test(i.message));

describe('duration policy', () => {
  it('classifies by the policy bands', () => {
    expect(assessDuration({}).level).toBe('unknown');
    expect(assessDuration({ durationSec: 30 }).level).toBe('preferred');
    expect(assessDuration({ durationSec: 90 }).level).toBe('preferred');
    expect(assessDuration({ durationSec: 15 }).level).toBe('acceptable');
    expect(assessDuration({ durationSec: 29 }).suitable).toBe(true);
    expect(assessDuration({ durationSec: 91 }).level).toBe('acceptable');
    expect(assessDuration({ durationSec: DURATION.max }).suitable).toBe(true);
    expect(assessDuration({ durationSec: 181 })).toMatchObject({ level: 'long', suitable: false });
    expect(assessDuration({ durationSec: 0 }).level).toBe('invalid');
  });
  it('under 15 s needs a complete manual exception; over 180 s never does', () => {
    expect(assessDuration({ durationSec: 10 }).suitable).toBe(false);
    expect(assessDuration({ durationSec: 10, durationException: { by: 'Ann', on: '2026-12-15', reason: '' } }).suitable).toBe(false);
    expect(assessDuration({ durationSec: 10, durationException: { by: 'Ann', on: '2026-12-15', reason: 'A single striking shot of the empty tomb' } }).suitable).toBe(true);
    expect(assessDuration({ durationSec: 300, durationException: { by: 'Ann', on: '2026-12-15', reason: 'x' } }).suitable).toBe(false);
  });
  it('formats m:ss', () => expect(fmtDuration(75)).toBe('1:15'));
  it('validation: unknown is a warning in review but an error to approve/publish; too long or too short is an error from review on', () => {
    expect(errs(entry({ status: 'review' }))).toHaveLength(0);
    expect(errs(entry({ status: 'approved' })).length).toBe(1);
    expect(errs(entry({ status: 'review', durationSec: 200 })).length).toBe(1);
    expect(errs(entry({ status: 'review', durationSec: 8 })).length).toBe(1);
    expect(errs(entry({ status: 'review', durationSec: 45 }))).toHaveLength(0);
    expect(errs(entry({ status: 'draft', durationSec: 999 }))).toHaveLength(0); // drafts may be incomplete
  });
  it('approval is refused without a known, suitable duration (and still does not publish)', () => {
    const r = approveEntry(file(entry({ status: 'review' })), 'e1', 'Ann', '2026-12-15', [], []);
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/Duration not recorded/);
  });
  it('setDuration records source and keeps an exception only for short videos', () => {
    const f = file(entry());
    const a = setDuration(f, 'e1', 12, 'staff', { by: 'Ann', on: '2026-12-15', reason: 'Short but powerful' });
    expect(a.ok && a.file.entries[0]).toMatchObject({ durationSec: 12, durationSource: 'staff', durationException: { by: 'Ann' } });
    const b = setDuration(f, 'e1', 60, 'official', { by: 'Ann', on: '2026-12-15', reason: 'x' });
    expect(b.ok && b.file.entries[0].durationException).toBeUndefined();
    expect(setDuration(f, 'e1', -3, 'staff').ok).toBe(false);
  });
  it('marking a video unsuitable takes it out of circulation, and replacing it restarts review but keeps the teaching', () => {
    const f = file(entry({ status: 'review', durationSec: 45, pack: 'p1', mediaReview: { watchedBy: 'A', watchedOn: '2026-12-15', attributionConfirmed: true, embeddingRightsConfirmed: true } }));
    expect(markUnsuitable(f, 'e1', 'no').ok).toBe(false);
    const m = markUnsuitable(f, 'e1', 'Embedding is disabled by the owner');
    expect(m.ok && m.file.entries[0]).toMatchObject({ status: 'rejected', unsuitableReason: 'Embedding is disabled by the owner' });
    const r = replaceVideo(m.file, 'e1', 'https://www.youtube.com/shorts/0sh42flfjkw');
    expect(r.ok).toBe(true);
    const e = r.file.entries[0];
    expect(e).toMatchObject({ status: 'draft', url: 'https://www.youtube.com/shorts/0sh42flfjkw', pack: 'p1' });
    expect(e.durationSec).toBeUndefined(); expect(e.mediaReview).toBeUndefined(); expect(e.approval).toBeUndefined();
    expect(replaceVideo(m.file, 'e1', 'https://example.com/x').ok).toBe(false);
  });
  it('a published entry is unpublished, not deleted, when marked unsuitable; it cannot be replaced until then', () => {
    const f = file(entry({ status: 'ready' }));
    expect(replaceVideo(f, 'e1', 'https://www.youtube.com/shorts/0sh42flfjkw').ok).toBe(false);
    const m = markUnsuitable(f, 'e1', 'The creator removed embedding');
    expect(m.ok && m.file.entries[0].status).toBe('unpublished');
  });
  it('after a replacement, approval needs a named relevance review of the explanation, Scripture and prayer', () => {
    const base = file(entry({ status: 'rejected', durationSec: 45, pack: 'capernaum' }));
    const r = replaceVideo(base, 'e1', 'https://www.youtube.com/shorts/0sh42flfjkw');
    expect(r.ok && r.file.entries[0].replacedOn).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const inReview = { ...r.file, entries: [{ ...r.file.entries[0], status: 'review' as const, durationSec: 45 }] };
    const refused = approveEntry(inReview, 'e1', 'Ann', '2026-12-15', ['capernaum'], []);
    expect(refused.ok).toBe(false); expect(refused.reason).toMatch(/replaced: a named reviewer/);
    expect(confirmRelevance(inReview, 'e1', '', '2026-12-15').ok).toBe(false);
    const c = confirmRelevance(inReview, 'e1', 'Ann', '2026-12-15');
    expect(c.ok && approveEntry(c.file, 'e1', 'Ann', '2026-12-15', ['capernaum'], []).reason).not.toMatch(/replaced: a named reviewer/);
    // replacing again clears a previous confirmation
    const again = c.ok && replaceVideo({ ...c.file, entries: [{ ...c.file.entries[0], status: 'draft' }] }, 'e1', 'https://www.youtube.com/shorts/gngOh2hFEEs');
    expect(again && again.ok && again.file.entries[0].relevanceReview).toBeUndefined();
  });
  it('publishing path still requires approval first (editorial approval and publishing stay separate)', () => {
    const f = file(entry({ status: 'review', durationSec: 45 }));
    expect(tryMove(f, 'e1', 'ready', [], []).ok).toBe(false);
  });
});
