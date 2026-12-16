import { buildAdaptiveEvidenceIndex, mergeAdaptiveStats, type AdaptiveCandidate, type AdaptiveHistory, type AdaptiveItemStats } from "./adaptive-quiz";
import { ADAPTIVE_POLICY, accuracyPercent, buildReviewScheduleIndex, calculateLearningNeed, eventPerformance, learningDay, median, mergePerformance, responseBaseline, reviewScheduleKey, type EvidenceStatus, type PerformanceCounts, type ReviewSchedule } from "./learning-analytics";
import { getLearningTargetState, type SenseLearningState } from "./learning-state";
import { getVocabItem, isContextSynonymMode, QUIZ_MODES } from "./vocab";
import { getQuizLearningTargets } from "./canonical-learning";
import type { LearningCluster } from "./wordbook-concepts";
import { getSentenceCompletionByKey, LOGIC_SKILLS, LOGIC_SKILL_IDS, LOGIC_TYPE_LABELS, DIFFICULTY_LABELS, PASSAGE_RELATIONS, PASSAGE_RELATION_IDS } from "./sentence-completion";
import { buildLogicFeedback } from "./logic-feedback";

export interface LearningItemMeta extends AdaptiveCandidate { word: string; groupId: string; sourceId: string; mode?: string; cluster?: LearningCluster }
export interface StatisticsFilter { groupId?: string; mode?: string; period?: "lifetime" | "today" | "7days"; now?: number; legacyWrongNums?: number[] }
export interface PerformanceRow extends PerformanceCounts { id: string; accuracy: number | null; recentAccuracy: number | null; recentCount: number; uniqueWords: number; meanMs: number | null; weakCount: number; relearningCount: number }
export interface WordPerformance {
  key: string; word: string; groupId: string; sourceId: string; num: number;
  status: EvidenceStatus; stats: AdaptiveItemStats; modes: AdaptiveItemStats[];
  need: ReturnType<typeof calculateLearningNeed>; recentAccuracy: number | null;
  lastResponseMs: number | null; meanMs: number | null;
  /** Question type whose existing adaptive need selected the displayed score. */
  reviewMode: string;
  schedule?: ReviewSchedule;
  due: boolean;
  cluster?: LearningCluster;
}
const isRecommended = (word: WordPerformance) => word.status !== "MASTERED" && !word.key.startsWith("book:v1.5:") &&
  QUIZ_MODES.some(mode => mode.id === word.reviewMode) &&
  (word.due || word.status === "WEAK" || word.status === "RELEARNING" || word.need.level === "높음" || word.need.level === "매우 높음");

