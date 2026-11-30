import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { getTextbookConceptPosition } from "@/lib/semantic-relations";

/** Parent mounts this only inside revealed learning details. */
export function TextbookConceptPosition({ itemId }: { itemId: string }) {
  const colors = useColors();
  const position = getTextbookConceptPosition(itemId);
  if (!position) return null;
  const groupLabel = (group: string) => group === "APPENDIX" ? "부록" : group;
  return <View style={[styles.position, { borderColor: colors.border, backgroundColor: colors.surface }]}>
    <Text style={[styles.label, { color: colors.primary }]}>교재 개념 위치</Text>
    <Text style={[styles.text, { color: colors.foreground }]}>{position.labels.join(" › ")}</Text>
    <Text style={[styles.note, { color: colors.muted }]}>
      단어장 {groupLabel(position.itemGroup)}{position.itemGroup !== position.conceptGroup ? ` · 개념 연결 ${groupLabel(position.conceptGroup)}` : ""}
    </Text>
    <Text style={[styles.note, { color: colors.muted }]}>교재의 분류 경로입니다. 언어의 포함 관계나 반대 관계와는 구분합니다.</Text>
  </View>;
}

const styles = StyleSheet.create({
  position: { gap: 4, padding: 10, marginBottom: 14, borderWidth: 1, borderRadius: 8 },
  label: { fontSize: 12, lineHeight: 19, fontWeight: "700" },
  text: { fontSize: 14, lineHeight: 22, flexShrink: 1 },
  note: { fontSize: 11, lineHeight: 18, flexShrink: 1 },
});
