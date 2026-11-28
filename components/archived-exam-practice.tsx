import { SCROLL_END_PADDING } from "@/lib/layout";
import React, { useState, useCallback, useMemo, useRef, type ReactElement } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  FadeIn,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import * as Haptics from "expo-haptics";

import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { recordOneAnswer } from "@/lib/store";
import { COUNTS } from "@/lib/vocab";
import { normalizeSchoolId } from "@/lib/schools";
import { getPracticeExamQuestions, gradeExamChoice, RETAINED_EXAM_COUNT } from "@/lib/exam-integrity";
import {
  shuffleQuestions,
  shuffleChoices,
  type ExamQuestion,
  type QuestionType,
} from "@/lib/exam-runtime";

function NativeSwipeBoundary({
  gesture,
  children,
}: {
  gesture: ReturnType<typeof Gesture.Pan>;
  children: ReactElement;
}) {
  if (Platform.OS === "web") return children;
  return <GestureDetector gesture={gesture}>{children}</GestureDetector>;
}

type FilterYear = "all" | 2020 | 2021 | 2022 | 2023 | 2024 | 2025 | 2026;
type FilterType = "all" | "vocab" | "reading" | "logic";
type FilterSchool = "all" | "hanyang" | "sungkyunkwan" | "sogang" | "chungang" | "konkuk" | "gachon" | "logic";

const SCHOOL_OPTIONS: { id: FilterSchool; label: string; icon: string; available: boolean }[] = [
  { id: "all",          label: "전체",      icon: "🏫", available: true },
  { id: "hanyang",      label: "한양대",    icon: "🔵", available: true },
  { id: "sungkyunkwan", label: "성균관대",  icon: "🟡", available: true },
  { id: "logic",        label: "논리 시리즈", icon: "🟣", available: true },
  { id: "sogang",       label: "서강대",    icon: "🔴", available: false },
  { id: "chungang",     label: "중앙대",    icon: "🟢", available: false },
  { id: "konkuk",       label: "건국대",    icon: "🟠", available: false },
  { id: "gachon",       label: "가천대",    icon: "⚪", available: false },
];

const YEAR_OPTIONS: { id: FilterYear; label: string }[] = [
  { id: "all", label: "전체" },
  { id: 2026, label: "2026" },
  { id: 2025, label: "2025" },
  { id: 2024, label: "2024" },
  { id: 2023, label: "2023" },
  { id: 2022, label: "2022" },
  { id: 2021, label: "2021" },
  { id: 2020, label: "2020" },
];

const TYPE_OPTIONS: { id: FilterType; label: string; icon: string }[] = [
  { id: "all",     label: "전체",   icon: "📚" },
  { id: "vocab",   label: "어휘",   icon: "🔤" },
  { id: "reading", label: "독해",   icon: "📖" },
  { id: "logic",   label: "논리",   icon: "🔗" },
];

function isVocab(type: QuestionType) {
  return type === "vocab-synonym" || type === "vocab-blank";
}
function isReading(type: QuestionType) {
  return (
    type === "reading-main" ||
    type === "reading-vocab" ||
    type === "reading-blank" ||
    type === "reading-title"
  );
}
function isLogic(type: QuestionType) {
  return type === "logic-blank" || type === "grammar";
}

function getTypeLabel(type: QuestionType): string {
  switch (type) {
    case "vocab-synonym": return "어휘 동의어";
    case "vocab-blank":   return "어휘 빈칸";
    case "logic-blank":   return "논리 빈칸";
    case "reading-vocab": return "독해 밑줄어휘";
    case "reading-blank": return "독해 빈칸";
    case "reading-main":  return "독해 내용일치";
    case "reading-title": return "독해 제목";
    case "grammar":       return "문법";
    default:              return "기출";
  }
}

/**
 * 텍스트에서 밑줄 단어(underlined)를 찾아 강조 색상으로 렌더링합니다.
 * - question 필드: [단어] 대괄호 패턴
 * - passage 필드: underlined 문자열을 직접 검색
 */
