import React from "react";
import { StyleSheet, Text } from "react-native";

import { useColors } from "@/hooks/use-colors";
import { formatVocabSections } from "@/lib/vocab";
import { chapterTone } from "@/lib/chapter-colors";
import type { BookEntry } from "@/lib/book-edition";
import { getIdiomBookPlacement } from "@/lib/idiom-book-order";

/** Shared quiet provenance for managed words and their linked synonyms. */
export function WordSectionLabel({ groups, book }: { groups: readonly (string | undefined)[]; book?: BookEntry }) {
  const colors = useColors();
  const chapter = book?.section === "숙어" ? getIdiomBookPlacement(book.id)?.section ?? book.concept
    : book?.section ?? (groups.length === 1 ? groups[0] : undefined);
  const tone = chapterTone(chapter, colors.background);
  return (
    <Text testID="word-section-label" style={[styles.label, { color: tone?.ink ?? colors.metadata }]}>
      {book ? `단어장 · ${book.section}${book.section === "숙어" && tone ? " · " + chapter : ""}` : formatVocabSections(groups)}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 11,
    lineHeight: 16,
    fontWeight: "400",
    marginTop: 4,
    flexShrink: 1,
    maxWidth: "100%",
  },
});
