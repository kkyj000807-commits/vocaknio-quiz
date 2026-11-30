import React, { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { DIFFICULTY_LABELS, LOGIC_SKILLS, LOGIC_TYPE_LABELS, PASSAGE_RELATIONS, SYNTAX_CUES, type SentenceCompletionQuestion } from "@/lib/sentence-completion";
import { VOCAB_BY_ID } from "@/lib/vocab";
import { getActiveRecallSenses } from "@/lib/active-recall";
import { getTextbookConceptPosition } from "@/lib/semantic-relations";
import { WordSectionLabel } from "@/components/word-section-label";
import { AnswerPronunciation } from "@/components/word-pronunciation";

export function SentenceCompletionPrompt({ question }: { question: SentenceCompletionQuestion }) {
  const colors = useColors();
  // Relation, linked vocabulary and Korean explanations are answer-only clues.
  return <Text selectable style={{ color: colors.foreground, fontSize: 18, lineHeight: 30, marginVertical: 16, flexShrink: 1 }}>{question.passageEn}</Text>;
}
export function SentenceCompletionAnswer({ question, selectedId, detailsInitiallyOpen = false }: { question: SentenceCompletionQuestion; selectedId?: string; detailsInitiallyOpen?: boolean }) {
  return <SentenceCompletionFeedback key={question.id} question={question} selectedId={selectedId} detailsInitiallyOpen={detailsInitiallyOpen} />;
}
function SentenceCompletionFeedback({ question, selectedId, detailsInitiallyOpen }: { question: SentenceCompletionQuestion; selectedId?: string; detailsInitiallyOpen: boolean }) {
  const colors = useColors();
  const [expanded, setExpanded] = useState(detailsInitiallyOpen);
  const text = { color: colors.foreground, fontSize: 15, lineHeight: 24 };
  const note = { color: colors.muted, fontSize: 12, lineHeight: 20 };
  const answer = question.choices.find(c => c.id === question.correctChoiceId)!;
  const related = VOCAB_BY_ID.get(question.itemId)!;
  const sense = getActiveRecallSenses(question.itemId).find(entry => entry.senseId === question.relatedSenseId);
  const position = getTextbookConceptPosition(question.itemId);
  const selected = question.choices.find(c => c.id !== question.correctChoiceId && selectedId === `${question.id}:${c.id}`);
  const analysis = question.analysis;
  const verdicts = { contradiction: "본문과 모순", unsupported: "본문 근거 부족", insufficient: "질문에 답하기에 불충분" };
  return <View style={{ gap: 10, borderTopWidth: 1, borderColor: colors.border, paddingTop: 16, marginTop: 16 }}>
    <Text style={{ ...text, fontWeight: "600" }}>정답 · {answer.text}</Text>
    <Text style={note}>{analysis ? PASSAGE_RELATIONS[analysis.relation] : LOGIC_TYPE_LABELS[question.logicType]} · 난도 {DIFFICULTY_LABELS[question.difficulty]}</Text>
    <Text style={text}>문맥 방향 · {question.relationKo}</Text>
    <Text style={text}>결정적 단서 · {question.evidence.map(cue => `“${cue}”`).join(" / ")}</Text>
    <Text style={text}>정답 연결 · {answer.explanationKo}</Text>
    {selected ? <View style={{ gap: 4 }}>
      <Text style={{ ...text, color: colors.error }}>선택한 오답 · {selected.text}</Text>
      {selected.mutation ? <Text style={text}>{verdicts[selected.mutation.verdict]} · {selected.mutation.from} → {selected.mutation.to}</Text> : null}
      <Text style={text}>{selected.explanationKo}</Text>
    </View> : null}
    {question.logicSkill ? <View style={{ gap: 6, backgroundColor: colors.surface, borderRadius: 10, padding: 12 }}>
      <Text style={{ ...text, fontWeight: "600" }}>{LOGIC_SKILLS[question.logicSkill].label} · 판별 기준</Text>
      <Text style={text}>{question.decisionRuleKo}</Text>
    </View> : null}
    <Pressable accessibilityRole="button" accessibilityLabel="구문과 다른 선지 해설"
      accessibilityState={{ expanded }} onPress={() => setExpanded(value => !value)}
      style={{ minHeight: 44, justifyContent: "center" }}>
      <Text style={{ ...text, color: colors.primary }}>구문과 다른 선지 해설 {expanded ? "−" : "+"}</Text>
    </Pressable>
    {expanded ? <>
      {analysis?.syntax ? <>
        <Text style={text}>원문 구획 · {analysis.syntax.spans.join(" / ")}</Text>
        <Text style={text}>문장 뼈대 · {analysis.syntax.skeletonKo}</Text>
        <Text style={text}>{SYNTAX_CUES[analysis.syntax.kind]} · {analysis.syntax.connectionKo}</Text>
      </> : null}
      {analysis ? <>
        <Text style={text}>명제 · {analysis.propositionKo}</Text>
        {analysis.qualifiersKo.length ? <Text style={text}>조건·범위 · {analysis.qualifiersKo.join(" · ")}</Text> : null}
        <Text style={text}>지문 관계 · {analysis.directionKo}</Text>
      </> : null}
      {question.proposition ? <>
        <Text style={text}>주체 · {question.proposition.subjectKo}</Text>
        <Text style={text}>관계 · {question.proposition.relationKo}</Text>
        <Text style={text}>대상 · {question.proposition.objectKo}</Text>
        {question.proposition.qualifiersKo.length ? <Text style={text}>범위·조건 · {question.proposition.qualifiersKo.join(" · ")}</Text> : null}
      </> : null}
      <Text style={text}>빈칸에 필요한 의미 · {question.requiredMeaningKo}</Text>
      <Text style={{ ...text, fontWeight: "600" }}>다른 선지 배제</Text>
      {question.choices.filter(c => c.id !== question.correctChoiceId && c.id !== selected?.id).map(c => <View key={c.id} style={{ gap: 3 }}>
        <Text style={{ ...text, fontWeight: "500" }}>{c.text}</Text>
        {c.mutation ? <Text style={note}>{verdicts[c.mutation.verdict]} · {c.mutation.from} → {c.mutation.to}</Text> : null}
        <Text style={text}>{c.explanationKo}</Text>
      </View>)}
      <Text style={text}>문장 해석 · {question.translationKo}</Text>
    </> : null}
    <Text style={text}>연결 어휘 · {related.w}{sense ? ` — ${sense.koreanMeaning}` : ""}</Text>
    <AnswerPronunciation item={related} text={related.w} />
    <WordSectionLabel groups={[related.group]} />
    {expanded && position?.labels.length ? <Text style={note}>교재 분류 · {position.labels.join(" → ")}</Text> : null}
    <Text style={note}>{question.sourceNote}</Text>
    <Text style={note}>논리 문항의 성과는 관련 단어의 암기 상태와 구분하여 기록합니다.</Text>
  </View>;
}
