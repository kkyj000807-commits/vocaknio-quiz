import { beforeEach, describe, expect, it, vi } from "vitest";
import { buildQuizQuestions } from "@/lib/quiz-engine";
import {
  createEmptyQuestionViewState,
  parseQuizSession,
  QUIZ_SESSION_ARCHIVE_KEY,
  QUIZ_SESSION_KEY,
  resumableQuizSession,
  summarizeQuizSession,
  type QuizSession,
} from "@/lib/quiz-session";
import type { QuizMode } from "@/lib/vocab";
import { compressedReview, parseCompressedReview, resultReviewParams } from '@/lib/result-review';
import { canReorderQuizQuestion } from '@/lib/quiz-navigation';
import { getQuestionLearningTargetKey, parseLearningReviewKeys } from '@/lib/canonical-learning';

const disk = vi.hoisted(() => ({
  values: new Map<string, string>(),
  fail: false,
  readFail: false,
}));
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    async getItem(key: string) {
      if (disk.readFail) throw Error("read failure");
      return disk.values.get(key) ?? null;
    },
    async multiSet(entries: [string, string][]) {
      if (disk.fail) throw Error("full");
      for (const [k, v] of entries) disk.values.set(k, v);
    },
    async setItem(key: string, value: string) {
      if (disk.fail) throw Error("full");
      disk.values.set(key, value);
    },
    async removeItem(key: string) { disk.values.delete(key); },
  },
}));
let store: typeof import("@/lib/store");
beforeEach(async () => {
  vi.resetModules();
  disk.values.clear();
  disk.fail = false;
  disk.readFail = false;
  store = await import("@/lib/store");
});

function session(mode: QuizMode = "kor-choice"): QuizSession {
  const questions = buildQuizQuestions({ mode, rangeId: "v101", count: 3 });
  expect(questions).toHaveLength(3);
  return {
    schema: 1,
    requestKey: `v101/${mode}`,
    sessionId: "resume-test",
    questions,
    states: questions.map(() => createEmptyQuestionViewState()),
    currentIndex: 0,
    completed: false,
  };
}

it("restores recall before grading and compresses only marked, graded targets", async () => {
  const s = session();
  s.states[0].preChoice = "blank";
  s.states[0].firstPick = 0;
  expect(parseQuizSession({ ...s, states: [{ ...s.states[0], firstPick: 4 }, ...s.states.slice(1)] })).toBeNull();
  expect(canReorderQuizQuestion(s.states[0])).toBe(false);
  await store.saveQuizSession(s);
  expect(await store.loadQuizSession()).toEqual(s);
  expect(summarizeQuizSession(s)).toMatchObject({ correctCount: 0, wrongCount: 0 });
  expect(compressedReview(s).nums).toEqual([]);
  s.states[0].firstPick = undefined;
  s.states.forEach((row, i) => {
    row.preChoice = i === 0 ? "blank" : "ready";
    row.answered = true;
    row.selectedChoice = s.questions[i].choices.findIndex(c => c.isCorrect === (i !== 1));
  });
  const recap = compressedReview(s);
  expect(recap).toMatchObject({ recalled: 1, recognized: 1, mistaken: 1,
    nums: s.questions.slice(0, 2).map(q => q.item.num), keys: s.questions.slice(0, 2).map(getQuestionLearningTargetKey) });
  const request = parseCompressedReview("retry:" + JSON.stringify({ ...recap, mode: "syn-context", choiceLang: "english" }))!;
  expect(request).toMatchObject({count: 2, mode: "syn-context", choiceLang: "english"});
  expect(parseCompressedReview("retry:" + JSON.stringify(recap))).toBeUndefined();
  expect(parseLearningReviewKeys(request.reviewKeys, s.questions.map(q => q.item))).toEqual(recap.keys);
  expect(parseCompressedReview('retry:{"nums":[],"keys":[]}')).toBeUndefined();
  expect(parseCompressedReview("retry:bad")).toBeUndefined();
  s.states[2].skipped = true;
  s.states[2].selectedChoice = null;
  expect(compressedReview(s)).toMatchObject({ mistaken: 1, recalled: 0, nums: s.questions.map(q => q.item.num) });
});

it('retains the exact failed target, question mode and language for result review without mutating records', () => {
  const saved = session();
  saved.states[0] = { ...createEmptyQuestionViewState(), answered: true, skipped: true };
  saved.states[1] = { ...createEmptyQuestionViewState(), answered: true, selectedChoice: saved.questions[1].choices.findIndex(c => c.isCorrect) };
  const before = JSON.stringify(saved);
  expect(resultReviewParams(saved, 'kor-choice', 'korean')).toEqual({ reviewMode: 'kor-choice', choiceLang: 'korean', reviewKeys: JSON.stringify([getQuestionLearningTargetKey(saved.questions[0])]) });
  expect(JSON.stringify(saved)).toBe(before);
  expect(resultReviewParams({ questions: saved.questions, states: saved.questions.map(() => createEmptyQuestionViewState()) }, 'kor-choice', 'korean').reviewKeys).toBe('[]');
});

