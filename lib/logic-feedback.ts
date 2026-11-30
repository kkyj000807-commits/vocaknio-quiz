import type { AdaptiveHistory } from "@/lib/adaptive-quiz";
import {
  validLogicErrorType,
  validLogicMutation,
  type LearningAnswerEvent,
  type LogicErrorType,
  type LogicMutationType,
} from "@/lib/learning-analytics";
import { SENTENCE_COMPLETION_QUESTIONS, isSentenceCompletionEligible, sentenceCompletionKey, type SentenceCompletionQuestion } from "@/lib/sentence-completion";
import { VOCAB_BY_ID } from "@/lib/vocab";

export const LOGIC_FEEDBACK_POLICY = Object.freeze({
  // Recent practice should steer the next session without turning an old or
  // endlessly repeated mistake into a permanent learner label.
  windowDays: 30,
  eventLimit: 120,
  minimumPatternQuestions: 2,
  maximumMultiplier: 3,
  seenContextBoostShare: 0.35,
});

export type LogicPatternType = Exclude<LogicErrorType, "supported"> | LogicMutationType;
export type LogicPatternStatus = "observe" | "candidate" | "recovering" | "clear";

const guidance: Record<LogicPatternType, { label: string; correctionKo: string; actionKo: string }> = {
  sequence: { label: "순서·시간 관계", correctionKo: "먼저·나중과 완료 여부를 보존합니다. 순서가 바뀌면 같은 설명이 아닐 수 있습니다.", actionKo: "본문의 사건 순서를 먼저 적고 선택지의 순서와 대조하세요." },
  scope: { label: "범위·수량 변경", correctionKo: "일부·전체·오직의 적용 범위를 유지합니다. 상위 범주 소속만으로 하위 유형을 확정하지 않습니다.", actionKo: "수량어와 그 대상에 표시한 뒤, 선택지가 범위를 넓히거나 좁히는지 확인하세요." },
  degree: { label: "정도·강도 변경", correctionKo: "기준 미달·같음·초과를 구분하고, 변화의 방향만으로 변화량을 단정하지 않습니다.", actionKo: "기준점과 비교 표현을 짚고 경계값에서도 선택지가 성립하는지 확인하세요." },
  polarity: { label: "긍정·부정 방향", correctionKo: "부정이 걸린 범위를 유지합니다. A가 아님만으로 문맥상 반대 B를 단정하지 않습니다.", actionKo: "무엇을 부정했는지 표시하고, 중간 상태나 예외가 가능한지 확인하세요." },
  modality: { label: "가능·확실 혼동", correctionKo: "가능·추정·필수·확실을 구분합니다. 가능성을 보장으로, 미확인을 거짓으로 바꾸지 않습니다.", actionKo: "may·must·only 같은 한정 표현을 찾아 선택지의 확실성 수준과 맞추세요." },
  causality: { label: "인과관계 추가·역전", correctionKo: "선후·관련·촉진과 원인 확정을 구분합니다. 원인과 결과의 방향을 보존합니다.", actionKo: "원인을 실제로 확정한 근거가 있는지, 선택지가 결과에서 원인을 거꾸로 단정하는지 확인하세요." },
  relation: { label: "관계·주체·객체 변경", correctionKo: "누가 누구에게 무엇을 하는지, 포함·조건 관계가 어느 방향인지 보존합니다.", actionKo: "주체 → 관계 → 대상과 조건을 한 줄로 줄인 뒤 선택지와 대조하세요." },
  unsupported: { label: "근거 없는 정보 추가", correctionKo: "그럴듯한 설명과 본문이 지지하는 설명을 구분합니다. 재진술에 새로운 사실을 보태지 않습니다.", actionKo: "선택지의 각 주장에 대응하는 본문 근거를 찾고, 추가된 주장부터 점검하세요." },
  sense: { label: "문맥의 뜻 혼동", correctionKo: "철자가 같은 단어의 다른 뜻과, 비슷하지만 이 문맥에 맞지 않는 뜻을 구분합니다.", actionKo: "단어의 앞뒤 구문·대상·목적을 확인한 뒤 그 뜻으로 문장을 다시 읽으세요." },
  frequency: { label: "빈도 표현 바꾸기", correctionKo: "‘자주’는 ‘항상’이 아닙니다. 사건이 일어나는 횟수·빈도를 원문대로 유지합니다.", actionKo: "often·sometimes·always를 찾고, 같은 조건과 시점에서 비교하세요." },
  category: { label: "대상·범주 바꾸기", correctionKo: "한 사례나 일부 유형의 특징을 다른 집단이나 전체에 그대로 옮기지 않습니다.", actionKo: "본문이 실제로 말한 집단이나 사례에 밑줄을 긋고 선지의 대상과 대조하세요." },
  roles: { label: "주체·대상 뒤바꾸기", correctionKo: "행위자, 영향을 받는 대상 및 관계의 방향을 따로 확인합니다.", actionKo: "수동태를 읽을 때도 누가 → 무엇을 → 누구에게 했는지 먼저 적으세요." },
  attribution: { label: "통념·필자 입장 뒤섞기", correctionKo: "소개하거나 인용한 입장이 곧 필자의 입장은 아닙니다.", actionKo: "각 주장 옆에 ‘누가 말했나’를 표시하고, 필자가 수용한 부분과 반박한 부분을 나누세요." },
  ellipsis: { label: "생략 성분 잘못 연결", correctionKo: "앞에 실제로 나온 성분만 복원합니다. 문장에 없는 행위자나 인과를 보태지 않습니다.", actionKo: "나란한 구·절을 나누고 비어 있는 자리에 회복 가능한 말만 넣어 다시 읽으세요." },
};