function HighlightText({
  text,
  underlined,
  baseStyle,
  highlightColor,
  isBold = false,
}: {
  text: string;
  underlined?: string;
  baseStyle: object;
  highlightColor: string;
  isBold?: boolean;
}) {
  // [단어] 패턴 처리 (question 필드)
  const bracketPattern = /\[([^\]]+)\]/g;
  const hasBracket = bracketPattern.test(text);

  if (hasBracket) {
    const parts: { text: string; highlight: boolean }[] = [];
    let lastIndex = 0;
    const regex = /\[([^\]]+)\]/g;
    let match;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push({ text: text.slice(lastIndex, match.index), highlight: false });
      }
      parts.push({ text: match[1], highlight: true });
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < text.length) {
      parts.push({ text: text.slice(lastIndex), highlight: false });
    }
    return (
      <Text style={baseStyle}>
        {parts.map((p, i) =>
          p.highlight ? (
            <Text
              key={i}
              style={{
                color: highlightColor,
                fontWeight: "800",
                textDecorationLine: "underline",
                textDecorationColor: highlightColor,
              }}
            >
              {p.text}
            </Text>
          ) : (
            <Text key={i}>{p.text}</Text>
          )
        )}
      </Text>
    );
  }

  // underlined 문자열 직접 검색 (passage 필드)
  if (underlined && text.includes(underlined)) {
    const idx = text.indexOf(underlined);
    const before = text.slice(0, idx);
    const after = text.slice(idx + underlined.length);
    return (
      <Text style={baseStyle}>
        <Text>{before}</Text>
        <Text
          style={{
            color: highlightColor,
            fontWeight: isBold ? "800" : "700",
            textDecorationLine: "underline",
            textDecorationColor: highlightColor,
          }}
        >
          {underlined}
        </Text>
        <Text>{after}</Text>
      </Text>
    );
  }

  return <Text style={baseStyle}>{text}</Text>;
}

function getTypeColor(type: QuestionType, colors: ReturnType<typeof useColors>): string {
  if (isVocab(type)) return colors.primary as string;
  if (isReading(type)) return colors.success as string;
  if (isLogic(type)) return colors.warning as string;
  return colors.muted as string;
}

// ─── 문제 풀이 세션 컴포넌트 ─────────────────────────────────────────────────
interface QuizSessionProps {
  questions: ExamQuestion[];
  onFinish: (correct: number, total: number) => void;
}

type ExamQuestionViewState = {
  answered: boolean;
  selected: number | null;
};

const EMPTY_EXAM_QUESTION_STATE: ExamQuestionViewState = {
  answered: false,
  selected: null,
};

