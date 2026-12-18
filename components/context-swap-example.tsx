import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { PronunciationButton } from "@/components/pronunciation-button";
import { KoreanReveal } from "@/components/korean-reveal";
import type { ContextSwap } from "@/lib/context-swaps";

export function ContextSwapExample({ lesson }: { lesson: ContextSwap }) {
  const colors = useColors();
  const [choice, setChoice] = useState(0);
  const words = [lesson.target, ...lesson.swaps];
  const phrase = words[choice];
  const sentence = lesson.prefix + phrase + lesson.suffix;
  return <View style={{ gap: 8, paddingVertical: 10 }}>
    <Text style={{ color: colors.primary, fontSize: 14, fontWeight: "700" }}>문맥 속 정의 · {lesson.word}</Text>
    <Text style={{ color: colors.foreground, fontSize: 16, lineHeight: 23 }}>{lesson.definition}</Text>
    <Text style={{ color: colors.muted, fontSize: 14, lineHeight: 21 }}>직역 · {lesson.literal}</Text>
    <Text style={{ color: colors.foreground, fontWeight: "600", fontSize: 16 }}>의역 · {lesson.natural}</Text>
    <Text style={{ color: colors.muted, fontSize: 13 }}>이 문장에서 바꿔 쓰기</Text>
    <Text style={{ color: colors.foreground, fontSize: 17, lineHeight: 26 }}>
      {lesson.prefix}<Text style={{ fontWeight: "700", textDecorationLine: "underline" }}>{phrase}</Text>{lesson.suffix}
    </Text>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
      {words.map((word, i) => <Pressable key={word} accessibilityRole="button"
        accessibilityState={{ selected: choice === i }} onPress={() => setChoice(i)}
        style={{ borderWidth: 1, borderRadius: 10, padding: 9, minHeight: 44, justifyContent: "center",
          maxWidth: "100%", borderColor: i === choice ? colors.primary : colors.border }}>
        <Text style={{ color: i === choice ? colors.primary : colors.foreground, fontSize: 15 }}>{word}</Text>
      </Pressable>)}
      <PronunciationButton key={phrase} text={sentence} compact />
    </View>
    <KoreanReveal label="해석·표현 차이">
      {choice !== 0 && (
        <Text style={{ color: colors.foreground, fontSize: 16, lineHeight: 23 }}>
          원문 · {lesson.prefix}{lesson.target}{lesson.suffix}
        </Text>
      )}
      <Text style={{ color: colors.foreground, lineHeight: 22 }}>{lesson.ko}</Text>
      <Text style={{ color: colors.muted, lineHeight: 22 }}>{lesson.why}</Text>
    </KoreanReveal>
  </View>;
}
