import React from "react";
import { QuizCorrectFeedback } from "@/components/quiz-correct-feedback";
import { ProblemSenseContext } from "@/components/problem-sense-context";
import { QuizChoiceMeta } from "@/components/quiz-choice-meta";
import { CONTEXT_DRILLS, SENSE_QUESTIONS } from "@/lib/sense-questions";
import { buildQuizQuestions } from "@/lib/quiz-engine";
import { choiceBookLocations, getQuizBookReference } from "@/lib/quiz-book-reference";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ActiveRecallAnswer, ActiveRecallPrompt, DefinitionRecallAnswer, DefinitionRecallPrompt, SynonymRecallAnswer } from "@/components/active-recall-card";
import { ActiveRecallStudyDetails, DictionaryDefinition, LearningDetails, SenseDetails } from "@/components/learning-details";
import type { VocabDefinitionEntry } from "@/lib/vocab-definitions";
import reviewedBatch from "@/data/vocab-learning/reviewed-batch-20261014.json";
import editorialBatch from "@/data/vocab-learning/editorial-examples-20261015.json";
import vocabulary from "@/assets/vocab-v1.4.json";
import type { LearningEntry } from "@/lib/vocab-learning";
import { shortRelationGloss } from "@/lib/semantic-cluster";
import { LearningEvidence } from "@/components/learning-evidence";
import { SemanticRelationCluster } from "@/components/semantic-relation-cluster";
import { ACTIVE_RECALL_SENSES } from "@/lib/active-recall";
import bookManifest from "@/assets/public-book-manifest.json";
import authored from "@/data/vocab-learning/wrong-review-examples.json";
import projected from "@/assets/wrong-review-examples.json";
import { wrongReviewExample, dictionaryUsage } from "@/lib/wrong-review-example";
import type { BookEntry } from "@/lib/book-edition";
import { getDefinitionQuizEntry } from "@/lib/definition-quiz";

