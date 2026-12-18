import React from "react";
import { Linking, Pressable, Text, View } from "react-native";
import { KoreanReveal } from "@/components/korean-reveal";
import { QuizChoiceMeta, useQuizBookReference } from "@/components/quiz-choice-meta";
import { chapterTone } from "@/lib/chapter-colors";
import { useColors } from "@/hooks/use-colors";
import { contextTargetSpan, type SenseQuestion } from "@/lib/sense-questions";
import { contextClueKo } from "@/lib/context-clues";
import { AnswerPronunciation } from "@/components/word-pronunciation";
import { PronunciationButton } from "@/components/pronunciation-button";
import type { VocabItem } from "@/lib/vocab";

// The edited explanations are presentation-only: saved questions and keys stay unchanged.
const editorial: Record<string, { focus: string; reason: string }> = {
  "sanction.penalize.v1": {
    focus: "‘승인하다’와 ‘제재하다’ 중, 감독기관이 은행에 어떤 조치를 하는지 판단합니다.",
    reason: "for concealing losses는 제재 이유(손실을 숨겨서), by imposing a substantial fine은 제재 수단(상당한 벌금을 부과해서)입니다. 은행에 벌금을 물리므로 ‘제재를 가하다’인 penalize가 맞습니다.",
  },
  "ctx-appendix-take-into-account-v1": {
    focus: "‘고려하다, 참작하다’는 사정을 알아보는 데서 끝나지 않고 판단에 넣는다는 뜻입니다.",
    reason: "집에서 정류장까지 걷는 시간을 시간표를 정하는 조건에 넣습니다. 그래서 factor in(요인으로 반영하다)이 맞고, estimate(추산하다)처럼 시간을 어림잡는 데서 끝나지 않습니다.",
  },
  "ctx-exam-style-tooth-and-nail-v1": {
    focus: "‘필사적으로’는 싸우는 방식과 정도를 말합니다. 이겼는지를 뜻하지 않습니다.",
    reason: "이의 제기와 소송비 모금은 주민들이 온 힘을 다했다는 단서입니다. but 뒤에서 도서관은 결국 문을 닫으므로, 노력의 강도와 결과를 구분해야 합니다.",
  },
  "ctx-exam-style-conflate-v1": {
    focus: "‘통합하다’의 넓은 뜻 중, 구별해야 할 둘을 하나인 것처럼 취급한다는 뜻입니다.",
    reason: "고용과 소득이 함께 움직여도 같은 지표는 아닙니다. interchangeably(서로 바꿔 써서)가 단서이므로 ‘동일시하다’인 equate가 맞습니다.",
  },
};

// Narrow editorial whitelist: a cue is useful after the relevant confusion,
// not on every correct answer, word list, or long-form explanation.
const recallCues = new Map<string, { line: string; confusedWith: readonly string[] }>([
  ["ctx-v501-fall-short-of-v1", { line: "기준에 못 미침. 딱 맞거나 넘긴 게 아니다.", confusedWith: ["exceed", "are equal to"] }],
  ["ctx-appendix-take-into-account-v1", { line: "재는 데서 끝내지 말고 판단에 넣는다.", confusedWith: ["estimate", "disregard"] }],
  ["ctx-exam-style-abide-by-v1", { line: "따르는 것과 찬성하는 것은 다르다.", confusedWith: ["endorse"] }],
  ["ctx-nov30-reading-at-best-v1", { line: "아무리 잘돼도 → 상한, ‘적어도’가 아니다.", confusedWith: ["at least", "without fail"] }],
  ["ctx-dec01-expansion-in-theory-v1", { line: "이론상 가능 ≠ 실제로 됨", confusedWith: ["in practice", "with certainty"] }],
  ["ctx-dec01-short-fat-chance-v1", { line: "큰 기회? 반대로 ‘거의 없음’.", confusedWith: ["a good chance", "a sure thing"] }],
  ["ctx-dec01-short-have-to-do-with-v1", { line: "관련성을 묻는 말. 원인까지 단정하지 않는다.", confusedWith: ["precede", "rule out"] }],
]);

