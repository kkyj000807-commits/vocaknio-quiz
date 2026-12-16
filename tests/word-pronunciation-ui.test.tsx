import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AnswerPronunciation, WordPronunciation } from "@/components/word-pronunciation";
import appendixSound from "@/data/appendix-pronunciation.json";
import { ActiveRecallAnswer, ActiveRecallPrompt, DefinitionRecallAnswer, DefinitionRecallPrompt, SynonymRecallAnswer } from "@/components/active-recall-card";
import type { ActiveRecallSense } from "@/lib/active-recall";
import type { VocabItem } from "@/lib/vocab";
import type { DefinitionQuizEntry } from "@/lib/definition-quiz";
import { findReferencePronunciation, referenceRecordings } from "@/lib/reference-pronunciation";

const pronunciation = vi.hoisted(() => ({ get: vi.fn((): string | null => "커프리셔스") }));
vi.mock("@/lib/korean-pronunciation-data", () => ({ getKoreanPronunciation: pronunciation.get }));
vi.mock("react-native", () => {
  const host = (tag: string) => function Host({ children, accessibilityLabel, testID }: {
    children?: React.ReactNode; accessibilityLabel?: string; testID?: string;
  }) { return React.createElement(tag, { "aria-label": accessibilityLabel, "data-testid": testID }, children); };
  return { View: host("div"), Text: host("span"), Pressable: host("button"), Platform: { OS: "web" }, StyleSheet: { create: <T,>(value: T) => value } };
});
vi.mock("@/hooks/use-colors", () => ({ useColors: () => ({ primary: "#456", muted: "#666", foreground: "#222", card: "#fff", border: "#ddd" }) }));
vi.mock("@/components/semantic-relation-cluster", () => ({ SemanticRelationCluster: () => null }));
vi.mock("@/components/learning-evidence", () => ({ LearningEvidence: () => null }));
vi.mock("@/components/pronunciation-button", () => ({ PronunciationButton: ({ text, itemId }: { text: string; itemId?: string }) =>
  React.createElement("button", { "data-speak": text, "data-row": itemId }) }));
vi.mock("@/components/reasoning-practice", () => ({ LazyReasoningPractice: () => null }));
vi.mock("@/lib/definition-quiz", () => ({
  getDefinitionAnswerRelations: () => ({ synonyms: ["impulsive"], antonyms: [] }),
  getDefinitionRelationMeanings: () => [],
}));

const item = { id: "test-row", w: "capricious", p: "/kəˈprɪʃəs/" } as VocabItem;
const definition = { headword: item.w, definition: "Changing suddenly without reason.", examples: [] } as unknown as DefinitionQuizEntry;
const recall = {
  headword: item.w, koreanMeaning: "변덕스러운", conciseEnglishDefinition: definition.definition,
  relationMeaningsKo: {}, exactSynonyms: [], nearSynonyms: [], antonyms: [], variants: [], relatedWords: [],
  exampleSentences: [], contextExplanationKo: "", itemIds: [item.id],
  prompts: [{ id: "prompt", kind: "definition-recall", text: definition.definition }],
} as unknown as ActiveRecallSense;

beforeEach(() => { pronunciation.get.mockReset().mockReturnValue("커프리셔스"); });

