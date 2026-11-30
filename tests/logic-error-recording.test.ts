import { describe, expect, it, vi } from "vitest";
import * as initialStore from "@/lib/store";
import {
  createEmptyAdaptiveHistory,
  deserializeAdaptiveHistory,
  recordAdaptiveAnswer,
  sanitizeAdaptiveHistory,
  serializeAdaptiveHistory,
  type AdaptiveAnswerInput,
  type AdaptiveOutcome,
} from "@/lib/adaptive-quiz";
import { buildReviewScheduleIndex, LOGIC_ERROR_TYPES, reviewScheduleKey, type LogicErrorType } from "@/lib/learning-analytics";

const NOW = Date.parse("2026-11-30T10:00:00Z");
const MODE = "sentence-completion";
const input = (overrides: Partial<AdaptiveAnswerInput> = {}): AdaptiveAnswerInput => ({
  sessionId: "logic-answer",
  itemNum: 1,
  mode: MODE,
  outcome: "wrong",
  answeredAt: NOW,
  responseMs: 4200,
  targetKey: "sentence:sc-recording-test-v1",
  ...overrides,
});
const invalidCases: [string, AdaptiveOutcome, unknown][] = [
  ["sentence-completion", "wrong", "unknown-type"],
  ["sentence-completion", "wrong", ""],
  ["sentence-completion", "wrong", null],
  ["sentence-completion", "wrong", 7],
  ["sentence-completion", "wrong", { type: "scope" }],
  ["sentence-completion", "wrong", "supported"],
  ["sentence-completion", "correct", "scope"],
  ["sentence-completion", "skip", "scope"],
  ["sentence-completion", "skip", "supported"],
  ["sentence-completion", "mastered", "supported"],
  ["kor-choice", "wrong", "scope"],
];

const storage = vi.hoisted(() => new Map<string, string>());
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    async getItem(key: string) { return storage.get(key) ?? null; },
    async setItem(key: string, value: string) { storage.set(key, value); },
    async removeItem(key: string) { storage.delete(key); },
    async multiSet(entries: [string, string][]) {
      for (const [key, value] of entries) storage.set(key, value);
    },
  },
}));

