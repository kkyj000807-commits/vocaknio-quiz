import type { BookEdition } from "@/lib/book-edition";
import { canonicalSenseKey } from "@/lib/canonical-learning";
import type { ExamHistory } from "@/lib/exam-attempts";
import { ADAPTIVE_POLICY, REVIEW_SCHEDULE_POLICY, type LearningAnswerEvent } from "@/lib/learning-analytics";
import { getContextSynonymSenses } from "@/lib/sense-questions";
import { getVocabItem } from "@/lib/vocab";

export type ExamLocation = {
  sourceSha256: string; school: string; year: number; kind: string; form: string; number: number; dueAt?: number | null;
};

// 2026-12-16: manually aligned in the pinned local pack against the official
// key and the exact v1.7.4 meaning. No scan, stem, option or answer key here.
const reviewed: Record<number, [string, string, string]> = {
  1: ["study-01517", "불그스레한", "사람의 체격과 얼굴빛을 나눠 읽는다. 얼굴의 붉은 기를 말할 때는 장식이 화려하다는 뜻이 아니다."],
  2: ["study-02421", "투덜거리다", "사람이 못마땅한 일을 두고 불만을 말한다. about 뒤에는 불만의 대상이 온다."],
  4: ["study-15642", "얼버무리고 넘어가다", "불리한 대목을 가볍게 넘겨 눈에 덜 띄게 한다. 그 내용을 정면으로 비난하는 행동과 다르다."],
  5: ["study-06202", "여파", "작은 변화가 연결된 다른 부분까지 차례로 번진다. 첫 변화 자체보다 뒤따르는 영향에 초점을 둔다."],
  6: ["study-07002", "지나치게 감상적인", "감정 표현이 과하다는 평가다. 단지 슬프다는 말보다 감정의 정도가 중요하다."],
  7: ["study-05861", "편협한", "자기 집단 바깥의 생각에 닫힌 태도다. 혼자 있기를 좋아하는 성향과 구별한다."],
  8: ["study-10297", "보상", "이미 받은 지지에 대한 대가라는 맥락이다. 손해를 물어 주는 배상이나 정기 급여가 아니다."],
};

export function reviewedExamSense(target: ExamLocation, book: BookEdition | null) {
  if (target.school !== "가천대" || target.year !== 2026 || target.kind !== "vocabulary" || target.form !== "영어" ||
      target.sourceSha256 !== "1c7dad7a74074a4434d9259dc09ef0748c66e6f6ed63296ef45a887dcbd3bdb7" ||
      book?.edition !== "1.7.4" || book.datasetSha256 !== "7edd91a704b8e68d853c770cf6cc5e078e4f36f0a9f60b6480b03130f98ba9eb") return;
  const link = reviewed[target.number];
  if (!link) return;
  const [id, sense, cue] = link;
  const entry = book.entries.find(row => row.id === id);
  if (!entry || entry.historical || !entry.display?.meaning_display.includes(sense) ||
      entry.gradingReview?.status === "requires_editorial_policy_review") return;
  return { entry, sense, cue };
}

// Only this specific practice item was reviewed against the same contextual
// sense. A homograph or another exercise with the same spelling is not proof.
export function linkedPractice(id: string) {
  if (id !== "study-15642") return;
  const item = getVocabItem(9121);
  if (item?.id !== "JBKROW009466") return;
  const sense = getContextSynonymSenses(item).find(q =>
    q.id === "ctx-exam-style-gloss-over-v1" && q.senseId === "gloss-over:avoid-unpleasant-detail");
  if (sense) return { item, key: canonicalSenseKey(sense.senseId), itemIds: sense.itemIds };
}

export function examContextEvidence(exams: ExamHistory, events: readonly LearningAnswerEvent[], book: BookEdition | null, now: number) {
  const wrong = exams.items.find(row => row.ref.number === 4 && row.attempts.at(-1)?.outcome === "wrong" &&
    reviewedExamSense(row.ref, book)?.entry.id === "study-15642");
  const last = wrong?.attempts.at(-1);
  if (!last || last.at > now) return;
  const practice = linkedPractice("study-15642");
  if (!practice) return;
  const checks = events.filter(e => e.answeredAt > last.at && e.answeredAt <= now &&
    e.mode === "syn-context" && !e.hintUsed && practice.itemIds.includes(e.sourceId) && e.targetKey === practice.key &&
    (e.outcome === "correct" || e.outcome === "wrong")).sort((a, b) => a.answeredAt - b.answeredAt);
  // Don't re-promote an old weakness simply because its follow-up log expired.
  const complete = events.length < ADAPTIVE_POLICY.recentEventLimit || events.some(e => e.answeredAt <= last.at);
  const recent = now - last.at <= ADAPTIVE_POLICY.initialElapsedDays * 86_400_000;
  return { key: practice.key, total: checks.length, correct: checks.filter(e => e.outcome === "correct").length,
    multiplier: recent && complete && checks.at(-1)?.outcome !== "correct" ? 1 + REVIEW_SCHEDULE_POLICY.confusionBoost : 1 };
}
