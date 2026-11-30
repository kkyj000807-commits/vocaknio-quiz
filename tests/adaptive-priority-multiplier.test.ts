import { describe, expect, it } from "vitest";
import {
  createEmptyAdaptiveHistory,
  recordAdaptiveAnswer,
  recordAdaptiveSession,
  selectAdaptiveItemNums,
  type AdaptiveCandidate,
  type AdaptiveHistory,
} from "@/lib/adaptive-quiz";
import { ADAPTIVE_POLICY } from "@/lib/learning-analytics";

const MODE = "sentence-completion";
const NOW = Date.parse("2026-11-30T12:00:00Z");
const pool = (count: number): AdaptiveCandidate[] => Array.from({ length: count }, (_, i) => ({
  num: i + 1,
  word: `word ${i + 1}`,
  conceptId: `concept-${i + 1}`,
  learningKey: `sentence:question-${i + 1}`,
}));
function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = Math.imul(state, 1664525) + 1013904223;
    return (state >>> 0) / 4294967296;
  };
}
function olderWrongHistory(nums: number[]): AdaptiveHistory {
  let history = recordAdaptiveSession(createEmptyAdaptiveHistory(), {
    sessionId: "old-errors", rangeId: "selected-range", mode: MODE, itemNums: nums,
  });
  for (const itemNum of nums) history = recordAdaptiveAnswer(history, {
    sessionId: "old-errors", itemNum, mode: MODE, outcome: "wrong",
    targetKey: `sentence:question-${itemNum}`, answeredAt: NOW - 2 * 86400000,
  });
  // Keep the older recorded evidence after its session has left recent history.
  return { ...history, recentSessions: [] };
}

