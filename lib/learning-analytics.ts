/** Shared evidence contract for selection and the existing statistics tab.
 * This is an extension of adaptive history, not a second learner database.
 */
export const ADAPTIVE_POLICY = Object.freeze({
  unknownPenalty: 6, wrongPenalty: 4, slowCorrectPenalty: 1.8,
  fastCorrectReward: 0.55, lapsePenalty: 1.6, recentFailureWeight: 2,
  typeWeaknessWeight: 1.5, repeatedFailureWeight: 0.45,
  minimumWeight: 0.025, recentPenalty: 0.08, newWordShare: 0.2,
  fastRatio: 0.65, slowRatio: 1.8, fallbackResponseMs: 5000,
  maxResponseMs: 120000, spacedSuccessGapMs: 6 * 60 * 60 * 1000,
  recentEventLimit: 1000, itemRecentLimit: 10, dailyRetentionDays: 365,
  masterProtectionMs: 86400000, initialElapsedDays: 30,
  maximumForgettingRisk: 6, forgettingFloor: 0.12, maximumStabilityDays: 90,
  maximumSpacedPower: 6, maximumFailureStreak: 6, maximumRewardSuccesses: 8,
  spacedSuccessReward: 0.7, maximumLapses: 4, legacyWrongBonus: 2,
  stateWeights: { NEW: 1.4, ACTIVE: 1, WEAK: 3, MASTERED: 0.08, RELEARNING: 4 },
  highNeed: 5, veryHighNeed: 20,
});

export type EvidenceStatus = "NEW" | "ACTIVE" | "WEAK" | "MASTERED" | "RELEARNING";
export const LOGIC_ERROR_TYPES = [
  "supported", "sequence", "scope", "degree", "polarity", "modality",
  "causality", "relation", "unsupported", "sense",
] as const;
export type LogicErrorType = (typeof LOGIC_ERROR_TYPES)[number];
export const LOGIC_MUTATION_TYPES = ["frequency", "category", "roles", "attribution", "ellipsis"] as const;
export type LogicMutationType = (typeof LOGIC_MUTATION_TYPES)[number];
export type LogicPracticeKind = "mixed" | "focused" | "review";
const mutationParents: Record<LogicMutationType, LogicErrorType> = {
  frequency: "scope", category: "scope", roles: "relation", attribution: "relation", ellipsis: "relation",
};

export function validLogicMutation(value: unknown, parent: LogicErrorType | undefined): LogicMutationType | undefined {
  return parent ? LOGIC_MUTATION_TYPES.find(type => type === value && mutationParents[type] === parent) : undefined;
}

export function validLogicChoiceId(value: unknown) {
  return typeof value === "string" && /^[a-z0-9-]{1,64}$/.test(value) ? value : undefined;
}

export function validLogicPracticeKind(value: unknown): LogicPracticeKind | undefined {
  return value === "mixed" || value === "focused" || value === "review" ? value : undefined;
}

/** The selected option's authored classification, not a diagnosis of why the
 * learner chose it. Missing or contradictory annotations never change a grade.
 */
export function validLogicErrorType(value: unknown, mode: string, outcome: string): LogicErrorType | undefined {
  if (mode !== "sentence-completion" || typeof value !== "string" ||
      !LOGIC_ERROR_TYPES.some(type => type === value)) return undefined;
  if (outcome === "correct" && value === "supported") return value;
  if (outcome === "wrong" && value !== "supported") return value as LogicErrorType;
  return undefined;
}