function QuizSession({ questions, onFinish }: QuizSessionProps) {
  const colors = useColors();
  const [idx, setIdx] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const isMovingRef = useRef(false);
  const questionViewStatesRef = useRef(new Map<number, ExamQuestionViewState>());

  // 선택지는 세션 시작 시 한 번만 섞어 이전 문제로 돌아가도 같은 순서를 유지합니다.
  const sessionQuestions = useMemo(
    () => questions.map((question) => shuffleChoices(question)),
    [questions]
  );

  const cardScale = useSharedValue(1);
  const cardTranslateX = useSharedValue(0);
  const cardOpacity = useSharedValue(1);
  const cardAnim = useAnimatedStyle(() => ({
    transform: [
      { scale: cardScale.value },
      { translateX: cardTranslateX.value },
    ],
    opacity: cardOpacity.value,
  }));

  const animateMove = useCallback((direction: "next" | "previous") => {
    cardTranslateX.value = direction === "next" ? 44 : -44;
    cardOpacity.value = 0.72;
    cardTranslateX.value = withTiming(0, { duration: 220 });
    cardOpacity.value = withTiming(1, { duration: 220 });
  }, [cardTranslateX, cardOpacity]);

  const restoreQuestionState = useCallback((targetIdx: number) => {
    const state = questionViewStatesRef.current.get(targetIdx) ?? EMPTY_EXAM_QUESTION_STATE;
    setAnswered(state.answered);
    setSelected(state.selected);
  }, []);

  const releaseMovingLock = useCallback(() => {
    setTimeout(() => {
      isMovingRef.current = false;
    }, 240);
  }, []);

  const q = sessionQuestions[idx];

  const haptic = useCallback((type: "light" | "success" | "error") => {
    if (Platform.OS === "web") return;
    if (type === "light") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else if (type === "success") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  }, []);

  const handleSelect = useCallback(
    (choiceIdx: number) => {
      if (
        answered ||
        isMovingRef.current ||
        questionViewStatesRef.current.get(idx)?.answered
      ) return;
      const grading = gradeExamChoice(q, choiceIdx);
      if (!grading) return; // Unverified/stale content must not affect learner records.
      haptic("light");
      cardScale.value = withSequence(
        withTiming(0.97, { duration: 80 }),
        withTiming(1, { duration: 150 })
      );
      setSelected(choiceIdx);
      setAnswered(true);
      questionViewStatesRef.current.set(idx, {
        answered: true,
        selected: choiceIdx,
      });
      const isCorrect = grading.correct;
      if (isCorrect) {
        haptic("success");
        setCorrect((c) => c + 1);
      } else {
        haptic("error");
      }
      // 한 문제 단위 즉시 저장 (기출 문제는 vocab num이 없으므로 오답노트 num은 저장 불가)
      recordOneAnswer(isCorrect);
    },
    [answered, idx, q, haptic, cardScale]
  );

  const handleNext = useCallback(() => {
    if (isMovingRef.current || !answered) return;
    isMovingRef.current = true;
    haptic("light");
    if (idx + 1 >= questions.length) {
      onFinish(correct, questions.length);
      return;
    }
    const targetIdx = idx + 1;
    restoreQuestionState(targetIdx);
    setIdx(targetIdx);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    animateMove("next");
    releaseMovingLock();
  }, [answered, idx, questions.length, correct, haptic, onFinish, restoreQuestionState, animateMove, releaseMovingLock]);

  const handlePrevious = useCallback(() => {
    if (isMovingRef.current || idx === 0) return;
    haptic("light");
    isMovingRef.current = true;
    const targetIdx = idx - 1;
    restoreQuestionState(targetIdx);
    setIdx(targetIdx);
    scrollRef.current?.scrollTo({ y: 0, animated: true });
    animateMove("previous");
    releaseMovingLock();
  }, [idx, haptic, restoreQuestionState, animateMove, releaseMovingLock]);

  // 스와이프 제스처 — 정답 확인 후 왼쪽 스와이프로 다음 문제
  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-15, 15])
    .onEnd((e) => {
      if (answered && e.translationX < -50) {
        runOnJS(handleNext)();
      }
    });

  const s = styles(colors);
  const pct = Math.round((idx / questions.length) * 100);
  const typeColor = getTypeColor(q.type, colors);

  return (
    <NativeSwipeBoundary gesture={swipeGesture}>
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: SCROLL_END_PADDING }}
      showsVerticalScrollIndicator={false}
    >
      {/* 진행 바 */}
      <View style={s.progressWrap}>
        <View style={s.progressRow}>
          <Text style={s.progressText}>{idx + 1} / {questions.length}</Text>
          <Text style={s.progressText}>{pct}%</Text>
        </View>
        <View style={s.progressBar}>
          <Animated.View
            style={[s.progressFill, { width: `${pct}%` as any }]}
          />
        </View>
      </View>

      {/* 문제 카드 */}
      <Animated.View style={[s.card, cardAnim]}>
        {/* 유형 배지 */}
        <View style={[s.typeBadge, { backgroundColor: typeColor + "22", borderColor: typeColor + "55" }]}>
          <Text style={[s.typeBadgeText, { color: typeColor }]}>
            {q.year}년 {getTypeLabel(q.type)} · {q.points}점
          </Text>
        </View>

        {/* 지문 (독해) */}
        {q.passage && (
          <View style={s.passageBox}>
            <HighlightText
              text={q.passage}
              underlined={q.underlined}
              baseStyle={s.passageText}
              highlightColor={typeColor}
            />
          </View>
        )}

        {/* 문제 */}
        <HighlightText
          text={q.question}
          underlined={q.underlined}
          baseStyle={s.questionText}
          highlightColor={typeColor}
          isBold
        />

        {/* 선택지 */}
        <View style={s.choicesWrap}>
          {q.choices.map((choice, ci) => {
            const isCorrect = ci === q.answer;
            const isSelected = ci === selected;
            let borderColor = colors.border as string;
            let bgColor = colors.surface as string;
            let textColor = colors.foreground as string;

            if (answered) {
              if (isCorrect) {
                borderColor = colors.success as string;
                bgColor = (colors.success as string) + "18";
                textColor = colors.success as string;
              } else if (isSelected && !isCorrect) {
                borderColor = colors.error as string;
                bgColor = (colors.error as string) + "18";
                textColor = colors.error as string;
              }
            }

            return (
              <Pressable
                key={ci}
                style={[s.choiceBtn, { borderColor, backgroundColor: bgColor }]}
                onPress={() => handleSelect(ci)}
                disabled={answered}
              >
                <View style={[
                  s.choiceNum,
                  answered && isCorrect && { backgroundColor: colors.success },
                  answered && isSelected && !isCorrect && { backgroundColor: colors.error },
                ]}>
                  <Text style={[
                    s.choiceNumText,
                    answered && (isCorrect || (isSelected && !isCorrect)) && { color: "#fff" },
                  ]}>
                    {["①", "②", "③", "④", "⑤"][ci]}
                  </Text>
                </View>
                <Text style={[s.choiceText, { color: textColor }]}>
                  {choice}
                  {answered && ` (원문 ${(q.originalChoiceIndices?.[ci] ?? ci) + 1}번)`}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* 해설 */}
        {answered && (
          <Animated.View entering={FadeIn.duration(300)} style={s.explBox}>
            <Text style={s.explTitle}>해설</Text>
            <Text style={s.explText}>현재 정답 {q.answer + 1}번: {q.choices[q.answer]}</Text>
            <Text style={s.explText}>아래 원문 해설의 번호는 원본 선지 기준입니다.</Text>
            <Text style={s.explText}>{q.explanation}</Text>
          </Animated.View>
        )}

        {/* 이전/다음 문제 이동 */}
        {(idx > 0 || answered) && (
          <Animated.View entering={FadeIn.duration(200)} style={s.questionNavRow}>
            {idx > 0 && (
              <Pressable
                style={({ pressed }) => [s.previousBtn, pressed && { opacity: 0.75 }]}
                onPress={handlePrevious}
                accessibilityRole="button"
                accessibilityLabel="이전 문제로 돌아가기"
              >
                <Text style={s.previousBtnText}>← 이전 문제</Text>
              </Pressable>
            )}
            {answered && (
            <Pressable
              style={({ pressed }) => [s.nextBtn, pressed && { opacity: 0.85 }]}
              onPress={handleNext}
              accessibilityRole="button"
              accessibilityLabel={idx + 1 >= questions.length ? "결과 보기" : "다음 문제로 이동"}
            >
              <Text style={s.nextBtnText}>
                {idx + 1 >= questions.length ? "결과 보기 →" : "다음 →"}
              </Text>
            </Pressable>
            )}
          </Animated.View>
        )}
      </Animated.View>
    </ScrollView>
    </NativeSwipeBoundary>
  );
}

// ─── 메인 화면 컴포넌트───────────────────────────────────────────────────────────
interface ResultViewProps {
  correct: number;
  total: number;
  onRetry: () => void;
}

function ResultView({ correct, total, onRetry }: ResultViewProps) {
  const colors = useColors();
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const s = styles(colors);

  return (
    <Animated.View entering={FadeIn.duration(400)} style={s.resultBox}>
      <Text style={s.resultEmoji}>{pct >= 80 ? "🏆" : pct >= 60 ? "👍" : "📚"}</Text>
      <Text style={s.resultScore}>{correct} / {total}</Text>
      <Text style={s.resultPct}>{pct}%</Text>
      <Text style={s.resultMsg}>
        {pct >= 80 ? "훌륭합니다! 실전 준비 완료!" : pct >= 60 ? "잘 하고 있어요. 조금만 더!" : "다시 한 번 도전해 보세요!"}
      </Text>
      <Pressable
        style={({ pressed }) => [s.retryBtn, pressed && { opacity: 0.85 }]}
        onPress={onRetry}
      >
        <Text style={s.retryBtnText}>다시 풀기</Text>
      </Pressable>
    </Animated.View>
  );
}

// ─── 메인 화면 ────────────────────────────────────────────────────────────────
// Retained source only; the public exam route redirects while exam study is paused.
export default function ArchivedExamPractice() {
  const colors = useColors();
  const [yearFilter, setYearFilter] = useState<FilterYear>("all");
  const [typeFilter, setTypeFilter] = useState<FilterType>("all");
  const [schoolFilter, setSchoolFilter] = useState<FilterSchool>("all");
  const [selectedCount, setSelectedCount] = useState(10);
  const [quizQuestions, setQuizQuestions] = useState<ExamQuestion[] | null>(null);
  const [result, setResult] = useState<{ correct: number; total: number } | null>(null);

  const filteredQuestions = useMemo(() => {
    let qs = getPracticeExamQuestions();
    if (schoolFilter !== "all") qs = qs.filter((q) => normalizeSchoolId(q.school) === schoolFilter);
    if (yearFilter !== "all") qs = qs.filter((q) => q.year === yearFilter);
    if (typeFilter === "vocab") qs = qs.filter((q) => isVocab(q.type));
    else if (typeFilter === "reading") qs = qs.filter((q) => isReading(q.type));
    else if (typeFilter === "logic") qs = qs.filter((q) => isLogic(q.type));
    return qs;
  }, [yearFilter, typeFilter, schoolFilter]);

  const handleStart = useCallback(() => {
    if (filteredQuestions.length === 0) return;
    setQuizQuestions(shuffleQuestions(filteredQuestions).slice(0, selectedCount));
    setResult(null);
  }, [filteredQuestions, selectedCount]);

  const handleFinish = useCallback((correct: number, total: number) => {
    setResult({ correct, total });
    setQuizQuestions(null);
  }, []);

  const handleRetry = useCallback(() => {
    setResult(null);
    setQuizQuestions(null);
  }, []);

  const s = styles(colors);

  // 문제 풀이 진행 중
  if (quizQuestions) {
    return (
      <ScreenContainer containerClassName="bg-background">
        <View style={s.sessionHeader}>
          <Pressable
            onPress={() => setQuizQuestions(null)}
            style={({ pressed }) => [s.backBtn, pressed && { opacity: 0.72 }]}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="기출 문제 풀이 나가기"
          >
            <Text style={s.backBtnText}>← 나가기</Text>
          </Pressable>
          <Text style={s.sessionTitle}>기출 문제 풀이</Text>
          <View style={{ width: 72 }} />
        </View>
        <QuizSession questions={quizQuestions} onFinish={handleFinish} />
      </ScreenContainer>
    );
  }

  // 결과 화면
  if (result) {
    return (
      <ScreenContainer className="p-6">
        <ResultView correct={result.correct} total={result.total} onRetry={handleRetry} />
      </ScreenContainer>
    );
  }

  // 설정 화면
  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: SCROLL_END_PADDING }}
        showsVerticalScrollIndicator={false}
      >
        {/* 헤더 */}
        <View style={s.header}>
          <Text style={s.headerTitle}>기출 문제 풀이</Text>
          <Text style={s.headerSub}>보관 {RETAINED_EXAM_COUNT}문항 · 검증 후 출제 {getPracticeExamQuestions().length}문항</Text>
          <Text style={s.headerSub}>원문·정답·공개 권한을 확인하지 못한 자료는 임시 제외합니다. 원본과 기존 학습 기록은 보존됩니다.</Text>
        </View>

        {/* 학교 필터 */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>학교</Text>
          <View style={s.chipRow}>
            {SCHOOL_OPTIONS.map((opt) => (
              <Pressable
                key={opt.id}
                style={[
                  s.chip,
                  schoolFilter === opt.id && s.chipActive,
                  !opt.available && s.chipDisabled,
                ]}
                onPress={() => opt.available && setSchoolFilter(opt.id)}
              >
                <Text style={[
                  s.chipText,
                  schoolFilter === opt.id && s.chipTextActive,
                  !opt.available && s.chipTextDisabled,
                ]}>
                  {opt.icon} {opt.label}{!opt.available ? " (준비중)" : ""}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* 연도 필터 */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>연도</Text>
          <View style={s.chipRow}>
            {YEAR_OPTIONS.map((opt) => (
              <Pressable
                key={opt.id}
                style={[s.chip, yearFilter === opt.id && s.chipActive]}
                onPress={() => setYearFilter(opt.id)}
              >
                <Text style={[s.chipText, yearFilter === opt.id && s.chipTextActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* 유형 필터 */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>문제 유형</Text>
          <View style={s.typeGrid}>
            {TYPE_OPTIONS.map((opt) => (
              <Pressable
                key={opt.id}
                style={[s.typeCard, typeFilter === opt.id && s.typeCardActive]}
                onPress={() => setTypeFilter(opt.id)}
              >
                <Text style={s.typeCardIcon}>{opt.icon}</Text>
                <Text style={[s.typeCardLabel, typeFilter === opt.id && s.typeCardLabelActive]}>
                  {opt.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* 문항 수 표시 */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>문제 수</Text>
          <View style={s.chipRow}>
            {COUNTS.map(count => (
              <Pressable key={count} accessibilityRole="button" accessibilityLabel={`${count}문제`}
                accessibilityState={{ selected: selectedCount === count }}
                onPress={() => setSelectedCount(count)}
                style={[s.chip, selectedCount === count && s.chipActive]}>
                <Text style={[s.chipText, selectedCount === count && s.chipTextActive]}>{count}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={s.countBox}>
          <Text style={s.countText}>
            요청 {selectedCount}문항 · 출제 가능 {filteredQuestions.length}문항 · 실제 <Text style={s.countNum}>{Math.min(selectedCount, filteredQuestions.length)}문항</Text>
          </Text>
        </View>

        {/* 시작 버튼 */}
        <Pressable
          style={({ pressed }) => [
            s.startBtn,
            filteredQuestions.length === 0 && s.startBtnDisabled,
            pressed && { opacity: 0.85 },
          ]}
          onPress={handleStart}
          disabled={filteredQuestions.length === 0}
        >
          <Text style={s.startBtnText}>
            {filteredQuestions.length > 0 ? `기출 문제 풀기 →` : "해당 문항 없음"}
          </Text>
        </Pressable>

        {/* 문항 목록 미리보기 */}
        <View style={s.section}>
          <Text style={s.sectionLabel}>문항 목록</Text>
          {filteredQuestions.slice(0, 20).map((q) => (
            <View key={q.id} style={s.previewRow}>
              <View style={[s.previewBadge, { backgroundColor: getTypeColor(q.type, colors) + "22" }]}>
                <Text style={[s.previewBadgeText, { color: getTypeColor(q.type, colors) }]}>
                  {q.year}
                </Text>
              </View>
              <Text style={s.previewQ} numberOfLines={1}>
                Q{q.qNum}. {q.underlined ?? q.question.slice(0, 40)}
              </Text>
              <Text style={s.previewType}>{getTypeLabel(q.type)}</Text>
            </View>
          ))}
          {filteredQuestions.length > 20 && (
            <Text style={s.moreText}>+{filteredQuestions.length - 20}문항 더</Text>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    header: {
      paddingHorizontal: 20,
      paddingTop: 20,
      paddingBottom: 16,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "800",
      color: colors.foreground as string,
      letterSpacing: -0.5,
    },
    headerSub: {
      fontSize: 13,
      color: colors.muted as string,
      marginTop: 4,
    },
    section: {
      paddingHorizontal: 20,
      marginBottom: 20,
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: "700",
      color: colors.muted as string,
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 10,
    },
    chipRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
    },
    chip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: colors.border as string,
      backgroundColor: colors.surface as string,
    },
    chipActive: {
      borderColor: colors.primary as string,
      backgroundColor: (colors.primary as string) + "18",
    },
    chipText: {
      fontSize: 13,
      fontWeight: "600",
      color: colors.muted as string,
    },
    chipTextActive: {
      color: colors.primary as string,
    },
    chipDisabled: {
      opacity: 0.4,
    },
    chipTextDisabled: {
      color: colors.muted as string,
      fontSize: 11,
    },
    typeGrid: {
      flexDirection: "row",
      gap: 10,
    },
    typeCard: {
      flex: 1,
      backgroundColor: colors.surface as string,
      borderWidth: 1.5,
      borderColor: colors.border as string,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
      gap: 6,
    },
    typeCardActive: {
      borderColor: colors.primary as string,
      backgroundColor: (colors.primary as string) + "15",
    },
    typeCardIcon: {
      fontSize: 22,
    },
    typeCardLabel: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.muted as string,
    },
    typeCardLabelActive: {
      color: colors.primary as string,
    },
    countBox: {
      marginHorizontal: 20,
      marginBottom: 16,
      backgroundColor: colors.surface as string,
      borderRadius: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: colors.border as string,
    },
    countText: {
      fontSize: 14,
      color: colors.muted as string,
      textAlign: "center",
    },
    countNum: {
      fontWeight: "800",
      color: colors.primary as string,
    },
    startBtn: {
      marginHorizontal: 20,
      marginBottom: 24,
      backgroundColor: colors.primary as string,
      borderRadius: 16,
      paddingVertical: 16,
      alignItems: "center",
    },
    startBtnDisabled: {
      opacity: 0.4,
    },
    startBtnText: {
      fontSize: 16,
      fontWeight: "800",
      color: "#fff",
      letterSpacing: 0.3,
    },
    previewRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border as string,
      gap: 10,
    },
    previewBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    previewBadgeText: {
      fontSize: 11,
      fontWeight: "700",
    },
    previewQ: {
      flex: 1,
      fontSize: 13,
      color: colors.foreground as string,
    },
    previewType: {
      fontSize: 10,
      color: colors.muted as string,
      fontWeight: "600",
    },
    moreText: {
      textAlign: "center",
      fontSize: 12,
      color: colors.muted as string,
      paddingVertical: 10,
    },
    // 문제 풀이 세션
    sessionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 0.5,
      borderBottomColor: colors.border as string,
    },
    backBtn: {
      width: 72,
      minHeight: 44,
      justifyContent: "center",
    },
    backBtnText: {
      fontSize: 13,
      color: colors.primary as string,
      fontWeight: "600",
    },
    sessionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: colors.foreground as string,
    },
    progressWrap: {
      paddingHorizontal: 20,
      paddingTop: 16,
      marginBottom: 12,
    },
    progressRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    progressText: {
      fontSize: 11,
      color: colors.muted as string,
    },
    progressBar: {
      height: 4,
      backgroundColor: colors.border as string,
      borderRadius: 2,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: colors.primary as string,
      borderRadius: 2,
    },
    card: {
      marginHorizontal: 16,
      backgroundColor: colors.surface as string,
      borderWidth: 1,
      borderColor: colors.border as string,
      borderRadius: 20,
      padding: 20,
    },
    typeBadge: {
      alignSelf: "flex-start",
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 4,
      marginBottom: 14,
    },
    typeBadgeText: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 0.5,
    },
    passageBox: {
      backgroundColor: colors.background as string,
      borderWidth: 1,
      borderColor: colors.border as string,
      borderRadius: 10,
      padding: 14,
      marginBottom: 16,
    },
    passageText: {
      fontSize: 13,
      color: colors.foreground as string,
      lineHeight: 20,
    },
    questionText: {
      fontSize: 15,
      color: colors.foreground as string,
      lineHeight: 24,
      fontWeight: "600",
      marginBottom: 18,
    },
    choicesWrap: {
      gap: 10,
    },
    choiceBtn: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
      borderWidth: 1.5,
      borderRadius: 12,
      padding: 13,
    },
    choiceNum: {
      width: 26,
      height: 26,
      borderRadius: 7,
      backgroundColor: colors.border as string,
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    },
    choiceNumText: {
      fontSize: 11,
      fontWeight: "700",
      color: colors.muted as string,
    },
    choiceText: {
      fontSize: 14,
      flex: 1,
      lineHeight: 20,
    },
    explBox: {
      marginTop: 16,
      backgroundColor: (colors.primary as string) + "12",
      borderWidth: 1,
      borderColor: (colors.primary as string) + "30",
      borderRadius: 12,
      padding: 14,
    },
    explTitle: {
      fontSize: 10,
      fontWeight: "800",
      color: colors.primary as string,
      letterSpacing: 1,
      textTransform: "uppercase",
      marginBottom: 6,
    },
    explText: {
      fontSize: 13,
      color: colors.foreground as string,
      lineHeight: 20,
    },
    nextBtn: {
      flex: 1,
      minHeight: 48,
      backgroundColor: colors.primary as string,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    nextBtnText: {
      fontSize: 15,
      fontWeight: "800",
      color: "#fff",
    },
    questionNavRow: {
      flexDirection: "row",
      gap: 10,
      marginTop: 16,
    },
    previousBtn: {
      flex: 1,
      minHeight: 48,
      borderRadius: 14,
      borderWidth: 1.5,
      borderColor: colors.border as string,
      backgroundColor: colors.background as string,
      alignItems: "center",
      justifyContent: "center",
    },
    previousBtnText: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.foreground as string,
    },
    // 결과
    resultBox: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
    },
    resultEmoji: {
      fontSize: 64,
    },
    resultScore: {
      fontSize: 48,
      fontWeight: "900",
      color: colors.foreground as string,
      letterSpacing: -1,
    },
    resultPct: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.primary as string,
    },
    resultMsg: {
      fontSize: 16,
      color: colors.muted as string,
      textAlign: "center",
    },
    retryBtn: {
      marginTop: 16,
      backgroundColor: colors.primary as string,
      borderRadius: 16,
      paddingVertical: 14,
      paddingHorizontal: 40,
    },
    retryBtnText: {
      fontSize: 16,
      fontWeight: "800",
      color: "#fff",
    },
  });
