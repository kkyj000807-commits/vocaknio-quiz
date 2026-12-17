import { useMemo, useState } from 'react';
import { QuizRangePicker, RecallSwitch } from '@/components/quiz-range-picker';
import { rangeOptions, toggleRange } from '@/lib/quiz-ranges';
import { IDIOM_QUIZ_RANGES } from '@/lib/vocab';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { COUNTS, DEFAULT_QUIZ_MODE, STUDY_QUIZ_MODES, type QuizMode, type VocabItem } from '@/lib/vocab';
import type { SenseLearningState } from '@/lib/learning-state';
import { useWordbookPractice } from '@/hooks/use-wordbook-practice';
import { buildWordbookPracticeHref, getWordbookPracticeItems, type WordbookPracticeScope } from '@/lib/wordbook-practice';
import { MIN_TOUCH_TARGET, STUDY_PAGE_GUTTER } from '@/lib/layout';

export function WordbookPractice({ scope, label, items, learningState, hasLocalContent, bookmarks, searchPending = false }: {
  scope: WordbookPracticeScope; label: string; items: readonly VocabItem[]; learningState: SenseLearningState | null; hasLocalContent: boolean;
  searchPending?: boolean; bookmarks: ReadonlySet<number>;
}) {
  const colors = useColors();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [typesOpen, setTypesOpen] = useState(false);
  const [count, setCount] = useState(10);
  const [mode, setMode] = useState<QuizMode>(DEFAULT_QUIZ_MODE);
  const selected = STUDY_QUIZ_MODES.find(option => option.id === mode)!;
  const [recall, setRecall] = useState(false);
  const [override, setOverride] = useState<string | null>(null);
  const initial = scope.rangeId === 'idioms'
    ? IDIOM_QUIZ_RANGES.find(u => u.label === scope.concept)?.id ?? 'idioms-all' : scope.rangeId;
  const rangeId = override ?? initial;
  const { appendix, extraCards } = rangeOptions(rangeId);
  const examScope = useMemo(() => rangeId === initial ? scope : { ...scope, rangeId, concept: '' }, [initial, rangeId, scope]);
  const rows = useMemo(() => !open || examScope === scope ? items :
    getWordbookPracticeItems(examScope, bookmarks, learningState), [open, examScope, scope, items, bookmarks, learningState]);
  const unsupported = appendix && mode !== 'kor-choice';
  const availability = useWordbookPractice(open && !searchPending && !unsupported && !extraCards, rows, learningState, scope.includeMastered, mode, count);
  const available = unsupported || extraCards ? 0 : availability.counts[mode];
  const actualCount = Math.min(count, available ?? 0);
  const startDisabled = searchPending || actualCount === 0;
  const chip = (active: boolean) => [styles.chip, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }];
  return <View style={styles.container}>
    <Pressable accessibilityRole="button" accessibilityLabel="이 범위 학습 설정" accessibilityState={{ expanded: open }}
      onPress={() => setOpen(value => !value)} style={chip(open)}>
      <Text style={{ color: open ? '#fff' : colors.primary, fontWeight: '700' }}>이 범위 학습 {open ? '▴' : '▾'}</Text>
    </Pressable>
    {open && <View style={[styles.panel, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.foreground }]}>{examScope === scope ? label + (scope.concept ? ' · ' + scope.concept : '') : '시험 범위'} · 복수 선택</Text>
      <QuizRangePicker value={rangeId} onToggle={id => setOverride(previous => toggleRange(previous ?? initial, id))} />
      <Text style={{ color: colors.muted }}>문제 수</Text>
      <View style={styles.row}>{COUNTS.map(value => <Pressable key={value} accessibilityRole="button"
        accessibilityLabel={`${value}문제 선택`} accessibilityState={{ selected: count === value }}
        onPress={() => setCount(value)} style={chip(count === value)}>
        <Text style={{ color: count === value ? '#fff' : colors.foreground }}>{value}개</Text>
      </Pressable>)}</View>
      <Pressable accessibilityRole="button" accessibilityLabel="문제 유형 선택" accessibilityState={{ expanded: typesOpen }}
        onPress={() => setTypesOpen(value => !value)} style={styles.toggle}>
        <Text style={{ color: colors.primary }}>유형 선택 · {selected.title} {typesOpen ? '▴' : '▾'}</Text>
      </Pressable>
      {typesOpen && <>
        <View style={styles.row}>{STUDY_QUIZ_MODES.map(option => <Pressable key={option.id}
          accessibilityRole="button" accessibilityLabel={`${option.title} 선택`} accessibilityState={{ selected: mode === option.id, disabled: availability.counts[option.id] === 0 }}
          disabled={availability.counts[option.id] === 0}
          onPress={() => { if (availability.counts[option.id] !== 0) setMode(option.id); }} style={[chip(mode === option.id), { opacity: availability.counts[option.id] === 0 ? 0.45 : 1 }]}>
          <Text style={{ color: mode === option.id ? '#fff' : colors.foreground }}>{option.title}{availability.counts[option.id] === 0 ? ' · 없음' : ''}</Text>
        </Pressable>)}</View>
      </>}
      {!extraCards && !unsupported && <RecallSwitch recallFirst={recall} onToggle={() => setRecall(value => !value)} />}
      {hasLocalContent && <Text style={[styles.note, { color: colors.muted }]}>자동채점은 검수된 단어만 사용합니다. 나머지 뜻은 단어장에서 볼 수 있어요.</Text>}
      <Text accessibilityLiveRegion="polite" style={[styles.note, { color: colors.muted }]}>{searchPending ? '검색 결과를 확인하는 중이에요.'
        : extraCards ? '추가 숙어가 포함된 범위는 뜻 가리고 복습할 수 있어요.'
        : unsupported ? 'APPENDIX는 뜻고르기를 선택해 주세요.'
        : availability.failed ? '이 유형의 문제 수를 확인하지 못했어요.'
        : available === undefined ? '출제 가능한 문제 확인 중…' : available === 0 ? '이 범위에는 해당 유형의 문제가 없어요. 다른 유형을 선택해 주세요.'
        : actualCount < count ? `이 범위에서는 ${actualCount}문제를 풀 수 있어요.` : `현재 범위에서 ${actualCount}문제를 풉니다.`}</Text>
      {(appendix || extraCards) && !searchPending && rows.length > 0 && (
        <Pressable accessibilityRole="button" accessibilityLabel="뜻 가리고 복습"
          onPress={() => router.push(buildWordbookPracticeHref(examScope, 'flashcard', Math.min(count, rows.length)) as Href)}
          style={[styles.start, { backgroundColor: colors.primary }]}>
          <Text style={styles.startText}>뜻 가리고 복습</Text>
        </Pressable>
      )}
      {extraCards ? null : unsupported ? <Pressable accessibilityRole="button" onPress={() => setMode('kor-choice')}
        style={[styles.start, { backgroundColor: colors.primary }]}>
        <Text style={styles.startText}>뜻 고르기로 전환</Text>
      </Pressable> : availability.failed && !searchPending ? <Pressable accessibilityRole="button" onPress={availability.retry}
        style={[styles.start, { backgroundColor: colors.primary }]}>
        <Text style={styles.startText}>다시 확인</Text>
      </Pressable> : <Pressable accessibilityRole="button" accessibilityLabel={startDisabled ? undefined : `${selected.title} ${actualCount}문제 시작`}
        accessibilityState={{ disabled: startDisabled }} disabled={startDisabled}
        onPress={() => { if (!startDisabled) router.push(buildWordbookPracticeHref(examScope, mode, actualCount, recall) as Href); }}
        style={[styles.start, { backgroundColor: colors.primary, opacity: startDisabled ? 0.45 : 1 }]}>
        <Text style={styles.startText}>{searchPending ? '검색 중…' : actualCount ? `학습 시작 · ${actualCount}문제` : available === undefined ? '확인 중…' : '이 유형의 문제가 없어요'}</Text>
      </Pressable>}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: STUDY_PAGE_GUTTER, paddingBottom: 12, gap: 8 },
  panel: { borderWidth: 1, borderRadius: 12, padding: 12, gap: 8 },
  title: { fontSize: 15, fontWeight: '700', flexShrink: 1 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: MIN_TOUCH_TARGET, borderWidth: 1, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 12, justifyContent: 'center', alignItems: 'center', flexShrink: 1 },
  toggle: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  note: { fontSize: 12, lineHeight: 18 },
  start: { minHeight: MIN_TOUCH_TARGET, borderRadius: 10, padding: 12, justifyContent: 'center' },
  startText: { color: '#fff', textAlign: 'center', fontWeight: '700' },
});
