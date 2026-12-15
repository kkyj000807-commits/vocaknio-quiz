import React, { useSyncExternalStore } from "react";
import { Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { chapterTone } from "@/lib/chapter-colors";
import { quizBookCategory } from "@/lib/wordbook-concepts";
import type { VocabItem } from "@/lib/vocab";
import { getQuizBookReference, quizItemScope } from "@/lib/quiz-book-reference";
import { getStudyRevision, subscribeStudyVocab } from "@/lib/vocab";
import { AnswerPronunciation } from "@/components/word-pronunciation";
import { KoreanReveal } from "@/components/korean-reveal";
import type { QuizChoice } from "@/lib/quiz-engine";

export function useQuizBookReference(word: string, meaning: string, answered: boolean, itemId?: string) {
  useSyncExternalStore(subscribeStudyVocab, getStudyRevision, getStudyRevision);
  return answered ? getQuizBookReference(word, meaning, itemId) : undefined;
}

/** The pre-answer text in basic mode is still only the original gloss. */
export function QuizChoiceMeta({ word, meaning, gloss, answered, scopeOnly, itemId }: {
  word: string; meaning: string; gloss: string; answered: boolean; scopeOnly?: boolean; itemId?: string;
}) {
  const colors = useColors();
  const reference = useQuizBookReference(word, meaning, answered, itemId);
  const text = scopeOnly ? "" : reference?.gloss || gloss;
  if (!text && !reference?.scope) return null;
  return <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 17 }}>
    {text}{reference?.scope ? <Text style={{ color: chapterTone(reference.scope, colors.background)?.ink ?? colors.primary }}>
      {text ? " · " : ""}단어장 {reference.scope}
    </Text> : null}
  </Text>;
}

/** Post-grade only, so long glosses never move the four tappable answers. */
export function DefinitionChoiceMeanings({ choices }: { choices: readonly QuizChoice[] }) {
  const colors = useColors();
  return <View style={{ gap: 5, marginVertical: 8 }}>
    {choices.map((choice, index) => <View key={choice.id} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontSize: 13, lineHeight: 19, color: choice.isCorrect ? colors.success : colors.foreground }}>
          {index + 1}. {choice.word} · {choice.meaning}
        </Text>
        <QuizChoiceMeta word={choice.word} meaning={choice.meaning} gloss="" answered scopeOnly />
      </View>
      {!choice.isCorrect && <AnswerPronunciation text={choice.word} />}
    </View>)}
  </View>;
}

/** Keep the original Korean answers fixed. The entries here name the
 * underlying words and show only their verified wordbook locations. */
export function MeaningChoiceLocations({ choices }: { choices: readonly QuizChoice[] }) {
  const colors = useColors();
  useSyncExternalStore(subscribeStudyVocab, getStudyRevision, getStudyRevision);
  const locations = choices.flatMap((choice, index) => {
    const scope = getQuizBookReference(choice.word, choice.meaning)?.scope;
    return scope ? [{ id: choice.id, word: choice.word, scope, number: index + 1 }] : [];
  });
  if (!locations.length) return null;
  return <KoreanReveal label="선지의 단어장 위치">
    <View style={{ gap: 4 }}>
      {locations.map(row => <Text key={row.id} style={{ color: colors.muted, fontSize: 13, lineHeight: 20 }}>
        {row.number}. {row.word} · <Text style={{ color: chapterTone(row.scope, colors.background)?.ink ?? colors.primary }}>단어장 {row.scope}</Text>
      </Text>)}
    </View>
  </KoreanReveal>;
}

/** Mounted only after the answer or the card back becomes visible. */
export function QuizScopeBadge({ item }: { item: VocabItem }) {
  const colors = useColors();
  useSyncExternalStore(subscribeStudyVocab, getStudyRevision, getStudyRevision);
  const scope = quizItemScope(item);
  const tone = chapterTone(scope, colors.background);
  const section = item.book?.section ?? item.group;
  const detail = scope && section === "V" + scope ? quizBookCategory(item, true) : null;
  return <View style={{ alignSelf: "flex-start", maxWidth: "100%", marginVertical: 6,
    borderLeftWidth: 4, borderLeftColor: tone?.accent ?? colors.muted,
    backgroundColor: tone?.tint ?? colors.card, borderRadius: 6, paddingHorizontal: 10, paddingVertical: 6 }}>
    <Text style={{ color: tone?.ink ?? colors.muted, fontSize: 13, fontWeight: "700", lineHeight: 19 }}>
      {detail || ("단어장 · " + (scope || "범주 미확인"))}
    </Text>
  </View>;
}
