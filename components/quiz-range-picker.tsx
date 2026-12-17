import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useColors } from '@/hooks/use-colors';
import { chapterTone } from '@/lib/chapter-colors';
import { MIN_TOUCH_TARGET } from '@/lib/layout';
import { IDIOM_QUIZ_RANGES } from '@/lib/vocab';
import { rangeOptions, setupRanges } from '@/lib/quiz-ranges';

export function QuizRangePicker({ value, onToggle }: { value: string; onToggle: (id: string) => void }) {
  const colors = useColors();
  const s = styles(colors);
  const { parts, idioms } = rangeOptions(value);
  return <>
    <View style={s.rangeGrid}>
      {setupRanges.map((r) => {
        const active = r.kind === "idioms" ? idioms : parts.includes(r.id);
        const tone = chapterTone(r.kind === "idioms" ? "숙어" : r.id.startsWith("final-") ? "부록" : r.group, colors.background);
        return (
          <Pressable
            key={r.id}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            aria-pressed={active}
            style={[s.rangeCard, active && s.rangeCardActive, active && tone && {
              borderColor: tone.ink, backgroundColor: tone.tint,
            }]}
            onPress={() => onToggle(r.id)}
          >
            {tone && <View style={[s.rangeMark, { backgroundColor: tone.accent }]} />}
            <Text style={[s.rangeLabel, active && s.rangeLabelActive, active && tone && { color: tone.ink }]}>
              {r.label}
            </Text>
            {active && <View style={[s.rangeCheckDot, tone && { backgroundColor: tone.ink }]} />}
          </Pressable>
        );
      })}
    </View>
    {idioms && <View style={s.idiomSection}>
      <Text style={s.sectionTitle}>숙어 단원</Text>
      <View style={s.rangeGrid}>
        {IDIOM_QUIZ_RANGES.map(({ id, label }) => {
          const active = parts.includes(id);
          const tone = chapterTone(label === "전체" ? "숙어" : label, colors.background);
          return <Pressable key={id} accessibilityRole="button" accessibilityLabel={label === "추가 숙어" ? label : "숙어 " + label}
            accessibilityState={{ selected: active }} aria-pressed={active}
            onPress={() => onToggle(id)}
            style={[s.rangeCard, s.idiomChip, active && tone && { borderColor: tone.ink, backgroundColor: tone.tint }]}>
            {tone && <View style={[s.rangeMark, { backgroundColor: tone.accent }]} />}
            <Text style={[s.rangeLabel, active && tone && { color: tone.ink }]}>{label}</Text>
          </Pressable>;
        })}
      </View>
    </View>}
  </>;
}

export function RecallSwitch({ recallFirst, onToggle }: { recallFirst: boolean; onToggle: () => void }) {
  const colors = useColors();
  return (
  <Pressable accessibilityRole="switch" accessibilityState={{ checked: recallFirst }}
    accessibilityLabel="선지 가리기" onPress={() => onToggle()}
    style={{ flexDirection: "row", alignItems: "center", gap: 10, minHeight: 48 }}>
    <Text style={{ flex: 1, color: colors.foreground, fontWeight: "600" }}>선지 가리기</Text>
    <View style={{ width: 42, padding: 3, borderRadius: 14, backgroundColor: recallFirst ? colors.primary : colors.muted,
      alignItems: recallFirst ? "flex-end" : "flex-start" }}>
      <View style={{ backgroundColor: "white", width: 19, height: 19, borderRadius: 10 }} />
    </View>
  </Pressable>
  );
}

const styles = (colors: ReturnType<typeof useColors>) => StyleSheet.create({
    sectionTitle: { fontSize: 13, fontWeight: '700', color: colors.muted },
    idiomSection: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border as string, gap: 8 },
    idiomChip: { minWidth: 60, paddingLeft: 14, justifyContent: "center" },
    rangeGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    rangeCard: {
      minWidth: 80,
      minHeight: MIN_TOUCH_TARGET,
      backgroundColor: colors.card as string,
      borderWidth: 1.5,
      borderColor: colors.border as string,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 9,
      alignItems: "center",
      position: "relative",
      overflow: "hidden",
    },
    rangeCardActive: {
      borderColor: (colors.primary as string) + "80",
      backgroundColor: (colors.primary as string) + "15",
    },
    rangeMark: {
      position: "absolute",
      top: 10, bottom: 10, left: 5, width: 3, borderRadius: 2,
    },
    rangeLabel: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.muted as string,
      letterSpacing: 0.3,
    },
    rangeLabelActive: {
      color: colors.primary as string,
    },
    rangeCheckDot: {
      position: "absolute",
      top: 4,
      right: 4,
      width: 5,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.primary as string,
    },
});
