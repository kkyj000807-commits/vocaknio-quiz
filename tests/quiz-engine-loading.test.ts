import { expect, it, vi } from "vitest";
import * as vocab from "@/lib/vocab";
import * as engine from "@/lib/quiz-engine";
import { hasSenseQuestionMapping } from "@/lib/sense-questions";

vi.mock("@/lib/vocab", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/vocab")>();
  return { ...actual, getSynonymDetail: vi.fn(actual.getSynonymDetail), getSynonymDetails: vi.fn(actual.getSynonymDetails) };
});

it("creates the distractor pool only on first synonym choice generation, then reuses it", () => {
  const lookup = vi.mocked(vocab.getSynonymDetail);
  const details = vi.mocked(vocab.getSynonymDetails);
  expect(details).not.toHaveBeenCalled();
  expect(lookup).not.toHaveBeenCalled();

  const item = vocab.VOCAB_WITH_SYNONYMS.find(row => !hasSenseQuestionMapping(row.id))!;
  const options = { itemNums: [item.num], count: 1 };
  const [typed] = engine.buildQuizQuestions({ ...options, mode: "syn-type" });
  expect(engine.isTypedAnswerCorrect(typed, item.s[0])).toBe(true);
  expect(details).not.toHaveBeenCalled();
  expect(lookup).not.toHaveBeenCalled();

  const first = engine.buildQuizQuestions({ ...options, mode: "syn-choice" });
  expect(first).toHaveLength(1);
  expect(engine.validateQuestion(first[0])).toBe(true);
  const initialCalls = details.mock.calls.length;
  expect(initialCalls).toBe(1); // Just the current correct answers, not every row.
  const pair = (row: vocab.VocabItem, synonym: string) => row.conceptId + "\u0000" + vocab.normalizeWord(synonym);
  const unique = new Set(vocab.VOCAB_WITH_SYNONYMS.flatMap(row => row.s.map(synonym => pair(row, synonym))));
  expect(lookup.mock.calls.map(([row, synonym]) => pair(row, synonym))).toEqual([...unique]);
  const second = engine.buildQuizQuestions({ ...options, mode: "syn-choice" });
  expect(second).toHaveLength(1);
  expect(engine.validateQuestion(second[0])).toBe(true);
  expect(details.mock.calls.length).toBe(initialCalls + 1);
  expect(lookup).toHaveBeenCalledTimes(unique.size);
});
