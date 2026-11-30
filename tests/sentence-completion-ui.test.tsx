import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SentenceCompletionPrompt, SentenceCompletionAnswer } from "@/components/sentence-completion-card";
import { AdaptiveStatistics } from "@/components/adaptive-statistics";
import { SENTENCE_COMPLETION_QUESTIONS, sentenceCompletionKey, sentenceCompletionMetadata } from "@/lib/sentence-completion";
import { buildLearningStatistics, buildLogicPatternPracticeParams, buildStatisticsReviewParams } from "@/lib/learning-statistics";
import { createEmptyAdaptiveHistory, recordAdaptiveAnswer, deserializeAdaptiveHistory, serializeAdaptiveHistory } from "@/lib/adaptive-quiz";
import { createEmptySenseLearningState, applyLearningEvent } from "@/lib/learning-state";
import { VOCAB_BY_ID } from "@/lib/vocab";
import { getItemLearningTargets } from "@/lib/canonical-learning";
import { buildLogicFeedback } from "@/lib/logic-feedback";
const controls = vi.hoisted(() => ({ buttons: [] as { label: string; press: () => void }[] }));
vi.mock("react-native", () => {
  const component = (tag: string) => function Mock({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) {
    if (tag === "button") controls.buttons.push({ label: String(props.accessibilityLabel), press: props.onPress as () => void });
    return React.createElement(tag, { "aria-label": props.accessibilityLabel }, children);
  };
  return { View: component("div"), Text: component("span"), Pressable: component("button"), TextInput: component("input"), Platform: { OS: "web" }, StyleSheet: { create: <T,>(style: T) => style } };
});
vi.mock("@/components/pronunciation-button", () => ({ PronunciationButton: ({ itemId }: { itemId?: string }) =>
  React.createElement("button", { "data-pronunciation-item": itemId }) }));
vi.mock("@/hooks/use-colors", () => ({ useColors: () => ({ foreground: "text", muted: "muted", metadata: "metadata", primary: "brand", border: "border", error: "error" }) }));
describe("Sentence Completion answer-only explanation and real statistics", () => {
  beforeEach(() => { controls.buttons.length = 0; });
  it("keeps answer clues out of the unanswered prompt and renders all five explanation steps", () => {
    for (const q of SENTENCE_COMPLETION_QUESTIONS) {
      const prompt = renderToStaticMarkup(<SentenceCompletionPrompt question={q} />);
      expect(prompt).toContain("____"); expect(prompt).not.toMatch(/[가-힣]/u);
      expect(prompt).not.toContain(q.requiredMeaningKo); expect(prompt).not.toContain(q.choices.find(c => c.id === q.correctChoiceId)!.text);
      expect(prompt).not.toContain("data-pronunciation-item");
      const selectedId = `${q.id}:${q.choices.find(c => c.errorType !== "supported")!.id}`;
      const compact = renderToStaticMarkup(<SentenceCompletionAnswer question={q} selectedId={selectedId} />);
      expect(compact).toContain("선택한 오답"); expect(compact).not.toContain("다른 선지 배제");
      const answer = renderToStaticMarkup(<SentenceCompletionAnswer question={q} selectedId={selectedId} detailsInitiallyOpen />);
      for (const step of ["문맥 방향", "결정적 단서", "빈칸에 필요한 의미", "정답 연결", "다른 선지 배제", "선택한 오답", "문장 해석", "연결 어휘", "실제 기출 아님"]) expect(answer).toContain(step);
      for (const c of q.choices) expect(answer).toContain(c.explanationKo);
      expect(answer).toContain(VOCAB_BY_ID.get(q.itemId)!.w);
      expect(answer).toContain(`data-pronunciation-item="${q.itemId}"`);
      if (q.logicSkill) {
        expect(prompt).not.toContain(q.decisionRuleKo);
        expect(answer).toContain(q.decisionRuleKo);
        if (q.proposition) for (const value of [q.proposition.subjectKo, q.proposition.relationKo, q.proposition.objectKo]) expect(answer).toContain(value);
        if (q.analysis?.syntax) expect(answer).toContain(q.analysis.syntax.connectionKo);
      }
    }
  });
  it("connects persisted distractor evidence to scope-aware feedback and a different-context practice pool", () => {
    const now = Date.parse("2026-11-30T01:00:00Z");
    const sources = SENTENCE_COMPLETION_QUESTIONS.filter(q => q.logicSkill && q.choices.some(choice => choice.errorType === "relation")).slice(0, 2);
    let history = createEmptyAdaptiveHistory();
    for (const [index, q] of sources.entries()) {
      const item = VOCAB_BY_ID.get(q.itemId)!;
      history = recordAdaptiveAnswer(history, { sessionId: `pattern-${index}`, mode: "sentence-completion", itemNum: item.num,
        targetKey: sentenceCompletionKey(q), sourceId: item.id, groupId: item.group, outcome: "wrong", logicErrorType: "relation", answeredAt: now - 86400000, statusBefore: "NEW" });
    }
    history = deserializeAdaptiveHistory(serializeAdaptiveHistory(history));
    const model = buildLearningStatistics(history, createEmptySenseLearningState(), sentenceCompletionMetadata(), { now, period: "today" });
    const pattern = model.logicFeedback.patterns.find(row => row.errorType === "relation")!;
    expect(pattern).toMatchObject({ status: "candidate", mistakes: 2, opportunities: 2 });
    expect(model.performance.attempts).toBe(0); // KPI period does not silently change the 30-day pattern window.
    const unseen = model.logicPracticeTargets.filter(target => target.recommendation?.unseen && target.recommendation.multiplier > 1);
    expect(unseen.length).toBeGreaterThan(0);
    expect(unseen.every(target => !sources.some(q => sentenceCompletionKey(q) === target.key))).toBe(true);
    const start = vi.fn();
    const html = renderToStaticMarkup(<AdaptiveStatistics model={model} lifetime={{ totalAnswered: 2, totalCorrect: 0 }} groupId="" mode="" period="today" onGroup={() => {}} onMode={() => {}} onPeriod={() => {}} onLogicPractice={start} />);
    expect(html).toContain("반복 오류 후보"); expect(html).toContain("2/2문제");
    expect(html).toContain(pattern.actionKo); expect(html).toContain("서로 다른 2문제");
    controls.buttons.find(button => button.label === "오답 패턴 반영 훈련 시작")!.press();
    expect(start).toHaveBeenCalledOnce();
    const params = buildLogicPatternPracticeParams(model)!;
    expect(params.logicPractice).toBe("1"); expect(params.count).toBe("5");
    expect(JSON.parse(params.reviewKeys)).toContain(unseen[0].key);
    expect(JSON.parse(params.reviewKeys)).not.toContain("sentence:sc-condition-grant-v1");
    expect(buildStatisticsReviewParams(model, "", model.words[0])).toMatchObject({ logicPractice: "1", mode: "sentence-completion" });
    const otherMode = buildLearningStatistics(history, createEmptySenseLearningState(), sentenceCompletionMetadata(), { now, mode: "kor-choice" });
    expect(otherMode.logicFeedback.patterns).toEqual([]); expect(buildLogicPatternPracticeParams(otherMode)).toBeNull();
    const group = VOCAB_BY_ID.get(sources[0].itemId)!.group;
    const scoped = buildLearningStatistics(history, createEmptySenseLearningState(), sentenceCompletionMetadata(), { now, groupId: group });
    expect(scoped.logicFeedback).toEqual(buildLogicFeedback(history, undefined, now));
    const allowed = new Set(sentenceCompletionMetadata().filter(item => item.groupId === group).map(item => item.num));
    expect(buildLogicPatternPracticeParams(scoped)!.bookmarkNums.split(",").map(Number).every(num => allowed.has(num))).toBe(true);
  });
  it("renders 70%/20% logic scores with samples and one-action exact review", () => {
    let history = createEmptyAdaptiveHistory(); let learning = createEmptySenseLearningState();
    const sources = SENTENCE_COMPLETION_QUESTIONS.slice(0, 2);
    for (const [index, correct] of [[0, 7], [1, 2]]) for (let i = 0; i < 10; i++) {
      const q = sources[index]; const item = VOCAB_BY_ID.get(q.itemId)!; const outcome = i < correct ? "correct" : "skip";
      history = recordAdaptiveAnswer(history, { sessionId: `${q.id}-${i}`, mode: "sentence-completion", itemNum: item.num, targetKey: sentenceCompletionKey(q), sourceId: item.id, groupId: item.group, outcome, answeredAt: Date.now(), responseMs: 4200 });
      learning = applyLearningEvent(learning, { targetKey: sentenceCompletionKey(q), type: outcome === "skip" ? "unknown" : "correct" });
    }
    const model = buildLearningStatistics(history, learning, sentenceCompletionMetadata());
    const review = vi.fn();
    const html = renderToStaticMarkup(<AdaptiveStatistics detailsInitiallyOpen model={model} lifetime={{ totalAnswered: 20, totalCorrect: 9 }} groupId="" mode="" period="lifetime" onGroup={() => {}} onMode={() => {}} onPeriod={() => {}} onReview={review} />);
    expect(html).toContain("순접·부연 · 70%"); expect(html).toContain("역접·양보 · 20%");
    expect(html).toContain("7/10 정답"); expect(html).toContain("2/10 정답"); expect(html).toContain("4.2초");
    controls.buttons.find(b => b.label === "역접·양보 복습")!.press();
    expect(review.mock.calls[0][1].key).toBe(sentenceCompletionKey(sources[1]));
  });
  it("counts the linked word once while keeping logic and word performance separate", () => {
    const q = SENTENCE_COMPLETION_QUESTIONS[0]; const item = VOCAB_BY_ID.get(q.itemId)!;
    let history = createEmptyAdaptiveHistory();
    for (const [mode, targetKey, outcome] of [
      ["sentence-completion", sentenceCompletionKey(q), "wrong"],
      ["kor-choice", getItemLearningTargets(item)[0].key, "correct"],
    ] as const) history = recordAdaptiveAnswer(history, { sessionId: mode, mode, itemNum: item.num, targetKey, sourceId: item.id, groupId: item.group, outcome, answeredAt: Date.now(), responseMs: 5000 });
    const metadata = [...sentenceCompletionMetadata(), { num: item.num, word: item.w, sourceId: item.id, groupId: item.group, learningKey: getItemLearningTargets(item)[0].key }];
    const model = buildLearningStatistics(history, createEmptySenseLearningState(), metadata);
    expect(model.uniqueWords).toBe(1); expect(model.performance.attempts).toBe(2);
    expect(model.words).toHaveLength(2); expect(model.logicPerformance[0].accuracy).toBe(0);
    expect(model.modes.find(row => row.id === "kor-choice")?.accuracy).toBe(100);
    const typed = buildLearningStatistics(history, createEmptySenseLearningState(), metadata, { mode: "sentence-completion", period: "today" });
    expect(typed.performance.attempts).toBe(1); expect(typed.logicPerformance[0].wrong).toBe(1);
    expect(typed.difficultyPerformance[0].label).toBe("난도 하");
  });
  it("shows the checking requirement and its limit only after the time-change answer", () => {
    const q = SENTENCE_COMPLETION_QUESTIONS.find(source => source.id === "sc-time-project-v1")!;
    const prompt = renderToStaticMarkup(<SentenceCompletionPrompt question={q} />);
    expect(prompt).not.toContain("필요조건");
    const answer = renderToStaticMarkup(<SentenceCompletionAnswer question={q} selectedId={`${q.id}:c`} detailsInitiallyOpen />);
    expect(answer).toContain("a shift from counting submissions to requiring independent checks");
    expect(answer).not.toContain("requiring verified content");
    expect(answer).toContain("점검은 승인의 필요조건");
    expect(answer).toContain("내용의 정확성이 이미 입증되었다는 뜻은 아니다");
    expect(answer).toContain("승인된 보고서 수");
    expect(answer).toContain(q.translationKo);
  });
});
