import React, { useMemo, useState } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { accuracyPercent, type EvidenceStatus } from "@/lib/learning-analytics";
import type { LearningStatistics, PerformanceRow, WordPerformance } from "@/lib/learning-statistics";
import { statisticsReviewCandidates } from "@/lib/learning-statistics";

export const QUESTION_TYPE_LABELS: Record<string, string> = {
  "sentence-completion": "논리·의미 훈련",
  "definition-choice": "영영 정의 → 단어", "syn-choice": "동의어 실전형",
  "syn-kor-choice": "동의어 기초형", "kor-choice": "영어 → 한글",
  "syn-context": "예문 동의어 실전형", "syn-context-basic": "예문 동의어 기초형",
  "syn-type": "동의어 직접 입력", flashcard: "빠른 암기 · 자기채점",
};
const statusLabels: Record<EvidenceStatus, string> = { NEW: "미학습", ACTIVE: "학습 중", MASTERED: "MASTER", WEAK: "WEAK", RELEARNING: "RELEARNING" };
export const percentLabel = (value: number | null) => value === null ? "기록 없음" : `${value}%`;
const timeLabel = (value: number | null) => value === null ? "기록 없음" : `${(value / 1000).toFixed(1)}초`;
const patternStatusLabels = { observe: "관찰 중", candidate: "반복 오류 후보", recovering: "재풀이에서 변화 확인", clear: "이 함정 선택 없음" };

