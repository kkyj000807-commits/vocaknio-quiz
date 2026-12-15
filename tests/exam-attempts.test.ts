import { expect, it } from 'vitest';
import { emptyExamHistory, isExamHistory, summarizeExams, updateExamItem, type ExamIdentity } from '../lib/exam-attempts';

const ref: ExamIdentity = { school: '가천대', year: 2026, form: '', kind: 'logic', sourceSha256: 'a'.repeat(64), number: 12 };
const wrongDelayMs = 43_200_000;
const start = 1_750_000_000_000;
function attempt(revision: number, at: number, pick: number, revealed = false) {
  return { id: 'id-' + revision, expectedRevision: revision, at, pick, answer: 2, revealed, elapsedMs: null, wrongDelayMs };
}

it('keeps early and revealed corrections separate from the due blind attempt on the same question', () => {
  const h = emptyExamHistory();
  const due = start + wrongDelayMs;
  updateExamItem(h, ref, 4, {}, attempt(0, start, 3));
  updateExamItem(h, ref, 4, {}, attempt(1, start + 100, 2));
  expect(summarizeExams(h, due - 1).scheduled).toEqual([{ ...ref, dueAt: due }]);
  updateExamItem(h, ref, 4, {}, attempt(2, due, 2, true));
  expect(summarizeExams(h, due).due).toHaveLength(1);
  updateExamItem(h, ref, 4, {}, attempt(3, due + 1, 2));
  expect(summarizeExams(h, due + 1)).toMatchObject({
    total: 4, first: { graded: 1, correct: 0 }, delayed: { graded: 1, correct: 1 },
    retry: { graded: 2, correct: 2 }, due: [], scheduled: [], wrong: [],
  });
  expect(isExamHistory(h)).toBe(true);
});

it('does not grade or schedule unverified questions, nor conflate distinct forms, schools or kinds', () => {
  const h = emptyExamHistory();
  updateExamItem(h, ref, 4, {}, { ...attempt(0, start, 1), answer: undefined });
  const forms = [{form:'B'}, {school:'중앙대'}, {kind:'vocabulary' as const}, {number:14}, {year:2025}, {sourceSha256:'b'.repeat(64)}];
  for (const [index, update] of forms.entries())
    updateExamItem(h, {...ref, ...update}, 4, {}, {...attempt(0, start, 2), id:'other-' + index});
  expect(summarizeExams(h, start)).toMatchObject({
    total: 7, unknown: 1, first: { graded: 6, correct: 6 }, pending: [{...ref, dueAt:null}], due: [], scheduled: [],
  });
  expect(isExamHistory(h)).toBe(true);
});

it('bounds details without losing first evidence, totals or the outstanding due check', () => {
  const h = emptyExamHistory();
  for (let n = 0; n < 80; n++) updateExamItem(h, ref, 4, {}, attempt(n, start + n, 1));
  const [item] = h.items;
  expect(item.attempts).toHaveLength(16);
  expect(item.attempts[0].id).toBe('id-0');
  expect(item.attempts.at(-1)?.id).toBe('id-79');
  expect(isExamHistory(h)).toBe(true);
  expect(() => updateExamItem(h, ref, 4, {}, attempt(1, start + 1, 1))).toThrow('Stale');
  expect(summarizeExams(h, start + 80)).toMatchObject({ total: 80, first: { graded: 1 }, retry: { graded: 79 },
    scheduled: [{ ...ref, dueAt: start + 79 + wrongDelayMs }] });
  item.attempts[1].id = item.attempts[0].id;
  expect(isExamHistory(h)).toBe(false);
});
