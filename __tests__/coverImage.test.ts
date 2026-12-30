import { coverImageGaps, usableCoverImage } from '../src/content/coverImage';
import type { CoverImage } from '../src/types';
import { validatePack } from '../src/content/validate';
import { LOCATIONS } from '../src/data/locations';

const ok: CoverImage = { url: 'https://example.org/capernaum.jpg', alt: 'Ruins of a synagogue beside the Sea of Galilee', credit: 'Photo: A. Example / Example Archive', licence: 'CC BY 4.0', rightsConfirmed: true, confirmedBy: 'Owner', confirmedOn: '2026-12-01' };

describe('authorized cover images', () => {
  it('shows a photograph only when every rights field is complete', () => {
    expect(usableCoverImage({ coverImage: ok })).toEqual(ok);
    expect(usableCoverImage({})).toBeNull();
    expect(usableCoverImage({ coverImage: { ...ok, rightsConfirmed: false } })).toBeNull();
    expect(usableCoverImage({ coverImage: { ...ok, confirmedBy: ' ' } })).toBeNull();
    expect(usableCoverImage({ coverImage: { ...ok, url: 'http://example.org/a.jpg' } })).toBeNull();
    expect(usableCoverImage({ coverImage: { ...ok, credit: '' } })).toBeNull();
    expect(usableCoverImage({ coverImage: { ...ok, confirmedOn: 'yesterday' } })).toBeNull();
  });
  it('lists what is missing in plain words', () => {
    expect(coverImageGaps({ ...ok, alt: '', licence: '' })).toEqual(['alt text (what the picture shows)', 'licence or permission']);
    expect(coverImageGaps(undefined)).toEqual([]);
  });
  it('the content validator flags an incomplete image on a new pack', () => {
    const base = Object.values(LOCATIONS)[0];
    const out: never[] = [];
    validatePack({ ...base, id: 'test-pack', coverImage: { ...ok, rightsConfirmed: false } }, 'e1', out as never);
    expect((out as { message: string }[]).some((i) => /coverImage is incomplete/.test(i.message))).toBe(true);
  });
  it('bundled content ships no photographs (none are licensed yet)', () => {
    expect(Object.values(LOCATIONS).every((l) => !l.coverImage)).toBe(true);
  });
});