describe("actual selected logic option classifications", () => {
  it.each(LOGIC_ERROR_TYPES)("keeps %s through compact schema v1 and reload", logicErrorType => {
    const outcome = logicErrorType === "supported" ? "correct" : "wrong";
    const history = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), input({ outcome, logicErrorType }));
    const raw = serializeAdaptiveHistory(history);
    const compact = JSON.parse(raw);
    expect(compact[0]).toBe(1);
    expect(compact).toHaveLength(8);
    expect(compact[7].events[0].logicErrorType).toBe(logicErrorType);
    const reopened = deserializeAdaptiveHistory(raw);
    expect(reopened).toEqual(history);
    expect(reopened.events?.[0]).toMatchObject({ outcome, logicErrorType, responseMs: 4200 });
  });

  it("preserves old tuples and unclassified events without inventing an annotation", () => {
    const oldTuple = [1, 2, 1, [["sentence-completion", 1, 7, 10, 7, 3, 0, 0, 0, 0, 0, "c", []]], [], [], []];
    const old = deserializeAdaptiveHistory(JSON.stringify(oldTuple));
    expect(Object.values(old.stats)[0]).toMatchObject({ attempts: 10, correct: 7, wrong: 3 });
    expect(old.events).toBeUndefined();
    expect(deserializeAdaptiveHistory(serializeAdaptiveHistory(old))).toEqual(old);

    const unclassified = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), input());
    expect(unclassified.events?.[0]).not.toHaveProperty("logicErrorType");
    const reopened = deserializeAdaptiveHistory(serializeAdaptiveHistory(unclassified));
    expect(reopened).toEqual(unclassified);
    expect(reopened.events?.[0]).not.toHaveProperty("logicErrorType");
  });

  it.each(invalidCases)("drops invalid annotation for %s / %s / %j without losing the response", (mode, outcome, value) => {
    const history = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), input({
      mode, outcome, logicErrorType: value as LogicErrorType,
    }));
    expect(history.revision).toBe(1);
    expect(history.events).toHaveLength(1);
    expect(history.events?.[0]).toMatchObject({ mode, outcome, responseMs: 4200 });
    expect(history.events?.[0]).not.toHaveProperty("logicErrorType");
    expect(Object.values(history.stats)[0].attempts).toBe(1);
    expect(deserializeAdaptiveHistory(serializeAdaptiveHistory(history))).toEqual(history);
  });

  it("sanitizes annotated stored objects and compact tuples using the same outcome rule", () => {
    for (const [mode, outcome, value] of invalidCases) {
      const history = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), input({ mode, outcome }));
      const storedObject = JSON.parse(JSON.stringify(history));
      storedObject.events[0].logicErrorType = value;
      expect(sanitizeAdaptiveHistory(storedObject)).toEqual(history);
      const storedTuple = JSON.parse(serializeAdaptiveHistory(history));
      storedTuple[7].events[0].logicErrorType = value;
      expect(deserializeAdaptiveHistory(JSON.stringify(storedTuple))).toEqual(history);
      expect(JSON.parse(serializeAdaptiveHistory(storedObject))[7].events[0]).not.toHaveProperty("logicErrorType");
    }
  });

  it("does not count, relabel or backfill a duplicate answer", () => {
    const first = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), input({ logicErrorType: "scope" }));
    const duplicate = recordAdaptiveAnswer(first, input({ logicErrorType: "degree" }));
    expect(duplicate).toEqual(first);
    const withoutProcessedKey = { ...first, processedAnswerKeys: [] };
    expect(recordAdaptiveAnswer(withoutProcessedKey, input({ logicErrorType: "degree" }))).toEqual(withoutProcessedKey);
    const old = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), input());
    const repeated = recordAdaptiveAnswer(old, input({ logicErrorType: "scope" }));
    expect(repeated).toEqual(old);
    expect(repeated.events?.[0]).not.toHaveProperty("logicErrorType");
  });

  it("keeps a delayed answer's own classification and date without replacing the latest state or schedule", () => {
    const recent = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), input({ logicErrorType: "scope" }));
    const history = recordAdaptiveAnswer(recent, input({
      sessionId: "late-old-answer", outcome: "correct", logicErrorType: "supported",
      answeredAt: NOW - 86400000, responseMs: 2000,
    }));
    expect(Object.values(history.stats)[0]).toMatchObject({
      attempts: 2, correct: 1, wrong: 1, lastOutcome: "wrong", lastAnsweredAt: NOW,
      evidence: { lastResponseMs: 4200, correctStreak: 0 },
    });
    expect(history.events?.map(event => [event.answeredAt, event.logicErrorType])).toEqual([
      [NOW - 86400000, "supported"], [NOW, "scope"],
    ]);
    const reopened = deserializeAdaptiveHistory(serializeAdaptiveHistory(history));
    expect(reopened).toEqual(history);
    const schedule = buildReviewScheduleIndex(reopened.events ?? [], NOW).get(reviewScheduleKey(MODE, input().targetKey!));
    expect(schedule).toMatchObject({ lastReviewedAt: NOW, intervalDays: 0.5, dueAt: NOW + 43200000 });
  });

  it("persists the real selected option through the shared store and a fresh app module", async () => {
    storage.clear();
    // Compile the real vocabulary dependencies during collection, then reopen
    // the store below to verify an app restart without a cold-transform timeout.
    const store = initialStore;
    const { SENTENCE_COMPLETION_QUESTIONS, sentenceCompletionKey } = await import("@/lib/sentence-completion");
    const { VOCAB_BY_ID } = await import("@/lib/vocab");
    const source = SENTENCE_COMPLETION_QUESTIONS.find(q => q.choices.some(c => c.mutation?.kind === "frequency"))!;
    const selected = source.choices.find(c => c.mutation?.kind === "frequency")!;
    const item = VOCAB_BY_ID.get(source.itemId)!;
    const context = {
      ...input({ itemNum: item.num, targetKey: sentenceCompletionKey(source), responseKey: selected.text,
        logicChoiceId: selected.id, logicErrorType: selected.errorType, logicMutation: selected.mutation!.kind, logicPracticeKind: "focused" }),
      learningTargetKey: sentenceCompletionKey(source),
    };
    await store.prepareAdaptiveQuizSession({ sessionId: context.sessionId, rangeId: "all", mode: MODE,
      count: 1, candidates: [{ num: item.num, word: item.w, learningKey: sentenceCompletionKey(source) }] });
    context.answeredAt = Date.now();
    await store.recordOneAnswer(false, item.num, context);
    const first = await store.loadAdaptiveQuizHistory();
    expect(first.events?.[0]).toMatchObject({ logicErrorType: "scope", logicChoiceId: selected.id, logicMutation: "frequency",
      logicFreshContext: true, logicPracticeKind: "focused", targetKey: sentenceCompletionKey(source), responseMs: 4200 });
    expect(first.events?.[0].logicContextAllocatedAt).toEqual(first.recentSessions[0].logicAllocatedAt);
    expect(first.events?.[0].logicContextAllocatedAt).toBeGreaterThan(0);
    vi.resetModules();
    const reopenedStore = await import("@/lib/store");
    expect(await reopenedStore.loadAdaptiveQuizHistory()).toEqual(first);
    await reopenedStore.recordOneAnswer(false, item.num, context);
    expect(await reopenedStore.loadAdaptiveQuizHistory()).toEqual(first);
    expect((await reopenedStore.loadStats()).totalAnswered).toBe(1);
    await reopenedStore.recordOneAnswer(false, item.num, { ...context, sessionId: "wrong-binding", responseKey: "not the selected text" });
    expect((await reopenedStore.loadAdaptiveQuizHistory()).events?.find(event => event.sessionId === "wrong-binding")).not.toHaveProperty("logicMutation");
  });

  it("recomputes pattern eligibility inside the shared selection queue without widening or reusing a corrected context", async () => {
    storage.clear();
    const store = await import("@/lib/store");
    const { SENTENCE_COMPLETION_QUESTIONS: bank, sentenceCompletionKey } = await import("@/lib/sentence-completion");
    const { VOCAB_BY_ID } = await import("@/lib/vocab");
    const [first, second, other] = bank.filter(q => q.choices.some(c => c.mutation?.kind === "frequency"));
    const unrelated = bank.find(q => q.analysis?.relation === "elaboration")!;
    const candidate = (q: typeof first) => ({ num: VOCAB_BY_ID.get(q.itemId)!.num, word: q.id, learningKey: sentenceCompletionKey(q) });
    for (const q of [first, second]) {
      const option = q.choices.find(c => c.mutation?.kind === "frequency")!;
      await store.recordOneAnswer(false, candidate(q).num, input({ sessionId: q.id, itemNum: candidate(q).num,
        targetKey: sentenceCompletionKey(q), logicChoiceId: option.id, responseKey: option.text, answeredAt: Date.now() - 1000 }));
    }
    const options = { rangeId: "logic-pattern-practice", mode: "sentence-completion" as const, count: 3, candidates: [first, other, unrelated].map(candidate) };
    expect(await store.prepareAdaptiveQuizSession({ ...options, sessionId: "pattern-session" })).toEqual([candidate(other).num]);
    const correct = other.choices.find(c => c.id === other.correctChoiceId)!;
    await store.recordOneAnswer(true, undefined, input({ outcome: "correct", sessionId: "pattern-session", itemNum: candidate(other).num,
      targetKey: sentenceCompletionKey(other), logicChoiceId: correct.id, responseKey: correct.text, answeredAt: Date.now() }));
    expect(await store.prepareAdaptiveQuizSession({ ...options, sessionId: "stale-practice-action" })).toEqual([]);
  });
});
