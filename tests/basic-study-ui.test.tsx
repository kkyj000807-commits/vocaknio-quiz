import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildExplicitMeaningStudyRoute, QuizEmptyState, QuizSessionHold } from "@/components/quiz-empty-state";
import { ProblemSenseContext } from "@/components/problem-sense-context";
import { CONTEXT_DRILLS, SENSE_QUESTIONS } from "@/lib/sense-questions";
import { contextClueKo } from "@/lib/context-clues";

// Isolated presentation and route contracts: no corpus, learner disk or browser.
const native = vi.hoisted(() => ({ buttons: [] as { label: string; press: () => void }[], openDetails: false }));
vi.mock("react-native", () => {
  const component = (tag: string) => function MockNative({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) {
    if (tag === "button") native.buttons.push({ label: String(props.accessibilityLabel), press: props.onPress as () => void });
    const underlined = tag === "span" && (props.style as { textDecorationLine?: string } | undefined)?.textDecorationLine === "underline";
    return React.createElement(underlined ? "u" : tag, { "aria-label": props.accessibilityLabel }, children);
  };
  return { View: component("div"), ScrollView: component("div"), Text: component("span"), Pressable: component("button"), Platform: { OS: "web" }, StyleSheet: { create: <T,>(value: T) => value } };
});

it.each([
  ["ctx-v501-fall-short-of-v1", "are equal to", "are exempt from", "기준에 못 미침"],
  ["ctx-appendix-take-into-account-v1", "estimate", "publish", "재는 데서 끝내지 말고 판단에 넣는다"],
  ["ctx-exam-style-abide-by-v1", "endorse", "nullify", "따르는 것과 찬성하는 것은 다르다"],
  ["ctx-nov30-reading-at-best-v1", "at least", "on average", "아무리 잘돼도 → 상한"],
  ["ctx-dec01-expansion-in-theory-v1", "in practice", "by chance", "이론상 가능 ≠ 실제로 됨"],
  ["ctx-dec01-short-fat-chance-v1", "a good chance", "a tempting offer", "큰 기회? 반대로"],
  ["ctx-dec01-short-have-to-do-with-v1", "precede", "make up for", "원인까지 단정하지 않는다"],
])("shows one cue only for a useful mistake or pass on %s", (id, relevantWrong, unrelatedWrong, cue) => {
  const sense = CONTEXT_DRILLS.find(entry => entry.id === id)!;
  const target = sense.choices.find(choice => choice.en === relevantWrong)!;
  const unrelated = sense.choices.find(choice => choice.en === unrelatedWrong)!;
  const renderCue = (props: Partial<React.ComponentProps<typeof ProblemSenseContext>>) =>
    renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym answered placement="details" {...props} />);
  for (const props of [
    { answered: false, selectedOptionId: target.id },
    { placement: "prompt" as const, selectedOptionId: target.id },
    { selectedOptionId: sense.correctId },
    { selectedOptionId: unrelated.id },
    {},
  ]) expect(renderCue(props)).not.toContain("기억 한 줄");
  for (const props of [{ selectedOptionId: `${id}:${target.id}` }, { skipped: true }]) {
    const html = renderCue(props);
    expect(html.match(/기억 한 줄/g)).toHaveLength(1);
    expect(html).toContain(cue);
    expect(html).toContain("정답 근거");
    expect(html).not.toContain("출제 포인트");
  }
});

it("does not manufacture an unreviewed cue for an unrelated word", () => {
  const sense = CONTEXT_DRILLS.find(entry => entry.headword === "reportedly")!;
  const html = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym answered skipped placement="details" />);
  expect(html).not.toContain("기억 한 줄");
  expect(html).toContain(sense.bridgeKo);
});
vi.mock("@/components/pronunciation-button", () => ({ PronunciationButton: ({ text, label }: { text: string; label?: string }) =>
  React.createElement("button", { "data-speech": text, "aria-label": label }) }));