export interface ItemEvidence {
  targetKey: string; groupId: string; sourceId: string;
  correctStreak: number; spacedSuccesses: number; lastSuccessAt: number;
  lastFailureAt: number; lastResponseMs: number | null;
  responseCount: number; responseTotalMs: number; slowCorrect: number;
  fastCorrect: number; lapses: number; masterChecks: number; masterRetained: number;
  newAttempts: number; classifiedAttempts: number; lastHintUsed: boolean;
  recent: { at: number; outcome: string; responseMs: number | null }[];
}
export interface LearningAnswerEvent {
  id: string; sessionId: string; itemNum: number; sourceId: string;
  targetKey: string; groupId: string; mode: string; outcome: string;
  presentedAt: number | null; answeredAt: number; responseMs: number | null;
  statusBefore: EvidenceStatus | null; statusAfter: EvidenceStatus | null;
  hintUsed: boolean;
  /** Self-report before showing choices. Never a grade or a hint. */
  preChoice?: "ready" | "blank";
  changedChoice?: true;
  /** Only recorded from the actual selected logic option; absent in older data. */
  logicErrorType?: LogicErrorType;
  logicChoiceId?: string;
  logicMutation?: LogicMutationType;
  logicPracticeKind?: LogicPracticeKind;
  /** Lifetime first allocation and first response both verified at write time. */
  logicFreshContext?: true;
  logicContextAllocatedAt?: number;
}
export interface PerformanceCounts {
  attempts: number; correct: number; wrong: number; unknown: number;
  responseCount: number; responseTotalMs: number; slowCorrect: number;
  newAttempts: number; classifiedAttempts: number; masterChecks: number; masterRetained: number; lapses: number;
}
export interface DailyPerformance extends PerformanceCounts {
  day: string; groupId: string; mode: string;
}
export const emptyPerformance = (): PerformanceCounts => ({
  attempts: 0, correct: 0, wrong: 0, unknown: 0, responseCount: 0,
  responseTotalMs: 0, slowCorrect: 0, newAttempts: 0, classifiedAttempts: 0,
  masterChecks: 0, masterRetained: 0, lapses: 0,
});
export const emptyEvidence = (): ItemEvidence => ({
  targetKey: "", groupId: "", sourceId: "", correctStreak: 0,
  spacedSuccesses: 0, lastSuccessAt: 0, lastFailureAt: 0, lastResponseMs: null,
  responseCount: 0, responseTotalMs: 0, slowCorrect: 0, fastCorrect: 0,
  lapses: 0, masterChecks: 0, masterRetained: 0, newAttempts: 0, classifiedAttempts: 0, lastHintUsed: false, recent: [],
});
export function validResponseMs(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value > 0 &&
    value <= ADAPTIVE_POLICY.maxResponseMs ? Math.round(value) : null;
}
export function learningDay(at: number): string {
  return new Date(at + 9 * 3600000).toISOString().slice(0, 10);
}
export function accuracyPercent(counts: { attempts: number; correct: number }): number | null {
  return counts.attempts > 0 ? Math.round(100 * counts.correct / counts.attempts) : null;
}
export function median(values: number[]): number | null {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}
export function responseBaseline(events: LearningAnswerEvent[], mode: string): number {
  const values = events.filter(e => e.mode === mode && !e.hintUsed)
    .map(e => validResponseMs(e.responseMs)).filter((v): v is number => v !== null);
  return values.length >= 5 ? median(values)! : ADAPTIVE_POLICY.fallbackResponseMs;
}
export function mergePerformance(rows: Partial<PerformanceCounts>[]): PerformanceCounts {
  const result = emptyPerformance();
  for (const row of rows) for (const key of Object.keys(result) as (keyof PerformanceCounts)[])
    result[key] += Math.max(0, row[key] ?? 0);
  return result;
}
export function eventPerformance(event: LearningAnswerEvent, baseline: number = ADAPTIVE_POLICY.fallbackResponseMs): PerformanceCounts {
  const success = event.outcome === "correct" || event.outcome === "mastered";
  const time = validResponseMs(event.responseMs);
  const master = event.statusBefore === "MASTERED";
  return { attempts: 1, correct: success ? 1 : 0, wrong: event.outcome === "wrong" ? 1 : 0,
    unknown: event.outcome === "skip" ? 1 : 0, responseCount: time === null ? 0 : 1,
    responseTotalMs: time ?? 0, slowCorrect: success && time !== null && time > baseline * ADAPTIVE_POLICY.slowRatio ? 1 : 0,
    newAttempts: event.statusBefore === "NEW" ? 1 : 0,
    classifiedAttempts: event.statusBefore ? 1 : 0,
    masterChecks: master ? 1 : 0, masterRetained: master && success ? 1 : 0,
    lapses: master && !success ? 1 : 0 };
}

