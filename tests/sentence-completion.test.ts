import { describe, expect, it } from "vitest";
import { sentenceCompletionCatalogSchema, validateSentenceCompletionCatalog, SENTENCE_COMPLETION_QUESTIONS, blankPosition, sentenceCompletionKey, isSentenceCompletionEligible, LOGIC_SKILL_IDS, PASSAGE_RELATION_IDS } from "@/lib/sentence-completion";
import { LOGIC_MUTATION_TYPES } from "@/lib/learning-analytics";
import { buildQuizQuestions, isChoiceCorrect, validateQuestion } from "@/lib/quiz-engine";
import { getItemLearningTargets, getQuestionLearningTargetKey, parseLearningReviewKeys } from "@/lib/canonical-learning";
import { VOCAB_BY_ID, type QuizMode } from "@/lib/vocab";
import { resultReviewParams } from "@/lib/result-review";
import { createEmptyQuestionViewState, parseQuizSession } from "@/lib/quiz-session";

const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));
const first = SENTENCE_COMPLETION_QUESTIONS[0];
describe("Sentence Completion uses the existing question contract", () => {
  it("supports 12 logic relationships, three difficulties and one/short-context blanks", () => {
    expect(SENTENCE_COMPLETION_QUESTIONS).toHaveLength(34);
    expect(new Set(SENTENCE_COMPLETION_QUESTIONS.map(q => q.logicType)).size).toBe(12);
    expect(new Set(SENTENCE_COMPLETION_QUESTIONS.map(q => q.difficulty)).size).toBe(3);
    expect(SENTENCE_COMPLETION_QUESTIONS.every(q => q.authorship === "generated")).toBe(true);
    for (const q of SENTENCE_COMPLETION_QUESTIONS) {
      const position = blankPosition(q);
      expect(q.passageEn.slice(position.start, position.end)).toBe("____");
      expect(q.evidence.every(cue => q.passageEn.includes(cue))).toBe(true);
    }
  });
  it.each(["blank", "second-blank", "choice-id", "choice-text", "answer", "answer-reason", "missing-reason", "cue", "sense", "source", "original"])("rejects invalid registration: %s", fault => {
    const q = clone(first);
    if (fault === "blank") q.passageEn = q.passageEn.replace("____", "something");
    if (fault === "second-blank") q.passageEn += " ____";
    if (fault === "choice-id") q.choices[1].id = q.choices[0].id;
    if (fault === "choice-text") q.choices[1].text = ` ${q.choices[0].text.toUpperCase()} `;
    if (fault === "answer") q.correctChoiceId = "absent";
    if (fault === "answer-reason") q.correctChoiceId = q.choices[1].id;
    if (fault === "missing-reason") q.choices[1].explanationKo = "";
    if (fault === "cue") q.evidence = ["a cue absent from this passage"];
    if (fault === "sense") q.relatedSenseId = "unverified-sense";
    if (fault === "source") q.authorship = "past-exam";
    if (fault === "original") { q.authorship = "past-exam"; q.sourceUrl = "https://example.org/past-exam"; q.originalText = "unaltered source text"; }
    expect(() => validateSentenceCompletionCatalog({ schema: 1, questions: [q] })).toThrow();
  });
  it("rejects duplicate IDs, passages and competing active source anchors", () => {
    for (const field of ["id", "itemId", "passageEn"] as const) {
      const questions = clone(SENTENCE_COMPLETION_QUESTIONS);
      questions[1][field] = questions[0][field];
      expect(sentenceCompletionCatalogSchema.safeParse({ schema: 1, questions }).success).toBe(false);
    }
  });
  it("keeps the answer tied to its ID through repeated choice shuffles", () => {
    for (let i = 0; i < 8; i++) for (const source of SENTENCE_COMPLETION_QUESTIONS.filter(isSentenceCompletionEligible)) {
      const item = VOCAB_BY_ID.get(source.itemId)!;
      const q = buildQuizQuestions({ mode: "sentence-completion", itemNums: [item.num], count: 1 })[0];
      expect(validateQuestion(q)).toBe(true);
      expect(q.id).toBe(source.id);
      expect(q.choices.filter(c => isChoiceCorrect(q, c)).map(c => c.id)).toEqual([`${source.id}:${source.correctChoiceId}`]);
      const forged = clone(q); forged.choices.forEach(c => { c.isCorrect = !c.isCorrect; });
      expect(validateQuestion(forged)).toBe(false);
    }
  });
  it("withholds an ambiguous planning assumption without deleting its original question or answer", () => {
    const held = SENTENCE_COMPLETION_QUESTIONS.find(q => q.id === "sc-condition-grant-v1")!;
    expect(held.reviewHold?.reason).toContain("승인 후");
    expect(held.correctChoiceId).toBe("a");
    const item = VOCAB_BY_ID.get(held.itemId)!;
    expect(buildQuizQuestions({ mode: "sentence-completion", itemNums: [item.num], count: 30 })).toEqual([]);
    expect(SENTENCE_COMPLETION_QUESTIONS.filter(isSentenceCompletionEligible)).toHaveLength(33);
  });
  it("trains each decision with at least two distinct anchors and never expands an invalid or empty scope", () => {
    for (const logicSkill of LOGIC_SKILL_IDS) {
      const sources = SENTENCE_COMPLETION_QUESTIONS.filter(q => q.logicSkill === logicSkill);
      expect(sources.length).toBeGreaterThanOrEqual(2);
      expect(new Set(sources.map(q => q.itemId)).size).toBe(sources.length);
      expect(sources.every(q => q.decisionRuleKo && (q.proposition || q.analysis?.propositionKo))).toBe(true);
      const questions = buildQuizQuestions({ mode: "sentence-completion", rangeId: "all", count: 5, logicSkill });
      expect(questions).toHaveLength(Math.min(5, sources.length));
      expect(questions.every(q => q.sentenceCompletion?.logicSkill === logicSkill)).toBe(true);
      const other = SENTENCE_COMPLETION_QUESTIONS.find(q => q.logicSkill && q.logicSkill !== logicSkill)!;
      expect(buildQuizQuestions({ mode: "sentence-completion", itemNums: [VOCAB_BY_ID.get(other.itemId)!.num], count: 5, logicSkill })).toEqual([]);
    }
    expect(buildQuizQuestions({ mode: "sentence-completion", count: 5, logicSkill: "unknown" as never })).toEqual([]);
    expect(buildQuizQuestions({ mode: "kor-choice", count: 5, logicSkill: "precision" })).toEqual([]);
    for (const mode of ["syn-context", "syn-context-basic"] as QuizMode[]) {
      expect(buildQuizQuestions({ mode, count: 5 }).every(q => q.mode === mode)).toBe(true);
    }
  });
  it("keeps relation separate from skill and provides a third exact context for each selected mutation", () => {
    const active = SENTENCE_COMPLETION_QUESTIONS.filter(isSentenceCompletionEligible);
    for (const relation of PASSAGE_RELATION_IDS) {
      const sources = active.filter(q => q.analysis?.relation === relation);
      expect(sources.length).toBeGreaterThan(0);
      expect(buildQuizQuestions({ mode: "sentence-completion", rangeId: "all", count: 5, logicRelation: relation })
        .map(q => q.id).sort()).toEqual(sources.map(q => q.id).sort());
    }
    for (const kind of LOGIC_MUTATION_TYPES)
      expect(active.filter(q => q.choices.some(c => c.mutation?.kind === kind)).length).toBeGreaterThanOrEqual(3);
    expect(buildQuizQuestions({ mode: "sentence-completion", count: 5, logicRelation: "bad" as never })).toEqual([]);
    expect(buildQuizQuestions({ mode: "sentence-completion", count: 5, logicRelation: "listing", logicSkill: "symmetry" })).toEqual([]);
    const broken = clone(active.find(q => q.choices.some(c => c.mutation))!);
    broken.choices.find(c => c.mutation)!.mutation!.from = "not in the passage";
    expect(sentenceCompletionCatalogSchema.safeParse({ schema: 1, questions: [broken] }).success).toBe(false);
  });
  it("rejects an incomplete decision rule and keeps synthetic result review out of official exams", () => {
    const source = SENTENCE_COMPLETION_QUESTIONS.find(q => q.logicSkill)!;
    const incomplete = clone(source); delete incomplete.decisionRuleKo;
    expect(sentenceCompletionCatalogSchema.safeParse({ schema: 1, questions: [incomplete] }).success).toBe(false);
    const orphan = clone(source); delete orphan.logicSkill;
    expect(sentenceCompletionCatalogSchema.safeParse({ schema: 1, questions: [orphan] }).success).toBe(false);
    const q = buildQuizQuestions({ mode: "sentence-completion", itemNums: [VOCAB_BY_ID.get(source.itemId)!.num], count: 1 })[0];
    const states = [{ ...createEmptyQuestionViewState(), answered: true, selectedChoice: q.choices.findIndex(choice => !choice.isCorrect) }];
    expect(resultReviewParams({ questions: [q], states }, "sentence-completion", "korean")).toMatchObject({ logicPractice: "1", reviewMode: "sentence-completion", reviewKeys: JSON.stringify([sentenceCompletionKey(source)]) });
  });
  it("keeps logic targets separate from vocabulary mastery and exact review links", () => {
    const item = VOCAB_BY_ID.get(first.itemId)!;
    const key = sentenceCompletionKey(first);
    const options = { mode: "sentence-completion" as const, itemNums: [item.num], count: 1 };
    const q = buildQuizQuestions({ ...options, masteredTargetKeys: getItemLearningTargets(item).map(t => t.key), masteredNums: [item.num] })[0];
    expect(q).toBeTruthy(); expect(getQuestionLearningTargetKey(q)).toBe(key);
    expect(buildQuizQuestions({ ...options, masteredTargetKeys: [key] })).toEqual([]);
    expect(parseLearningReviewKeys(JSON.stringify([key]), [item])).toEqual([key]);
    expect(buildQuizQuestions({ ...options, learningTargetKeys: ["sentence:unknown"] })).toEqual([]);
    expect(buildQuizQuestions({ mode: "sentence-completion", itemNums: [1], count: 1 })).toEqual([]);
  });
  it("restores the actual shuffled choices and rejects stale/corrupt answer content", () => {
    const item = VOCAB_BY_ID.get(first.itemId)!;
    const q = buildQuizQuestions({ mode: "sentence-completion", itemNums: [item.num], count: 1 })[0];
    const state = { ...createEmptyQuestionViewState(), answered: true, selectedChoice: q.choices.findIndex(c => c.isCorrect) };
    const session = { schema: 1, requestKey: "sentence", sessionId: "restore-sc", questions: [q], states: [state], currentIndex: 0, completed: false };
    expect(parseQuizSession(clone(session))?.questions[0]).toEqual(q);
    const invalid = clone(session); invalid.questions[0].sentenceCompletion!.correctChoiceId = "b";
    expect(parseQuizSession(invalid)).toBeNull();
  });
  it("keeps the time-change answer within the checking condition and rejects the old stronger answer", () => {
    const source = SENTENCE_COMPLETION_QUESTIONS.find(q => q.id === "sc-time-project-v1")!;
    const item = VOCAB_BY_ID.get(source.itemId)!;
    const q = buildQuizQuestions({ mode: "sentence-completion", itemNums: [item.num], count: 1 })[0];
    expect(source.passageEn).toContain("rejects reports without independent checks");
    expect(source.correctChoiceId).toBe("d");
    expect(sentenceCompletionKey(source)).toBe("sentence:sc-time-project-v1");
    expect(q.choices.filter(c => isChoiceCorrect(q, c)).map(c => c.value)).toEqual([
      "a shift from counting submissions to requiring independent checks",
    ]);
    const answer = source.choices.find(c => c.id === source.correctChoiceId)!;
    expect(answer.explanationKo).toContain("필요조건");
    expect(answer.explanationKo).toContain("이미 입증되었다는 뜻은 아니다");
    const session = { schema: 1, requestKey: "time-change", sessionId: "existing-time-change", questions: [q], states: [createEmptyQuestionViewState()], currentIndex: 0, completed: false };
    expect(parseQuizSession(clone(session))?.sessionId).toBe(session.sessionId);
    const stale = clone(session);
    const oldText = "a shift from counting submissions to requiring verified content";
    stale.questions[0].correct = oldText;
    const oldAnswer = stale.questions[0].choices.find(c => c.isCorrect)!;
    oldAnswer.value = oldText; oldAnswer.label = oldText; oldAnswer.word = oldText;
    stale.questions[0].sentenceCompletion!.choices.find(c => c.id === "d")!.text = oldText;
    expect(parseQuizSession(stale)).toBeNull();
  });
});
