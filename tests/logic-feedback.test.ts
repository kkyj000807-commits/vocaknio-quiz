import { describe, expect, it } from "vitest";
import { createEmptyAdaptiveHistory, recordAdaptiveAnswer, type AdaptiveHistory } from "@/lib/adaptive-quiz";
import { buildLogicFeedback, LOGIC_FEEDBACK_POLICY } from "@/lib/logic-feedback";
import { SENTENCE_COMPLETION_QUESTIONS, isSentenceCompletionEligible, sentenceCompletionKey, type SentenceCompletionQuestion } from "@/lib/sentence-completion";
import type { LearningAnswerEvent, LogicErrorType } from "@/lib/learning-analytics";
import { VOCAB_BY_ID } from "@/lib/vocab";

const NOW = Date.parse("2026-11-30T12:00:00Z");
const day = 86400000;
const eligibleQuestions = SENTENCE_COMPLETION_QUESTIONS.filter(isSentenceCompletionEligible);
const scopeQuestions = eligibleQuestions.filter(q => q.choices.some(c => c.errorType === "scope"));
const [q1, q2, q3, q4] = scopeQuestions;
const noScope = eligibleQuestions.find(q => !q.choices.some(c => c.errorType === "scope"))!;
const bank = [q1, q2, q3, q4, noScope];
function event(question: SentenceCompletionQuestion, id: string, type: LogicErrorType = "scope", answeredAt = NOW - 1000): LearningAnswerEvent {
  const item = VOCAB_BY_ID.get(question.itemId)!;
  return { id, sessionId: id, itemNum: item.num, sourceId: item.id, targetKey: sentenceCompletionKey(question),
    groupId: item.group, mode: "sentence-completion", outcome: type === "supported" ? "correct" : "wrong",
    presentedAt: answeredAt - 5000, answeredAt, responseMs: 5000,
    statusBefore: "ACTIVE", statusAfter: type === "supported" ? "ACTIVE" : "WEAK", hintUsed: false, logicErrorType: type };
}
function history(events: LearningAnswerEvent[]): AdaptiveHistory {
  return { ...createEmptyAdaptiveHistory(), events };
}
const scope = (model: ReturnType<typeof buildLogicFeedback>) => model.patterns.find(p => p.errorType === "scope")!;

