import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { getTextbookConceptPosition } from "@/lib/semantic-relations";
import { getDefinitionQuizEntry } from "@/lib/definition-quiz";
import { VOCAB_BY_ID } from "@/lib/vocab";
import type { VocabDefinitionEntry } from "@/lib/vocab-definitions";
import { TextbookConceptPosition } from "@/components/semantic-relations";
import { SemanticRelationCluster } from "@/components/semantic-relation-cluster";
import { DictionaryDefinition, LearningDetails, SenseDetails } from "@/components/learning-details";
import type { LearningEntry } from "@/lib/vocab-learning";
import reviewedBatch from "@/data/vocab-learning/reviewed-batch-20261014.json";

const disclosure = vi.hoisted(() => ({ forceOpen: false }));

vi.mock("react-native", () => {
  const component = (tag: string) => function MockComponent({ children, ...props }: { children?: React.ReactNode; [key: string]: unknown }) {
    return React.createElement(tag, { "aria-label": props.accessibilityLabel, role: props.accessibilityRole }, children);
  };
  return { View: component("div"), Text: component("span"), Pressable: component("button"), ActivityIndicator: component("span"), StyleSheet: { create: <T,>(styles: T) => styles }, Linking: { openURL: vi.fn() } };
});
vi.mock("@/components/reasoning-practice", () => ({ ReasoningPractice: () => null, LazyReasoningPractice: () => null }));
vi.mock("@/components/pronunciation-button", () => ({ PronunciationButton: () => null }));
vi.mock("@/components/korean-reveal", async importOriginal => {
  const original = await importOriginal<typeof import("@/components/korean-reveal")>();
  return { KoreanReveal: (props: React.ComponentProps<typeof original.KoreanReveal>) =>
    <original.KoreanReveal {...props} defaultOpen={disclosure.forceOpen || props.defaultOpen} /> };
});
vi.mock("@/hooks/use-colors", () => ({ useColors: () => ({ foreground: "#222", muted: "#666", primary: "#5046e5", success: "#187", error: "#c33", surface: "#fff", card: "#eee", border: "#ccc" }) }));

const render = (element: React.ReactElement) => renderToStaticMarkup(element).replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value));
const itemId = "JBKROW008211"; // protrusive, an exact single OEWN sense
const source = getDefinitionQuizEntry(itemId)!;
const dictionary: VocabDefinitionEntry = {
  headword: source.headword,
  status: "single_sense",
  representativeSenseId: source.senseId,
  senses: [{ senseId: source.senseId, definition: source.definition, partOfSpeech: source.partOfSpeech }],
};

