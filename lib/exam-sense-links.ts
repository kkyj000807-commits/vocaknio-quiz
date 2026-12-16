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
type Links = Partial<Record<number, readonly [entryId: string, gloss: string, cue: string]>>;
const reviewed: Links = {
  1: ["study-01517", "불그스레한", "사람의 체격과 얼굴빛을 나눠 읽는다. 얼굴의 붉은 기를 말할 때는 장식이 화려하다는 뜻이 아니다."],
  2: ["study-02421", "투덜거리다", "사람이 못마땅한 일을 두고 불만을 말한다. about 뒤에는 불만의 대상이 온다."],
  4: ["study-15642", "얼버무리고 넘어가다", "불리한 대목을 가볍게 넘겨 눈에 덜 띄게 한다. 그 내용을 정면으로 비난하는 행동과 다르다."],
  5: ["study-06202", "여파", "작은 변화가 연결된 다른 부분까지 차례로 번진다. 첫 변화 자체보다 뒤따르는 영향에 초점을 둔다."],
  6: ["study-07002", "지나치게 감상적인", "감정 표현이 과하다는 평가다. 단지 슬프다는 말보다 감정의 정도가 중요하다."],
  7: ["study-05861", "편협한", "자기 집단 바깥의 생각에 닫힌 태도다. 혼자 있기를 좋아하는 성향과 구별한다."],
  8: ["study-10297", "보상", "이미 받은 지지에 대한 대가라는 맥락이다. 손해를 물어 주는 배상이나 정기 급여가 아니다."],
};

// Exact paper + item, not a lookup by spelling. The cues are original notes
// on the tested expression, not copies of options or a public answer key.
const papers = new Map<number, { form: string; sha: string; links: Links }>([
  [2024, { form: "영어 A형", sha: "5e135adcc33826a23c08a257e239412219af3e22187b540b8a84e91e18cb9e3f", links: {
    1: ["study-06661", "오만", "자신의 판단을 지나치게 믿어 위험을 감수한다. 행동은 대담해 보여도 그 원인은 실력이 아니라 지나친 자신감이다."],
    2: ["study-00546", "눈에 띄는", "부를 남에게 보여 주려는 시도다. 중요한 시도라는 평가보다 남의 눈에 잘 띈다는 점이 핵심이다."],
    3: ["study-00802", "지독한", "비판의 대상은 나이의 흔적을 지운 방식이다. 단지 눈에 띈다는 말이 아니라 잘못의 정도가 심하다는 평가다."],
    4: ["study-new-9bf58f80e36ca89574c5", "뒷받침하다", "동사와 부사 사이의 대명사가 앞 주장을 받는다. 뒤에 제시한 사례가 그 주장을 무너뜨리는 게 아니라 뒷받침한다."],
    6: ["study-16253", "영합하다", "전치사 뒤에 나오는 감정을 누가 갖는지 보자. 이미 있는 동경심에 맞춰 그 마음을 충족시켜 준다는 뜻이다."],
    8: ["study-00897", "싹트는", "기준은 글을 읽는 지금이 아니라 당시다. 훗날 널리 퍼진 문화도 그때는 막 생겨나던 단계였다."],
  } }],
  [2025, { form: "영어", sha: "d38662a76a694a6bb3d06185930b36de19ce0d2f93da731655e7db0dc7d479f2", links: {
    1: ["study-01458", "독불장군(식의)", "사람을 가리키는 말이 여기서는 창의성을 꾸민다. 남의 말을 안 듣는다는 비난보다 집단의 관행에 얽매이지 않는다는 점을 잡는다."],
    2: ["study-11534", "곧 무너질 것 같은", "건물을 꾸미므로 몸이 약하다는 뜻이 아니다. 단순히 오래됐다는 사실에서 한 걸음 더 나아가 구조가 허술해 불안한 상태다."],
    3: ["study-01954", "신앙심 깊은 척하는", "불의를 외면한 행동과 경건한 말이 어긋난다. 진심으로 경건하다는 칭찬이 아니라 도덕적으로 우월한 척한다는 비판이다."],
    5: ["study-01805", "(밧줄·사슬로) 매다", "사람이 배에 매여 있는 수동 관계다. 줄이 이동 범위를 제한하지만 몸을 전혀 움직일 수 없다는 뜻까지는 아니다."],
    6: ["study-04557", "골라내다", "전치사 from 뒤는 전체 집단, 동사의 목적어는 그중 뽑을 사람이다. 전원에게 순위를 매기거나 우수한 사람을 버리는 일이 아니다."],
    7: ["study-new-e67d5ed8239625608389", "적어두다", "출산 전후에 기록할 내용은 달라져도 기록하는 행위는 같다. 남이 써 놓은 글을 옮겨 적는다는 전제는 없다."],
    8: ["study-00949", "교묘하게 처리하다", "사람을 목적어로 받고 into 뒤에 그 사람이 하게 된 행동이 온다. 협상하는 쪽이 상대를 능숙하게 유도한 것이지 강제로 시킨 것은 아니다."],
  } }],
  [2026, { form: "영어", sha: "1c7dad7a74074a4434d9259dc09ef0748c66e6f6ed63296ef45a887dcbd3bdb7", links: reviewed }],
]);

export function reviewedExamSense(target: ExamLocation, book: BookEdition | null) {
  const paper = papers.get(target.year);
  if (!paper || target.school !== "가천대" || target.kind !== "vocabulary" || target.form !== paper.form ||
      target.sourceSha256 !== paper.sha || !Number.isInteger(target.number) ||
      book?.edition !== "1.7.4" || book.datasetSha256 !== "7edd91a704b8e68d853c770cf6cc5e078e4f36f0a9f60b6480b03130f98ba9eb") return;
  const link = paper.links[target.number];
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
