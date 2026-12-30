// Seeds a temp content folder with three signed releases for the dashboard browser test. FICTIONAL reviewers; test fixture only.
import { generate, readState, saveFile } from '../admin/api';
import { LOCATIONS } from '../src/data/locations';
import type { OwnerEntry } from '../src/content/validate';

const R = { by: 'Fictional Test Reviewer', on: '2027-01-01' };
const mk = (id: string, yt: string, over: Partial<OwnerEntry> = {}): OwnerEntry => ({
  id, status: 'ready', url: `https://www.youtube.com/watch?v=${yt}`, title: `Story ${id}`, creator: { name: 'A Creator' }, ownerConfirmedEmbedRights: true, durationSec: 45,
  newPack: { ...(LOCATIONS.capernaum as object), id: `${id}-pack`, review: { biblical: R, historical: R, theological: R } } as OwnerEntry['newPack'],
  mediaReview: { watchedBy: R.by, watchedOn: R.on, attributionConfirmed: true, embeddingRightsConfirmed: true },
  ...over,
});
export function seed(root: string) {
  const put = (entries: OwnerEntry[]) => saveFile(root, { version: 1, entries }, readState(root).rev);
  put([mk('alpha', '5t6EEYsx81E')]); generate(root, true);
  put([mk('alpha', '5t6EEYsx81E'), mk('gamma', 'Cxqe8_Ufjo8')]); generate(root, true);
  put([mk('alpha', '5t6EEYsx81E'), mk('gamma', 'Cxqe8_Ufjo8', { status: 'unpublished' })]); generate(root, true);
}