export interface PriorityInput {
  attempts: number; correct: number; wrong: number; skips: number; wrongStreak: number;
  lastOutcome: string | null; lastAnsweredAt: number; evidence?: ItemEvidence;
  confusions?: readonly { count: number }[];
}

const DAY_MS = 86_400_000;
export interface ReviewSchedulePolicy {
  stagesDays: readonly [number, ...number[]];
  wrongDays: number;
  unknownDays: number;
  assistedFraction: number;
  overdueBoost: number;
  overdueCap: number;
  confusionBoost: number;
  confusionCap: number;
  timeCostCap: number;
}

/** Versioned seed settings. Not fitted to this learner or a calibrated memory model. */
export const REVIEW_SCHEDULE_POLICY: ReviewSchedulePolicy = Object.freeze({
  stagesDays: Object.freeze([1, 4, 7, 14, 30] as const),
  wrongDays: 0.5, unknownDays: 0.25, assistedFraction: 0.5,
  overdueBoost: 0.4, overdueCap: 2, confusionBoost: 0.1, confusionCap: 3, timeCostCap: 1.35,
});
export interface ReviewSchedule {
  stage: number;
  intervalDays: number;
  dueAt: number;
  lastReviewedAt: number;
  estimatedResponseMs: number | null;
  delayedChecks: number;
  delayedCorrect: number;
}
export const reviewScheduleKey = (mode: string, targetKey: string) => `${mode}\u0000${targetKey}`;

/** Only evicted responses are folded here. An early success can change the
 * latest event without moving the actual review anchor, so keep both times. */
type ReviewCheckpoint = readonly [stage: number, lastReviewedAt: number, dueAt: number, ms: number | null,
  delayedChecks: number, delayedCorrect: number, throughAt: number, throughId: string];
export type ReviewCheckpoints = Record<string, ReviewCheckpoint>;

export function validReviewCheckpoints(value: unknown): value is ReviewCheckpoints {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  return Object.entries(value).every(([key, row]) => {
    const parts = key.split("\u0000");
    if (parts.length !== 2 || parts.some(p => !p.trim()) || !Array.isArray(row) || row.length !== 8) return false;
    const [stage, reviewed, due, ms, checks, correct, through, id] = row;
    return [stage, reviewed, due, checks, correct, through].every(Number.isSafeInteger) &&
      stage >= -1 && stage < REVIEW_SCHEDULE_POLICY.stagesDays.length &&
      reviewed > 0 && reviewed <= through && through < due && due - reviewed <= Math.max(...REVIEW_SCHEDULE_POLICY.stagesDays) * DAY_MS &&
      (ms === null || validResponseMs(ms) === ms) && correct >= 0 && correct <= checks &&
      typeof id === "string" && !!id.trim();
  });
}

function restoreSchedule(row: ReviewCheckpoint): ReviewSchedule {
  const [stage, lastReviewedAt, dueAt, estimatedResponseMs, delayedChecks, delayedCorrect] = row;
  return { stage, lastReviewedAt, dueAt, estimatedResponseMs, delayedChecks, delayedCorrect,
    intervalDays: (dueAt - lastReviewedAt) / DAY_MS };
}

function reviewEvent(e: LearningAnswerEvent) {
  return typeof e.targetKey === "string" && e.targetKey.trim() && !e.targetKey.includes("\u0000") &&
    e.id?.trim() && e.mode?.trim() && !e.mode.includes("\u0000") && Number.isSafeInteger(e.answeredAt) && e.answeredAt > 0 &&
    (e.outcome === "correct" || e.outcome === "wrong" || e.outcome === "skip");
}
export const reviewEventOrder = (a: LearningAnswerEvent, b: LearningAnswerEvent) =>
  a.answeredAt - b.answeredAt || a.id.localeCompare(b.id);
