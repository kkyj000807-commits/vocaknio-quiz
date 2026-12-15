import { bookNeedsEditorialReview } from '@/lib/book-edition';
import { getActiveBookEdition } from '@/lib/integrated-wordbook';
import { getContextSynonymSenses, hasSenseQuestionMapping } from '@/lib/sense-questions';
import { getStudyVocab, type VocabItem } from '@/lib/vocab';
import { wrongReviewExample } from '@/lib/wrong-review-example';

// Display-only editorial matches, not new synonym or grading relationships.
// A matching row alone is insufficient: e.g. conflate's broader book gloss
// does not specify the question's mistaken identification of two measures.
const reviewedPairs = new Map<string, [string, string]>([
  ['study-00099', ['ctx-nov30-reading-hypothesize-v1', '그 생각을 검증할 계획이다']],
  ['study-00409', ['ctx-v101-misconstrue-v1', '도표를 여러 가지로 해석할 수 있었다']],
  ['study-00164', ['ctx-nov30-wave2-unassuming-v1', '그녀는 수습생들이 기여한 것부터 이야기했다']],
  ['study-00199', ['ctx-dec01-expansion-reinvigorate-v1', '참석자 수가 줄어든 뒤에']],
  ['study-00470', ['ctx-dec01-expansion-disaffected-v1', '그들의 불만을 3년째 무시했다']],
  ['study-02156', ['ctx-exam-style-sycophancy-v1', '그녀가 그때그때 선호하는 정책이면 무엇이든 칭찬했다']],
  ['study-02709', ['ctx-nov30-precision-unbridled-v1', '건설업자들에게는 새로 지을 주택 수에 제한이 없었다']],
  ['study-02075', ['ctx-nov30-reading-reportedly-v1', '우리 보도국은 아직 그 발표를 확인하지 못했다']],
  ['study-02072', ['ctx-dec01-expansion-prerogative-v1', '그들 스스로는 그 날짜를 정할 수 없다']],
  ['study-02191', ['ctx-dec01-expansion-unavailing-v1', '조항 하나도 바꾸지 못했다']],
  ['study-02355', ['ctx-dec01-expansion-retaliatory-v1', '이웃 도시가 브룩필드의 트럭을 막은 뒤']],
  ['study-01840', ['ctx-dec01-short-tardy-v1', '정오가 지나 도착하다']],
  ['study-03263', ['ctx-nov30-erroneous-v1', '한 달 치 매출을 통째로 빠뜨렸다']],
  ['study-03283', ['ctx-dec01-expansion-guileful-v1', '작은 글씨 속에 큰 잔금을 숨기면서']],
  ['study-03492', ['ctx-dec01-expansion-inflict-v1', '상점들에 추가 손실을']],
  ['study-03630', ['ctx-dec01-expansion-uncivil-v1', '발언자들이 서로를 모욕하기 시작했다']],
  ['study-03341', ['ctx-dec01-short-apprehensible-v1', '간단한 비유 하나']],
  ['study-04474', ['ctx-exam-style-edifying-v1', '그들에게 전제를 검증하는 방법을 가르쳤다']],
  ['study-04712', ['ctx-exam-style-captious-v1', '그러면서도 연구의 핵심 인과 주장은 검토하지 않은 채']],
  ['study-04486', ['ctx-exam-style-inconspicuous-v1', '그것은 여전히 훤히 보이는 곳에 있었다']],
  ['study-04796', ['ctx-exam-style-incremental-v1', '해마다 몇 가구씩 더 자격을 얻었다']],
  ['study-04268', ['ctx-20261129-seemingly-v1', '하지만 원자료는 상당한 차이를 드러냈다']],
  ['study-04309', ['ctx-nov30-wave2-duly-v1', '필수 안전 심사 두 건을 모두 거친 뒤']],
  ['study-04638', ['ctx-nov30-precision-sceptic-v1', '독립된 실험실이 그 기기의 결과를 재현할 수 있는지']],
  ['study-04436', ['ctx-dec01-expansion-comply-v1', '반대하는 회사들조차']],
  ['study-04416', ['ctx-dec01-expansion-reminisce-v1', '그들이 학창 시절에 무대에 올렸던 연극들']],
  ['study-04566', ['ctx-dec01-short-justifiable-v1', '검사관들이 느슨해진 천장 패널을 발견했다']],
  ['study-06490', ['ctx-v501-ubiquitous-v1', '메뉴판, 주차 요금기, 박물관 안내판']],
  ['study-05647', ['ctx-20261129-downside-v1', '저녁 근무의 급격한 증가']],
  ['study-05403', ['ctx-dec01-expansion-brainchild-v1', '시가 자금 지원에 동의하기 전에 그 계획을 설계했다']],
  ['study-07402', ['ctx-v502-allocate-v1', '어느 팀들이 교통비 지원을 받는지']],
  ['study-06795', ['ctx-dec01-expansion-collude-v1', '밀봉 입찰 전에 서로의 입찰가를 교환하면서']],
  ['study-06797', ['ctx-dec01-expansion-evenhanded-v1', '양쪽 모두에게 각자의 주장을 문서로 뒷받침하라고 요청했다']],
  ['study-06788', ['ctx-dec01-expansion-mulish-v1', '독립적인 검사 세 건에서 계기가 고장 났음이 드러났다']],
  ['study-09413', ['ctx-v601-preventable-v1', '운전자가 제때 멈출 수 있게 해 주었을 것이다']],
  ['study-08261', ['ctx-nov30-wave2-amortize-v1', '매달 내는 돈이 남아 있는 원금을 줄여 나갈 것이었다']],
  ['study-08525', ['ctx-dec01-expansion-conflagration-v1', '목조 주택이 있는 세 블록에 걸쳐 번지면서']],
  ['study-09086', ['ctx-dec01-expansion-libretto-v1', '악보의 음표 하나도 바꾸지 않고']],
  ['study-09074', ['ctx-dec01-short-landlocked-v1', '이웃 나라의 항구를 통해']],
  ['study-08287', ['ctx-dec01-short-appellate-v1', '1심 법원의 판결을 검토했다']],
  ['study-11083', ['ctx-appendix-legible-v1', '기록 관리자가 그것을 옮겨 적을 수 있을 만큼']],
  ['study-09952', ['ctx-gap-alliteration-v1', '가까이 놓인 네 단어가 같은 /b/ 소리로 시작한다']],
  ['study-10133', ['ctx-dec01-expansion-bifurcated-v1', '한 위원회는 절차상 오류를 다루고, 별도 위원회는 사실관계에 관한 다툼을 검토한다']],
  ['study-10152', ['ctx-dec01-expansion-bloviate-v1', '그러지 말고 청취자의 질문에 두 문장으로 답하라고']],
  ['study-10395', ['ctx-dec01-short-croon-v1', '아기만 들을 수 있을 만큼 나지막하게']],
  ['study-10067', ['ctx-dec01-short-atypically-v1', '보통 우리에게 가장 한산한 날']],
  ['study-16747', ['ctx-exam-style-tooth-and-nail-v1', '이의를 제기하고 법적 대응에 쓸 자금을 모으면서']],
  ['study-15691', ['ctx-exam-style-hash-out-v1', '양측이 서명할 수 있을 때까지 조항을 한 줄씩 검토하면서']],
  ['study-15800', ['ctx-exam-style-in-arrears-v1', '두 번의 임대료 납부 기한이 지나 있었다']],
  ['study-15755', ['ctx-exam-style-hold-sway-v1', '어떤 지원서가 최종 후보에 오르는지에 영향을 주며']],
  ['study-16519', ['ctx-20261129-slip-up-v1', '두 라벨은 숫자 한 자리만 다르다']],
  ['study-15371', ['ctx-20261129-curry-favor-v1', '그가 사석에서 비현실적이라고 평했던']],
  ['study-16646', ['ctx-20261129-take-office-v1', '그때까지는 퇴임을 앞둔 현 시장만 서명할 수 있다']],
  ['study-14887', ['ctx-gap-all-told-v1', '서로 다른 진료소 기록 세 건을 대조한 뒤']],
  ['study-15366', ['ctx-gap-crocodile-tears-v1', '그녀는 속상한 척만 했었다']],
  ['study-14968', ['ctx-nov30-wave2-bargaining-chip-v1', '임차인이 비용을 나눠 내는 데 동의하는 경우에만']],
  ['study-16256', ['ctx-nov30-precision-pare-down-v1', '모든 근거는 남기면서 중복된 요약을 하나씩 잘라 내며']],
  ['study-15477', ['ctx-dec01-expansion-even-so-v1', '큐레이터는 그것이 어디서 채집됐는지 확인할 수 있었다']],
  ['study-15403', ['ctx-dec01-expansion-deliver-the-goods-v1', '대기 시간이 그 팀이 약속한 만큼 줄었다']],
  ['study-15871', ['ctx-dec01-expansion-in-theory-v1', '역을 가로지를 시간이 겨우 1분밖에 남지 않는다']],
  ['study-15113', ['ctx-dec01-expansion-beat-around-the-bush-v1', '아무의 이름도 대지 않은 채 사무실의 내력을 이야기하며']],
  ['study-15719', ['ctx-dec01-short-have-to-do-with-v1', '빠진 서명들']],
]);

