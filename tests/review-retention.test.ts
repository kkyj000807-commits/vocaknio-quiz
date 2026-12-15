import { describe, expect, it } from "vitest";
import { createEmptyAdaptiveHistory, deserializeAdaptiveHistory, isReadableAdaptiveHistory,
  recordAdaptiveAnswer, selectAdaptiveItemNums, serializeAdaptiveHistory, type AdaptiveHistory } from "@/lib/adaptive-quiz";
import { ADAPTIVE_POLICY, buildReviewScheduleIndex, reviewScheduleKey } from "@/lib/learning-analytics";
import { createEmptySenseLearningState } from "@/lib/learning-state";
import { buildLearningStatistics } from "@/lib/learning-statistics";

const start = Date.parse("2026-10-01T01:00:00Z");
const day = 86_400_000;
const mode = "kor-choice";
const targetKey = "sense:first";
const key = reviewScheduleKey(mode, targetKey);
const first = { sessionId: "first", mode, itemNum: 1, targetKey, answeredAt: start, outcome: "correct" as const };
const items = ["first", "second"].map((word, i) => ({
  word, num: i + 1, groupId: "v101", learningKey: "sense:" + word, sourceId: "row-" + i,
}));
const stats = (history: AdaptiveHistory, now: number) =>
  buildLearningStatistics(history, createEmptySenseLearningState(), items, { now });
const reopen = (history: AdaptiveHistory) => deserializeAdaptiveHistory(serializeAdaptiveHistory(history));

// Fill only the unrelated part of the detailed window. The first and last
// linked responses go through the real production write and restore paths.
function fillWindow(history: AdaptiveHistory) {
  const existing = history.events!;
  const filler = Array.from({ length: ADAPTIVE_POLICY.recentEventLimit - existing.length }, (_, i) => ({
    ...existing[0], id: "filler-" + i, sessionId: "filler-" + i, itemNum: 3, targetKey: "",
    answeredAt: start + 2 * day + i,
  }));
  return { ...history, events: [...existing, ...filler] };
}

describe("retaining review evidence beyond the detailed window", () => {
  it("keeps the evicted schedule in both the dashboard and the actual weighted draw", () => {
    let history = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), first);
    history = recordAdaptiveAnswer(history, { ...first, itemNum: 2, targetKey: items[1].learningKey });
    const before = fillWindow(history);
    const now = start + 3 * day;
    const after = reopen(recordAdaptiveAnswer(before, { ...first, sessionId: "overflow", itemNum: 3, targetKey: "", answeredAt: now }));
    expect(after.events).toHaveLength(1000);
    expect(after.events?.some(e => e.targetKey === targetKey)).toBe(false);
    const original = stats(before, now).words.find(w => w.key === targetKey)!;
    expect(original.due).toBe(true);
    expect(stats(after, now).words.find(w => w.key === targetKey)).toEqual(original);
    const draw = (scheduleEligible: boolean) => {
      const draws = [0.4, 0.5];
      return selectAdaptiveItemNums({ candidates: items.map(item => ({ ...item,
        scheduleEligible: item.num === 1 && scheduleEligible })), count: 1, strategy: "weighted",
        history: after, mode, now, random: () => draws.shift()! });
    };
    expect(draw(false)).toEqual([2]);
    expect(draw(true)).toEqual([1]);
  });

  it("folds only evictions once, keeping delayed checks, distinct modes and the latest review", () => {
    let h = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), first);
    h = recordAdaptiveAnswer(h, { ...first, sessionId: "due", answeredAt: start + day });
    h = fillWindow(h);
    const now = start + 6 * day;
    h = reopen(recordAdaptiveAnswer(h, { ...first, sessionId: "second-due", answeredAt: now }));
    expect(stats(h, now).words[0].schedule).toMatchObject({ intervalDays: 7, delayedChecks: 2, delayedCorrect: 2 });
    h = reopen(recordAdaptiveAnswer(h, { ...first, sessionId: "other-mode", mode: "syn-choice",
      answeredAt: now + 1, outcome: "wrong" }));
    const index = buildReviewScheduleIndex(h.events!, now + 2, undefined, h.reviewCheckpoints);
    expect(index.get(key)).toMatchObject({ dueAt: now + 7 * day, delayedChecks: 2, delayedCorrect: 2 });
    expect(index.get(reviewScheduleKey("syn-choice", targetKey))).toMatchObject({ intervalDays: 0.5, delayedChecks: 0 });
    expect(stats(h, now + 2)).toMatchObject({ delayedChecks: 2, delayedCorrect: 2 });
    expect(recordAdaptiveAnswer(h, { ...first, sessionId: "due", answeredAt: start + day }).revision).toBe(h.revision);
    const late = reopen(recordAdaptiveAnswer(h, { ...first, sessionId: "late", answeredAt: start + 1, outcome: "wrong" }));
    expect(late.reviewCheckpoints).toEqual(h.reviewCheckpoints);
    expect(stats(late, now + 2)).toMatchObject({ delayedChecks: 2, delayedCorrect: 2 });
  });

  it("accepts old storage and rejects malformed schedule summaries without inventing missing evidence", () => {
    const initial = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), first);
    expect(reopen(initial).reviewCheckpoints).toBeUndefined();
    const history = recordAdaptiveAnswer(fillWindow(initial), { ...first, sessionId: "manual", outcome: "mastered",
      targetKey: "sense:manual", itemNum: 2, answeredAt: start + 3 * day });
    const raw = JSON.parse(serializeAdaptiveHistory(history));
    expect(isReadableAdaptiveHistory(raw)).toBe(true);
    expect(Object.keys(raw[7].reviewCheckpoints)).toEqual([key]);
    for (const invalid of [null, [], { bad: [] }, { [key]: [0] }, { [key]: [-4, 0, 0, null, 1, 2, 0, ""] }]) {
      raw[7].reviewCheckpoints = invalid;
      expect(isReadableAdaptiveHistory(raw)).toBe(false);
    }
    delete raw[7].reviewCheckpoints;
    expect(isReadableAdaptiveHistory(raw)).toBe(true);
    const restored = deserializeAdaptiveHistory(JSON.stringify(raw));
    expect(stats(restored, start + 4 * day).words.every(row => row.schedule === undefined)).toBe(true);
  });
});
