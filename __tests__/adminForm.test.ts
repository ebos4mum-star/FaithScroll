import { cleanList, cleanTrivia, emptyTrivia, moveItem, referenceHint, removeAt } from '../src/admin/form';
import { validateOwnerFile } from '../src/content/validate';

test('list helpers', () => {
  expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
  expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
  expect(removeAt(['a', 'b', 'c'], 1)).toEqual(['a', 'c']);
  expect(cleanList([' a ', '', '  '])).toEqual(['a']);
});
test('reference hints validate real books and chapters', () => {
  expect(referenceHint('Mark 1:21-28').ok).toBe(true);
  expect(referenceHint('Mark 99:1').ok).toBe(false);
  expect(referenceHint('').ok).toBe(false);
});
test('new trivia gets unique ids and four blank options', () => {
  const q = emptyTrivia(['x-1', 'x-2'], 'x');
  expect(q.id).toBe('x-3'); expect(q.options).toHaveLength(4);
});
test('blank answers are dropped without moving the marked-correct answer', () => {
  const [q] = cleanTrivia([{ id: 'a', question: ' Q ', options: ['one', '', 'three', 'four'], correctIndex: 2, explanation: 'e', reference: 'Mark 1:1' }]);
  expect(q.options).toEqual(['one', 'three', 'four']);
  expect(q.options[q.correctIndex]).toBe('three');
  expect(cleanTrivia([{ id: 'b', question: '', options: ['', '', '', ''], correctIndex: 0, explanation: '', reference: '' }])).toEqual([]);
});
test('rights evidence is preserved on the entry and never required', () => {
  const entry = { id: 'e', status: 'draft' as const, url: 'https://youtu.be/5t6EEYsx81E', title: 't', creator: { name: 'c' }, mediaReview: { watchedBy: '', watchedOn: '', attributionConfirmed: false, embeddingRightsConfirmed: false, evidence: 'Email 2026-01-02' } };
  const r = validateOwnerFile({ version: 1, entries: [entry] }, [], []);
  expect(r.issues.filter((i) => /evidence/.test(i.message))).toEqual([]);
});
