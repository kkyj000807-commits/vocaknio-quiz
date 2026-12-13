import { expect, it, vi } from 'vitest';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import manifest from '../assets/public-book-manifest.json';
import { inspectPublicBook } from '../lib/public-book';
import { createIntegratedWordbook, activateRevisedBook } from '../lib/integrated-wordbook';
import { getStudyVocab, WORDBOOK_VOCAB, SECTION_RANGES, VOCAB } from '../lib/vocab';
import { practiceCandidate } from '../lib/wordbook-practice';
import { createEmptySenseLearningState } from '../lib/learning-state';
import { selectAdaptiveItemNums, createEmptyAdaptiveHistory } from '../lib/adaptive-quiz';
import { getQuizCandidateItems, buildQuizQuestions } from '../lib/quiz-engine';
import { createEmptyQuestionViewState, parseQuizSession, isQuizSessionContentCurrent } from '../lib/quiz-session';

it('preserves the complete ordered registry and restores 20 actual V301 synonym questions', async () => {
  const raw = fs.readFileSync('public/' + manifest.file);
  const data = await inspectPublicBook(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer);
  const current = createIntegratedWordbook(WORDBOOK_VOCAB, data.current);
  const ids = new Set(current.map(item => item.id));
  const historical = createIntegratedWordbook(WORDBOOK_VOCAB, data.historical)
    .filter(item => item.book && !ids.has(item.id)).map(item => ({ ...item, book: { ...item.book!, historical: true } }));
  activateRevisedBook(data.historical, data.current);
  assert.deepStrictEqual(getStudyVocab(), [...current, ...historical]);

  // The old slices have 14,455 source rows assigned to a different printed section.
  const placements = new Map<string, string>();
  for (const entry of data.current.entries) {
    const scope = entry.section === '숙어' ? entry.concept : entry.section;
    for (const id of entry.appIds) placements.set(id, scope === '부록' ? 'APPENDIX' : scope);
  }
  const placed = new Map<string, string>();
  for (const range of SECTION_RANGES) {
    const pool = getQuizCandidateItems({ mode: 'kor-choice', rangeId: range.id, count: 20 });
    for (const row of pool) {
      assert.equal(placed.has(row.id), false, 'duplicate section: ' + row.id);
      placed.set(row.id, range.group!);
    }
  }
  for (const [id, group] of placements) assert.equal(placed.get(id), group, id);
  expect(placed.get('JBKROW000978')).toBe('V301'); // espouse: previously drawn from V101
  const all = getQuizCandidateItems({ mode: 'kor-choice', rangeId: 'all', count: 20 });
  expect(all).toHaveLength(VOCAB.length);
  const excluded = all.find(row => !placed.has(row.id))!;
  expect(excluded).toBeDefined();
  expect(getQuizCandidateItems({ mode: 'kor-choice', count: 1, itemNums: [excluded.num] })).toEqual([excluded]);

  const options = { mode: 'syn-choice', rangeId: 'v301', rangeStart: 8044, rangeEnd: 12897, count: 20, choiceLang: 'korean' } as const;
  const state = createEmptySenseLearningState();
  const candidates = getQuizCandidateItems(options).map(item => practiceCandidate(item, options.mode, state));
  let seed = 31;
  const random = vi.spyOn(Math, 'random').mockImplementation(() => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32));
  try {
    const itemNums = selectAdaptiveItemNums({ ...options, candidates, history: createEmptyAdaptiveHistory(), strategy: 'weighted' });
    const questions = buildQuizQuestions({ ...options, itemNums, preserveItemOrder: true });
    expect(questions).toHaveLength(20);
    expect(questions.every(q => q.mode === options.mode && q.choices.length === 4 && q.choices.filter(c => c.isCorrect).length === 1)).toBe(true);
    const states = questions.map(() => createEmptyQuestionViewState());
    states[0] = { ...states[0], answered: true, selectedChoice: 0 };
    const session = parseQuizSession(JSON.parse(JSON.stringify({ schema: 1, requestKey: 'v301-syn', sessionId: 'fixture',
      currentIndex: 1, completed: false, questions, states })));
    expect(session?.currentIndex).toBe(1);
    expect(session?.states[0].selectedChoice).toBe(0);
    expect(session && isQuizSessionContentCurrent(session)).toBe(true);
  } finally { random.mockRestore(); }
});