it('restores percent-decoded legacy synonym review keys without merging dictionary senses or records', () => {
  const options = { mode: 'syn-choice' as const, itemNums: [8047, 10917], count: 2 };
  const original = buildQuizQuestions(options);
  expect(original).toHaveLength(2);
  const exactKeys = original.map(getQuestionLearningTargetKey);
  const items = original.map(question => question.item);
  const before = JSON.stringify(original);
  const parsed = parseLearningReviewKeys(decodeURIComponent(JSON.stringify(exactKeys)), items);
  expect(parsed).toEqual(exactKeys);
  const reviewed = buildQuizQuestions({ ...options, learningTargetKeys: parsed });
  expect(reviewed).toHaveLength(2);
  expect(new Set(reviewed.map(getQuestionLearningTargetKey))).toEqual(new Set(exactKeys));
  expect(JSON.stringify(original)).toBe(before);
  const unknown = 'legacy:v1:word:enthrall:다른 뜻';
  expect(parseLearningReviewKeys(JSON.stringify([unknown]), items)).toEqual([unknown]);
  expect(buildQuizQuestions({ ...options, learningTargetKeys: [unknown] })).toHaveLength(0);
});

describe("문제 풀이 중단 복원", () => {
  it("keeps one resume slot through an adaptive swap, without cloning or altering old archives", async () => {
    const s = session();
    s.states[0] = { ...s.states[0], answered: true, selectedChoice: 0 };
    const archive = JSON.stringify({ schema: 1, sessions: [JSON.stringify({ ...s, sessionId: "prior" })] });
    disk.values.set(QUIZ_SESSION_ARCHIVE_KEY, archive);
    await store.saveQuizSession(s);
    const [a, b, c] = s.questions;
    const next = { ...s, questions: [a, c, b], currentIndex: 1 };
    await store.saveQuizSession(next);
    expect(disk.values.get(QUIZ_SESSION_ARCHIVE_KEY)).toBe(archive);
    disk.fail = true;
    await store.saveQuizSession(next); // duplicate effect after the navigation write
    expect(store.getQuizStorageIssue()).toBeNull();
    disk.fail = false;
    vi.resetModules();
    const reopened = await import("@/lib/store");
    expect(await reopened.loadQuizSessionForStudy(s.requestKey)).toEqual({ session: next, archived: false });
  });

  it("keeps exact pre-swap bytes for altered questions, state, draft, hint or request", async () => {
    const s = session();
    s.states[0] = { ...s.states[0], answered: true, selectedChoice: 0 };
    for (const change of ["question", "answer", "draft", "hint", "request", "replacement"]) {
      const original = structuredClone(s);
      if (change === "draft") original.states[1].typedAnswer = "draft";
      if (change === "hint") original.states[2].hintLevel = 1;
      const next = structuredClone(original);
      next.currentIndex = 1;
      [next.questions[1], next.questions[2]] = [next.questions[2], next.questions[1]];
      if (change === "question") next.questions[1].choices.reverse();
      if (change === "answer") next.states[0].selectedChoice = 1;
      if (change === "request") next.requestKey += "/different";
      if (change === "replacement") next.sessionId = "new";
      const raw = JSON.stringify(original, null, 2);
      disk.values.set(QUIZ_SESSION_KEY, raw);
      disk.values.delete(QUIZ_SESSION_ARCHIVE_KEY);
      await store.saveQuizSession(next);
      expect(JSON.parse(disk.values.get(QUIZ_SESSION_ARCHIVE_KEY)!).sessions, change).toEqual([raw]);
    }
  });

  it("does not mistake a pending identical save for durable storage", async () => {
    const s = session();
    disk.fail = true;
    await store.saveQuizSession(s);
    expect(store.getQuizStorageIssue()).not.toBeNull();
    disk.fail = false;
    await store.saveQuizSession(s);
    expect(disk.values.get(QUIZ_SESSION_KEY)).toBe(JSON.stringify(s));
    expect(store.getQuizStorageIssue()).toBeNull();
  });

  it("restores old book audio audit metadata only when all study content is identical", async () => {
    const s = session("flashcard");
    const { VOCAB_BY_NUM } = await import("@/lib/vocab");
    const q = s.questions[0];
    const pronunciation = { ipa: "ipa", korean_pronunciation: "발음", pronunciation_status: "reviewed" };
    const book = { id: "row", section: "V101", order: 1, word: q.item.w, appIds: [q.item.id],
      concept: "", chunk: "", chapter: null, automaticGrading: false, pronunciation };
    const current = { ...q.item, book };
    VOCAB_BY_NUM.set(current.num, current);
    const originalAudio = { ...pronunciation, evidence_fields: ["source"] };
    q.item = { ...current, book: { ...book, pronunciation: originalAudio } };
    const raw = JSON.stringify(s);
    disk.values.set(QUIZ_SESSION_KEY, raw);
    expect(await store.loadQuizSessionForStudy(s.requestKey)).toEqual({ session: s, archived: false });
    expect(disk.values.get(QUIZ_SESSION_KEY)).toBe(raw);
    originalAudio.ipa = "different";
    disk.values.set(QUIZ_SESSION_KEY, JSON.stringify(s));
    expect(await store.loadQuizSessionForStudy(s.requestKey)).toEqual({ session: null, archived: true });
    expect(JSON.parse(disk.values.get(QUIZ_SESSION_ARCHIVE_KEY)!).sessions).toEqual([JSON.stringify(s)]);
  });

  it('restores scoped study without regrading and separates a changed concept', async () => {
    const original = session();
    const scope = { rangeId: 'v101', concept: 'selected', query: '', bookmarksOnly: true, includeMastered: false };
    const request = { mode: 'kor-choice', rangeStart: 0, rangeEnd: 999, count: 3, rangeId: 'v101', choiceLang: 'korean', itemNums: [], wordbookScope: JSON.stringify(scope) };
    original.requestKey = JSON.stringify(request);
    original.currentIndex = 1;
    original.states[0] = { ...original.states[0], answered: true, selectedChoice: original.questions[0].choices.findIndex(choice => choice.isCorrect) };
    await store.saveQuizSession(original);
    const before = new Map(disk.values);
    vi.resetModules(); const reopened = await import('@/lib/store');
    expect(await reopened.loadQuizSessionForStudy(original.requestKey)).toEqual({ session: original, archived: false });
    expect(disk.values).toEqual(before);
    const changed = JSON.stringify({ ...request, wordbookScope: JSON.stringify({ ...scope, concept: 'other' }) });
    expect((await reopened.loadQuizSessionForStudy(changed)).session).toBeNull();
    expect(disk.values.get('vocaknio_stats')).toBe(before.get('vocaknio_stats'));
    expect(disk.values.get('vocaknio_bookmarks')).toBe(before.get('vocaknio_bookmarks'));
  });
  it("restores original choices, answer and position after example-only enrichment", async () => {
    const original = session("definition-choice");
    for (const q of original.questions) {
      if (q.definitionRecall) q.definitionRecall = { ...q.definitionRecall, examples: [] };
    }
    original.currentIndex = 1;
    original.states[0] = { ...original.states[0], answered: true, selectedChoice: 0 };
    disk.values.set(QUIZ_SESSION_KEY, JSON.stringify(original));
    expect(await store.loadQuizSessionForStudy(original.requestKey)).toEqual({ session: original, archived: false });
    expect(disk.values.get(QUIZ_SESSION_KEY)).toBe(JSON.stringify(original));
  });
  it("blocks an unreadable original rather than silently creating a new study session", async () => {
    disk.values.set(QUIZ_SESSION_KEY, "not valid JSON");
    await expect(store.loadQuizSessionForStudy("v101/kor-choice")).rejects.toThrow();
    expect(disk.values.get(QUIZ_SESSION_KEY)).toBe("not valid JSON");
  });
  it.each<QuizMode>([
    "definition-choice",
    "kor-choice",
    "syn-choice",
    "syn-kor-choice",
    "flashcard",
    "syn-type",
  ])("%s 문제·선택지 순서를 새 앱 실행에서 그대로 복원한다", async (mode) => {
    const original = session(mode);
    await store.saveQuizSession(original);
    vi.resetModules();
    const reopened = await import("@/lib/store");
    const saved = await reopened.loadQuizSession();
    expect(resumableQuizSession(saved, original.requestKey)).toEqual(original);
  });

  it("선택·패스·이전 위치 복원은 누적 통계와 노출을 다시 늘리지 않는다", async () => {
    const s = session();
    await store.prepareAdaptiveQuizSession({
      sessionId: s.sessionId,
      rangeId: "v101",
      mode: "kor-choice",
      count: 3,
      candidates: s.questions.map((q) => ({ num: q.item.num })),
    });
    const first = s.questions[0];
    s.states[0] = {
      ...s.states[0],
      answered: true,
      selectedChoice: first.choices.findIndex((c) => c.isCorrect),
    };
    const answer = {
      sessionId: s.sessionId,
      itemNum: first.item.num,
      mode: "kor-choice",
      outcome: "correct" as const,
    };
    await store.recordOneAnswer(true, undefined, answer, s);
    s.states[1] = { ...s.states[1], answered: true, skipped: true };
    s.currentIndex = 1;
    await store.recordOneAnswer(
      false,
      s.questions[1].item.num,
      { ...answer, itemNum: s.questions[1].item.num, outcome: "skip" },
      s,
    );
    const before = await store.loadAdaptiveQuizHistory();
    vi.resetModules();
    const reopened = await import("@/lib/store");
    const restored = (await reopened.loadQuizSession())!;
    expect(restored).toEqual(s);
    expect(summarizeQuizSession(restored)).toMatchObject({
      correctCount: 1,
      wrongCount: 1,
    });
    await reopened.recordOneAnswer(true, undefined, answer, restored);
    expect(await reopened.loadStats()).toMatchObject({
      totalAnswered: 2,
      totalCorrect: 1,
    });
    expect(await reopened.loadAdaptiveQuizHistory()).toEqual(before);
  });

  it("직접 입력 초안·힌트와 플래시카드 공개/평가 상태를 보존한다", async () => {
    const typed = session("syn-type");
    typed.states[0].typedAnswer = "draft";
    typed.states[0].hintLevel = 2;
    await store.saveQuizSession(typed);
    expect(await store.loadQuizSession()).toEqual(typed);
    const flash = session("flashcard");
    flash.states[0].revealed = true;
    flash.states[1] = {
      ...flash.states[1],
      revealed: true,
      answered: true,
      flashGrade: "wrong",
    };
    flash.states[2] = {
      ...flash.states[2],
      revealed: true,
      answered: true,
      mastered: true,
    };
    await store.saveQuizSession(flash);
    expect(
      summarizeQuizSession((await store.loadQuizSession())!),
    ).toMatchObject({ correctCount: 1, wrongCount: 1 });
  });

  it("완료·다른 범위·갱신된 뜻은 중단 문제로 복원하지 않는다", () => {
    const s = session();
    expect(resumableQuizSession(s, "another-range")).toBeNull();
    expect(
      resumableQuizSession({ ...s, completed: true }, s.requestKey),
    ).toBeNull();
    s.questions = structuredClone(s.questions);
    s.questions[0].item.k = "outdated";
    expect(resumableQuizSession(s, s.requestKey)).toBeNull();
  });

  it("늦게 도착한 진행 저장이 완료 표시를 되돌리지 않는다", async () => {
    const s = session();
    await Promise.all([
      store.saveQuizSession({ ...s, completed: true }),
      store.saveQuizSession(s),
    ]);
    expect((await store.loadQuizSession())?.completed).toBe(true);
  });

  it("저장 실패 후 최신 위치를 재시도하고 새 앱 실행에서 복원한다", async () => {
    const s = session();
    disk.fail = true;
    await store.saveQuizSession(s);
    s.currentIndex = 2;
    await store.saveQuizSession(s);
    expect(store.getLearningStorageIssue()).not.toBeNull();
    disk.fail = false;
    await store.retryLearningStorage();
    vi.resetModules();
    const reopened = await import("@/lib/store");
    expect(await reopened.loadQuizSession()).toEqual(s);
  });

  it("깨진 중단 기록은 덮어쓰지 않고 경고한다", async () => {
    disk.values.set(QUIZ_SESSION_KEY, "{broken");
    expect(await store.loadQuizSession()).toBeNull();
    await store.saveQuizSession(session());
    expect(disk.values.get(QUIZ_SESSION_KEY)).toBe("{broken");
    expect(store.getLearningStorageIssue()).not.toBeNull();
  });

  it.each<QuizMode>(["kor-choice", "syn-choice"])("%s 잘못된 정답 키도 원본을 보존하며 복원을 거절한다", async (mode) => {
    const corrupt = session(mode);
    const q = corrupt.questions[0];
    const wrong = q.choices.find(c => !c.isCorrect)!;
    q.choices.forEach(c => { c.isCorrect = c.id === wrong.id; });
    q.correct = wrong.label;
    const raw = JSON.stringify(corrupt);
    disk.values.set(QUIZ_SESSION_KEY, raw);
    expect(await store.loadQuizSession()).toBeNull();
    await store.saveQuizSession(session(mode));
    expect(disk.values.get(QUIZ_SESSION_KEY)).toBe(raw);
    expect(store.getLearningStorageIssue()).not.toBeNull();
  });

  it("중복 선택지·정답 누락·범위 밖 위치·모순된 응답은 거절한다", () => {
    const s = session();
    expect(parseQuizSession({ ...s, currentIndex: 3 })).toBeNull();
    const duplicate = structuredClone(s);
    duplicate.questions[0].choices[1] = duplicate.questions[0].choices[0];
    expect(parseQuizSession(duplicate)).toBeNull();
    const missing = structuredClone(s);
    missing.questions[0].choices.forEach((c) => (c.isCorrect = false));
    expect(parseQuizSession(missing)).toBeNull();
    s.states[0].answered = true;
    expect(parseQuizSession(s)).toBeNull();
  });
});
