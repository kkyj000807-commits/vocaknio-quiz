import React from "react";
import { Platform, StyleSheet, Text, View, type StyleProp, type TextStyle } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { getKoreanPronunciation } from "@/lib/korean-pronunciation-data";
import { getKoreanPronunciation as approximateReading } from "@/lib/korean-pronunciation";
import appendixSound from "@/data/appendix-pronunciation.json";
import type { BookEntry } from "@/lib/book-edition";
import { PronunciationButton } from "@/components/pronunciation-button";

/** Study/answer only. The required context prevents a pronunciation hint in a prompt. */
export function WordPronunciation({ item, context, ipaStyle }: {
  item: { id: string; w: string; p: string; book?: BookEntry; appendixSeries?: boolean };
  context: "study" | "answer" | "question";
  ipaStyle?: StyleProp<TextStyle>;
}) {
  const colors = useColors();
  const book = item.book;
  const ipa = book ? book.pronunciation?.ipa : item.p;
  if (!ipa && !book) return null;
  const korean = context === "question" ? null : book
    ? book.pronunciation?.korean_pronunciation?.replace(/^≈\s*/, '') || null
    : item.appendixSeries ? appendixReading(item.w, ipa) : getKoreanPronunciation(item);
  return <View style={s.row}>
    <Text style={[s.ipa, { color: colors.primary }, ipaStyle]}>{ipa || 'IPA 미확인'}</Text>
    {korean && <Text
      testID="korean-pronunciation"
      accessibilityLabel={`한글 발음 근사치 ${korean}. 정확한 발음은 IPA와 음성을 확인하세요.`}
      style={[s.korean, { color: colors.metadata ?? colors.muted }]}
    >≈ {korean}</Text>}
  </View>;
}

function appendixReading(word: string, ipa: string | undefined) {
  const key = word.toLowerCase();
  const aids: Record<string, string> = appendixSound.readingAid;
  const readings: Record<string, string[]> = appendixSound.entries;
  if (aids[key] && readings[key]?.[0] === ipa) return aids[key];
  const parts = ipa?.split(" · ").map(part => approximateReading(part));
  return parts?.length && parts.every(Boolean) ? parts.join(" · ") : null;
}

/** Only the precisely linked row supplies written pronunciation. A bare answer
 * is still playable, without borrowing IPA from another sense/spelling match. */
export function AnswerPronunciation({ text, item, ipaStyle }: {
  text: string;
  item?: Parameters<typeof WordPronunciation>[0]["item"];
  ipaStyle?: StyleProp<TextStyle>;
}) {
  const phrase = text.trim();
  if (!/\p{Script=Latin}/u.test(phrase) || /\p{Script=Hangul}/u.test(phrase)) return null;
  const exact = item?.w.trim().normalize("NFC").toLowerCase() === phrase.normalize("NFC").toLowerCase() ? item : undefined;
  return <View style={s.answerRow}>
    {exact && <WordPronunciation item={exact} context="answer" ipaStyle={ipaStyle} />}
    <PronunciationButton text={phrase} itemId={exact?.id} compact />
  </View>;
}

const s = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 6, rowGap: 1, minWidth: 0, maxWidth: "100%" },
  answerRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 6, minWidth: 0, maxWidth: "100%" },
  ipa: { fontSize: 11, fontFamily: Platform.OS === "ios" ? "Courier" : "monospace", flexShrink: 1 },
  korean: { fontSize: 11, lineHeight: 16, flexShrink: 1, maxWidth: "100%" },
});