vi.mock("@/hooks/use-colors", () => ({ useColors: () => ({ foreground: "#222", dim: "#666", primary: "#536" }) }));
vi.mock("@/components/korean-reveal", async importOriginal => {
  const { KoreanReveal } = await importOriginal<typeof import("@/components/korean-reveal")>();
  return { KoreanReveal: (props: React.ComponentProps<typeof KoreanReveal>) =>
    <KoreanReveal {...props} defaultOpen={native.openDetails || props.defaultOpen} /> };
});

const request = { mode: "definition-choice" as const, choiceLang: "korean" as const, rangeId: "v501", rangeStart: 18000, rangeEnd: 19000, count: 10 };

it("pairs each authored clue with its reading and speech only after grading", () => {
  const entries = [...CONTEXT_DRILLS, ...SENSE_QUESTIONS.filter(q =>
    ["capricious.unpredictable-mood.v1", "blind-alley.fruitless-course.v1", "all-but.almost.v1",
      "sanction.authorize.v1", "sanction.penalize.v1"].includes(q.id))];
  expect(new Set(entries.map(q => q.id)).size).toBe(208);
  const forecast = entries.filter(q => q.id.startsWith('ctx-dec31-'));
  expect(forecast).toHaveLength(14);
  expect(forecast.every(q => q.origin?.includes('2027 예상') && !q.origin.includes('기출'))).toBe(true);
  expect(entries.filter(q => !forecast.includes(q)).map(q => q.origin).filter(Boolean).sort()).toEqual([
    "건대 기출 변형 · 2026", "중대 예상 문제", "중대 기출 변형 · 2026", "시사 변형", "시사 변형", "GRE 유형 변형",
  ].sort());
  for (const sense of entries) {
    const ko = contextClueKo(sense)!;
    expect(ko, sense.id).toMatch(/[가-힣]/);
    const prompt = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym placement="prompt" />);
    expect(prompt).not.toContain(ko);
    expect(prompt).not.toContain("영어 단서");
    expect(prompt).toContain(sense.origin ?? "자체 예상 문제");
    expect(prompt).not.toContain(sense.reviewNote);
    const feedback = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym answered placement="details" />);
    expect(feedback).toContain(ko);
    expect(feedback).toContain('aria-label="영어 단서"');
    expect(feedback).toContain("정답 근거");
    expect(contextClueKo({ ...sense, evidence: sense.headword })).toBeUndefined();
  }
  const sanction = entries.filter(q => q.headword === "sanction").map(contextClueKo);
  expect(sanction).toEqual(expect.arrayContaining(["위원회가 동의하지 않으면 모집을 시작할 수 없다", "상당한 벌금을 부과함으로써"]));
  expect(contextClueKo(entries.find(q => q.headword === "sporadic")!)).toContain("방송 신호");
});

it("underlines only the tested expression; translation, evidence and per-choice reasons follow submission", () => {
  const sense = SENSE_QUESTIONS.find(entry => entry.id === "capricious.unpredictable-mood.v1")!;
  const prompt = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym />);
  expect(prompt.match(/<u>/g)).toHaveLength(1);
  expect(prompt).toContain("<u>capricious</u>");
  expect(prompt).not.toContain(sense.contextKo);
  expect(prompt).not.toContain("문장 단서 · ");
  expect(prompt).not.toContain("data-speech");
  for (const choice of sense.choices) expect(prompt).not.toContain(choice.reasonKo);
  const answeredPrompt = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym answered placement="prompt" />);
  expect(answeredPrompt).toBe(prompt);
  const feedback = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym answered placement="details" />);
  expect(feedback).not.toContain(sense.contextKo);
  expect(feedback).toContain(sense.evidence);
  expect(feedback).toContain('data-speech="capricious"');
  expect(feedback).toContain(sense.choices.find(choice => choice.id === sense.correctId)!.reasonKo);
  const folded = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym answered placement="details" />);
  expect(folded).toContain("본문 해석·오답 해설 보기");
  expect(folded).not.toContain(sense.contextKo);
  expect(folded).not.toContain('aria-label="본문 예문"');
  native.openDetails = true;
  try {
    const detail = renderToStaticMarkup(<ProblemSenseContext sense={sense} contextSynonym answered placement="details" />);
    expect(detail).toContain(sense.contextKo);
    expect(detail).toContain(`data-speech="${sense.contextEn}" aria-label="본문 예문"`);
    for (const choice of sense.choices.filter(choice => choice.id !== sense.correctId)) expect(detail).toContain(choice.reasonKo);
  } finally {
    native.openDetails = false;
  }
});

