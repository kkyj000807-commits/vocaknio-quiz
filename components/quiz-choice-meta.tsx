import React, { useSyncExternalStore } from "react";
import { Text } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { getQuizBookReference } from "@/lib/quiz-book-reference";
import { getStudyRevision, subscribeStudyVocab } from "@/lib/vocab";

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