const native = vi.hoisted(() => ({ openURL: vi.fn(), links: [] as { label: string; press: () => void }[] }));
const disclosure = vi.hoisted(() => ({ forceOpen: true, forceAllRelations: false }));
vi.mock("react-native", () => {
  const component = (tag: string) => function MockComponent({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) {
    if (props.accessibilityRole === "link") native.links.push({ label: String(props.accessibilityLabel), press: props.onPress as () => void });
    return React.createElement(tag, { "aria-label": props.accessibilityLabel, role: props.accessibilityRole }, children);
  };
  return { Platform: { OS: "web" }, View: component("div"), Text: component("span"), Pressable: component("button"), ActivityIndicator: component("span"), StyleSheet: { create: <T,>(styles: T) => styles }, Linking: { openURL: native.openURL } };
});
vi.mock("@/components/reasoning-practice", () => ({ ReasoningPractice: () => null, LazyReasoningPractice: () => null }));
// These tests check full content preservation. Real disclosure defaults and
// interaction are tested separately in relation-layout-cases and browser QA.
vi.mock("@/components/korean-reveal", async importOriginal => {
  const original = await importOriginal<typeof import("@/components/korean-reveal")>();
  return { KoreanReveal: (props: React.ComponentProps<typeof original.KoreanReveal>) =>
    <original.KoreanReveal {...props} defaultOpen={disclosure.forceOpen || props.defaultOpen} /> };
});
vi.mock("@/components/pronunciation-button", () => ({ PronunciationButton: ({ text }: { text: string }) => React.createElement("button", { "aria-label": "예문 읽기", "data-speech": text }) }));
// Full-batch delivery checks expand the existing five-chip disclosure, not the product default.
vi.mock("@/components/relation-chips", async importOriginal => {
  const original = await importOriginal<typeof import("@/components/relation-chips")>();
  return { RelationChips: (props: React.ComponentProps<typeof original.RelationChips>) =>
    <original.RelationChips {...props} limit={disclosure.forceAllRelations ? 1000 : props.limit} /> };
});
vi.mock("@/hooks/use-colors", () => ({ useColors: () => ({ foreground: "#222", muted: "#666", primary: "#5046e5", success: "#187", error: "#c33", surface: "#fff", card: "#eee", border: "#ccc" }) }));

const entry = ACTIVE_RECALL_SENSES.find(sense => sense.senseId === "take-into-account:consider-factor")!;
// Existing meaning-preservation assertions inspect the expanded relation notes.
// The separate closed-state assertions below verify the concise default UI.
const render = (element: React.ReactElement) => renderToStaticMarkup(element.type === ActiveRecallAnswer
  ? React.cloneElement(element, { showRelationNotes: true } as object) : element).replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const occurrences = (text: string, value: string) => text.split(value).length - 1;

describe("reviewed learning evidence and explanation boundaries", () => {
  it("separates the target expression, answer, and chosen distractor using the current context only", () => {
    const sense = CONTEXT_DRILLS.find(entry => entry.headword === "ratify")!;
    const wrong = sense.choices.find(choice => choice.id !== sense.correctId)!;
    const correct = sense.choices.find(choice => choice.id === sense.correctId)!;
    const prompt = render(<ProblemSenseContext sense={sense} contextSynonym />);
    const feedback = render(<ProblemSenseContext sense={sense} contextSynonym answered selectedOptionId={`${sense.id}:${wrong.id}`} />);
    expect(prompt).not.toContain(wrong.reasonKo);
    expect(prompt).not.toContain(correct.ko);
    expect(prompt).not.toContain("data-speech=");
    for (const word of [sense.headword, correct.en, wrong.en]) expect(feedback).toContain(`data-speech="${word}"`);
    for (const part of ["본문 표현 · ratify", sense.evidence, "정답 표현", correct.en, correct.ko, "내가 고른 오답", wrong.ko, wrong.reasonKo])
      expect(feedback).toContain(part);
  });
  it("keeps the sentence visible after grading and gives the intended sanction contrast before the optional details", () => {
    const sense = SENSE_QUESTIONS.find(entry => entry.id === "sanction.penalize.v1")!;
    const previousOpen = disclosure.forceOpen;
    disclosure.forceOpen = false;
    const prompt = render(<ProblemSenseContext sense={sense} contextSynonym placement="prompt" />);
    const answeredPrompt = render(<ProblemSenseContext sense={sense} contextSynonym placement="prompt" answered />);
    const details = render(<ProblemSenseContext sense={sense} contextSynonym placement="details" answered />);
    disclosure.forceOpen = previousOpen;
    expect(prompt).toContain("The regulator will");
    expect(prompt).not.toContain("출제 포인트");
    expect(prompt).not.toContain("penalize");
    expect(answeredPrompt).toBe(prompt);
    for (const part of ["출제 포인트", "승인하다", "정답 근거", "제재 이유", "제재 수단", "penalize"])
      expect(details).toContain(part);
    expect(details).toContain("본문 해석·오답 해설 보기");
    expect(details).not.toContain(sense.contextKo);
    expect(details).not.toContain("The regulator will");
  });
  it("keeps the conflate prompt still and puts the reasoning in the answer section", () => {
    const sense = CONTEXT_DRILLS.find(entry => entry.id === "ctx-exam-style-conflate-v1")!;
    const html = render(<ProblemSenseContext sense={sense} contextSynonym answered placement="details" selectedOptionId="other-2" />);
    expect(html).toContain("오답 · 정답 표현");
    expect(html).toContain("interchangeably");
    expect(html).toContain("equate");
    expect(html).toContain("본문 해석·오답 해설");
  });
  it("labels an exact section, ignores historical locations, and does not borrow another gloss", () => {
    const row = (num: number, section: string, meaning: string, historical = false): { book: BookEntry } => ({
      book: { id: `study-${num}`, order: num, word: "estimate", appIds: [],
        concept: "", chunk: "", chapter: null, section, automaticGrading: false, historical,
        display: { meaning_display: meaning, annotations: [], examples: [], patterns: [] } },
    });
    const rows = [row(1, "V201", "추산하다"), row(2, "V601", "평가하다", true)];
    expect(getQuizBookReference("estimate", "추산하다", undefined, rows)).toEqual({scope: "201", gloss: "추산하다"});
    expect(getQuizBookReference("estimate", "어림잡다", undefined, rows)).toEqual({scope: "201", gloss: undefined});
    expect(getQuizBookReference("estimate", "다른 뜻", undefined, [...rows, row(3, "V401", "견적")]).scope).toBeUndefined();
    expect(getQuizBookReference("factor in", "반영하다", undefined, rows).scope).toBeUndefined();
    expect(choiceBookLocations("Estimate", [...rows,row(3,"V401","견적")]).split(" · ").slice(0,2)).toEqual(["201","401"]);
    expect(choiceBookLocations("estimate",rows)).not.toContain("601");
    expect(choiceBookLocations("abate",rows)).toContain("APPENDIX 001");
    expect(choiceBookLocations("abase",rows)).toContain("APPENDIX 002");
    expect(render(<QuizChoiceMeta answered word="no such headword xyz" meaning="" gloss="" />)).toContain("범주제외");
    expect(render(<QuizChoiceMeta answered={false} word="estimate" meaning="추산하다" gloss="" />)).toBe("");
    expect(render(<QuizChoiceMeta answered={false} word="estimate" meaning="추산하다" gloss="추산하다" />)).toContain("추산하다");
  });
  it.each([[96,"substituted a map","남는 건 지도"],[97,"replaced the photo","남는 건 지도"],
    [296,"I suspect the figures","무게를 둔다"],[297,"doubts they are wrong","무게를 둔다"]] as const)(
    "reuses the printed contrast only after a missed or skipped V101 question %i", (num, en, ko) => {
      const q = buildQuizQuestions({ mode: "kor-choice", itemNums: [num], count: 1 })[0];
      const box = (answered: boolean, skipped: boolean, selectedChoice: number | null) =>
        render(<QuizCorrectFeedback question={q} {...{ answered, skipped, selectedChoice }} />);
      expect(box(false, false, null)).not.toContain(en);
      expect(box(true, false, q.choices.findIndex(c => c.isCorrect))).not.toContain(en);
      expect(box(true, false, q.choices.findIndex(c => !c.isCorrect))).toContain(en);
      expect(box(true, true, null)).toContain(ko);
      expect(render(<QuizCorrectFeedback question={{...q,item:{...q.item,k:"다른 뜻"}}} answered skipped selectedChoice={null} />)).not.toContain(en);
    });
  it.each(["syn-choice", "syn-kor-choice"] as const)("shows the correct choice's sense inside feedback after skip or wrong answer in %s", mode => {
    const item = vocabulary.find(row => row.w === "partisanship")!;
    const q = buildQuizQuestions({ mode, itemNums: [item.num], count: 1 })[0];
    expect(q.correct).toBe("partiality");
    const box = (answered: boolean, skipped: boolean, selectedChoice: number | null) =>
      render(<QuizCorrectFeedback question={q} {...{ answered, skipped, selectedChoice }} />);
    expect(box(false, false, null)).toBe("");
    expect(box(true, false, q.choices.findIndex(c => c.isCorrect))).toBe("");
    for (const text of [box(true, true, null), box(true, false, q.choices.findIndex(c => !c.isCorrect))]) {
      expect(text).toContain("partiality");
      expect(text).toContain("편파성");
      expect(text).toContain("어느 한쪽을 더 좋게");
    }
  });
  it("walks through garish in order but leaves examples and nuances closed by default", () => {
    const row = vocabulary.find(item => item.w === "garish" && getDefinitionQuizEntry(item.id))!;
    const recall = getDefinitionQuizEntry(row.id)!;
    const original = disclosure.forceOpen;
    try {
      disclosure.forceOpen = false;
      const props = { recall, koreanMeaning: row.k };
      const closed = render(<DefinitionRecallAnswer {...props} />);
      const steps = ["tastelessly showy", "직역", "세련되지 않은 방식", "의역", "색이나 장식이 지나치게", "왜 이 뜻인가?"];
      expect(steps.map(step => closed.indexOf(step)).every((at, index, all) => at >= 0 && (index === 0 || at > all[index - 1]))).toBe(true);
      expect(closed).not.toContain("neon sign");
      const prompt = render(<DefinitionRecallPrompt definition={recall.definition} />);
      expect(prompt).not.toContain("세련되지 않은 방식");
      const other = render(<DefinitionRecallAnswer {...props} recall={{ ...recall, senseId: "unrelated-sense" }} />);
      expect(other).not.toContain("색이나 장식이 지나치게");
      expect(other).toContain("교재 뜻");
      disclosure.forceOpen = true;
      const open = render(<DefinitionRecallAnswer {...props} />);
      for (const content of ["neon sign", "나무 간판으로 바꿨다", "소박한 나무 간판을 달았다", "gaudy로 바꿔도", "눈길을 끄는 데 초점"]) expect(open).toContain(content);
    } finally { disclosure.forceOpen = original; }
  });
  it("explains the actual synonym rather than only printing both words, without repeating the contrast", () => {
    const row = vocabulary.find(item => item.w === "partisanship")!;
    const q = buildQuizQuestions({ mode: "syn-choice", itemNums: [row.num], count: 1 })[0];
    expect(q.correct).toBe("partiality");
    const html = render(<SynonymRecallAnswer recall={q.synonymRecall!} koreanMeaning={row.k} choices={q.choices} />);
    expect(html).toContain("favor A over B");
    expect(html).toContain("왜 정답과 뜻이 가까운가?");
    expect(html).toContain("partiality for jazz");
    expect(occurrences(html, "자기편을 더 유리하게 대한다")).toBe(1);
  });
  it("explains each adulterate relation in its own sense without suggesting interchangeability", () => {
    const shard = JSON.parse(fs.readFileSync("public/data/book-dictionary/oewn-2025/1.json", "utf8"));
    const source: VocabDefinitionEntry = shard.headwords.adulterate;
    const show = (id: string) => render(<DictionaryDefinition entry={{ ...source, representativeSenseId: id }} itemId="book-context-test" />);
    const verb = show("adulterate%2:30:00::");
    for (const cue of ["농도가 낮아지는", "은화의 가치", "남은 수프", "load A with B"]) expect(verb).toContain(cue);
    expect(verb).not.toContain("바꿔 쓰는 표현");
    const adj = show("adulterate%5:00:00:impure:02");
    expect(adj).toContain("adulterated honey");
    expect(adj).not.toContain("농도가 낮아지는");
  });
  it("renders every shipped editorial example, usage note and individual gloss on its bound row", () => {
    disclosure.forceAllRelations = true;
    const groups = new Map<string, { headwords: Record<string, VocabDefinitionEntry> }>();
    for (const source of editorialBatch.entries) {
      const row = vocabulary.find(row => row.id === source.sourceRowIds[0])!;
      const group = row.group.toLowerCase();
      if (!groups.has(group)) groups.set(group, JSON.parse(fs.readFileSync(`public/data/vocab-definitions/oewn-2025/${group}.json`, "utf8")));
      const definition = groups.get(group)!.headwords[source.headword];
      expect(definition, source.headword).toBeDefined();
      const html = render(<DictionaryDefinition entry={definition} itemId={row.id} />);
      const text = html.replace(/<[^>]+>/g, "");
      expect(text, source.headword).toContain(source.en);
      expect(text, source.headword).toContain(source.ko);
      expect(text, source.headword).toContain(source.cueKo);
      expect(text, source.headword).toContain(source.usageKo);
      if ("relationMeaningsKo" in source) for (const [word, meaning] of Object.entries(source.relationMeaningsKo!)) {
        expect(text, `${source.headword}: ${word}`).toContain(`${word} (${meaning})`);
      }
    }
  });
  it("keeps editorial glosses on the approved row, before the definition, with usage behind Korean reveal", () => {
    const dictionary: VocabDefinitionEntry = {
      headword: "test reference", status: "single_sense", representativeSenseId: "test-sense",
      senses: [{ senseId: "test-sense", partOfSpeech: "noun", definition: "an explicit test reference",
        editorialExamples: [{ en: "An English test example.", ko: "한국어 예문", cueKo: "명시적 문맥 단서",
          sourceRowIds: ["approved-test-row"], provenance: "FINETUNE original", reviewStatus: "ai-reviewed-editorial-example",
          relationMeaningsKo: { equivalent: "동등한 것" }, usageKo: "이 뜻에 한정된 용법 설명" }] }],
    };
    disclosure.forceOpen = false;
    const closed = render(<DictionaryDefinition entry={dictionary} itemId="approved-test-row" />);
    expect(closed.replace(/<[^>]+>/g, "")).toContain("equivalent (동등한 것)");
    expect(closed.indexOf("an explicit test reference")).toBeLessThan(closed.indexOf("equivalent"));
    expect(closed).toContain("An English test example.");
    expect(closed).not.toContain("한국어 예문");
    expect(closed).not.toContain("이 뜻에 한정된 용법 설명");
    disclosure.forceOpen = true;
    const opened = render(<DictionaryDefinition entry={dictionary} itemId="approved-test-row" />);
    expect(opened).toContain("한국어 예문");
    expect(opened).toContain("이 뜻에 한정된 용법 설명");
    const wrongRow = render(<DictionaryDefinition entry={dictionary} itemId="another-meaning-row" />);
    expect(wrongRow).not.toContain("equivalent");
    expect(wrongRow).not.toContain("An English test example.");
    expect(wrongRow).not.toContain("이 뜻에 한정된 용법 설명");
  });
  it("passes each reviewed batch relation gloss through the real deep-detail renderer", () => {
    for (const source of reviewedBatch) {
      const entry: LearningEntry = {
        ...source, contextExplanationKo: source.usageKo, definitionStatus: "production", definitionKind: "editorial",
        example: { ...source.example, kind: "editorial" },
        verification: { ...source.verification, status: "cross-agreed" },
        relationMeaningsKo: Object.fromEntries(Object.entries(source.relationMeaningsKo)
          .filter((pair): pair is [string, string] => typeof pair[1] === "string")),
      };
      const html = render(<SenseDetails entry={entry} index={0} count={1} />);
      expect(html).toContain(entry.example.en);
      expect(html).toContain(entry.example.ko);
      expect(html).toContain(entry.example.cueKo!);
      for (const [word, meaning] of Object.entries(entry.relationMeaningsKo!)) {
        expect(html.replace(/<[^>]+>/g, "")).toContain(`${word} (${meaning})`);
      }
      expect(html.indexOf(entry.definitionEn)).toBeLessThan(html.indexOf("쉽게 풀면"));
      expect(html.indexOf("쉽게 풀면")).toBeLessThan(html.indexOf(entry.definitionKo));
      expect(html.indexOf(entry.definitionKo)).toBeLessThan(html.indexOf("바꿔 쓰는 표현"));
      expect(html).toContain("품사·목적어·전치사");
      expect(html).not.toContain(entry.contrasts[0].noteKo);
    }
  });
  beforeEach(() => { disclosure.forceOpen = true; disclosure.forceAllRelations = false; native.links.length = 0; native.openURL.mockReset().mockResolvedValue(undefined); });

  it("fall short of는 정답 후 한국어 풀이·관계어 뜻을 열고 정답 전에는 감춘다", () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "fall-short-of:below-required-standard")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    expect(prompt).toContain(sense.conciseEnglishDefinition);
    expect(prompt).not.toContain(sense.koreanMeaning);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).toContain("아무 성과도 없었다는 뜻은 아니다");
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) expect(detail).toContain(meaning);
    for (const example of sense.exampleSentences) expect(detail).toContain(example.ko);
    expect(detail).toContain("Collins ↗");
  });

  it("shows actual dictionary provenance, check date and editorial distinction", () => {
    expect(entry).toBeDefined();
    const html = render(<LearningEvidence entry={entry} />);
    expect(html).toContain("사전 근거 · 편집 노트");
    expect(html).toContain(`확인 ${entry.sourceCheckedAt}`);
    expect(html).toContain("Oxford ↗");
    expect(html).toContain("Webster’s · Collins ↗");
    expect(html).toContain("정의는 학습용 자체 편집");
    expect(html).toContain("예문은 학습용 창작");
    expect(html).not.toContain("원문 유지");
    expect(html).not.toContain("전체 검수 완료");
    expect(native.links.map(link => link.label)).toEqual(entry.sources.map(source => `${source.publisher} 사전 근거 열기`));
  });

  it("opens the stored direct source URLs instead of a search or invented citation", async () => {
    render(<LearningEvidence entry={entry} />);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(entry.sources.map(source => source.url));
  });

  it("추가 사전 페이지가 있어도 첫 화면에는 독립 사전별 직접 링크만 한 번 보여준다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "without-fail:every-time-no-exception")!;
    expect(sense.sources).toHaveLength(8);
    const html = render(<LearningEvidence entry={sense} />);
    expect(native.links).toHaveLength(2);
    expect(occurrences(html, "Oxford ↗")).toBe(1);
    expect(occurrences(html, "Collins ↗")).toBe(1);
    expect(html).not.toContain("· clockwork");
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 2).map(source => source.url));
  });

  it("without fail 정답 후·단어장에는 개별 뜻을 표시하고 영영 문제에는 노출하지 않는다", () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "without-fail:every-time-no-exception")!;
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={1} count={2} />);
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(detail).toContain(meaning);
      expect(prompt).not.toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
    }
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(detail).not.toContain("한국어 뜻 검수 중");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).toContain("not always (항상 그런 것은 아니다, 매번 그러지는 않는다)");
    expect(prompt).not.toContain(sense.koreanMeaning);
  });

  it("rule of thumb은 정답 뒤 관계어 4개를 한 번 풀고 TFD 수록 원전별 요약·직접 링크를 제공한다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "rule-of-thumb:practical-approximate-guide")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).toContain("rough guide (정확한 계산 대신 대략 판단하도록 돕는 어림 지침)");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(occurrences(evidence, "TFD · Collins ↗")).toBe(1);
    expect(native.links).toHaveLength(4);
    expect(native.links[0].label).toBe("The Free Dictionary · American Heritage 사전 근거 열기");
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 4).map(source => source.url));
  });

  it("conducive to는 정답 뒤 관계어 6개·구문 차이를 한 번 풀고 TFD 근거를 우선 표시한다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "conducive-to:make-result-more-likely")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).toContain("detrimental to (~에 해로운, ~을 손상시키는)");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(native.links).toHaveLength(3);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 3).map(source => source.url));
  });

  it("a wide range of는 정답 뒤 7개 뜻·치환 조건을 연결하고 정의 문제에는 한국어를 노출하지 않는다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "a-wide-range-of:many-different-kinds")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).toContain("a broad range of (폭넓은 여러 종류의 ~. 같은 범주 안의 종류·선택지 폭을 말할 때 a wide range of와 바꿔 쓸 수 있다)");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(native.links).toHaveLength(3);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 3).map(source => source.url));
  });

  it("zoom in on은 정답 뒤 7개 뜻·구문 차이를 한 번 보여주고 TFD 원전 근거를 구분한다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "zoom-in-on:give-close-attention")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(prompt).not.toContain(sense.koreanMeaning);
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).toContain("focus on (~에 초점을 맞추다, 주의를 집중하다)");
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(occurrences(evidence, "TFD · Farlex ↗")).toBe(1);
    expect(native.links).toHaveLength(4);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 4).map(source => source.url));
  });

  it("cart-before-horse는 정답 뒤 순서·시기 차이를 한 번 보여주고 실제 대조한 출처를 연결한다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "put-the-cart-before-the-horse:reverse-dependent-order")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(prompt).not.toContain(sense.koreanMeaning);
    expect(detail).toContain(sense.exampleSentences[0].ko);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(native.links).toHaveLength(3);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 3).map(source => source.url));
  });

  it("abide by는 정답 후 한국어 정의·관계어 뜻을 한 번 보여주고 실제 검수 원전만 요약한다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "abide-by:follow-governing-rule")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(prompt).not.toContain(sense.koreanMeaning);
    expect(detail).toContain(sense.exampleSentences[0].ko);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(native.links).toHaveLength(3);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 3).map(source => source.url));
  });

  it("teem with 관계어6개의 뜻·치환조건은 정답 후 한 번만 표시하고 두 검수 원전만 요약한다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "teem-with:contain-many-active-things")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(native.links).toHaveLength(2);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 2).map(source => source.url));
  });

  it("wrap up 관계어6개의 뜻·구문은 정답 후 한 번만 표시하고 실제 두 원전으로 요약한다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "wrap-up:finish-activity")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={1} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(native.links).toHaveLength(2);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 2).map(source => source.url));
  });

  it("take for granted 전제 의미의5관계어는 정답 뒤에만 한 번 표시하고 가치 간과 뜻을 섞지 않는다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "take-for-granted:assume-without-checking")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={2} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).not.toContain("익숙해서 소중함·고마움을 모르다");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · Kernerman ↗")).toBe(1);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(evidence).toContain("2026.10.08");
    expect(native.links).toHaveLength(3);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 3).map(source => source.url));
  });

  it("가치 간과의5관계어는 정답 뒤에만 표시하고 사실 전제 해설과 출처를 섞지 않는다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "take-for-granted:fail-to-appreciate")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={1} count={2} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).not.toContain("확인 없이 사실로 전제하다");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(occurrences(evidence, "Collins ↗")).toBe(1);
    expect(evidence).toContain("2026.10.09");
    expect(native.links).toHaveLength(2);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 2).map(source => source.url));
  });

  it("work out 해결의3관계어는 정답 뒤에만 한 번 열고 계산·운동 뜻과 검수 범위를 섞지 않는다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "work-out:solve-problem")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={4} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).toContain(sense.koreanMeaning);
    expect(prompt).not.toContain(sense.koreanMeaning);
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).not.toContain("수치·답을 계산해 내다");
    expect(detail).not.toContain("운동하다");
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(occurrences(evidence, "Collins ↗")).toBe(1);
    expect(evidence).toContain("2026.10.09");
    expect(evidence).toContain("예문은 학습용 창작");
    expect(native.links).toHaveLength(2);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 2).map(source => source.url));
  });

  it("work out 계산4관계어는 정답 뒤 표시하고 편집 대비를 반의어로 포장하지 않는다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "work-out:calculate-value")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={1} count={4} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("검증된 반의어 관계 없음");
    expect(answer).toContain("사전에 확인된 고정 반의어가 아니다");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).not.toContain("문제·이유·해결책을 생각해 찾아내다");
    expect(detail).not.toContain("운동하다·몸을 단련하다");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    expect(occurrences(evidence, "TFD · American Heritage ↗")).toBe(1);
    expect(occurrences(evidence, "Collins ↗")).toBe(1);
    expect(evidence).toContain("2026.10.09");
    expect(evidence).toContain("예문은 학습용 창작");
    expect(native.links).toHaveLength(2);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 2).map(source => source.url));
  });

  it("결과 뜻의5관계어·영한예문·3원전은 정답 후에만 보이며 상세 해설에서 중복하지 않는다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "work-out:end-successfully")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={2} count={4} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).not.toContain("수치·양·금액을 계산해 구하다");
    expect(detail).not.toContain("운동하다·몸을 단련하다");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    for (const label of ["TFD · American Heritage ↗", "Collins ↗", "Oxford ↗"]) expect(occurrences(evidence, label)).toBe(1);
    expect(evidence).toContain("2026.10.09");
    expect(evidence).toContain("예문은 학습용 창작");
    expect(native.links).toHaveLength(3);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual([sense.sources[0].url, sense.sources[1].url, sense.sources.at(-1)!.url]);
  });

  it("운동의3관계어는 정답 뒤 한 번만 표시하고 명사 workout을 동의 동사로 포장하지 않는다", async () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "work-out:exercise-body")!;
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={3} count={4} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("품사가 달라 관련어로 둔다");
    expect(answer).toContain("검증된 반의어 관계 없음");
    expect(detail).toContain(sense.exampleSentences[0].en);
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(detail).not.toContain("수치·양·금액을 계산해 구하다");
    expect(detail).not.toContain("상황·계획·관계가 결과적으로 잘 풀리다");
    expect(prompt).not.toContain(sense.koreanMeaning);
    native.links.length = 0;
    const evidence = render(<LearningEvidence entry={sense} />);
    for (const label of ["TFD · American Heritage ↗", "Collins ↗"]) expect(occurrences(evidence, label)).toBe(1);
    expect(evidence).toContain("2026.10.09");
    expect(evidence).toContain("예문은 학습용 창작");
    expect(native.links).toHaveLength(2);
    for (const link of native.links) link.press();
    await Promise.resolve();
    expect(native.openURL.mock.calls.map(call => call[0])).toEqual(sense.sources.slice(0, 2).map(source => source.url));
  });

  it("does not describe mixed-source examples as entirely original", () => {
    const html = render(<LearningEvidence entry={{ ...entry, exampleSentences: [{ ...entry.exampleSentences[0], type: "source" }] }} />);
    expect(html).toContain("예문은 항목별 출처·창작 구분");
    expect(html).not.toContain("예문은 학습용 창작");
  });

  it("의무 뜻도 정답 공개 뒤 개별 관계어 뜻·짧은 예문 연결을 보여주고 질문에서는 감춘다", () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "without-fail:required-certainty")!;
    const answer = render(<ActiveRecallAnswer recall={sense} />);
    const detail = render(<ActiveRecallStudyDetails entry={sense} index={0} count={2} />);
    const prompt = render(<ActiveRecallPrompt recall={sense} />);
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      expect(answer).toContain(meaning);
      expect(detail).toContain(meaning);
      expect(occurrences(detail, meaning)).toBe(1);
      expect(prompt).not.toContain(meaning);
    }
    expect(answer).toContain("영영 정의 · 한국어 해석");
    expect(answer).not.toContain("한국어 뜻 검수 중");
    expect(detail).not.toContain("한국어 뜻 검수 중");
    expect(detail).toContain("perhaps (어쩌면, 아마 그럴 수도 있다)");
    expect(detail).toContain("no matter what (무슨 일이 있어도, 어떤 상황이든)");
    expect(detail).toContain(sense.exampleSentences[0].ko);
    expect(occurrences(detail, "Oxford ↗")).toBe(1);
    expect(occurrences(detail, "Collins ↗")).toBe(1);
    expect(prompt).not.toContain(sense.koreanMeaning);
  });

  it("renders the wordbook context once while retaining English, Korean and example clusters", () => {
    const html = render(<ActiveRecallStudyDetails entry={entry} index={0} count={1} />);
    expect(occurrences(html, entry.contextExplanationKo!)).toBe(1);
    expect(html).toContain(entry.englishDefinition);
    expect(html).toContain(entry.koreanMeaning);
    expect(html).toContain(entry.exampleSentences[0].ko);
    expect(html).toContain(entry.exampleSentences[0].cueKo);
    for (const word of [...entry.exactSynonyms, ...entry.antonyms]) expect(html).toContain(word);
    for (const meaning of Object.values(entry.relationMeaningsKo!)) expect(html).toContain(meaning);
    expect(html).toContain("사전 근거 · 편집 노트");
  });

  it("preserves the immediately visible Korean answer bridge and provenance", () => {
    const html = render(<ActiveRecallAnswer recall={entry} />);
    expect(occurrences(html, entry.contextExplanationKo!)).toBe(1);
    expect(html).toContain("영영 정의 · 한국어 해석");
    expect(html).toContain(entry.koreanMeaning);
    expect(html).toContain("사전 근거 · 편집 노트");
    expect(html).toContain("예문·전체 정의 보기");
  });

  it("binds every newly written example to its printed meaning and keeps a closed ordinary card quiet", () => {
    const rows = JSON.parse(fs.readFileSync('public/'+bookManifest.file,'utf8')).current.entries as BookEntry[];
    const screenshotWords = new Set(["take into account", "estimate", "disregard", "publish", "factor in"]);
    const screenshotRows = rows.filter(book => screenshotWords.has(book.word)).map(book => ({ book }));
    expect(getQuizBookReference("take into account", "~를 고려하다, 참작하다", "APPROW02130", screenshotRows)).toMatchObject({ scope: "부록" });
    expect(getQuizBookReference("disregard", "고려하지 않다", undefined, screenshotRows)).toMatchObject({ scope: "부록" });
    expect(getQuizBookReference("estimate", "어림잡다", undefined, screenshotRows)).toMatchObject({ scope: "201" });
    expect(getQuizBookReference("publish", "공개하다", undefined, screenshotRows).scope).toBeUndefined();
    expect(getQuizBookReference("factor in", "요인으로 반영하다", undefined, screenshotRows).scope).toBeUndefined();
    const originals = new Map(vocabulary.map(v => [v.id,v]));
    for (const ex of projected) for (const link of ex.links.filter(l => !l.id.startsWith('study-'))) {
      const v = originals.get(link.id)!;
      const item = {id:v.id,w:v.w,k:v.k,group:link.section as import('@/lib/vocab').VocabGroup};
      expect(link.section).toBe(v.group);
      expect(wrongReviewExample(item)?.word).toBe(ex.word);
      expect(wrongReviewExample({...item,k:'다른 뜻'})).toBeUndefined();
    }
    for (const x of authored.entries) {
      const b = rows.find(row=>row.id===x.id)!;
      expect(wrongReviewExample(undefined,b)).toMatchObject({en:x.en,ko:x.ko});
      expect(wrongReviewExample(undefined,{...b,historical:true})).toBeUndefined();
      expect(wrongReviewExample(undefined,{...b,display:{...b.display!,meaning_display:'다른 뜻'}})).toBeUndefined();
    }
    const b = rows.find(row=>row.word==='by the same token')!;
    const props = {itemId:'book:v1.5:'+b.id, bookEntry:b};
    const sentence = wrongReviewExample(undefined,b)!.ko;
    expect(render(<LearningDetails {...props} />)).not.toContain(sentence);
    expect(render(<LearningDetails {...props} reviewPreview />)).toContain(sentence);
  });

  it("does not leak the Korean answer or evidence into the question or closed details", () => {
    const html = render(<ActiveRecallPrompt recall={entry} />);
    const details = render(<LearningDetails itemId={entry.itemIds[0]} />);
    for (const output of [html, details]) {
      expect(output).not.toContain(entry.koreanMeaning);
      expect(output).not.toContain(entry.contextExplanationKo);
      expect(output).not.toContain("사전 근거 · 편집 노트");
      expect(output).not.toContain(entry.sources[0].publisher);
    }
  });

  it("never picks an unbound sense or another headword for a quick dictionary example", () => {
    const sense = {senseId:'s1',partOfSpeech:'noun',definition:'a place to sit',examples:['They took a seat.','They saw a chair.']};
    const entry: VocabDefinitionEntry = {headword:'chair',status:'single_sense',representativeSenseId:'s1',senses:[sense]};
    expect(dictionaryUsage(entry,'chair')?.en).toBe('They saw a chair.');
    expect(dictionaryUsage(entry,'seat')).toBeUndefined();
    const multi = {...entry,senses:[sense,{...sense,senseId:'s2',definition:'the presiding officer'}]};
    expect(dictionaryUsage(multi,'chair')).toBeUndefined();
    expect(dictionaryUsage(multi,'chair','s1')?.definition).toBe(sense.definition);
    expect(render(<DictionaryDefinition entry={{...entry,status:'source_not_found',senses:[]}} itemId="missing" />)).toBe('');
  });

  it("only removes the optional repeated bridge, never individual relation meanings", () => {
    const props = { headword: "sample", coreMeaningKo: "핵심 정의", bridgeKo: "상세 문맥 설명", exactSynonyms: ["equivalent"], antonyms: ["opposite"], choiceMeanings: [{ word: "equivalent", meaning: "개별 동의어 뜻" }, { word: "opposite", meaning: "개별 반의어 뜻" }] };
    const defaultHtml = render(<SemanticRelationCluster {...props} />);
    const deduplicated = render(<SemanticRelationCluster {...props} showDefinitionBridge={false} />);
    expect(defaultHtml).toContain("상세 문맥 설명");
    expect(defaultHtml).toContain("핵심 정의");
    expect(deduplicated).not.toContain("상세 문맥 설명");
    expect(deduplicated).not.toContain("핵심 정의");
    expect(deduplicated).toContain("equivalent");
    expect(deduplicated).toContain("개별 동의어 뜻");
    expect(deduplicated).toContain("개별 반의어 뜻");
  });

  it("does not invent individual synonym meanings from the headword definition", () => {
    const html = render(<SemanticRelationCluster headword="capricious" coreMeaningKo="필요나 이성보다 변덕에 따라 좌우되는" showDefinitionBridge={false} exactSynonyms={["unpredictable"]} nearSynonyms={["mercurial"]} />);
    expect(html).toContain("unpredictable");
    expect(html).toContain("mercurial");
    expect(html).not.toContain("필요나 이성보다");
    expect(html).not.toContain("이 문맥에서는");
  });

  it("keeps long reviewed meanings behind details in the default answer, without deleting them", () => {
    const sense = ACTIVE_RECALL_SENSES.find(entry => entry.senseId === "without-fail:every-time-no-exception")!;
    disclosure.forceOpen = false;
    const closed = renderToStaticMarkup(<ActiveRecallAnswer recall={sense} />);
    const opened = render(<ActiveRecallAnswer recall={sense} />);
    expect(closed).toContain("관계어 뜻·차이 보기");
    for (const meaning of Object.values(sense.relationMeaningsKo!)) {
      if (!shortRelationGloss(meaning)) expect(closed).not.toContain(meaning);
      expect(opened).toContain(meaning);
    }
    expect(closed).toContain(sense.exampleSentences[0].en);
    expect(closed).not.toContain(sense.exampleSentences[0].ko);
    expect(opened).toContain(sense.exampleSentences[0].ko);
  });
});
