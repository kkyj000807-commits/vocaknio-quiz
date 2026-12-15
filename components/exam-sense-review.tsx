import { useEffect, useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { useStudyVocab } from "@/hooks/use-study-vocab";
import { getActiveBookEdition } from "@/lib/integrated-wordbook";
import { linkedPractice, reviewedExamSense, type ExamLocation } from "@/lib/exam-sense-links";
import { loadExamContextEvidence } from "@/lib/store";
import { WordSectionLabel } from "@/components/word-section-label";
import { AnswerPronunciation } from "@/components/word-pronunciation";

/** Only mounted after a choice, or from recorded mistakes outside the quiz. */
export function ExamSenseReview({ target, targets }: { target?: ExamLocation; targets?: ExamLocation[] }) {
  const colors = useColors();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  useStudyVocab();
  const edition = getActiveBookEdition();
  const rows = useMemo(() => (target ? [target] : targets ?? []).flatMap(location => {
    const match = reviewedExamSense(location, edition);
    return match ? [{ ...match, location }] : [];
  }), [target, targets, edition]);
  const [evidence, setEvidence] = useState<Awaited<ReturnType<typeof loadExamContextEvidence>>>();
  const practice = useMemo(() => rows.some(r => r.entry.id === "study-15642") ? linkedPractice("study-15642") : undefined, [rows]);
  useEffect(() => {
    if (!open || !practice || !targets) return;
    let active = true;
    void loadExamContextEvidence().then(data => { if (active) setEvidence(data); }).catch(() => {});
    return () => { active = false; };
  }, [open, practice, targets]);
  if (!rows.length) return target || targets?.length
    ? <Text style={{ color: colors.muted, fontSize: 12 }}>관련 뜻 미연결 · 원문으로 복습</Text> : null;
  return <View>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
      onPress={() => setOpen(value => !value)} style={{ minHeight: 44, justifyContent: "center" }}>
      <Text style={{ color: colors.primary, fontWeight: "700" }}>
        관련 뜻 복습{targets ? ` · ${rows.length}/${targets.length}문항 연결` : ""} {open ? "−" : "+"}
      </Text>
    </Pressable>
    {open && rows.map(({ entry, sense, cue, location }) =>
      <View key={entry.id} style={{ paddingBottom: 12, gap: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ color: colors.foreground, flex: 1, fontWeight: "700" }}>
            {targets ? `${location.school} ${location.year} · ${location.number}번\n` : ""}{entry.word} · {sense}
          </Text>
          <AnswerPronunciation text={entry.word} />
        </View>
        <Text style={{ color: colors.foreground, lineHeight: 22 }}>{cue}</Text>
        <WordSectionLabel groups={[]} book={entry} />
        {practice && entry.id === "study-15642" && <>
          {evidence && <Text style={{ color: colors.muted, fontSize: 12, lineHeight: 18 }}>
            최근 오답 이후 보관된 응답 · 다른 문맥 실전형 무힌트 {evidence.correct}/{evidence.total}회 정답
            {evidence.multiplier > 1 ? " · 같은 뜻 출제 우선" : ""}{"\n"}같은 예문 반복 포함 · 독립 전이 미확인
          </Text>}
          <Pressable accessibilityRole="button" style={{ minHeight: 44, justifyContent: "center" }}
            onPress={() => router.push({ pathname: "/quiz", params: {
              mode: "syn-context", bookmarkNums: String(practice.item.num), count: "1",
              rangeId: "custom", reviewKeys: JSON.stringify([practice.key]),
            } })}>
            <Text style={{ color: colors.primary, fontWeight: "700" }}>다른 문맥 풀기</Text>
          </Pressable>
        </>}
      </View>)}
  </View>;
}