describe("explicit concept locations and sense-bound opposition", () => {
  it("keeps the existing V301 hierarchy as a textbook classification", () => {
    const position = getTextbookConceptPosition("JBKROW008183")!;
    expect(position.itemGroup).toBe("V301");
    expect(position.conceptGroup).toBe("V301");
    expect(position.labels).toEqual(["01. 유쾌/불쾌", "매혹시키다"]);
    const html = render(<TextbookConceptPosition itemId="JBKROW008183" />);
    expect(html).toContain("교재 개념 위치");
    expect(html).toContain("언어의 포함 관계나 반대 관계와는 구분");
    expect(html).not.toContain("상위어: 유쾌");
  });

  it("preserves V502 membership when its explicit concept links to V301", () => {
    const position = getTextbookConceptPosition("JBKROW023558")!;
    expect(position.itemGroup).toBe("V502");
    expect(position.conceptGroup).toBe("V301");
    expect(position.labels).toEqual(["23. 불만/만족", "화를 내다"]);
    const html = render(<TextbookConceptPosition itemId="JBKROW023558" />);
    expect(html).toContain("단어장 V502 · 개념 연결 V301");
    expect(VOCAB_BY_ID.get("JBKROW023558")!.group).toBe("V502");
  });

  it("does not invent categories for unmapped or missing words", () => {
    expect(getTextbookConceptPosition("JBKROW000004")).toBeNull();
    expect(getTextbookConceptPosition("missing")).toBeNull();
    expect(render(<TextbookConceptPosition itemId="missing" />)).toBe("");
  });

  it("does not expose the concept answer when learning details are closed", () => {
    const html = render(<LearningDetails itemId="JBKROW008183" />);
    expect(html).toContain("개념 관계");
    expect(html).not.toContain("매혹시키다");
    expect(html).not.toContain("01. 유쾌/불쾌");
  });

  it("shows only the existing single-sense antonym pointer and keeps the source untouched", () => {
    const before = JSON.stringify(dictionary);
    const html = render(<DictionaryDefinition itemId={itemId} entry={dictionary} />);
    expect(JSON.stringify(dictionary)).toBe(before);
    expect(html).toContain("intrusive");
    expect(html).toContain("사전 반의어 · 이 뜻 기준");
    expect(html).toContain("A의 부정이 곧 B를 뜻하는지는 따로 확인");
    expect(html.match(/사전 반의어 · 이 뜻 기준/g)).toHaveLength(1);
  });

  it.each(["headword", "sense", "definition", "unknown-item"])("does not borrow a relation from a mismatched dictionary reference: %s", fault => {
    const changed = clone(dictionary);
    if (fault === "headword") changed.headword = "another word";
    if (fault === "sense") changed.senses[0].senseId = "another sense";
    if (fault === "definition") changed.senses[0].definition = "a different meaning";
    const id = fault === "unknown-item" ? "missing" : itemId;
    const html = render(<DictionaryDefinition itemId={id} entry={changed} />);
    expect(html).not.toContain("intrusive");
  });

  it("keeps an existing antonym on its own displayed sense even without synonyms", () => {
    const ownSense = { ...dictionary.senses[0], senseId: "fixture:other-sense", definition: "A separate fixture definition.", antonyms: ["opposite-fixture"] };
    const multiple = { ...dictionary, representativeSenseId: ownSense.senseId, senses: [...dictionary.senses, ownSense] };
    const html = render(<DictionaryDefinition itemId={itemId} entry={multiple} />);
    expect(html).toContain("opposite-fixture");
    expect(html).not.toContain("intrusive");
    expect(html).not.toContain(source.definition);
  });

  it("distinguishes an absent reviewed relation from proof that an opposite does not exist", () => {
    const html = render(<SemanticRelationCluster headword="work out" coreMeaningKo="계산하다" antonyms={[]} />);
    expect(html).toContain("아직 검증된 반의어 관계 없음");
    expect(html).toContain("반대말이 없다는 뜻은 아닙니다");
    expect(html).not.toContain("반대말 없음</");
  });

  it("keeps contextual opposition distinct from a logical complement", () => {
    const html = render(<SemanticRelationCluster headword="without fail" coreMeaningKo="매번 빠짐없이" antonyms={["not always", "occasionally"]} />);
    expect(html).toContain("대립·대조 · 이 뜻 기준");
    expect(html).toContain("not always");
    expect(html).toContain("occasionally");
    expect(html).toContain("이 뜻·문맥의 대립입니다");
    expect(html).not.toContain("←→ 반의어");
  });

  it("preserves a separate precision trap as well as the example cue behind Korean reveal", () => {
    const sample = reviewedBatch[0];
    const entry: LearningEntry = {
      ...sample, contextExplanationKo: sample.usageKo, definitionStatus: "production", definitionKind: "editorial",
      example: { ...sample.example, kind: "editorial" },
      verification: { ...sample.verification, status: "cross-agreed" },
      relationMeaningsKo: Object.fromEntries(Object.entries(sample.relationMeaningsKo)
        .filter((pair): pair is [string, string] => typeof pair[1] === "string")),
    };
    expect(entry.examTrapKo).not.toBe(entry.example.cueKo);
    const closed = render(<SenseDetails entry={entry} index={0} count={1} />);
    expect(closed).not.toContain(entry.examTrapKo);
    expect(closed).not.toContain(entry.example.cueKo!);
    disclosure.forceOpen = true;
    try {
      const opened = render(<SenseDetails entry={entry} index={0} count={1} />);
      expect(opened).toContain(entry.examTrapKo);
      expect(opened).toContain(entry.example.cueKo!);
      expect(opened).toContain("정확성 점검");
    } finally { disclosure.forceOpen = false; }
  });
});
