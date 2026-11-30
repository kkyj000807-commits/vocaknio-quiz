import React, { useSyncExternalStore } from "react";
import { Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { getQuizBookReference } from "@/lib/quiz-book-reference";
import { getStudyRevision, subscribeStudyVocab } from "@/lib/vocab";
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
    {text}{reference?.scope ? <Text style={{ color: colors.primary }}>
      {text ? " · " : ""}단어장 {reference.scope}
    </Text> : null}
  </Text>;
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
        {row.number}. {row.word} · 단어장 {row.scope}
      </Text>)}
    </View>
  </KoreanReveal>;
}