export function AdaptiveStatistics({ model, lifetime, onGroup, onMode, onPeriod, groupId, mode, period, onReview, onStudyGroup, onLogicPractice, onLogicQuestionReview, detailsInitiallyOpen = false }: {
  model: LearningStatistics; lifetime: { totalAnswered: number; totalCorrect: number };
  onGroup: (value: string) => void; onMode: (value: string) => void;
  onPeriod: (value: "lifetime" | "today" | "7days") => void;
  groupId: string; mode: string; period: "lifetime" | "today" | "7days";
  onReview?: (groupId?: string, word?: WordPerformance) => void;
  onStudyGroup?: (groupId: string) => void;
  onLogicPractice?: () => void;
  onLogicQuestionReview?: (key: string) => void;
  detailsInitiallyOpen?: boolean;
}) {
  const colors = useColors();
  const [status, setStatus] = useState(""); const [sort, setSort] = useState("need");
  const [query, setQuery] = useState(""); const [outcome, setOutcome] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [showDetails, setShowDetails] = useState(detailsInitiallyOpen);
  const card = { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12 };
  const heading = { color: colors.foreground, fontSize: 18, fontWeight: "600" as const, marginBottom: 10 };
  const text = { color: colors.foreground, fontSize: 15, lineHeight: 23 };
  const note = { color: colors.muted, fontSize: 12, lineHeight: 19 };
  const chip = (label: string, value: string, selected: string, select: (value: string) => void) => (
    <Pressable key={value || "all"} accessibilityRole="button" accessibilityState={{ selected: selected === value }} onPress={() => select(value)}
      style={{ paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, borderRadius: 10, backgroundColor: selected === value ? colors.primary : colors.card, borderColor: colors.border, borderWidth: 1 }}>
      <Text style={{ fontSize: 13, fontWeight: "600", color: selected === value ? colors.onPrimary : colors.foreground }}>{label}</Text>
    </Pressable>);
  const controls = { flexDirection: "row" as const, flexWrap: "wrap" as const, gap: 6, marginBottom: 10 };
  const reviewWords = useMemo(() => statisticsReviewCandidates(model), [model]);
  const patterns = model.logicFeedback.patterns.filter(pattern => pattern.selectionCount > 0);
  const prioritized = model.logicPracticeTargets.filter(target => (target.recommendation?.multiplier ?? 1) > 1);
  const weakGroups = useMemo(() => model.groups.filter(row => row.attempts > 0).map(row => ({ row,
    need: Math.max(0, ...reviewWords.filter(word => word.groupId === row.id).map(word => word.need.score)),
  })).sort((a, b) => b.need - a.need).slice(0, 3), [model.groups, reviewWords]);
  const reviewAction = (label: string, group?: string, word?: WordPerformance) => onReview ? <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => onReview(group, word)} style={{ minHeight: 44, justifyContent: "center", paddingVertical: 10 }}><Text style={{ ...text, color: colors.primary, fontWeight: "600" }}>{label} →</Text></Pressable> : null;
  const words = useMemo(() => {
    const result = model.words.filter(w => (!status || w.status === status) && (!query || w.word.toLowerCase().includes(query.toLowerCase().trim())) && (!outcome || w.stats.lastOutcome === outcome));
    const rate = (w: WordPerformance) => accuracyPercent(w.stats) ?? 101;
    return result.sort((a, b) => sort === "accuracy" ? rate(a) - rate(b) : sort === "recent" ? (a.recentAccuracy ?? 101) - (b.recentAccuracy ?? 101)
      : sort === "wrong" ? b.stats.wrong - a.stats.wrong : sort === "unknown" ? b.stats.skips - a.stats.skips
      : sort === "time" ? (b.meanMs ?? -1) - (a.meanMs ?? -1) : sort === "old" ? a.stats.lastAnsweredAt - b.stats.lastAnsweredAt : b.need.score - a.need.score);
  }, [model.words, status, query, outcome, sort]);
  const kpis: [string, string, string][] = [
    ["기존 포함 누적", percentLabel(lifetime.totalAnswered ? Math.round(100 * lifetime.totalCorrect / lifetime.totalAnswered) : null), `${lifetime.totalCorrect}/${lifetime.totalAnswered} 정답`],
    ["선택 범위 정답률", percentLabel(model.accuracy), `${model.performance.correct}/${model.performance.attempts} 정답`],
    ["최근 최대 100문제", percentLabel(model.recentAccuracy), `${model.recent.correct}/${model.recent.attempts} 정답`],
    ["오늘 정답률 · KST", percentLabel(accuracyPercent(model.todayPerformance)), `${model.todayPerformance.correct}/${model.todayPerformance.attempts} 정답`],
    ["선택 범위 풀이", `${model.performance.attempts.toLocaleString()}회`, `오늘 ${model.todayPerformance.attempts}회`],
    ["학습한 고유 표현", `${model.uniqueWords.toLocaleString()}개`, "같은 표현의 반복 풀이와 구분"],
    ["평균 응답시간", timeLabel(model.meanMs), `유효 시간 ${model.performance.responseCount}건`],
    ["최근 응답 중앙값", timeLabel(model.medianMs), "2분 초과·누락 제외"],
    ["최근 평균 응답", timeLabel(model.recentMeanMs), `유효 시간 ${model.recent.responseCount}건`],
    ["MASTER 유지율", percentLabel(model.masterRetention), `${model.performance.masterRetained}/${model.performance.masterChecks} 재검증 성공`],
    ["간격을 둔 인출 정답률", percentLabel(model.delayedAccuracy), `${model.delayedCorrect}/${model.delayedChecks} · 최근 기록의 예정 시점 이후 무힌트 응답`],
  ];
  const table = (title: string, rows: PerformanceRow[], kind: "group" | "mode") => <View style={card}>
    <Text style={heading}>{title}</Text>
    {rows.map(row => <Pressable key={row.id} accessibilityRole="button" onPress={() => kind === "group" ? onGroup(row.id) : onMode(row.id)} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 10 }}><Text style={{ ...text, fontWeight: "700", flexShrink: 1 }}>{kind === "group" ? row.id.toUpperCase() : QUESTION_TYPE_LABELS[row.id] ?? row.id}</Text><Text style={{ ...text, fontWeight: "800", color: colors.primary }}>{percentLabel(row.accuracy)}</Text></View>
      <Text style={note}>{row.correct}/{row.attempts} 정답 · 최근 {percentLabel(row.recentAccuracy)} ({row.recentCount}건) · 평균 {timeLabel(row.meanMs)}</Text>
      <Text style={note}>고유 표현 {row.uniqueWords}개 · WEAK {row.weakCount} · RELEARNING {row.relearningCount}{row.attempts > 0 && row.attempts < 5 ? " · 표본 부족" : ""}</Text>
    </Pressable>)}
  </View>;
  return <View style={{ paddingHorizontal: 16 }}>
    <View style={{ gap: 14, marginBottom: 22 }}>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 14 }}>
        {[["현재 MASTER", `${model.stateCounts.MASTERED.toLocaleString()}개`, `WEAK ${model.stateCounts.WEAK} · RELEARNING ${model.stateCounts.RELEARNING}`],
          ["최근 최대 100문제", percentLabel(model.recentAccuracy), `${model.recent.correct}/${model.recent.attempts} 정답`],
          ["복습 후보", `${reviewWords.length.toLocaleString()}개`, `예정 도달 ${reviewWords.filter(word => word.due).length}개 · MASTER는 자동 복습 제외`]].map(([label, value, sample]) => <View key={label} style={{ flexBasis: 145, flexGrow: 1 }}><Text style={note}>{label}</Text><Text style={{ color: colors.foreground, fontSize: 30, fontWeight: "600", marginVertical: 5 }}>{value}</Text><Text style={note}>{sample}</Text></View>)}
      </View>
      <Text style={note}>누적 {percentLabel(lifetime.totalAnswered ? Math.round(100 * lifetime.totalCorrect / lifetime.totalAnswered) : null)} · {lifetime.totalCorrect}/{lifetime.totalAnswered} 정답{groupId || mode || period !== "lifetime" ? " · 아래 요약에 상세 필터 적용 중" : ""}</Text>
      {onReview && reviewWords.length ? <Pressable accessibilityRole="button" accessibilityLabel="약점 복습 시작" onPress={() => onReview()} style={{ minHeight: 48, borderRadius: 12, alignItems: "center", justifyContent: "center", backgroundColor: colors.primary }}><Text style={{ color: colors.onPrimary, fontSize: 16, fontWeight: "600" }}>약점 복습 시작 · 최대 10문제</Text></Pressable> : <Text style={text}>지금 필요한 약점 복습이 없습니다. 새 학습 기록이 쌓이면 우선순위가 표시됩니다.</Text>}
    </View>
    {model.clusterPerformance.length ? <View style={card}>
      <Text style={heading}>301·502 개념별 복습</Text>
      {model.clusterPerformance.slice(0, 5).map(({ cluster, targets, weak, due, weakest }) => <View key={cluster.id} style={{ paddingVertical: 8 }}>
        <Text style={text}>{cluster.section} · {cluster.major}{cluster.detail && cluster.detail !== cluster.major ? ` → ${cluster.detail}` : ""}</Text>
        <Text style={note}>학습한 뜻 {targets}개 · 우선 복습 {weak}개 · 예정 도달 {due}개</Text>
        {weakest ? reviewAction(`${weakest.word}부터 복습`, weakest.groupId, weakest) : null}
      </View>)}
      <Text style={note}>교재 분류가 확인된 학습 기록만 표시합니다.</Text>
    </View> : null}
    {!showDetails ? <>
      {weakGroups.length ? <View style={{ marginBottom: 18 }}><Text style={heading}>먼저 볼 범위</Text>{weakGroups.map(({ row }) => <View key={row.id} style={{ borderBottomWidth: 1, borderBottomColor: colors.border, paddingVertical: 10 }}>
        <Pressable accessibilityRole="button" accessibilityLabel={`${row.id.toUpperCase()} 상세 통계`} onPress={() => { onGroup(row.id); setShowDetails(true); }} style={{ minHeight: 44 }}><View style={{ flexDirection: "row", justifyContent: "space-between" }}><Text style={text}>{row.id.toUpperCase()}</Text><Text style={text}>{percentLabel(row.accuracy)}</Text></View><Text style={note}>{row.correct}/{row.attempts} 정답 · 최근 {percentLabel(row.recentAccuracy)}{row.attempts < 5 ? " · 표본 부족" : ""}</Text></Pressable>
        {statisticsReviewCandidates(model, row.id).length ? reviewAction(`${row.id.toUpperCase()} 약점 복습`, row.id) : null}
      </View>)}</View> : null}
      {reviewWords.length ? <View style={{ marginBottom: 14 }}><Text style={heading}>우선 복습할 단어</Text>{reviewWords.slice(0, 3).map(word => <View key={word.key} style={{ paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: expanded === word.key }} onPress={() => setExpanded(expanded === word.key ? null : word.key)} style={{ minHeight: 44 }}><Text style={text}>{word.word} · {word.need.level}</Text><Text style={note}>{word.need.reasons.slice(0, 2).join(" · ")}</Text></Pressable>
        {expanded === word.key ? <View><Text style={text}>{QUESTION_TYPE_LABELS[word.reviewMode] ?? word.reviewMode} · {percentLabel(accuracyPercent(word.modes.find(row => row.mode === word.reviewMode) ?? word.stats))} ({(word.modes.find(row => row.mode === word.reviewMode) ?? word.stats).correct}/{(word.modes.find(row => row.mode === word.reviewMode) ?? word.stats).attempts})</Text><Text style={note}>표현 전체 최근 {percentLabel(word.recentAccuracy)} · 평균 {timeLabel(word.meanMs)}</Text>{reviewAction(`${word.word} 복습 시작`, word.groupId, word)}</View> : null}
      </View>)}</View> : null}
    </> : null}
    {model.logicPracticeTargets.length || model.logicFeedback.validEventCount ? <View style={card}>
      <Text style={heading}>오답 패턴과 다음 훈련</Text>
      <Text style={note}>전체 논리·의미 훈련 · 최근 {model.logicFeedback.windowDays}일의 유효 응답 최대 {model.logicFeedback.eventLimit}개 · 현재 {model.logicFeedback.validEventCount}회 / 서로 다른 {model.logicFeedback.distinctQuestionCount}문제</Text>
      {(showDetails ? patterns : patterns.slice(0, 3)).map(pattern => <View key={pattern.errorType} style={{ paddingVertical: 12, gap: 5, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Text style={{ ...text, fontWeight: "700" }}>{pattern.label} · {patternStatusLabels[pattern.status]}</Text>
        <Text style={note}>마지막 응답에서 이 함정 선택 {pattern.mistakes}/{pattern.opportunities}문제 ({pattern.rate}%) · 반복 포함 {pattern.selectionCount}회 / 서로 다른 {pattern.distinctErrorQuestions}문제</Text>
        <Text style={text}>{pattern.correctionKo}</Text>
        <Text style={{ ...text, color: colors.primary }}>다음 풀이: {pattern.actionKo}</Text>
        {pattern.recoveredQuestions > 0 ? <Text style={note}>이전에 이 함정을 골랐던 {pattern.recoveredQuestions}문제를 무힌트로 다시 맞혔습니다. 다른 문맥에서 다시 확인합니다.</Text> : null}
        <Text style={note}>다른 문맥 첫 응답 · {pattern.transferAttempts ? `${pattern.transferCorrect}/${pattern.transferAttempts} 정답` : "확인된 응답 없음"}</Text>
        {showDetails ? pattern.latestChoices.map(choice => <View key={choice.key} style={{ gap: 4 }}>
          <Text style={note}>{choice.word} · 마지막 무힌트 선택: {choice.outcome === "correct" ? "정답" : choice.outcome === "this-trap" ? "이 함정" : "다른 오답"}{choice.selected ? ` · ${choice.selected}` : ""}</Text>
          {onLogicQuestionReview && pattern.questionKeys.includes(choice.key) && model.logicPracticeTargets.some(target => target.key === choice.key)
            ? <Pressable accessibilityRole="button" accessibilityLabel={`${choice.word} 이 문항 복습`} onPress={() => onLogicQuestionReview(choice.key)} style={{ minHeight: 44, justifyContent: "center" }}><Text style={{ ...note, color: colors.primary }}>이 문항 복습 →</Text></Pressable> : null}
        </View>) : null}
        {pattern.status === "observe" ? <Text style={note}>한 문제의 반복만으로 습관을 단정하지 않습니다. 서로 다른 문항의 선택을 더 확인합니다.</Text> : null}
      </View>)}
      {!patterns.length ? <Text style={{ ...text, marginTop: 10 }}>{model.logicFeedback.validEventCount ? "분석 기간에 분류된 오답 선택이 없습니다." : "논리·의미 훈련을 풀면 선택한 오답의 함정과 점검할 기준이 여기에 쌓입니다."}</Text> : null}
      <Text style={{ ...note, marginTop: 10 }}>같은 함정이 있는 문항만 분모에 포함하고 문항마다 마지막 무힌트 선택을 한 번씩 셉니다. 과거 미분류 기록·모름·힌트 사용은 오류 원인으로 추정하지 않습니다. 패턴은 범위·기간 필터와 별도로 전체 훈련의 최근 30일을 분석하며, 다음 문제는 선택한 범위에서 출제합니다.</Text>
      {showDetails && model.logicFeedback.validEventCount ? <Text style={note}>유효 응답 구분 · 혼합 {model.logicFeedback.practiceCounts.mixed}회 · 집중 {model.logicFeedback.practiceCounts.focused}회 · 같은 문항 복습 {model.logicFeedback.practiceCounts.review}회 · 구분 기록 없음 {model.logicFeedback.practiceCounts.unrecorded}회</Text> : null}
      {prioritized.length ? <Text style={note}>선택 범위의 다음 훈련 후보 {prioritized.length}개에 우선순위를 반영합니다. 이 중 처음 보는 문맥은 {prioritized.filter(target => target.recommendation?.unseen).length}개입니다. 기존 복습 일정·범위 순환·최근 문항 보호도 함께 적용됩니다.</Text> : null}
      {onLogicPractice && prioritized.length ? <Pressable accessibilityRole="button" accessibilityLabel="오답 패턴 반영 훈련 시작" onPress={onLogicPractice} style={{ minHeight: 48, justifyContent: "center", paddingTop: 10 }}><Text style={{ ...text, color: colors.primary, fontWeight: "700" }}>오답 패턴 반영 훈련 · 최대 5문제 →</Text></Pressable> : null}
      {!prioritized.length && patterns.length ? <Text style={note}>선택 범위에 이 함정을 다시 확인할 다른 문항이 없습니다.</Text> : null}
    </View> : null}
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: showDetails }} onPress={() => setShowDetails(value => !value)} style={{ minHeight: 44, justifyContent: "center", marginBottom: 12 }}><Text style={{ ...text, color: colors.primary }}>상세 통계·필터 {showDetails ? "접기 −" : "보기 +"}</Text></Pressable>
    {showDetails && model.logicRelationPerformance.length ? <View style={card}>
      <Text style={heading}>지문 관계별 기록</Text>
      <Text style={note}>선택 범위·기간의 보존된 응답만 집계합니다. 문항은 대표 관계 한 곳에만 들어갑니다.</Text>
      {model.logicRelationPerformance.map(row => <Text key={row.id} style={text}>{row.label} · {row.uniqueQuestions}/{row.available}문항 · {row.attempts ? `${row.correct}/${row.attempts} 정답` : "기록 없음"}</Text>)}
    </View> : null}
    {model.logicSkillPerformance.some(row => row.attempts > 0) ? <View style={card}>
      <Text style={heading}>판단별 훈련 기록</Text>
      {model.logicSkillPerformance.map(row => <View key={row.id} style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: colors.border, gap: 3 }}>
        <Text style={{ ...text, fontWeight: "600" }}>{row.label} · {percentLabel(row.accuracy)}</Text>
        <Text style={note}>서로 다른 문제 {row.uniqueQuestions}/{row.registeredQuestions}개 · 반복 포함 {row.correct}/{row.attempts} 정답 · 평균 {timeLabel(row.meanMs)}</Text>
        <Text style={note}>확인된 첫 시도 {row.firstPerformance.correct}/{row.firstPerformance.attempts} 정답{row.uniqueQuestions < 5 ? " · 표본 부족" : ""}</Text>
        {row.weakest && (row.weakest.status === "WEAK" || row.weakest.status === "RELEARNING" || row.weakest.need.level === "높음" || row.weakest.need.level === "매우 높음")
          ? reviewAction(`${row.label} 약점 문항 복습`, row.weakest.groupId, row.weakest) : null}
      </View>)}
      <Text style={note}>첫 시도는 보존된 최근 최대 1,000개 기록에서 처음·힌트 없음이 확인된 응답만 셉니다. 미기록은 추정하지 않습니다. 같은 문제 재풀이는 새 문맥 평가가 아니며, 이 수치는 실전 점수나 합격 확률이 아닙니다.</Text>
      {model.completionPeriodUsesRecentEvents ? <Text style={note}>선택 기간의 판단별 수치는 보존된 최근 원자료 범위입니다.</Text> : null}
    </View> : null}
    {model.logicPerformance.length ? <View style={{ marginBottom: 18 }}>
      <Text style={heading}>Sentence Completion · 논리별 성과</Text>
      {model.logicPerformance.map(row => <View key={row.id} style={{ borderBottomWidth: 1, borderColor: colors.border, paddingVertical: 8 }}>
        <Text style={text}>{row.label} · {percentLabel(row.accuracy)}</Text>
        <Text style={note}>{row.correct}/{row.attempts} 정답 · 평균 {timeLabel(row.meanMs)}{row.attempts < 5 ? " · 표본 부족" : ""}</Text>
        {row.weakest && row.attempts > 0 && (row.weakest.status === "WEAK" || row.weakest.status === "RELEARNING" || row.weakest.need.level === "높음" || row.weakest.need.level === "매우 높음") ? reviewAction(`${row.label} 복습`, row.weakest.groupId, row.weakest) : null}
      </View>)}
      <Text style={note}>{model.completionPeriodUsesRecentEvents ? "논리·난도별 기간 성과는 보존된 최근 최대 1,000개 원자료 내 응답입니다. " : ""}논리 성과와 관련 단어의 암기 상태는 구분합니다. 재풀이도 실제 응답으로 포함하며 장기 기억 개선의 증명은 아닙니다.</Text>
    </View> : null}
    {showDetails ? <>
    {groupId && onStudyGroup ? <View style={{ marginBottom: 12, gap: 4 }}>{reviewAction(`${groupId} 약점 복습`, groupId)}<Pressable accessibilityRole="button" onPress={() => onStudyGroup(groupId)} style={{ minHeight: 44, justifyContent: "center" }}><Text style={{ ...text, color: colors.primary }}>{groupId} 전체 학습 →</Text></Pressable></View> : null}
    <View style={card}>
      <Text style={heading}>범위·기간·문제 유형</Text>
      <View style={controls}>{chip("전체", "", groupId, onGroup)}{["V101", "V201", "V301", "V401", "V501", "V502", "V601", "APPENDIX"].map(id => chip(id, id, groupId, onGroup))}</View>
      <View style={controls}>{chip("누적", "lifetime", period, v => onPeriod(v as typeof period))}{chip("오늘 · KST", "today", period, v => onPeriod(v as typeof period))}{chip("최근 7일", "7days", period, v => onPeriod(v as typeof period))}</View>
      <View style={controls}>{chip("모든 유형", "", mode, onMode)}{Object.entries(QUESTION_TYPE_LABELS).map(([id, label]) => chip(label, id, mode, onMode))}</View>
    </View>
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
      {kpis.map(([label, value, sample]) => <View key={label} style={{ ...card, flexGrow: 1, flexBasis: 145, marginBottom: 0 }}><Text style={note}>{label}</Text><Text style={{ color: colors.primary, fontSize: 25, fontWeight: "800", marginVertical: 6 }}>{value}</Text><Text style={note}>{sample}</Text></View>)}
    </View>
    <View style={card}>
      <Text style={heading}>현재 학습 상태 · 저장된 의미별</Text>
      <Text style={text}>{Object.entries(model.stateCounts).map(([key, count]) => `${statusLabels[key as EvidenceStatus]} ${count.toLocaleString()}`).join("  ·  ")}</Text>
      <Text style={note}>MASTER 보호 중 {model.stableMaster} · 재검증 가능 {model.dueMaster} · 기록된 lapse {model.performance.lapses}회</Text>
      <Text style={note}>직접 외움 표시도 보존합니다. MASTER 개수와 실제 재검증 유지율은 서로 다른 지표입니다.</Text>
      <Text style={note}>미학습 수에는 의미별 상태가 저장되지 않은 예전 항목도 포함됩니다. 선택 범위 {model.missingStateTargets}항목은 풀이만 기록되어 있고 상태는 미기록입니다. 이들의 과거 상태를 임의로 만들지 않습니다.</Text>
    </View>
    {table("단어장별 성과", model.groups, "group")}
    {table("문제 유형별 성과", model.modes, "mode")}
    {model.difficultyPerformance.length ? <View style={card}><Text style={heading}>논리 난도별 성과</Text>{model.difficultyPerformance.map(row => <Text key={row.id} style={text}>{row.label} · {percentLabel(row.accuracy)} · {row.correct}/{row.attempts} 정답 · {timeLabel(row.meanMs)}</Text>)}</View> : null}
    <View style={card}>
      <Text style={heading}>최근 일별 성과 · KST</Text>
      {model.trend.length ? model.trend.map(row => <View key={row.day} style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 6, paddingVertical: 6 }}><Text style={text}>{row.day}</Text><Text style={text}>{percentLabel(accuracyPercent(row))} · {row.correct}/{row.attempts} · {timeLabel(row.responseCount ? row.responseTotalMs / row.responseCount : null)}</Text></View>) : <Text style={note}>날짜가 있는 풀이 기록이 아직 없습니다.</Text>}
      <Text style={note}>관측 신규 {model.performance.newAttempts}회 · 관측 복습 {model.performance.classifiedAttempts - model.performance.newAttempts}회 · 상태 기록 {model.performance.classifiedAttempts}/{model.performance.attempts}건. 예전 상태가 없는 응답은 신규/복습 비율에 소급 배정하지 않습니다.</Text>
    </View>
    <View style={card}>
      <Text style={heading}>복습 우선순위 · 단어 상세</Text>
      <TextInput accessibilityLabel="통계 단어 검색" placeholder="단어 검색" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} style={{ ...text, minHeight: 44, padding: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 10, marginBottom: 10 }} />
      <View style={controls}>{chip("모든 상태", "", status, setStatus)}{(["MASTERED", "WEAK", "RELEARNING", "ACTIVE"] as const).map(id => chip(statusLabels[id], id, status, setStatus))}</View>
      <View style={controls}>{chip("모든 마지막 응답", "", outcome, setOutcome)}{chip("정답", "correct", outcome, setOutcome)}{chip("오답", "wrong", outcome, setOutcome)}{chip("모름", "skip", outcome, setOutcome)}</View>
      <View style={controls}>{[["need", "필요도"], ["accuracy", "정답률"], ["recent", "최근 정답률"], ["wrong", "오답 수"], ["unknown", "모름 수"], ["time", "느린 순"], ["old", "오래된 순"]].map(([id, label]) => chip(label, id, sort, setSort))}</View>
      <Text style={note}>{words.length}개 중 최대 30개 표시 · 상세 수치는 단어의 누적 기록이며 현재 상태를 기준으로 정렬합니다.</Text>
      {words.slice(0, 30).map((word, i) => <View key={word.key} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: expanded === word.key }} onPress={() => setExpanded(expanded === word.key ? null : word.key)}>
          <Text style={{ ...text, fontWeight: "800" }}>{i + 1}. {word.word} · {statusLabels[word.status]} · {word.need.level}</Text>
          <Text style={note}>누적 {percentLabel(accuracyPercent(word.stats))} ({word.stats.correct}/{word.stats.attempts}) · 최근 {percentLabel(word.recentAccuracy)} · 평균 {timeLabel(word.meanMs)}</Text>
          <Text style={note}>{word.need.reasons.slice(0, 2).join(" · ")} {expanded === word.key ? "−" : "+"}</Text>
        </Pressable>
        {expanded === word.key ? <View style={{ marginTop: 8, gap: 4 }}>
          <Text style={note}>{word.groupId} · 원본 항목 {word.sourceId || word.num}</Text>
          <Text style={text}>오답 {word.stats.wrong} · 모름 {word.stats.skips} · 연속 정답 {word.stats.evidence?.correctStreak ?? "기록 없음"}</Text>
          <Text style={text}>최근 응답 {timeLabel(word.lastResponseMs)} · 최근 실패 {word.stats.evidence?.lastFailureAt ? learningDate(word.stats.evidence.lastFailureAt) : "기록 없음"}</Text>
          <Text style={note}>{word.schedule ? `${word.due ? "복습 예정 도달" : "다음 복습"} · ${new Date(word.schedule.dueAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", hour12: false })}` : "복습 예정일을 계산할 기록이 없습니다."}</Text>
          {word.modes.map(row => <Text key={row.mode} style={text}>{QUESTION_TYPE_LABELS[row.mode] ?? row.mode}: {percentLabel(accuracyPercent(row))} ({row.correct}/{row.attempts}) · 평균 {timeLabel(row.evidence?.responseCount ? row.evidence.responseTotalMs / row.evidence.responseCount : null)}</Text>)}
          {word.need.reasons.map(reason => <Text key={reason} style={note}>• {reason}</Text>)}
          {reviewAction(`${word.word} 복습 시작`, word.groupId, word)}
        </View> : null}
      </View>)}
      {!words.length ? <Text style={note}>조건에 맞는 풀이 기록이 없습니다.</Text> : null}
    </View>
    <View style={card}>
      <Text style={heading}>숫자 읽는 법</Text>
      <Text style={note}>정답률 = 정답 / 실제 응답 수. 모름은 실패에 포함하고, 미응답·중복 응답은 제외합니다. 빠른 암기는 자기채점 기록입니다.</Text>
      <Text style={note}>범위·유형별 누적은 기존 적응형 기록에서 계산합니다. 범위/기간 필터는 선택 범위 수치에만 적용하고, 전체 누적 카드는 기존 기록을 포함한 전체 성과입니다.</Text>
      <Text style={note}>전체 {lifetime.totalAnswered}응답 중 유형·항목 연결 기록 {model.allLifetimeAttempts}건. 연결 정보 없는 예전 {Math.max(0, lifetime.totalAnswered - model.allLifetimeAttempts)}건은 전체 누적에 보존하고 범위·유형별로 추정 배분하지 않습니다.</Text>
      <Text style={note}>일별 집계 시작: {model.dateCoverageStart ?? "기록 없음"}. 최근 원자료는 최대 1,000건, 최근 성과는 조건에 맞는 그중 최대 100건입니다. 날짜 집계는 최근 365일이며 누적 기록은 삭제하지 않습니다.</Text>
      <Text style={note}>시간은 이 유형의 평소 속도와 비교합니다. 2분 초과·누락은 정답률에는 포함하고 시간 계산에서만 제외합니다. 학습 필요도는 출제 가중치이지 실제 기억 확률이나 시험 점수가 아닙니다. 기기 로컬 기록이며 자동 계정 동기화되지 않습니다.</Text>
      <Text style={note}>복습 일정은 남아 있는 응답으로 다시 계산합니다. 초기 정책이며 시험 중요도·확신도는 추정하지 않습니다.</Text>
    </View>
    </> : null}
  </View>;
}
function learningDate(at: number) { return new Date(at).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul" }); }