describe("pronunciation study aid stays out of unanswered recall prompts", () => {
  it("shows IPA and a Korean approximation on every APPENDIX answer", () => {
    const entries = Object.entries(appendixSound.entries);
    expect(entries.length).toBe(1874);
    for (const [w, [p]] of entries) {
      const item = { id: 'series:' + w, w, p, appendixSeries: true };
      const html = renderToStaticMarkup(<WordPronunciation item={item} context="answer" />);
      expect(html, w).toContain(p);
      expect(html, w).toMatch(/≈ [가-힣]/u);
    }
  });
  it("renders the supplement IPA with a reading aid only after grading or in study", () => {
    const row = { id: "final-word:850000001", w: "abate", p: "/əˈbeɪt/", appendixSeries: true };
    const answer = renderToStaticMarkup(<WordPronunciation item={row} context="answer" />);
    expect(answer).toContain(row.p);
    expect(answer).toContain("≈");
    expect(renderToStaticMarkup(<WordPronunciation item={row} context="question" />)).not.toContain("≈");
  });
  it("prefers the device book's exact pronunciation and never fills its missing fields from old data", () => {
    const book = { id: 'study-1', order: 1, section: 'V101', word: item.w, appIds: [], concept: '', chunk: '', chapter: null,
      automaticGrading: false, pronunciation: { ipa: '/book/', korean_pronunciation: '≈ 책발음', pronunciation_status: null } };
    const linked: VocabItem = { ...item, book };
    let html = renderToStaticMarkup(<WordPronunciation item={linked} context="study" />);
    expect(html).toContain('/book/'); expect(html).toContain('책발음'); expect(html).not.toContain(item.p);
    book.pronunciation.ipa = ''; book.pronunciation.korean_pronunciation = '';
    pronunciation.get.mockClear();
    html = renderToStaticMarkup(<WordPronunciation item={linked} context="study" />);
    expect(html).toContain('IPA 미확인'); expect(html).not.toContain(item.p); expect(html).not.toContain('커프리셔스');
    expect(pronunciation.get).not.toHaveBeenCalled();
    book.pronunciation.korean_pronunciation = '≈ 책발음';
    html = renderToStaticMarkup(<WordPronunciation item={linked} context="study" />);
    expect(html).toContain('IPA 미확인'); expect(html).toContain('책발음');
    expect(renderToStaticMarkup(<WordPronunciation item={linked} context="question" />)).not.toContain('책발음');
    html = renderToStaticMarkup(<WordPronunciation item={{ ...linked, book: { ...book, pronunciation: undefined } }} context="study" />);
    expect(html).toContain('IPA 미확인'); expect(html).not.toContain(item.p); expect(html).not.toContain('커프리셔스');
  });
  it("shows IPA and the small approximation in study/answer contexts but skips Korean lookup for questions", () => {
    for (const context of ["study", "answer"] as const) {
      const html = renderToStaticMarkup(<WordPronunciation item={item} context={context} />);
      expect(html).toContain(item.p);
      expect(html).toContain("커프리셔스");
      expect(html).toContain("한글 발음 근사치");
    }
    pronunciation.get.mockClear();
    const question = renderToStaticMarkup(<WordPronunciation item={item} context="question" />);
    expect(question).toContain(item.p);
    expect(question).not.toContain("커프리셔스");
    expect(pronunciation.get).not.toHaveBeenCalled();
  });

  it("preserves IPA-only output for unaudited items and emits nothing when IPA is missing", () => {
    pronunciation.get.mockReturnValue(null);
    const html = renderToStaticMarkup(<WordPronunciation item={item} context="study" />);
    expect(html).toContain(item.p);
    expect(html).not.toContain("korean-pronunciation");
    pronunciation.get.mockClear();
    expect(renderToStaticMarkup(<WordPronunciation item={{ ...item, p: "" }} context="answer" />)).toBe("");
    expect(pronunciation.get).not.toHaveBeenCalled();
  });

  it("reaches all three primary answer renderers without modifying their prompt contracts", () => {
    for (const component of [
      <DefinitionRecallAnswer key="definition" recall={definition} koreanMeaning="변덕스러운" item={item} />,
      <SynonymRecallAnswer key="synonym" recall={definition} koreanMeaning="변덕스러운" choices={[]} item={item} />,
      <ActiveRecallAnswer key="active" recall={recall} item={item} />,
    ]) {
      const html = renderToStaticMarkup(component);
      expect(html).toContain("커프리셔스");
      expect(html).toContain(item.p);
      expect(html).toContain('data-speak="capricious"');
      expect(html).toContain('data-row="test-row"');
    }
    pronunciation.get.mockClear();
    expect(renderToStaticMarkup(<ActiveRecallPrompt recall={recall} />)).not.toContain("커프리셔스");
    expect(renderToStaticMarkup(<DefinitionRecallPrompt definition={definition.definition} />)).not.toContain("커프리셔스");
    expect(pronunciation.get).not.toHaveBeenCalled();
    expect(renderToStaticMarkup(<DefinitionRecallAnswer recall={definition} koreanMeaning="변덕스러운" />)).not.toContain("커프리셔스");
  });
  it("keeps a playable answer without IPA and never borrows another term's IPA or recording", () => {
    const withoutIpa = renderToStaticMarkup(<AnswerPronunciation item={{ ...item, p: "" }} text={item.w} />);
    expect(withoutIpa).toContain('data-speak="capricious"');
    expect(withoutIpa).not.toContain("커프리셔스");
    const unrelated = renderToStaticMarkup(<AnswerPronunciation item={item} text="impulsive" />);
    expect(unrelated).toContain('data-speak="impulsive"');
    expect(unrelated).not.toContain("data-row");
    expect(unrelated).not.toContain(item.p);
    expect(renderToStaticMarkup(<AnswerPronunciation text="변덕스러운" />)).toBe("");
    expect(renderToStaticMarkup(<AnswerPronunciation text="à" />)).toContain('data-speak="à"');
    expect(renderToStaticMarkup(<AnswerPronunciation text="é · 뜻" />)).toBe("");
  });
});

it("keeps licensed loanword audio phrase-exact without changing quiz or IPA data", () => {
  expect(findReferencePronunciation("  DEJA   VU  ")).toBe(findReferencePronunciation("de\u0301ja\u0300 vu"));
  expect(findReferencePronunciation("ad hominem")?.author).toBe("Paul2520");
  expect(findReferencePronunciation("rendezvous")?.license).toBe("CC BY-SA 3.0");
  expect(findReferencePronunciation("This is an ad hominem argument.")).toBeUndefined();
  expect(findReferencePronunciation("entrepreneurs")).toBeUndefined();
  expect(new Set(referenceRecordings.map(entry => entry.url)).size).toBe(7);
  expect(referenceRecordings.every(entry => new URL(entry.url).hostname === "upload.wikimedia.org" && new URL(entry.source).hostname === "commons.wikimedia.org")).toBe(true);
});