it.each(["syn-context", "syn-context-basic"] as const)("never substitutes a non-context question in empty %s", mode => {
  const empty = { ...request, mode };
  expect(buildExplicitMeaningStudyRoute(empty)).toBeNull();
  const html = renderToStaticMarkup(<QuizEmptyState ready request={empty} onMeaningStudy={vi.fn()} onSettings={vi.fn()} />);
  expect(html).toContain("예문 동의어 문제가 없습니다");
  expect(html).not.toContain("한국어 뜻 문제로 전환");
});

it("keeps problem navigation outside long scrolling explanations and uses automatic archival", () => {
  const source = fs.readFileSync(path.resolve("app/quiz.tsx"), "utf8");
  expect(source.indexOf("style={s.questionNavRow}")).toBeGreaterThan(source.lastIndexOf("</ScrollView>"));
  expect(source).toContain("loadQuizSessionForStudy(requestKey)");
  expect(source).not.toContain("acknowledgedStaleSession");
  expect(source).not.toContain("이번 진행은 복원되지 않을 수 있어요.\");\n      const");
});

it("offers retry, backup and a way back only for failed session preparation", () => {
  native.buttons.length = 0;
  const onStart = vi.fn(); const onBackup = vi.fn(); const onSettings = vi.fn();
  const html = renderToStaticMarkup(<QuizSessionHold onStart={onStart} onBackup={onBackup} onSettings={onSettings} />);
  expect(html).toContain("다시 채점하거나 삭제하지 않습니다");
  expect(onStart).not.toHaveBeenCalled(); expect(onBackup).not.toHaveBeenCalled();
  native.buttons.find(button => button.label === "학습 기록 백업 설정 열기")!.press();
  expect(onBackup).toHaveBeenCalledOnce(); expect(onStart).not.toHaveBeenCalled();
  expect(html).not.toContain("이전 문제는 다시 검토 중입니다");
  native.buttons.find(button => button.label === "저장 확인 후 다시 시도")!.press();
  expect(onStart).toHaveBeenCalledOnce();
  native.buttons.find(button => button.label === "문제 풀이 설정으로 돌아가기")!.press();
  expect(onSettings).toHaveBeenCalledOnce();
});

it('keeps reading reachable during a record hold without grading or discarding records', () => {
  native.buttons.length = 0;
  const read = vi.fn(); const start = vi.fn();
  const html = renderToStaticMarkup(<QuizSessionHold onStart={start} onBackup={vi.fn()} onSettings={vi.fn()} onWordbook={read} canRetry={false} issue="private diagnostic sentinel" />);
  expect(html).toContain('단어·뜻·예문'); expect(html).not.toContain('private diagnostic sentinel');
  native.buttons.find(button => button.label === '단어장으로 계속')!.press();
  expect(read).toHaveBeenCalledOnce(); expect(start).not.toHaveBeenCalled();
});

