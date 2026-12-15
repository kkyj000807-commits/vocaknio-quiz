import { expect, it } from "vitest";
import fs from "node:fs";
import manifest from "../assets/public-book-manifest.json";
import { examContextEvidence, linkedPractice, reviewedExamSense } from "@/lib/exam-sense-links";
import { emptyExamHistory, updateExamItem } from "@/lib/exam-attempts";
import { getQuizCandidateItems } from "@/lib/quiz-engine";
import type { LearningAnswerEvent } from "@/lib/learning-analytics";

const book = JSON.parse(fs.readFileSync("public/" + manifest.file, "utf8")).current;
const ref = { sourceSha256: "1c7dad7a74074a4434d9259dc09ef0748c66e6f6ed63296ef45a887dcbd3bdb7",
  school: "가천대", kind: "vocabulary" as const, form: "영어", year: 2026, number: 4 };

it("requires an exact verified paper, book and meaning; never guesses held or unrelated questions", () => {
  for (const number of [1, 2, 4, 5, 6, 7, 8]) expect(reviewedExamSense({ ...ref, number }, book)).toBeDefined();
  for (const delta of [{ number: 3 }, { year: 2024 }, { form: "B" }, { kind: "logic" }, { sourceSha256: "x" }])
    expect(reviewedExamSense({ ...ref, ...delta }, book)).toBeUndefined();
  expect(reviewedExamSense(ref, { ...book, datasetSha256: "old" })).toBeUndefined();
});

it("only promotes a reviewed context in the eligible pool; no double grading or mastery override", () => {
  const history = emptyExamHistory();
  const practice = linkedPractice(reviewedExamSense(ref, book)!.entry.id)!;
  const options = { itemNums: [practice.item.num], mode: "syn-context" as const, count: 1, learningTargetKeys: [practice.key] };
  expect(getQuizCandidateItems(options)).toEqual([practice.item]);
  expect(getQuizCandidateItems({ ...options, masteredTargetKeys: [practice.key] })).toEqual([]);
  expect(examContextEvidence(history, [], book, 50)).toBeUndefined();
  updateExamItem(history, ref, 4, {}, { id: "fixture", at: 10, pick: 1, answer: 2, revealed: false, elapsedMs: null, wrongDelayMs: 20 });
  expect(examContextEvidence(history, [], book, 50)?.multiplier).toBeGreaterThan(1);
  const event = { answeredAt: 20, targetKey: practice.key, sourceId: practice.item.id, outcome: "correct", mode: "syn-context", hintUsed: false } as LearningAnswerEvent;
  expect(examContextEvidence(history, [{ ...event, hintUsed: true }, { ...event, sourceId: "other" }], book, 50)?.total).toBe(0);
  expect(examContextEvidence(history, [event], book, 50)).toMatchObject({ total: 1, correct: 1, multiplier: 1 });
});