export function buildLearningStatistics(history: AdaptiveHistory, learning: SenseLearningState, items: LearningItemMeta[], filter: StatisticsFilter = {}) {
  const now = filter.now ?? Date.now();
  const today = learningDay(now);
  const cutoff = filter.period === "today" ? today : filter.period === "7days" ? learningDay(now - 6 * 86400000) : "";
  const byNum = new Map(items.filter(item => !item.mode).map(item => [item.num, item]));
  const byModeNum = new Map(items.filter(item => item.mode).map(item => [`${item.mode}:${item.num}`, item]));
  const all = Object.values(history.stats).filter(row => row.attempts > 0);
  const meta = (row: AdaptiveItemStats): LearningItemMeta => byModeNum.get(`${row.mode}:${row.num}`) ?? byNum.get(row.num) ?? { num: row.num, word: `기록 항목 #${row.num}`, groupId: row.evidence?.groupId || "unrecorded", sourceId: row.evidence?.sourceId || "", learningKey: row.evidence?.targetKey };
  const matches = (group: string, mode: string) => (!filter.groupId || group === filter.groupId) && (!filter.mode || mode === filter.mode);
  const selected = all.filter(row => matches(meta(row).groupId, row.mode));
  const events = (history.events ?? []).filter(e => matches(e.groupId, e.mode) && (!cutoff || learningDay(e.answeredAt) >= cutoff));
  const days = Object.values(history.daily ?? {}).filter(row => matches(row.groupId, row.mode) && (!cutoff || row.day >= cutoff));
  const todayPerformance = mergePerformance(Object.values(history.daily ?? {}).filter(row => matches(row.groupId, row.mode) && row.day === today));
  const countsFor = (rows: AdaptiveItemStats[]): PerformanceCounts => mergePerformance(rows.map(row => ({
    attempts: row.attempts, correct: row.correct, wrong: row.wrong, unknown: row.skips,
    responseCount: row.evidence?.responseCount ?? 0, responseTotalMs: row.evidence?.responseTotalMs ?? 0,
    slowCorrect: row.evidence?.slowCorrect ?? 0, masterChecks: row.evidence?.masterChecks ?? 0,
    masterRetained: row.evidence?.masterRetained ?? 0, lapses: row.evidence?.lapses ?? 0,
    newAttempts: row.evidence?.newAttempts ?? 0, classifiedAttempts: row.evidence?.classifiedAttempts ?? 0,
  })));
  const performance = cutoff ? mergePerformance(days) : countsFor(selected);
  const recentEvents = events.slice(-100);
  const marked = recentEvents.filter(e => e.preChoice === 'ready' || e.preChoice === 'blank');
  const preChoice = {
    total: marked.length,
    recalled: marked.filter(e => !e.changedChoice && e.preChoice === 'ready' && e.outcome === 'correct').length,
    recognized: marked.filter(e => !e.changedChoice && e.preChoice === 'blank' && e.outcome === 'correct').length,
    corrected: marked.filter(e => e.changedChoice && e.outcome === 'correct').length,
    mistaken: marked.filter(e => e.preChoice === 'ready' && e.outcome === 'wrong').length,
  };
  const recent = mergePerformance(recentEvents.map(e => eventPerformance(e)));
  const rowFor = (id: string, rows: AdaptiveItemStats[], kind: "group" | "mode"): PerformanceRow => {
    const relevantEvents = events.filter(e => (kind === "group" ? e.groupId : e.mode) === id).slice(-100);
    const relevantDays = days.filter(e => (kind === "group" ? e.groupId : e.mode) === id);
    const counts = cutoff ? mergePerformance(relevantDays) : countsFor(rows);
    const recentCounts = mergePerformance(relevantEvents.map(e => eventPerformance(e)));
    const targets = [...new Set(kind === "group" ? items.filter(item => item.groupId === id && (!filter.mode || (item.mode ?? "") === filter.mode || (!item.mode && filter.mode !== "sentence-completion"))).map(item => item.learningKey).filter((key): key is string => !!key) : rows.map(row => row.evidence?.targetKey || meta(row).learningKey).filter((key): key is string => !!key))];
    return { id, ...counts, accuracy: accuracyPercent(counts), recentAccuracy: accuracyPercent(recentCounts), recentCount: recentCounts.attempts,
      weakCount: targets.filter(key => getLearningTargetState(learning, key).status === "WEAK").length,
      relearningCount: targets.filter(key => getLearningTargetState(learning, key).status === "RELEARNING").length,
      uniqueWords: new Set(rows.filter(r => !cutoff || learningDay(r.lastAnsweredAt) >= cutoff).map(r => meta(r).word.toLowerCase())).size,
      meanMs: counts.responseCount ? counts.responseTotalMs / counts.responseCount : null };
  };
  const groups = [...new Set(items.map(i => i.groupId).concat(selected.map(r => meta(r).groupId)))].filter(id => !filter.groupId || id === filter.groupId)
    .map(id => rowFor(id, selected.filter(r => meta(r).groupId === id), "group"));
  const modes = [...new Set(selected.map(r => r.mode).concat(days.map(r => r.mode)))].map(id => rowFor(id, selected.filter(r => r.mode === id), "mode"));
  const index = buildAdaptiveEvidenceIndex(history, items.filter(item => !item.mode));
  const schedules = buildReviewScheduleIndex(history.events ?? [], now, undefined, history.reviewCheckpoints);
  type WordBucket = { item: LearningItemMeta; modes: AdaptiveItemStats[]; clusters: Map<string, LearningCluster>; unclassified: boolean };
  const wordRows = new Map<string, WordBucket>();
  for (const row of selected) {
    const item = meta(row); const key = row.evidence?.targetKey || item.learningKey || `num:${row.num}`;
    const record: WordBucket = wordRows.get(key) ?? { item, modes: [], clusters: new Map(), unclassified: false };
    if (item.cluster) record.clusters.set(item.cluster.id, item.cluster);
    else record.unclassified = true;
    record.modes.push(row); wordRows.set(key, record);
  }
  const baselineByMode = new Map([...new Set(all.map(s => s.mode))].map(mode => [mode, responseBaseline(history.events ?? [], mode)]));
  const recentByMode = new Map([...new Set(all.map(s => s.mode))].map(mode => [mode, new Set(history.recentSessions.filter(s => s.mode === mode).slice(-3).flatMap(s => s.itemNums))]));
  const legacyWrong = new Set(filter.legacyWrongNums ?? []);
  const words: WordPerformance[] = [...wordRows].map(([key, { item, modes: raw, clusters, unclassified }]) => {
    const modes = [...new Set(raw.map(r => r.mode))].map(mode => mergeAdaptiveStats(raw.filter(r => r.mode === mode))!);
    const stats = mergeAdaptiveStats(modes)!;
    const target = getLearningTargetState(learning, key);
    const status = target.status === "NEW" && stats.attempts ? "ACTIVE" : target.status;
    const typed = modes.map(row => {
      const schedule = schedules.get(reviewScheduleKey(row.mode, key));
      return { row, schedule, need: calculateLearningNeed(index.get(`${row.mode}\u0000${key}`) ?? row,
        { status, now, lastStudiedAt: target.lastStudiedAt, baselineMs: baselineByMode.get(row.mode),
          recentlySeen: recentByMode.get(row.mode)?.has(item.num), legacyWrong: legacyWrong.has(item.num), schedule }) };
    }).sort((a, b) => b.need.score - a.need.score);
    const selectable = typed.filter(entry => QUIZ_MODES.some(mode => mode.id === entry.row.mode));
    // A high score in a not-yet-due mode must not hide an actually due mode.
    const suggested = selectable.find(entry => entry.schedule && now >= entry.schedule.dueAt) ?? selectable[0] ?? typed[0];
    const recentResults = stats.evidence?.recent ?? [];
    return { key, word: item.word, num: item.num, groupId: item.groupId, sourceId: item.sourceId, status, stats, modes,
      need: suggested.need, reviewMode: suggested.row.mode, schedule: suggested.schedule,
      due: !!suggested.schedule && now >= suggested.schedule.dueAt,
      cluster: clusters.size === 1 && !unclassified ? clusters.values().next().value : undefined,
      recentAccuracy: recentResults.length ? Math.round(100 * recentResults.filter(r => r.outcome === "correct" || r.outcome === "mastered").length / recentResults.length) : null,
      lastResponseMs: stats.evidence?.lastResponseMs ?? null,
      meanMs: stats.evidence?.responseCount ? stats.evidence.responseTotalMs / stats.evidence.responseCount : null };
  });
  const stateCounts: Record<EvidenceStatus, number> = { NEW: 0, ACTIVE: 0, MASTERED: 0, WEAK: 0, RELEARNING: 0 };
  const uniqueTargets = new Map(items.filter(i => (!filter.groupId || i.groupId === filter.groupId) &&
    (!filter.mode || (filter.mode === "sentence-completion" ? i.mode === filter.mode : !i.mode || i.mode === filter.mode))).map(i => [i.learningKey || `num:${i.num}`, i]));
  for (const key of uniqueTargets.keys()) stateCounts[getLearningTargetState(learning, key).status]++;
  const trend = [...new Set(days.map(d => d.day))].sort().slice(-14).map(day => ({ day, ...mergePerformance(days.filter(d => d.day === day)) }));
  const times = events.map(e => e.responseMs).filter((v): v is number => v !== null && v > 0);
  const stableMaster = [...uniqueTargets.keys()].filter(key => {
    const target = getLearningTargetState(learning, key);
    return target.status === "MASTERED" && target.lastStudiedAt > 0 && now - target.lastStudiedAt < ADAPTIVE_POLICY.masterProtectionMs;
  }).length;
  // Taxonomy joins stable question keys to the SAME recorded evidence. No new
  // score or fabricated backfill for historical answers without a question key.
  const completions = words.filter(word => word.reviewMode === "sentence-completion" && getSentenceCompletionByKey(word.key));
  const completionRows = (kind: "logicType" | "difficulty") => [...new Set(completions.map(word => getSentenceCompletionByKey(word.key)![kind]))].map(id => {
    const members = completions.filter(word => getSentenceCompletionByKey(word.key)![kind] === id);
    const keys = new Set(members.map(word => word.key));
    const rows = members.flatMap(word => word.modes.filter(row => row.mode === "sentence-completion"));
    const counts = cutoff ? mergePerformance(events.filter(e => e.mode === "sentence-completion" && keys.has(e.targetKey)).map(eventPerformance)) : countsFor(rows);
    return { id, label: kind === "logicType" ? LOGIC_TYPE_LABELS[id as keyof typeof LOGIC_TYPE_LABELS] : `난도 ${DIFFICULTY_LABELS[id as keyof typeof DIFFICULTY_LABELS]}`,
      ...counts, accuracy: accuracyPercent(counts), meanMs: counts.responseCount ? counts.responseTotalMs / counts.responseCount : null,
      weakest: [...members].sort((a,b) => b.need.score - a.need.score)[0] };
  });
  const clusters = new Map<string, { cluster: LearningCluster; targets: number; weak: number; due: number; weakest?: WordPerformance }>();
  let delayedChecks = 0, delayedCorrect = 0;
  for (const word of words) {
    for (const row of word.modes) {
      const schedule = schedules.get(reviewScheduleKey(row.mode, word.key));
      delayedChecks += schedule?.delayedChecks ?? 0;
      delayedCorrect += schedule?.delayedCorrect ?? 0;
    }
    if (!word.cluster) continue;
    const value = clusters.get(word.cluster.id) ?? { cluster: word.cluster, targets: 0, weak: 0, due: 0 };
    value.targets++;
    if (word.status !== "MASTERED" && word.due) value.due++;
    if (isRecommended(word)) {
      value.weak++;
      if (!value.weakest || word.need.score > value.weakest.need.score) value.weakest = word;
    }
    clusters.set(word.cluster.id, value);
  }
  const clusterPerformance = [...clusters.values()].sort((a,b) =>
    b.weak - a.weak || b.due - a.due || a.cluster.id.localeCompare(b.cluster.id));
  const logicSkillPerformance = LOGIC_SKILL_IDS.map(id => {
    const available = items.filter(item => item.mode === "sentence-completion" && item.learningKey &&
      matches(item.groupId, item.mode) && getSentenceCompletionByKey(item.learningKey)?.logicSkill === id);
    const availableKeys = new Set(available.map(item => item.learningKey!));
    const members = completions.filter(word => availableKeys.has(word.key));
    const rows = members.flatMap(word => word.modes.filter(row => row.mode === "sentence-completion"));
    const observed = events.filter(event => event.mode === "sentence-completion" && availableKeys.has(event.targetKey));
    const counts = cutoff ? mergePerformance(observed.map(event => eventPerformance(event))) : countsFor(rows);
    // Only an observed NEW, unaided response can establish a first attempt.
    // Missing/evicted history is never reconstructed from cumulative totals.
    const first = [...new Map(observed.filter(event => event.statusBefore === "NEW" && !event.hintUsed)
      .map(event => [event.targetKey, event])).values()];
    const firstPerformance = mergePerformance(first.map(event => eventPerformance(event)));
    return { id, label: LOGIC_SKILLS[id].label, ...counts, accuracy: accuracyPercent(counts),
      meanMs: counts.responseCount ? counts.responseTotalMs / counts.responseCount : null,
      uniqueQuestions: cutoff ? new Set(observed.map(event => event.targetKey)).size : members.length,
      registeredQuestions: availableKeys.size, firstPerformance, firstAccuracy: accuracyPercent(firstPerformance),
      weakest: [...members].sort((a, b) => b.need.score - a.need.score)[0] };
  }).filter(row => row.registeredQuestions > 0);
  const logicItems = [...new Map(items.filter(item => item.mode === "sentence-completion" && item.learningKey &&
    matches(item.groupId, item.mode) && getSentenceCompletionByKey(item.learningKey)).map(item => [item.learningKey!, item])).values()];
  // Match the quiz's global recent evidence exactly. Scope filters only the
  // eligible practice targets: a weakness can transfer to another word range.
  // An unrelated type filter hides this panel without changing its evidence.
  const logicFeedback = buildLogicFeedback(history, filter.mode && filter.mode !== "sentence-completion" ? [] : undefined, now);
  const relationByKey = new Map(logicItems.map(item => [item.learningKey!, getSentenceCompletionByKey(item.learningKey!)?.analysis?.relation]));
  const relationAttempts = [...new Map(events.filter(event => event.mode === "sentence-completion" && relationByKey.get(event.targetKey)).map(event => [event.id, event])).values()];
  const logicRelationPerformance = PASSAGE_RELATION_IDS.map(id => {
    const observed = relationAttempts.filter(event => relationByKey.get(event.targetKey) === id);
    return { id, label: PASSAGE_RELATIONS[id], available: [...relationByKey.values()].filter(relation => relation === id).length,
      attempts: observed.length, uniqueQuestions: new Set(observed.map(event => event.targetKey)).size,
      correct: observed.filter(event => event.outcome === "correct").length };
  }).filter(row => row.available > 0);
  const logicPracticeTargets = logicItems.filter(item => getLearningTargetState(learning, item.learningKey!).status !== "MASTERED")
    .map(item => ({ num: item.num, key: item.learningKey!, recommendation: logicFeedback.recommendations[item.learningKey!] }));
  return { performance, accuracy: accuracyPercent(performance), recent, preChoice, recentAccuracy: accuracyPercent(recent), today, todayPerformance,
    groups, modes, words, stateCounts, trend, stableMaster, dueMaster: stateCounts.MASTERED - stableMaster,
    clusterPerformance, delayedChecks, delayedCorrect, delayedAccuracy: accuracyPercent({ attempts: delayedChecks, correct: delayedCorrect }),
    allLifetimeAttempts: countsFor(all).attempts,
    missingStateTargets: words.filter(word => getLearningTargetState(learning, word.key).status === "NEW").length,
    masterRetention: performance.masterChecks ? Math.round(100 * performance.masterRetained / performance.masterChecks) : null,
    meanMs: performance.responseCount ? performance.responseTotalMs / performance.responseCount : null,
    medianMs: median(times), recentMeanMs: recent.responseCount ? recent.responseTotalMs / recent.responseCount : null,
    uniqueWords: new Set(selected.filter(r => !cutoff || learningDay(r.lastAnsweredAt) >= cutoff).map(r => meta(r).word.toLowerCase())).size,
    recordedEvents: history.events?.length ?? 0, logicPerformance: completionRows("logicType"), difficultyPerformance: completionRows("difficulty"),
    logicSkillPerformance, logicRelationPerformance, logicFeedback, logicPracticeTargets,
    completionPeriodUsesRecentEvents: Boolean(cutoff),
    dateCoverageStart: Object.values(history.daily ?? {}).map(d => d.day).sort()[0] ?? null,
  };
}
export type LearningStatistics = ReturnType<typeof buildLearningStatistics>;

