import { afterEach, expect, it, vi } from 'vitest';
import type { VocabItem } from '../lib/vocab';
import { VOCAB, getStudyVocab, registerStudyItems } from '../lib/vocab';
import * as layout from '../lib/integrated-wordbook';
import { getWordbookPracticeItems } from '../lib/wordbook-practice';
import { createEmptySenseLearningState, getLearningTargetState } from '../lib/learning-state';
import { getItemLearningTargets } from '../lib/canonical-learning';

const original = getStudyVocab();
afterEach(() => { registerStudyItems(original); vi.restoreAllMocks(); });
const scope = { rangeId: 'all', concept: '', query: '', bookmarksOnly: false, includeMastered: true };
function row(index: number, order: number): VocabItem {
  const item = VOCAB[index];
  return { ...item, book: { id: 'fixture-' + index, order, section: 'V101', word: item.w, concept: '', chunk: '',
    appIds: [item.id], chapter: null, automaticGrading: false, display: { meaning_display: item.k,
      annotations: [], examples: [`only-searchable-in-note-${index}`], patterns: [] } } };
}

it('orders a range once across queries but recomputes on registration, even with the same array', () => {
  const ordered = vi.spyOn(layout, 'selectBookOrderedItems');
  const a = row(0, 2), b = row(1, 1);
  const rows = [a, b];
  registerStudyItems(rows);
  const read = (query = '') => getWordbookPracticeItems({ ...scope, query }, new Set(), null);
  const first = read();
  expect(first).toEqual([b, a]);
  first.reverse(); // mutations by a consumer must not alter any subsequent list.
  expect(read('ONLY-SEARCHABLE-IN-NOTE-1')).toEqual([b]);
  expect(read('not-a-fixture-hit')).toEqual([]);
  expect(read()).toEqual([b, a]);
  expect(ordered).toHaveBeenCalledTimes(1);
  rows[0] = row(0, 0);
  registerStudyItems(rows);
  expect(read()).toEqual(rows);
  expect(ordered).toHaveBeenCalledTimes(2);
});

it('does not cache a bookmark or MASTER decision as part of the book order', () => {
  const rows = [row(0, 1), row(1, 2)];
  registerStudyItems(rows);
  const bookmarks = new Set([rows[0].num]);
  const state = createEmptySenseLearningState();
  const read = () => getWordbookPracticeItems({ ...scope, bookmarksOnly: true, includeMastered: false }, bookmarks, state);
  expect(read()).toEqual([rows[0]]);
  bookmarks.clear(); bookmarks.add(rows[1].num);
  expect(read()).toEqual([rows[1]]);
  for (const { key } of getItemLearningTargets(rows[1])) state.targets[key] = { ...getLearningTargetState(state, key), status: 'MASTERED' };
  expect(read()).toEqual([]);
  expect(getWordbookPracticeItems(scope, bookmarks, state)).toEqual(rows);
});