export interface LogicPatternFeedback {
  errorType: LogicPatternType;
  label: string;
  correctionKo: string;
  actionKo: string;
  /** Distinct questions with this distractor, using their latest valid choice. */
  opportunities: number;
  /** Latest choices of this distractor; not all wrong answers. */
  mistakes: number;
  /** Percentage selecting this trap among its distinct-question opportunities. */
  rate: number | null;
  /** Actual choices of this trap in the bounded event window, including repeats. */
  selectionCount: number;
  distinctQuestions: number;
  /** Questions on which this trap was chosen at least once in the window. */
  distinctErrorQuestions: number;
  /** Latest independent answer is correct after an earlier choice of this trap. */
  recoveredQuestions: number;
  status: LogicPatternStatus;
  lastObservedAt: number | null;
  /** Historical error questions, suitable for inspecting the supporting record. */
  questionKeys: string[];
  latestChoices: { key: string; word: string; selected: string | null; at: number; outcome: "correct" | "this-trap" | "other-trap" }[];
  transferAttempts: number;
  transferCorrect: number;
}

export interface LogicQuestionRecommendation {
  multiplier: number;
  unseen: boolean;
  reasons: string[];
  patterns: LogicPatternType[];
}

type ValidObservation = { event: LearningAnswerEvent; question: SentenceCompletionQuestion; type: LogicPatternType | "supported"; selected: string | null };
const choicePattern = (choice: SentenceCompletionQuestion["choices"][number]) => choice.mutation?.kind ?? choice.errorType;

/**
 * Deterministic, read-only feedback over the existing event log. Each question
 * contributes once to each available trap's denominator, using its latest
 * independent annotated answer. Repeated attempts remain visible as counts,
 * but cannot supply the distinct-question evidence for a recurring pattern.
 * Multipliers are scheduling heuristics, never habit diagnoses or score gains.
 */