/** Same prompt/feedback in main and review; unrelated senses stay in the wordbook. */
export function ProblemSenseContext({ sense, answered = false, contextSynonym = false, selectedOptionId, skipped,
  placement, itemId, itemMeaning, item }: {
  sense?: SenseQuestion; answered?: boolean; contextSynonym?: boolean; selectedOptionId?: string;
  placement?: "prompt" | "details"; itemId?: string; itemMeaning?: string; skipped?: boolean; item?: VocabItem;
}) {
  const colors = useColors();
  const showFeedback = answered && placement !== "prompt";
  const reference = useQuizBookReference(sense?.headword ?? "", itemMeaning || sense?.definitionKo || "", showFeedback, itemId);
  if (!sense) return null;
  const span = contextSynonym ? contextTargetSpan(sense) : null;
  const sentence = sense.contextEn;
  const correct = sense.choices.find(choice => choice.id === sense.correctId);
  const distractors = sense.choices.filter(choice => choice.id !== sense.correctId);
  const selected = distractors.find(choice => selectedOptionId === `${sense.id}:${choice.id}` || selectedOptionId === choice.id);
  const orderedDistractors = selected ? [selected, ...distractors.filter(choice => choice !== selected)] : distractors;
  const showPrompt = placement === "prompt" || (!answered && placement !== "details");
  const explanation = editorial[sense.id];
  const cue = showFeedback && contextSynonym ? recallCues.get(sense.id) : undefined;
  const recallLine = cue && (skipped || (selected && cue.confusedWith.includes(selected.en))) ? cue.line : undefined;
  const sentenceAudio = <PronunciationButton text={sentence} label="본문 예문" compact />;
  if (contextSynonym) {
    const reading = showFeedback ? contextClueKo(sense) : undefined;
    const text = { color: colors.foreground, fontSize: 14, lineHeight: 21 };
    const detail = <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <Text style={[text, { flex: 1 }]}><Text style={{ fontWeight: "700" }}>본문 해석 · </Text>{sense.contextKo}</Text>
        {sentenceAudio}
      </View>
      {orderedDistractors.map(c => <View key={c.id}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={[text, { color: c === selected ? colors.error : colors.foreground, fontWeight: "700", flex: 1 }]}>
            {c === selected ? "내가 고른 오답 · " : "오답 · "}{c.en} — {c.ko}
          </Text>
          <AnswerPronunciation text={c.en} />
        </View>
        <QuizChoiceMeta word={c.en} meaning={c.ko} gloss="" answered scopeOnly />
        <Text style={text}>{c.reasonKo}</Text>
      </View>)}
      {sense.relation && <Text style={text}>{sense.relation.constraintKo}</Text>}
      {sense.sources.map(source => <Pressable key={source.publisher} accessibilityRole="link" accessibilityLabel={`${source.publisher} 뜻 근거 열기`}
        onPress={() => { void Linking.openURL(source.url); }} style={{ minHeight: 48, justifyContent: "center" }}>
        <Text style={{ color: colors.primary }}>{source.publisher} 뜻 근거 ↗</Text>
      </Pressable>)}
    </View>;
    return <View style={{ marginVertical: 5, paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, backgroundColor: colors.background, gap: 6 }}>
      {showPrompt && <>
        <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 16 }}>{sense.origin ?? "자체 예상 문제"}</Text>
        <Text style={{ color: colors.foreground, fontSize: 17, lineHeight: 25 }}
          accessibilityLabel={span ? `${sentence.slice(0, span.start)}밑줄 시작, ${sentence.slice(span.start, span.end)}, 밑줄 끝${sentence.slice(span.end)}` : undefined}>
          {span ? <>{sentence.slice(0, span.start)}<Text style={{ textDecorationLine: "underline", fontWeight: "700" }}>{sentence.slice(span.start, span.end)}</Text>{sentence.slice(span.end)}</> : sentence}
        </Text>
      </>}
      {showFeedback && <View accessibilityLabel="본문 해설" style={{ gap: 4, marginTop: 4 }}>
        {correct && <Text style={[text, { color: colors.success, fontWeight: "700" }]}>
          {skipped ? "패스 · " : selected ? "오답 · " : ""}정답 표현 · {correct.en} — {correct.ko}
        </Text>}
        {correct && <QuizChoiceMeta word={correct.en} meaning={correct.ko} gloss="" answered scopeOnly />}
        {correct && correct.en !== sense.headword && <AnswerPronunciation text={correct.en} />}
        <Text style={text}><Text style={{ color: colors.primary, fontWeight: "700" }}>본문 표현 · {sense.headword}</Text>
          {" — "}{reference?.gloss || sense.definitionKo}
          {reference?.scope ? <Text style={{ color: chapterTone(reference.scope, colors.background)?.ink ?? colors.primary, fontSize: 12 }}> · 단어장 {reference.scope}</Text> : null}
        </Text>
        <AnswerPronunciation item={item} text={sense.headword} />
        <Text style={text}><Text style={{ fontWeight: "700" }}>{recallLine ? "기억 한 줄 · " : "출제 포인트 · "}</Text>
          {recallLine ?? (explanation?.focus || sense.bridgeKo)}</Text>
        {reading && <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={[text, { flex: 1 }]}><Text style={{ fontWeight: "600" }}>{sense.evidence}</Text>{" → "}{reading}</Text>
          <PronunciationButton text={sense.evidence} label="영어 단서" compact />
        </View>}
        <Text style={text}><Text style={{ fontWeight: "700" }}>정답 근거 · </Text>{!reading && !explanation && <Text style={{ fontWeight: "600" }}>{sense.evidence} — </Text>}{explanation?.reason || correct?.reasonKo}</Text>
      </View>}
      {showFeedback && <KoreanReveal key={sense.id} label="본문 해석·오답 해설">{detail}</KoreanReveal>}
    </View>;
  }
  return (
    <View style={{ marginVertical: 12, padding: 14, borderRadius: 12, backgroundColor: colors.background, gap: 10 }}>
      <Text style={{ color: colors.muted, fontSize: 12 }}>{answered ? "뜻과 오답 해설" : `문맥 속 의미 판별 · ${sense.partOfSpeech}`}</Text>
      {!answered && <Text style={{ color: colors.foreground, fontSize: 17, lineHeight: 27 }}>{sentence}</Text>}
      {answered && <>
        <Text style={{ color: colors.primary, fontWeight: "700", lineHeight: 22 }}>본문 표현 · {sense.headword}</Text>
        <AnswerPronunciation item={item} text={sense.headword} />
        <Text style={{ color: colors.foreground, lineHeight: 23 }}>이 문장에서 · {sense.definitionKo}</Text>
        <Text style={{ color: colors.foreground, lineHeight: 23 }}>{sense.bridgeKo}</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text style={{ color: colors.foreground, fontSize: 15, lineHeight: 24, flex: 1 }}>문장 해석 · {sense.contextKo}</Text>
          {sentenceAudio}
        </View>
        <Text style={{ color: colors.foreground, lineHeight: 23 }}>문장 단서 · {sense.evidence}</Text>
        {correct && <View style={{ gap: 3 }}>
          <Text style={{ color: colors.success, fontWeight: "700", lineHeight: 23 }}>정답 표현 · {correct.en} — {correct.ko}</Text>
          {correct.en !== sense.headword && <AnswerPronunciation text={correct.en} />}
          <Text style={{ color: colors.foreground, lineHeight: 23 }}>{correct.reasonKo}</Text>
        </View>}
        {sense.relation && <Text style={{ color: colors.muted, lineHeight: 23 }}>{sense.relation.constraintKo}</Text>}
        {orderedDistractors.map(c => <View key={c.id} style={{ gap: 3 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text style={{ color: c === selected ? colors.error : colors.foreground, fontWeight: "700", lineHeight: 23, flex: 1 }}>
              {c === selected ? "내가 고른 오답 · " : "오답 · "}{c.en} — {c.ko}
            </Text>
            <AnswerPronunciation text={c.en} />
          </View>
          <Text style={{ color: colors.foreground, lineHeight: 23 }}>{c.reasonKo}</Text>
        </View>)}
        <Text style={{ color: colors.muted, fontSize: 11, lineHeight: 18 }}>사전 뜻 교차 대조 · 자체 작성 문항/AI 편집 검수 · 시험 효과 미검증</Text>
        {sense.sources.map(source => <Pressable key={source.publisher} accessibilityRole="link" accessibilityLabel={`${source.publisher} 뜻 근거 열기`} onPress={() => { void Linking.openURL(source.url); }} style={{ minHeight: 44, justifyContent: "center" }}><Text style={{ color: colors.primary }}>{source.publisher} 뜻 근거 ↗</Text></Pressable>)}
      </>}
    </View>
  );
}