function followsCheckpoint(e: LearningAnswerEvent, row?: ReviewCheckpoint) {
  return !row || (e.id !== row[7] && (e.answeredAt > row[6] ||
    (e.answeredAt === row[6] && e.id.localeCompare(row[7]) > 0)));
}

function advanceReview(prior: ReviewSchedule | undefined, e: LearningAnswerEvent, baseline: number,
  policy: ReviewSchedulePolicy): ReviewSchedule {
  const time = validResponseMs(e.responseMs);
  const assisted = e.hintUsed || e.preChoice === "blank" || e.changedChoice || (time !== null && time > baseline * ADAPTIVE_POLICY.slowRatio);
  const due = !!prior && e.answeredAt >= prior.dueAt;
  const correct = e.outcome === "correct";
  const delayedChecks = (prior?.delayedChecks ?? 0) + (due && !e.hintUsed ? 1 : 0);
  const delayedCorrect = (prior?.delayedCorrect ?? 0) + (due && !e.hintUsed && correct ? 1 : 0);
  const estimatedResponseMs = time ?? prior?.estimatedResponseMs ?? null;
  if (prior && correct && !assisted && !due) return { ...prior, estimatedResponseMs };
  const stage = correct
    ? assisted ? Math.max(0, (prior?.stage ?? 0) - 1) : Math.min(policy.stagesDays.length - 1, (prior?.stage ?? -1) + 1)
    : Math.max(-1, (prior?.stage ?? 0) - 1);
  const intervalDays = correct ? policy.stagesDays[Math.max(0, stage)] * (assisted ? policy.assistedFraction : 1)
    : e.outcome === "wrong" ? policy.wrongDays : policy.unknownDays;
  const proposedDue = e.answeredAt + intervalDays * DAY_MS;
  const dueAt = prior && !due && (assisted || !correct) ? Math.min(prior.dueAt, proposedDue) : proposedDue;
  return { stage, intervalDays: (dueAt - e.answeredAt) / DAY_MS, dueAt,
    lastReviewedAt: e.answeredAt, estimatedResponseMs, delayedChecks, delayedCorrect };
}

/** Freeze the speed baseline when the detailed record ages out, not when the
 * app next opens. A delayed write must never rewind a newer folded schedule. */
export function retainReviewHistory(events: LearningAnswerEvent[], checkpoints?: ReviewCheckpoints) {
  const overflow = events.length - ADAPTIVE_POLICY.recentEventLimit;
  if (overflow <= 0) return { events, ...(checkpoints && { reviewCheckpoints: checkpoints }) };
  events.sort(reviewEventOrder);
  const baselines = new Map<string, number>();
  let updated: ReviewCheckpoints | undefined;
  for (const e of events.slice(0, overflow)) {
    if (!reviewEvent(e)) continue;
    const key = reviewScheduleKey(e.mode, e.targetKey);
    const prior = (updated ?? checkpoints)?.[key];
    if (!followsCheckpoint(e, prior)) continue;
    if (!baselines.has(e.mode)) baselines.set(e.mode, responseBaseline(events.filter(reviewEvent), e.mode));
    const s = advanceReview(prior && restoreSchedule(prior), e, baselines.get(e.mode)!, REVIEW_SCHEDULE_POLICY);
    updated ??= { ...checkpoints };
    updated[key] = [s.stage, s.lastReviewedAt, s.dueAt, s.estimatedResponseMs, s.delayedChecks, s.delayedCorrect, e.answeredAt, e.id];
  }
  const reviewCheckpoints = updated ?? checkpoints;
  return { events: events.slice(overflow), ...(reviewCheckpoints && { reviewCheckpoints }) };
}

/** Replay the retained suffix exactly once over the archived prefix. Manual
 * MASTER marks and old unlinked answers do not establish recall evidence. */