export function buildLogicFeedback(
  history: AdaptiveHistory,
  questions: readonly SentenceCompletionQuestion[] = SENTENCE_COMPLETION_QUESTIONS,
  now: number = Date.now(),
) {
  const effectiveNow = Number.isFinite(now) && now >= 0 ? now : 0;
  const windowStart = Math.max(0, effectiveNow - LOGIC_FEEDBACK_POLICY.windowDays * 86400000);
  // Use the same editorial hold/source gate as question selection. A held
  // question cannot generate current feedback or receive a practice boost.
  const byKey = new Map(questions.filter(isSentenceCompletionEligible).map(question => [sentenceCompletionKey(question), question]));
  const observations: ValidObservation[] = [];
  for (const event of history.events ?? []) {
    const question = byKey.get(event.targetKey);
    const type = validLogicErrorType(event.logicErrorType, event.mode, event.outcome);
    if (!question || !type || event.hintUsed || !event.id ||
        !Number.isFinite(event.answeredAt) || event.answeredAt < windowStart || event.answeredAt > effectiveNow ||
        event.sourceId !== question.itemId) continue;
    const source = VOCAB_BY_ID.get(question.itemId);
    if (source && event.itemNum !== source.num) continue;
    if (!question.choices.some(choice => choice.errorType === type &&
        (type === "supported" ? choice.id === question.correctChoiceId : choice.id !== question.correctChoiceId))) continue;
    const selected = question.choices.find(choice => choice.id === event.logicChoiceId && choice.errorType === type);
    if (event.logicChoiceId && !selected) continue;
    // A legacy classification may keep its existing broad label. Never derive
    // a new precise mutation from today's catalog or from the answer grade.
    const detail = selected?.mutation?.kind === event.logicMutation ? validLogicMutation(event.logicMutation, type) : undefined;
    observations.push({ event, question, type: detail ?? type, selected: selected?.text ?? null });
  }
  observations.sort((a, b) => a.event.answeredAt - b.event.answeredAt || a.event.id.localeCompare(b.event.id));
  // Duplicate imported/replayed event IDs do not become extra observations.
  const uniqueEvents = new Map(observations.map(observation => [observation.event.id, observation]));
  const recent = [...uniqueEvents.values()]
    .sort((a, b) => a.event.answeredAt - b.event.answeredAt || a.event.id.localeCompare(b.event.id))
    .slice(-LOGIC_FEEDBACK_POLICY.eventLimit);
  const latestByQuestion = new Map(recent.map(observation => [observation.event.targetKey, observation]));
  const latest = [...latestByQuestion.values()];
  const patterns: LogicPatternFeedback[] = [];
  const transfer = new Map<LogicPatternType, { attempts: number; correct: number }>();
  const preceding = new Map<string, ValidObservation>();
  for (const observation of recent) {
    const { event, question, type } = observation;
    const allocatedAt = event.logicContextAllocatedAt;
    if (event.logicFreshContext && observation.selected !== null && !preceding.has(event.targetKey) &&
        typeof allocatedAt === "number" && Number.isSafeInteger(allocatedAt) && allocatedAt > 0 && allocatedAt <= event.answeredAt) {
      const available = new Set(question.choices.filter(choice => choice.errorType !== "supported").map(choicePattern));
      // A later answer in an already allocated batch is not a reassessment
      // prompted by the first answer. Also reject earlier allocation in another tab.
      const priorActive = new Map<string, ValidObservation>();
      for (const prior of recent) {
        if (prior.event.answeredAt >= allocatedAt) break;
        if (prior.event.sessionId !== event.sessionId) priorActive.set(prior.event.targetKey, prior);
      }
      const priorTypes = new Set([...priorActive.values()].map(prior => prior.type));
      for (const trap of available) {
        if (trap === "supported" || !priorTypes.has(trap)) continue;
        const result = transfer.get(trap) ?? { attempts: 0, correct: 0 };
        result.attempts++;
        result.correct += Number(type === "supported");
        transfer.set(trap, result);
      }
    }
    preceding.set(event.targetKey, observation);
  }

  for (const errorType of Object.keys(guidance) as LogicPatternType[]) {
    const opportunities = latest.filter(({ question, type }) => type === errorType || question.choices.some(choice =>
      choice.id !== question.correctChoiceId && choicePattern(choice) === errorType));
    if (!opportunities.length) continue;
    const selections = recent.filter(observation => observation.type === errorType);
    const errorKeys = new Set(selections.map(observation => observation.event.targetKey));
    const mistakes = opportunities.filter(observation => observation.type === errorType).length;
    const recoveredQuestions = opportunities.filter(observation => observation.type === "supported" && errorKeys.has(observation.event.targetKey)).length;
    const status: LogicPatternStatus = mistakes >= LOGIC_FEEDBACK_POLICY.minimumPatternQuestions ? "candidate"
      : recoveredQuestions > 0 ? "recovering" : selections.length > 0 ? "observe" : "clear";
    patterns.push({
      errorType, ...guidance[errorType],
      opportunities: opportunities.length, mistakes,
      rate: Math.round(100 * mistakes / opportunities.length),
      selectionCount: selections.length, distinctQuestions: opportunities.length,
      distinctErrorQuestions: errorKeys.size, recoveredQuestions, status,
      lastObservedAt: selections.at(-1)?.event.answeredAt ?? null,
      questionKeys: [...errorKeys].sort(),
      latestChoices: opportunities.map(({ question, event, type, selected }) => ({
        key: event.targetKey, word: VOCAB_BY_ID.get(question.itemId)?.w ?? question.id,
        selected, at: event.answeredAt, outcome: type === "supported" ? "correct" : type === errorType ? "this-trap" : "other-trap",
      })),
      transferAttempts: transfer.get(errorType)?.attempts ?? 0,
      transferCorrect: transfer.get(errorType)?.correct ?? 0,
    });
  }
  patterns.sort((a, b) => b.mistakes - a.mistakes || (b.rate ?? 0) - (a.rate ?? 0) || b.selectionCount - a.selectionCount || a.errorType.localeCompare(b.errorType));

  const multipliers: Record<string, number> = {};
  const recommendations: Record<string, LogicQuestionRecommendation> = {};
  const stats = Object.values(history.stats).filter(row => row.mode === "sentence-completion");
  for (const [key, question] of byKey) {
    const sourceNum = VOCAB_BY_ID.get(question.itemId)?.num;
    // Lifetime statistics survive event eviction. Exposed but unanswered
    // contexts are also not advertised as unseen transfer checks.
    const seenInStats = stats.some(row => (row.attempts > 0 || row.exposures > 0) &&
      (row.evidence?.targetKey === key || row.evidence?.sourceId === question.itemId || (sourceNum !== undefined && row.num === sourceNum)));
    const seenInEvents = (history.events ?? []).some(event => event.mode === "sentence-completion" &&
      (event.targetKey === key || event.sourceId === question.itemId));
    const unseen = !seenInStats && !seenInEvents;
    const related = patterns.filter(pattern => pattern.mistakes > 0 && question.choices.some(choice =>
      choice.id !== question.correctChoiceId && choicePattern(choice) === pattern.errorType));
    const strength = Math.max(0, ...related.map(pattern =>
      (LOGIC_FEEDBACK_POLICY.maximumMultiplier - 1) * pattern.mistakes / pattern.opportunities *
      Math.min(1, pattern.mistakes / LOGIC_FEEDBACK_POLICY.minimumPatternQuestions)));
    const latestAnswer = latestByQuestion.get(key);
    // The existing item-level scheduler already handles this exact item. A
    // pattern bonus targets other contexts, not its immediately repeated answer.
    const boost = latestAnswer ? 0 : strength * (unseen ? 1 : LOGIC_FEEDBACK_POLICY.seenContextBoostShare);
    const multiplier = Math.min(LOGIC_FEEDBACK_POLICY.maximumMultiplier, Math.max(1, Math.round((1 + boost) * 100) / 100));
    const reasons = multiplier > 1 ? [
      `${related.map(pattern => pattern.label).join(" · ")} 함정을 다른 문맥에서 확인합니다.`,
      unseen ? "기존 풀이·노출 기록이 없는 문항입니다." : "이미 본 문항이므로 새 문맥보다 가중치를 낮춥니다.",
    ] : latestAnswer ? [latestAnswer.type === "supported" ? "최근 정답을 반영해 이 문항의 추가 가중치를 줄입니다." : "같은 문항의 오답 복습은 기존 복습 규칙으로 처리합니다."] : [];
    multipliers[key] = multiplier;
    recommendations[key] = { multiplier, unseen, reasons, patterns: multiplier > 1 ? related.map(pattern => pattern.errorType) : [] };
  }
  return {
    patterns, multipliers, recommendations,
    validEventCount: recent.length,
    availableValidEventCount: uniqueEvents.size,
    distinctQuestionCount: latestByQuestion.size,
    practiceCounts: {
      mixed: recent.filter(row => row.event.logicPracticeKind === "mixed").length,
      focused: recent.filter(row => row.event.logicPracticeKind === "focused").length,
      review: recent.filter(row => row.event.logicPracticeKind === "review").length,
      unrecorded: recent.filter(row => !row.event.logicPracticeKind).length,
    },
    windowDays: LOGIC_FEEDBACK_POLICY.windowDays,
    eventLimit: LOGIC_FEEDBACK_POLICY.eventLimit,
    windowStart,
  };
}