/** Only called after revealing the meaning and opening this wordbook card. */
export function getWordbookContextDrill(item: VocabItem) {
  const entry = item.book;
  if (!entry || entry.historical || item.localBook || item.referenceOnly) return;
  const expected = reviewedPairs.get(entry.id);
  if (!expected) return;
  const edition = getActiveBookEdition();
  if (edition?.edition !== '1.7.4' || edition.marker !== 'FINETUNE_PUBLIC_STUDY_CONTENT' ||
      edition.datasetSha256 !== '7edd91a704b8e68d853c770cf6cc5e078e4f36f0a9f60b6480b03130f98ba9eb' ||
      edition.entries[entry.order - 1] !== entry || bookNeedsEditorialReview(entry) ||
      !entry.display || entry.display.examples.length || wrongReviewExample(item, entry) ||
      entry.word !== item.w || entry.display.meaning_display !== item.k ||
      (entry.pronunciation?.ipa ?? '') !== item.p || hasSenseQuestionMapping(item.id)) return;
  // Idioms may have no appIds: require the exact active projection, not a
  // lookup by spelling, placement, alias, or a historical/local study ID.
  const [sense, other] = getContextSynonymSenses(item);
  if (other || !sense?.contextBinding || sense.id !== expected[0] || !sense.contextEn.includes(sense.evidence)) return;
  if (entry.appIds.length ? !entry.appIds.includes(item.id) : entry.section !== '숙어') return;
  const source = getStudyVocab().find(row => row.book === entry);
  if (!source || source.id !== item.id || source.num !== item.num || source.localBook ||
      source.group !== item.group || source.conceptId !== item.conceptId) return;
  const correct = sense.choices.find(choice => choice.id === sense.correctId);
  return correct ? { sense, correct, clueKo: expected[1] } : undefined;
}