export function buildReviewScheduleIndex(events: readonly LearningAnswerEvent[], now: number,
  policy = REVIEW_SCHEDULE_POLICY, checkpoints?: ReviewCheckpoints, modeFilter?: string) {
  const valid = events.filter(e => (!modeFilter || e.mode === modeFilter) && reviewEvent(e) && e.answeredAt <= now)
    .sort(reviewEventOrder);
  const baselines = new Map([...new Set(valid.map(e => e.mode))].map(mode => [mode, responseBaseline(valid, mode)]));
  const seen = new Set<string>();
  const out = new Map<string, ReviewSchedule>();
  if (checkpoints) for (const [key, row] of Object.entries(checkpoints)) {
    if (row[6] <= now && (!modeFilter || key.startsWith(modeFilter + "\u0000"))) out.set(key, restoreSchedule(row));
  }
  for (const e of valid) {
    const key = reviewScheduleKey(e.mode, e.targetKey);
    if (seen.has(e.id) || !followsCheckpoint(e, checkpoints?.[key])) continue;
    seen.add(e.id);
    out.set(key, advanceReview(out.get(key), e, baselines.get(e.mode)!, policy));
  }
  return out;
}

/** Explainable scheduling heuristic, not a calibrated probability of remembering. */
export function calculateLearningNeed(stats: PriorityInput | undefined, options: {
  status?: EvidenceStatus; now?: number; lastStudiedAt?: number;
  baselineMs?: number; recentlySeen?: boolean; legacyWrong?: boolean;
  schedule?: ReviewSchedule; reviewPolicy?: ReviewSchedulePolicy;
} = {}) {
  const now = options.now ?? Date.now();
  const status = options.status === "NEW" && stats?.attempts ? "ACTIVE" : options.status ?? (stats?.attempts ? "ACTIVE" : "NEW");
  const evidence = stats?.evidence;
  const successAt = evidence?.lastSuccessAt ||
    ((stats?.lastOutcome === "correct" || stats?.lastOutcome === "mastered") ? stats.lastAnsweredAt : 0) || options.lastStudiedAt || 0;
  const elapsedDays = successAt ? Math.max(0, (now - successAt) / 86400000) : ADAPTIVE_POLICY.initialElapsedDays;
  const stabilityDays = Math.min(ADAPTIVE_POLICY.maximumStabilityDays, Math.pow(2, Math.min(ADAPTIVE_POLICY.maximumSpacedPower, evidence?.spacedSuccesses ?? 0)));
  const forgettingRisk = ADAPTIVE_POLICY.forgettingFloor + Math.min(ADAPTIVE_POLICY.maximumForgettingRisk, elapsedDays / stabilityDays);
  const attempts = stats?.attempts ?? 0;
  const typeFailure = attempts ? ((stats?.wrong ?? 0) + (stats?.skips ?? 0)) / attempts : 0;
  const recent = evidence?.recent ?? [];
  const recentFailures = recent.filter(e => e.outcome === "wrong" || e.outcome === "skip").length;
  const recentRate = recent.length ? recentFailures / recent.length : typeFailure;
  const repeated = 1 + ADAPTIVE_POLICY.repeatedFailureWeight * Math.pow(Math.min(ADAPTIVE_POLICY.maximumFailureStreak, stats?.wrongStreak ?? 0), 2);
  const lastTime = evidence?.lastResponseMs;
  const baseline = options.baselineMs ?? ADAPTIVE_POLICY.fallbackResponseMs;
  const slow = stats?.lastOutcome === "correct" && lastTime != null && lastTime > baseline * ADAPTIVE_POLICY.slowRatio;
  const fast = stats?.lastOutcome === "correct" && !evidence?.lastHintUsed && lastTime != null && lastTime < baseline * ADAPTIVE_POLICY.fastRatio;
  const lastPenalty = stats?.lastOutcome === "skip" ? ADAPTIVE_POLICY.unknownPenalty
    : stats?.lastOutcome === "wrong" ? ADAPTIVE_POLICY.wrongPenalty
    : slow ? ADAPTIVE_POLICY.slowCorrectPenalty : fast ? ADAPTIVE_POLICY.fastCorrectReward : 1;
  const stateWeight = ADAPTIVE_POLICY.stateWeights[status];
  const difficulty = 1 + typeFailure * ADAPTIVE_POLICY.typeWeaknessWeight;
  const recentWeight = 1 + recentRate * ADAPTIVE_POLICY.recentFailureWeight;
  const successReward = Math.pow(ADAPTIVE_POLICY.spacedSuccessReward, Math.min(ADAPTIVE_POLICY.maximumRewardSuccesses, evidence?.spacedSuccesses ?? 0));
  const lapseWeight = 1 + Math.min(ADAPTIVE_POLICY.maximumLapses, evidence?.lapses ?? 0) * ADAPTIVE_POLICY.lapsePenalty;
  const cooldown = options.recentlySeen && stats?.lastOutcome !== "wrong" && stats?.lastOutcome !== "skip" ? ADAPTIVE_POLICY.recentPenalty : 1;
  const schedule = options.schedule;
  const reviewPolicy = options.reviewPolicy ?? REVIEW_SCHEDULE_POLICY;
  const due = !!schedule && now >= schedule.dueAt;
  const dueBoost = due ? Math.min(reviewPolicy.overdueCap, 1 + reviewPolicy.overdueBoost *
    (1 + Math.max(0, now - schedule.dueAt) / (schedule.intervalDays * DAY_MS))) : 1;
  const confusionCount = Math.min(reviewPolicy.confusionCap, (stats?.confusions ?? []).reduce((n, c) => n + c.count, 0));
  // Response time is a limited cost signal, not a reason to avoid hard items.
  const cost = schedule?.estimatedResponseMs ? Math.min(reviewPolicy.timeCostCap, Math.max(1, schedule.estimatedResponseMs / baseline)) : 1;
  const score = Math.max(ADAPTIVE_POLICY.minimumWeight,
    forgettingRisk * difficulty * recentWeight * repeated * lastPenalty * stateWeight * successReward * lapseWeight * cooldown *
      dueBoost * (1 + reviewPolicy.confusionBoost * confusionCount) / cost + (options.legacyWrong ? ADAPTIVE_POLICY.legacyWrongBonus : 0));
  const reasons: string[] = [];
  if (!attempts) reasons.push("아직 풀이 기록이 없습니다");
  if (stats?.lastOutcome === "skip") reasons.push("마지막 응답이 모름입니다");
  if (stats?.lastOutcome === "wrong") reasons.push("마지막 응답이 오답입니다");
  if (recentFailures) reasons.push(`최근 ${recent.length}회 중 ${recentFailures}회 실패`);
  if (attempts) reasons.push(`이 유형 ${stats?.correct ?? 0}/${attempts} 정답`);
  if (slow) reasons.push("이 유형의 평소 속도보다 느린 정답");
  if (evidence?.lastHintUsed) reasons.push("마지막 정답에 힌트 사용");
  if (cooldown < 1) reasons.push("최근 출제되어 반복을 잠시 줄입니다");
  if (options.legacyWrong) reasons.push("오답 목록에 등록된 표현입니다");
  if (evidence?.lapses) reasons.push(`MASTER 이후 기억 실패 ${evidence.lapses}회`);
  if (status === "MASTERED" && elapsedDays >= stabilityDays) reasons.push("시간이 지나 기억 재검증 예정");
  if (evidence?.spacedSuccesses) reasons.push(`시간 간격을 둔 성공 ${evidence.spacedSuccesses}회`);
  if (due) reasons.unshift("복습 예정 시점에 도달했습니다");
  if (confusionCount) reasons.push("이 유형에서 헷갈린 선택지가 기록되었습니다");
  return { score, level: score >= ADAPTIVE_POLICY.veryHighNeed ? "매우 높음" : score >= ADAPTIVE_POLICY.highNeed ? "높음" : score >= 1 ? "보통" : "낮음", reasons, stabilityDays, elapsedDays };
}