describe("recorded logic traps guide feedback without inventing learner habits", () => {
  it("has no diagnosis or extra weight without annotated evidence", () => {
    const model = buildLogicFeedback(createEmptyAdaptiveHistory(), bank, NOW);
    expect(model.patterns).toEqual([]);
    expect(model.validEventCount).toBe(0);
    expect(Object.values(model.multipliers)).toEqual(bank.map(() => 1));
  });

  it("excludes held questions from both current feedback and recommendations", () => {
    const held = SENTENCE_COMPLETION_QUESTIONS.find(question => question.reviewHold)!;
    expect(held).toBeDefined();
    const model = buildLogicFeedback(history([event(held, "held", "supported")]), undefined, NOW);
    expect(model.validEventCount).toBe(0);
    expect(model.multipliers[sentenceCompletionKey(held)]).toBeUndefined();
    expect(model.recommendations[sentenceCompletionKey(held)]).toBeUndefined();
    expect(Object.keys(model.multipliers)).toHaveLength(eligibleQuestions.length);
  });

  it("does not turn repetitions of one question into a recurring pattern", () => {
    const model = buildLogicFeedback(history(Array.from({ length: 12 }, (_, i) => event(q1, `repeat-${i}`, "scope", NOW - 12000 + i * 1000))), bank, NOW);
    expect(scope(model)).toMatchObject({ opportunities: 1, mistakes: 1, selectionCount: 12,
      distinctQuestions: 1, distinctErrorQuestions: 1, status: "observe", rate: 100 });
    expect(model.multipliers[sentenceCompletionKey(q1)]).toBe(1);
    expect(model.multipliers[sentenceCompletionKey(q3)]).toBeLessThan(3);
  });

  it("requires different questions for a recurring-pattern candidate and prefers another context", () => {
    const model = buildLogicFeedback(history([event(q1, "a"), event(q2, "b")]), bank, NOW);
    expect(scope(model)).toMatchObject({ opportunities: 2, mistakes: 2, selectionCount: 2,
      distinctErrorQuestions: 2, status: "candidate", rate: 100 });
    expect(model.multipliers[sentenceCompletionKey(q1)]).toBe(1);
    expect(model.multipliers[sentenceCompletionKey(q3)]).toBe(3);
    expect(model.recommendations[sentenceCompletionKey(q3)].unseen).toBe(true);
    expect(scope(model).correctionKo).toContain("범위");
    expect(scope(model).actionKo.length).toBeGreaterThan(10);
  });

  it("counts only questions containing that trap in the denominator", () => {
    const model = buildLogicFeedback(history([
      event(q1, "wrong"), event(q2, "correct", "supported"), event(noScope, "unrelated", "supported"),
    ]), bank, NOW);
    expect(model.validEventCount).toBe(3);
    expect(scope(model)).toMatchObject({ opportunities: 2, mistakes: 1, rate: 50, selectionCount: 1 });
  });

  it("uses the latest independent choice per question and reduces weight after a correct answer", () => {
    const original = history([event(q1, "a", "scope", NOW - 3000), event(q2, "b", "scope", NOW - 2000)]);
    const before = buildLogicFeedback(original, bank, NOW);
    const after = buildLogicFeedback({ ...original, events: [...original.events!, event(q1, "recovered", "supported", NOW - 1000)] }, bank, NOW);
    expect(scope(after)).toMatchObject({ opportunities: 2, mistakes: 1, selectionCount: 2,
      distinctErrorQuestions: 2, recoveredQuestions: 1, status: "recovering", rate: 50 });
    expect(after.multipliers[sentenceCompletionKey(q3)]).toBeLessThan(before.multipliers[sentenceCompletionKey(q3)]);
    expect(after.multipliers[sentenceCompletionKey(q1)]).toBe(1);
  });

  it("does not use a hinted correct answer to erase an independently observed error", () => {
    const model = buildLogicFeedback(history([event(q1, "wrong", "scope", NOW - 2000),
      { ...event(q1, "hinted", "supported"), hintUsed: true }]), bank, NOW);
    expect(model.validEventCount).toBe(1);
    expect(scope(model)).toMatchObject({ mistakes: 1, recoveredQuestions: 0, status: "observe" });
  });

  it("ignores missing labels, skips, different modes, corrupt identities and absent distractor types", () => {
    const base = event(q1, "base");
    const events: LearningAnswerEvent[] = [
      { ...base, id: "missing", logicErrorType: undefined },
      { ...base, id: "skip", outcome: "skip" },
      { ...base, id: "vocabulary", mode: "kor-choice" },
      { ...base, id: "correct-with-wrong-label", outcome: "correct" },
      { ...base, id: "wrong-supported", logicErrorType: "supported" },
      { ...base, id: "unknown-key", targetKey: "sentence:unknown" },
      { ...base, id: "wrong-source", sourceId: q2.itemId },
      { ...base, id: "wrong-number", itemNum: 999999 },
      event(noScope, "not-an-option", "scope"),
    ];
    expect(buildLogicFeedback(history(events), bank, NOW).validEventCount).toBe(0);
  });

  it("uses only the recent window, excludes future timestamps and deduplicates replayed IDs", () => {
    const replay = event(q1, "same-id");
    const model = buildLogicFeedback(history([
      event(q2, "too-old", "scope", NOW - 31 * day),
      event(q2, "future", "scope", NOW + 1),
      replay, { ...replay },
    ]), bank, NOW);
    expect(model.validEventCount).toBe(1);
    expect(scope(model).selectionCount).toBe(1);
    expect(model.windowStart).toBe(NOW - 30 * day);
  });

  it("caps valid records rather than arbitrary unrelated events", () => {
    const events = [event(q2, "old-valid", "scope", NOW - 121000),
      ...Array.from({ length: 120 }, (_, i) => event(q1, `a-${i}`, "scope", NOW - 120000 + i * 1000)),
      ...Array.from({ length: 200 }, (_, i) => ({ ...event(q2, `unrelated-${i}`), mode: "kor-choice" })),
    ];
    const model = buildLogicFeedback(history(events), bank, NOW);
    expect(model.validEventCount).toBe(LOGIC_FEEDBACK_POLICY.eventLimit);
    expect(model.availableValidEventCount).toBe(121);
    expect(scope(model)).toMatchObject({ opportunities: 1, distinctErrorQuestions: 1, status: "observe" });
  });

  it("retains lifetime exposure knowledge after old events are evicted", () => {
    const item = VOCAB_BY_ID.get(q3.itemId)!;
    let stored = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), {
      sessionId: "long-ago", itemNum: item.num, mode: "sentence-completion", outcome: "wrong",
      answeredAt: NOW - 40 * day, sourceId: item.id, targetKey: sentenceCompletionKey(q3), logicErrorType: "scope",
    });
    stored = { ...stored, events: [event(q1, "new-a"), event(q2, "new-b")] };
    const model = buildLogicFeedback(stored, bank, NOW);
    expect(model.recommendations[sentenceCompletionKey(q3)].unseen).toBe(false);
    expect(model.recommendations[sentenceCompletionKey(q4)].unseen).toBe(true);
    expect(model.multipliers[sentenceCompletionKey(q3)]).toBeLessThan(model.multipliers[sentenceCompletionKey(q4)]);
    expect(model.multipliers[sentenceCompletionKey(q3)]).toBeGreaterThan(1);
  });

  it("is deterministic and does not mutate history or question data", () => {
    const stored = history([event(q2, "later", "scope", NOW - 1000), event(q1, "earlier", "scope", NOW - 2000)]);
    const beforeHistory = JSON.stringify(stored);
    const beforeQuestions = JSON.stringify(bank);
    expect(buildLogicFeedback(stored, bank, NOW)).toEqual(buildLogicFeedback(stored, bank, NOW));
    expect(JSON.stringify(stored)).toBe(beforeHistory);
    expect(JSON.stringify(bank)).toBe(beforeQuestions);
    expect(Object.values(buildLogicFeedback(stored, bank, NOW).multipliers).every(x => Number.isFinite(x) && x >= 1 && x <= 3)).toBe(true);
  });
  it("counts detailed selected mutations once and distinguishes first-context transfer from re-answering", () => {
    const [first, second, next] = eligibleQuestions.filter(q => q.choices.some(c => c.mutation?.kind === "frequency"));
    const trap = (question: SentenceCompletionQuestion, id: string, at: number) => ({
      ...event(question, id, "scope", at),
      logicChoiceId: question.choices.find(c => c.mutation?.kind === "frequency")!.id,
      logicMutation: "frequency" as const, logicPracticeKind: "mixed" as const,
    });
    const picked = [trap(first, "1", NOW - 9000), trap(first, "2", NOW - 8000),
      { ...trap(second, "3", NOW - 7000), sessionId: "2", logicFreshContext: true as const, logicContextAllocatedAt: NOW - 10000 }];
    const before = buildLogicFeedback(history(picked), undefined, NOW);
    expect(before.patterns.find(p => p.errorType === "frequency")).toMatchObject({ selectionCount: 3, distinctErrorQuestions: 2, mistakes: 2, opportunities: 2, status: "candidate", transferAttempts: 0 });
    expect(before.patterns.find(p => p.errorType === "scope")?.selectionCount ?? 0).toBe(0);
    const fresh = { ...event(next, "new", "supported", NOW - 6000), logicChoiceId: next.correctChoiceId,
      logicFreshContext: true as const, logicContextAllocatedAt: NOW - 6500, logicPracticeKind: "focused" as const };
    const replay = { ...event(first, "same", "supported", NOW - 5000), logicChoiceId: first.correctChoiceId, logicPracticeKind: "review" as const };
    const after = buildLogicFeedback(history([...picked, fresh, replay]), undefined, NOW);
    const feedback = after.patterns.find(p => p.errorType === "frequency")!;
    expect(feedback).toMatchObject({ transferAttempts: 1, transferCorrect: 1, recoveredQuestions: 1, mistakes: 1, opportunities: 3 });
    expect(feedback.latestChoices.find(choice => choice.key === sentenceCompletionKey(first))?.outcome).toBe("correct");
    expect(after.recommendations[sentenceCompletionKey(next)].multiplier).toBe(1);
    expect(after.practiceCounts).toEqual({ mixed: 3, focused: 1, review: 1, unrecorded: 0 });
    const contextual = buildLogicFeedback(history([{ ...picked[0], logicChoiceId: first.correctChoiceId }]), undefined, NOW);
    expect(contextual.validEventCount).toBe(0);
    const allocatedBeforeErrors = buildLogicFeedback(history([...picked, { ...fresh, logicContextAllocatedAt: NOW - 10000 }]), undefined, NOW);
    expect(allocatedBeforeErrors.patterns.find(p => p.errorType === "frequency")?.transferAttempts).toBe(0);
  });

  it("switches to the actual newer wrong choice without relabeling hints or passes", () => {
    const q = eligibleQuestions.find(row => row.choices.some(c => c.mutation?.kind === "frequency") &&
      row.choices.some(c => c.mutation?.kind === "attribution"))!;
    const before: LearningAnswerEvent = { ...event(q, "before", "scope", NOW - 6000), logicChoiceId: q.choices.find(c => c.mutation?.kind === "frequency")!.id, logicMutation: "frequency" };
    const after: LearningAnswerEvent = { ...event(q, "after", "relation", NOW - 5000), logicChoiceId: q.choices.find(c => c.mutation?.kind === "attribution")!.id, logicMutation: "attribution" };
    const model = buildLogicFeedback(history([before, after, { ...before, id: "skip", answeredAt: NOW - 4000, outcome: "skip" },
      { ...before, id: "hinted", answeredAt: NOW - 3000, hintUsed: true }]), undefined, NOW);
    expect(model.validEventCount).toBe(2);
    expect(model.patterns.find(p => p.errorType === "frequency")).toMatchObject({ selectionCount: 1, mistakes: 0 });
    expect(model.patterns.find(p => p.errorType === "attribution")).toMatchObject({ selectionCount: 1, mistakes: 1, opportunities: 1 });
  });
});