describe("explicit basic-meaning study from an empty ordinary session", () => {
  beforeEach(() => { native.buttons.length = 0; });

  it.each([5, 10, 20, 30])("preserves the selected range and requested %i questions", count => {
    expect(buildExplicitMeaningStudyRoute({ ...request, count })).toEqual({
      pathname: "/quiz",
      params: { ...request, count, mode: "kor-choice", choiceLang: "korean" },
    });
  });

  it("does not navigate or create replacement answers until the user presses the action", () => {
    const onMeaningStudy = vi.fn();
    const onSettings = vi.fn();
    const html = renderToStaticMarkup(<QuizEmptyState ready request={request} onMeaningStudy={onMeaningStudy} onSettings={onSettings} />);
    expect(html).toContain("원자료 한국어 뜻");
    expect(html).toContain("정답을 대체하지 않습니다");
    expect(onMeaningStudy).not.toHaveBeenCalled();
    native.buttons.find(button => button.label === "같은 범위의 한국어 뜻 문제로 전환")!.press();
    expect(onMeaningStudy).toHaveBeenCalledTimes(1);
    expect(onMeaningStudy).toHaveBeenCalledWith(buildExplicitMeaningStudyRoute(request));
    expect(onSettings).not.toHaveBeenCalled();
  });

  it.each([
    { reviewKeys: '["sense:fixture"]' },
    { reviewKeys: "unknown-or-malformed-review-key" },
    { bookmarkNums: "18,19" },
    { wordbookScope: '{"rangeId":"all","query":"selected"}' },
    { wordbookScope: '' },
  ])("never downgrades targeted review requests: %j", target => {
    const targetedRequest = { ...request, ...target };
    expect(buildExplicitMeaningStudyRoute(targetedRequest)).toBeNull();
    const onSettings = vi.fn();
    const html = renderToStaticMarkup(<QuizEmptyState ready request={targetedRequest} onMeaningStudy={vi.fn()} onSettings={onSettings} />);
    expect(html).not.toContain("한국어 뜻 문제로 전환");
    native.buttons.find(button => button.label === "문제 풀이 설정으로 돌아가기")!.press();
    expect(onSettings).toHaveBeenCalledTimes(1);
  });

  it("does not offer a switch while loading, in logic/flashcard mode, or in an already Korean meaning session", () => {
    for (const mode of ["sentence-completion", "flashcard", "kor-choice"] as const) {
      expect(buildExplicitMeaningStudyRoute({ ...request, mode })).toBeNull();
    }
    const html = renderToStaticMarkup(<QuizEmptyState ready={false} request={request} onMeaningStudy={vi.fn()} onSettings={vi.fn()} />);
    expect(html).toContain("문제를 준비하고 있습니다");
    expect(native.buttons).toHaveLength(0);
  });

  it("can explicitly change English choices to Korean without changing the range", () => {
    const route = buildExplicitMeaningStudyRoute({ ...request, mode: "kor-choice", choiceLang: "english" });
    expect(route?.params).toEqual({ ...request, mode: "kor-choice", choiceLang: "korean" });
  });

  it("rejects malformed request counts and ranges instead of constructing an unsafe new session", () => {
    for (const change of [{ count: 0 }, { count: 201 }, { count: Number.NaN }, { rangeStart: -1 }, { rangeEnd: 17999 }]) {
      expect(buildExplicitMeaningStudyRoute({ ...request, ...change })).toBeNull();
    }
  });
});

it("keeps the current textbook meaning unclamped, with legacy meaning only as a no-book fallback (source contract)", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "app/(tabs)/wordbook.tsx"), "utf8");
  expect(source).toContain("const displayMeaning = item.book?.display?.meaning_display ?? item.k_short;");
  expect(source).toMatch(/<Text style=\{s\.korText\}>\s*\{displayMeaning\}/);
  expect(source).not.toMatch(/<Text[^>]*numberOfLines[^>]*>\s*\{displayMeaning\}/);
});

it("does not advertise an automatic mode fallback that the engine deliberately disallows (source contract)", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "app/(tabs)/index.tsx"), "utf8");
  expect(source).toContain("다른 유형을 직접 선택할 수 있습니다");
  expect(source).not.toContain("안전한 기존 문제로 전환합니다");
});