describe("bounded feedback within the existing adaptive selectors", () => {
  it.each(["coverage", "weighted"] as const)("keeps the default and invalid multipliers identical in %s", strategy => {
    const candidates = pool(24);
    const history = olderWrongHistory([1, 2, 3, 4]);
    const invalid: unknown[] = [undefined, 1, 0, -1, 0.9, 3.01, 99, Infinity, -Infinity, NaN, null, "2"];
    for (const seed of [7, 13, 101]) {
      const baseline = selectAdaptiveItemNums({ candidates, count: 8, mode: MODE, history, strategy, now: NOW, random: random(seed) });
      for (const value of invalid) {
        const actual = selectAdaptiveItemNums({
          candidates: candidates.map(candidate => ({ ...candidate, priorityMultiplier: value as number })),
          count: 8, mode: MODE, history, strategy, now: NOW, random: random(seed),
        });
        expect(actual).toEqual(baseline);
      }
    }
  });

  it("raises the weighted selection frequency without making the target compulsory", () => {
    const candidates = pool(20).map(candidate => ({ ...candidate, learningStatus: "ACTIVE" as const }));
    const history = createEmptyAdaptiveHistory();
    const countTarget = (multiplier: number) => {
      const draw = random(90210);
      let selected = 0;
      for (let i = 0; i < 800; i++) {
        const result = selectAdaptiveItemNums({
          candidates: candidates.map(candidate => candidate.num === 20 ? { ...candidate, priorityMultiplier: multiplier } : candidate),
          count: 1, mode: MODE, history, strategy: "weighted", now: NOW, random: draw,
        });
        if (result[0] === 20) selected++;
      }
      return selected;
    };
    const ordinary = countTarget(1);
    const boosted = countTarget(3);
    expect(ordinary).toBeGreaterThan(0);
    expect(boosted).toBeGreaterThan(ordinary * 1.5);
    expect(boosted).toBeLessThan(400);
  });

  it("changes which weak items enter coverage review without increasing its review quota", () => {
    const candidates = pool(30);
    const history = olderWrongHistory([1, 2, 3, 4, 5, 6]);
    const before = JSON.stringify(history);
    const select = (boost: boolean) => selectAdaptiveItemNums({
      candidates: candidates.map(candidate => candidate.num === 6 && boost ? { ...candidate, priorityMultiplier: 3 } : candidate),
      count: 8, mode: MODE, history, strategy: "coverage", random: () => 0.5,
    });
    const ordinary = select(false);
    const boosted = select(true);
    expect(ordinary).not.toContain(6);
    expect(boosted).toContain(6);
    expect(boosted.filter(num => num <= 6)).toHaveLength(2);
    expect(boosted.filter(num => num > 6)).toHaveLength(6);
    expect(new Set(boosted).size).toBe(8);
    expect(JSON.stringify(history)).toBe(before);
  });

  it("can favor an unseen coverage peer but cannot bypass recent protection", () => {
    const candidates = pool(20).map(candidate => candidate.num === 20 ? { ...candidate, priorityMultiplier: 3 } : candidate);
    const first = selectAdaptiveItemNums({ candidates, count: 1, mode: MODE, history: createEmptyAdaptiveHistory(), strategy: "coverage", random: () => 0.5 });
    expect(first).toEqual([20]);
    const history = recordAdaptiveSession(createEmptyAdaptiveHistory(), {
      sessionId: "last-session", rangeId: "selected-range", mode: MODE, itemNums: first,
    });
    const next = selectAdaptiveItemNums({ candidates, count: 1, mode: MODE, history, strategy: "coverage", random: () => 0.5 });
    expect(next).toEqual([1]);
  });

  it("still completes coverage before repeating a boosted source", () => {
    const candidates = pool(24).map(candidate => ({ ...candidate, priorityMultiplier: candidate.num <= 6 ? 3 : 1 }));
    let history = createEmptyAdaptiveHistory();
    const seen = new Set<number>();
    for (let session = 0; session < 4; session++) {
      const selected = selectAdaptiveItemNums({ candidates, count: 6, mode: MODE, history, strategy: "coverage", random: random(session + 1) });
      expect(selected).toHaveLength(6);
      expect(selected.some(num => seen.has(num))).toBe(false);
      selected.forEach(num => seen.add(num));
      history = recordAdaptiveSession(history, { sessionId: `coverage-${session}`, rangeId: "selected-range", mode: MODE, itemNums: selected });
    }
    expect(seen.size).toBe(24);
    expect(Object.values(history.stats).every(stats => stats.exposures === 1)).toBe(true);
  });

  it("preserves the existing weighted exploration allocation and MASTER penalty", () => {
    const candidates = pool(20).map(candidate => ({ ...candidate,
      learningStatus: candidate.num <= 10 ? "NEW" as const : "WEAK" as const,
      priorityMultiplier: candidate.num <= 10 ? 1 : 3,
    }));
    const selected = selectAdaptiveItemNums({ candidates, count: 10, mode: MODE, history: olderWrongHistory(candidates.slice(10).map(c => c.num)), strategy: "weighted", now: NOW, random: () => 0.5 });
    expect(selected.filter(num => num <= 10)).toHaveLength(Math.floor(10 * ADAPTIVE_POLICY.newWordShare));
    expect(selected).toHaveLength(10);

    const history = recordAdaptiveAnswer(createEmptyAdaptiveHistory(), {
      sessionId: "fresh-master", itemNum: 1, mode: MODE, outcome: "correct", targetKey: "sentence:question-1", answeredAt: NOW,
    });
    const masterCheck = selectAdaptiveItemNums({
      candidates: [
        { ...pool(2)[0], learningStatus: "MASTERED", lastStudiedAt: NOW, priorityMultiplier: 3 },
        { ...pool(2)[1], learningStatus: "ACTIVE" },
      ],
      count: 1, mode: MODE, history, strategy: "weighted", now: NOW, random: () => 0.5,
    });
    expect(masterCheck).toEqual([2]);
  });

  it("composes feedback with the current due schedule and respects scheduleEligible", () => {
    const history = olderWrongHistory([1, 2]);
    const select = (scheduleEligible: boolean) => {
      const draws = [0.3, 0.5];
      return selectAdaptiveItemNums({
        candidates: pool(2).map(candidate => ({ ...candidate, learningStatus: "ACTIVE" as const,
          scheduleEligible: candidate.num === 1 ? scheduleEligible : false,
          priorityMultiplier: candidate.num === 1 ? 1.5 : 1,
        })),
        count: 1, mode: MODE, history, strategy: "weighted", now: NOW, random: () => draws.shift()!,
      });
    };
    expect(select(false)).toEqual([2]);
    expect(select(true)).toEqual([1]);
  });

  it.each(["coverage", "weighted"] as const)("preserves candidate scope, count and prompt deduplication in %s", strategy => {
    const candidates: AdaptiveCandidate[] = [
      { num: 101, word: "same prompt", learningKey: "sentence:same", priorityMultiplier: 3 },
      { num: 102, word: " SAME   PROMPT ", learningKey: "sentence:same", priorityMultiplier: 2 },
      { num: 103, word: "different prompt", learningKey: "sentence:different", priorityMultiplier: 1.5 },
    ];
    const history = createEmptyAdaptiveHistory();
    const selected = selectAdaptiveItemNums({ candidates, count: 2, mode: MODE, history, strategy, now: NOW, random: () => 0.5 });
    expect(selected).toHaveLength(2);
    expect(selected.filter(num => num === 101 || num === 102)).toHaveLength(1);
    expect(selected).toContain(103);
    expect(selected.every(num => candidates.some(candidate => candidate.num === num))).toBe(true);
    expect(selectAdaptiveItemNums({ candidates: [], count: 20, mode: MODE, history, strategy, now: NOW })).toEqual([]);
    expect(selectAdaptiveItemNums({ candidates, count: 0, mode: MODE, history, strategy, now: NOW })).toEqual([]);
  });
});
