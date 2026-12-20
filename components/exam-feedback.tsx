import { useCallback, useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { readExamSummary, isSchoolVocabularyTarget, type ExamSummary, type ExamTarget } from '@/lib/official-exam-images';
import { hasPrivateExamContent } from '@/lib/local-book-file';
import { ExamSenseReview } from '@/components/exam-sense-review';

// Never put a school's name, question ID or prior response in a URL or log.
// Consume on mount, not in the initializer (React can call it twice).
let requested: ExamTarget | undefined;
export function useExamReviewTarget() {
  const [target, setTarget] = useState(() => requested);
  useEffect(() => {
    if (requested === target) requested = undefined;
  }, [target]);
  return [target, setTarget] as const;
}

function score({ correct, graded }: ExamSummary['first']) {
  return graded ? `${correct}/${graded} (${Math.round(correct / graded * 100)}%)` : '표본 없음';
}

function questionLabel(q: ExamTarget) {
  return [q.school, q.year + '학년도', q.kind === 'vocabulary' ? '어휘' : '논리', q.form, q.number + '번'].filter(Boolean).join(' · ');
}

/** Separate from the vocabulary session score, filter and supplied review IDs. */
export function ExamFeedback({ view }: { view: 'stats' | 'wrong' | 'result' }) {
  const colors = useColors();
  const router = useRouter();
  const [summary, setSummary] = useState<ExamSummary>();
  const [installed, setInstalled] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [limit, setLimit] = useState(3);
  const [failed, setFailed] = useState(false);
  useFocusEffect(useCallback(() => {
    if (Platform.OS !== 'web') return;
    let active = true;
    setLimit(3);
    setSummary(undefined);
    setInstalled(false);
    setFailed(false);
    void readExamSummary().then(async latest => {
      if (!active || (!latest.total && view !== 'stats')) return;
      // Probe just the key, never read the private images on a statistics tab.
      const present = await hasPrivateExamContent().catch(() => false);
      if (active) { setInstalled(present); setSummary(latest); }
    }).catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [view]));

  const start = (target?: ExamTarget) => {
    if (!installed && !(target && isSchoolVocabularyTarget(target))) return;
    requested = target;
    router.push({ pathname: '/quiz', params: { mode: 'sentence-completion',
      ...(target && isSchoolVocabularyTarget(target) ? { examTab:'synonyms' } : {}) } });
  };
  const action = { minHeight: 44, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 10, borderWidth: 1, borderColor: colors.border } as const;
  const note = { color: colors.muted, fontSize: 13, lineHeight: 20 };
  if (failed && view === 'stats') return <Text style={[note, { paddingHorizontal: 16 }]}>기출 기록을 읽지 못했습니다. 기존 기록은 그대로입니다.</Text>;
  if (!summary || (!summary.total && !installed)) return null;
  const { wrong, due, scheduled, pending } = summary;
  const rows = new Map<string, { target: ExamTarget; label: string }>();
  const add = (targets: ExamTarget[], label: string) => {
    for (const target of targets) {
      const key = JSON.stringify([target.sourceSha256, target.school, target.year, target.form, target.kind, target.number]);
      if (!rows.has(key)) rows.set(key, { target, label });
    }
  };
  if (view === 'wrong') add(wrong, '오답');
  add(due, '지금 재확인');
  add(wrong, '오답 다시 풀기');
  add(pending, '정답 미확인');
  add(scheduled, '예정 전 다시 풀기');
  const accessibleRows = [...rows].filter(([, {target}]) => installed || isSchoolVocabularyTarget(target));
  if (view !== 'stats' && !rows.size) return null;
  if (view === 'wrong') {
    const first = accessibleRows[0]?.[1];
    const count = accessibleRows.filter(([, item]) => item.label === '오답').length;
    return <View style={{ marginBottom: 12, gap: 4 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <Pressable accessibilityRole="button" disabled={!first} onPress={() => first && start(first.target)}
          style={[action, { flex: 1, backgroundColor: colors.surface }]}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>
            {count ? '기출·예상 오답 ' + count + '개 · 첫 문제 →' : first ? '기출·예상 복습 →' : '기출·예상 복습'}
          </Text>
        </Pressable>
        {!!first && <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
          onPress={() => setExpanded(value => !value)} style={action}>
          <Text style={{ color: colors.foreground }}>{expanded ? '접기' : '목록'}</Text>
        </Pressable>}
      </View>
      {rows.size > accessibleRows.length && <Text style={note}>개인 기출은 원문을 저장한 기기에서 풀 수 있습니다.</Text>}
      {expanded && <>
        {accessibleRows.slice(0, limit).map(([key, { target, label }]) =>
          <Pressable accessibilityRole="button" key={key} style={action} onPress={() => start(target)}>
            <Text style={{color: colors.foreground}}>{label} · {questionLabel(target)} ›</Text>
          </Pressable>)}
        {accessibleRows.length > limit && <Pressable accessibilityRole="button" style={action} onPress={() => setLimit(n => n + 8)}>
          <Text style={note}>더 보기 · {accessibleRows.length - limit}개</Text>
        </Pressable>}
        {!!wrong.length && <ExamSenseReview targets={wrong} />}
      </>}
    </View>;
  }
  const next = scheduled[0]?.dueAt;
  const nextText = next ? new Date(next).toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  return <View style={{ marginHorizontal: 16, marginBottom: 16, padding: 12, gap: 7,
    borderRadius: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}>
    <Text style={{ color: colors.foreground, fontWeight: '700', fontSize: 16 }}>기출·예상 학습{summary.total ? ' · 현재 오답 ' + wrong.length + '문항' : ''}</Text>
    {view === 'stats' && summary.total > 0 && <>
      <Text style={note}>기록 시작 이후 전체 {summary.total}회 · 공식 정답 미확인 {summary.unknown}회 제외</Text>
      <Text style={{ color: colors.foreground, lineHeight: 22 }}>첫 풀이 {score(summary.first)}{'\n'}예정 후 무힌트 재확인 {score(summary.delayed)}{'\n'}그 밖의 재풀이 {score(summary.retry)}</Text>
      <Text style={note}>정답 수 / 채점한 응답 수 · 같은 원문을 다시 푼 결과로, 다른 문맥의 성과는 아닙니다.</Text>
    </>}
    {scheduled.length > 0 && <Text style={note}>재확인 예정 {scheduled.length}문항{nextText ? ' · 다음 ' + nextText : ''} · 미리 풀면 일반 재풀이로 기록됩니다.</Text>}
    {accessibleRows.length > 0 || installed ? <>
      {accessibleRows.slice(0, limit).map(([key, { target, label }]) =>
        <Pressable key={key} accessibilityRole="button" onPress={() => start(target)} style={action}>
          <Text style={{ color: colors.primary, fontWeight: '700' }}>{label} ›</Text>
          <Text style={note}>{questionLabel(target)}</Text>
        </Pressable>)}
      {accessibleRows.length > limit && <Pressable accessibilityRole="button" onPress={() => setLimit(value => value + 8)} style={action}>
        <Text style={{ color: colors.foreground }}>다른 문항 보기 · {accessibleRows.length - limit}개 남음</Text>
      </Pressable>}
      {view === 'stats' && installed && <Pressable accessibilityRole="button" onPress={() => start()} style={action}>
        <Text style={{ color: colors.primary }}>이 기기의 기출 열기 ›</Text>
      </Pressable>}
    </> : null}
    {rows.size > accessibleRows.length && <Text style={note}>저장된 기출 원문은 해당 자료가 있는 브라우저에서 다시 풀 수 있습니다.</Text>}
    {wrong.length > 0 && <ExamSenseReview targets={wrong} />}
  </View>;
}
