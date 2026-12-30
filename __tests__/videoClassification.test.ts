import { classificationOf, isFullViewportEligible, isSupplementary } from '../src/media/classification';
import type { Post } from '../src/types';

function post(overrides: Partial<Post> = {}): Post {
  return {
    id: 'p1', title: 'Title', media: { provider: 'youtube', format: 'video', id: 'x', url: 'https://youtube.com/x' },
    creator: { name: 'Creator' }, sourcePlatform: 'YouTube', verification: { status: 'unverified', checkedOn: '2026-01-01', method: 'manual' },
    biblicalLocation: null, pack: {} as Post['pack'],
    ...overrides,
  };
}

describe('Immersive Reel Video Standard: video classification', () => {
  it('an explicit classification is always used as-is', () => {
    const p = post({ videoClassification: { classification: 'authorized-vertical-adaptation', orientation: 'vertical', dimensions: { width: 1080, height: 1920 }, rights: { source: 'Owner', rightsHolder: 'Owner', licence: 'Permission granted', attribution: 'Owner', permittedTransformations: ['crop-to-vertical'], confirmedBy: 'Editor', confirmedOn: '2026-01-01' } } });
    expect(classificationOf(p).classification).toBe('authorized-vertical-adaptation');
    expect(isFullViewportEligible(p)).toBe(true);
  });

  it('an authorized post with no explicit classification defaults to an eligible original vertical Reel', () => {
    const p = post({ media: { provider: 'authorized', format: 'carousel', id: 'x', url: 'https://x' } });
    expect(classificationOf(p).classification).toBe('original-vertical-reel');
    expect(isFullViewportEligible(p)).toBe(true);
  });

  it('a bare third-party embed defaults to embedded-third-party and is never full-viewport eligible', () => {
    const p = post();
    expect(classificationOf(p).classification).toBe('embedded-third-party');
    expect(isFullViewportEligible(p)).toBe(false);
  });

  it('an embedded-third-party post is never eligible even if someone mistakenly marks it vertical', () => {
    const p = post({ videoClassification: { classification: 'embedded-third-party', orientation: 'vertical', dimensions: { width: 1080, height: 1920 }, rights: { source: 'YouTube', rightsHolder: 'Creator', licence: 'YouTube embed terms', attribution: 'Creator', permittedTransformations: [], confirmedBy: 'Editor', confirmedOn: '2026-01-01' } } });
    expect(isFullViewportEligible(p)).toBe(false);
  });

  it('supplementary documentary and talking-head classifications are flagged as supplementary, not full-viewport eligible', () => {
    const doc = post({ videoClassification: { classification: 'supplementary-documentary', orientation: 'landscape', dimensions: { width: 1920, height: 1080 }, rights: { source: 'Producer', rightsHolder: 'Producer', licence: 'Licensed', attribution: 'Producer', permittedTransformations: [], confirmedBy: 'Editor', confirmedOn: '2026-01-01' } } });
    const talk = post({ videoClassification: { classification: 'talking-head-educational', orientation: 'landscape', dimensions: { width: 1920, height: 1080 }, rights: { source: 'Teacher', rightsHolder: 'Teacher', licence: 'Licensed', attribution: 'Teacher', permittedTransformations: [], confirmedBy: 'Editor', confirmedOn: '2026-01-01' } } });
    expect(isSupplementary(doc)).toBe(true);
    expect(isFullViewportEligible(doc)).toBe(false);
    expect(isSupplementary(talk)).toBe(true);
  });

  it('an original vertical Reel is never flagged supplementary', () => {
    const p = post({ videoClassification: { classification: 'original-vertical-reel', orientation: 'vertical', dimensions: { width: 1080, height: 1920 }, rights: { source: 'FaithScroll', rightsHolder: 'FaithScroll', licence: 'Owned', attribution: 'FaithScroll', permittedTransformations: [], confirmedBy: 'Editor', confirmedOn: '2026-01-01' } } });
    expect(isSupplementary(p)).toBe(false);
  });
});