/** View/action selection only: uses the engine's need, never a second weakness score. */
export function statisticsReviewCandidates(model: LearningStatistics, groupId = "") {
  return model.words.filter(word => (!groupId || word.groupId === groupId) && isRecommended(word))
    .sort((a, b) => b.need.score - a.need.score);
}

export function buildStatisticsReviewParams(model: LearningStatistics, groupId = "", word?: WordPerformance, allowLogic = true) {
  let words = (word ? [word] : statisticsReviewCandidates(model, groupId))
    .filter(row => row.status !== "MASTERED" && !row.key.startsWith('book:v1.5:') && !getVocabItem(row.num)?.localBook &&
      (allowLogic || row.reviewMode !== "sentence-completion") &&
      QUIZ_MODES.some(option => option.id === row.reviewMode)).slice(0, 20);
  if (!words.length) return null;
  const mode = QUIZ_MODES.find(option => option.id === words[0].reviewMode)!.id;
  words = words.filter(row => row.reviewMode === mode);
  if (isContextSynonymMode(mode)) {
    words = words.filter(row => {
      const item = getVocabItem(row.num);
      return item && getQuizLearningTargets(item, mode).some(target => target.key === row.key);
    });
    if (!words.length) return null;
  }
  return { mode, rangeId: "statistics-review", count: String(Math.min(10, words.length)),
    ...(mode === "sentence-completion" ? { logicPractice: "1" } : {}),
    bookmarkNums: [...new Set(words.map(row => row.num))].join(","),
    reviewKeys: JSON.stringify([...new Set(words.map(row => row.key))]), choiceLang: "korean" };
}

/** Only other contexts with an active recommendation; keep scope and never fall back. */
export function buildLogicPatternPracticeParams(model: LearningStatistics) {
  const targets = model.logicPracticeTargets.filter(target => (target.recommendation?.multiplier ?? 1) > 1);
  if (!targets.length) return null;
  return { mode: "sentence-completion", logicPractice: "1", rangeId: "logic-pattern-practice",
    count: String(Math.min(5, targets.length)), choiceLang: "korean",
    bookmarkNums: [...new Set(targets.map(target => target.num))].join(","),
    reviewKeys: JSON.stringify(targets.map(target => target.key)) };
}

export function buildLogicPatternReviewParams(model: LearningStatistics, key: string) {
  if (!model.logicFeedback.patterns.some(pattern => pattern.questionKeys.includes(key))) return null;
  const target = model.logicPracticeTargets.find(candidate => candidate.key === key);
  return target ? { mode: "sentence-completion", logicPractice: "1", rangeId: "statistics-review",
    count: "1", choiceLang: "korean", bookmarkNums: String(target.num), reviewKeys: JSON.stringify([key]) } : null;
}
