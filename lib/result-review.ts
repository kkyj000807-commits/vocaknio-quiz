import { summarizeQuizSession, type QuizSession } from '@/lib/quiz-session';
import { getQuestionLearningTargetKey } from '@/lib/canonical-learning';
import type { QuizMode } from '@/lib/vocab';
import { getQuizBookReference } from '@/lib/quiz-book-reference';

export function compressedReview(session: Pick<QuizSession, 'questions' | 'states'>) {
  const nums: number[] = [];
  const keys = new Set<string>();
  const sections = new Map<string, { label: string; nums: number[]; keys: string[] }>();
  let recognized = 0, recalled = 0, mistaken = 0, corrected = 0;
  session.questions.forEach((question, index) => {
    const state = session.states[index];
    if (!state?.answered || !state.preChoice) return;
    const correct = summarizeQuizSession({ questions: [question], states: [state] }).correctCount === 1;
    if (correct && state.firstPick !== undefined && state.firstPick !== state.selectedChoice) {
      corrected++;
    } else if (correct && state.preChoice === 'ready') {
      recalled++;
      return;
    } else if (correct) recognized++;
    else if (!state.skipped && state.preChoice === 'ready') mistaken++;
    const key = getQuestionLearningTargetKey(question);
    if (!keys.has(key)) {
      keys.add(key);
      nums.push(question.item.num);
      const { w, k, id, num } = question.item;
      const scope = getQuizBookReference(w, k, id).scope;
      if (scope) {
        const group = sections.get(scope) ?? { label: scope, nums: [] as number[], keys: [] as string[] };
        group.nums.push(num);
        group.keys.push(key);
        sections.set(scope, group);
      }
    }
  });
  const focus = [...sections.values()].sort((a, b) => b.nums.length - a.nums.length)[0];
  return { recognized, recalled, mistaken, corrected, nums, keys: [...keys],
    focus: focus && focus.nums.length > 1 && focus.nums.length < nums.length ? focus : undefined };
}

// Keep personal retry targets out of HTTP requests, like wordbook practice.
export function parseCompressedReview(fragment?: string) {
  if (!fragment?.startsWith("retry:")) return;
  try {
    const { nums, keys, mode, choiceLang } = JSON.parse(fragment.slice(6));
    if (!["kor-choice","syn-choice","syn-kor-choice","syn-context","syn-context-basic","definition-choice"].includes(mode)
      || (choiceLang !== "english" && choiceLang !== "korean")) return;
    if (!Array.isArray(nums) || !Array.isArray(keys) || !nums.length || nums.length > 200 ||
        nums.length !== keys.length || !nums.every(n => Number.isSafeInteger(n) && n > 0) ||
        !keys.every(k => typeof k === "string" && k.trim())) return;
    return { bookmarkNums: nums.join(","), reviewKeys: JSON.stringify(keys), mode: mode as QuizMode,
      choiceLang: choiceLang as "english" | "korean", count: nums.length };
  } catch { return; }
}

/** Retain exact failed targets and mode; never merge a user's stored records. */
export function resultReviewParams(session: Pick<QuizSession, 'questions' | 'states'>, mode: QuizMode, choiceLang: string) {
  const keys = session.questions.flatMap((question, index) => {
    const state = session.states[index];
    return state?.answered && summarizeQuizSession({ questions: [question], states: [state] }).wrongCount
      ? [getQuestionLearningTargetKey(question)] : [];
  });
  return { reviewMode: mode, choiceLang, reviewKeys: JSON.stringify([...new Set(keys)]),
    ...(mode === 'sentence-completion' ? { logicPractice: '1' } : {}) };
}
