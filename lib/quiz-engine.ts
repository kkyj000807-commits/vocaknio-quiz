import {
  RANGES,
  IDIOM_QUIZ_RANGES,
  VOCAB,
  VOCAB_BY_ID,
  getRangeItems,
  getStudyVocab,
  VOCAB_WITH_SYNONYMS,
  getRelatedWords,
  getSynonymDetails,
  getSynonymDetail,
  getVocabHeadwordRows,
  getVocabItem,
  isAcceptedSynonym,
  isContextSynonymMode,
  meaningsOverlap,
  normalizeMeaning,
  normalizeWord,
  shuffle,
  type QuizMode,
  type SynonymDetail,
  type VocabItem,
} from "@/lib/vocab";
import { contextTargetSpan, getContextSynonymSenses, getProductionSenseQuestions, hasSenseQuestionMapping, isCurrentSenseQuestion, senseMatchesItem, type SenseQuestion } from "@/lib/sense-questions";
import { getActiveRecallSenses, isCurrentActiveRecallSense, activeRecallMatchesItem, type ActiveRecallSense } from "@/lib/active-recall";
import {
  getDefinitionQuizDistractors,
  getDefinitionQuizEntry,
  getDefinitionAnswerRelations,
  getDefinitionRelationMeanings,
  isCurrentDefinitionQuizEntry,
  type DefinitionQuizEntry,
} from "@/lib/definition-quiz";
import {
  canonicalSenseKey,
  getItemLearningTargets,
  getLearningTargetKey,
  itemIsFullyMastered,
  getQuestionLearningTargetKey,
} from "@/lib/canonical-learning";
import { getSentenceCompletion, isCurrentSentenceCompletion, isLogicSkill, isPassageRelation, sentenceCompletionKey, type LogicSkill, type PassageRelation, type SentenceCompletionQuestion } from "@/lib/sentence-completion";
import { printedQuizPool } from "@/lib/quiz-book-reference";
import { rangeOptions } from "@/lib/quiz-ranges";
import { getIdiomBookPlacement } from "@/lib/idiom-book-order";

export type ChoiceLang = "korean" | "english";
export type QuizAnswerKind = "synonym" | "meaning" | "target" | "self" | "completion";

export interface QuizChoice {
  id: string;
  value: string;
  label: string;
  word: string;
  meaning: string;
  isCorrect: boolean;
}

export interface QuizQuestion {
  id: string;
  item: VocabItem;
  mode: QuizMode;
  answerKind: QuizAnswerKind;
  choices: QuizChoice[];
  correct: string;
  acceptedAnswers: string[];
  /** Present only for independently cross-checked, contextualized questions. */
  sense?: SenseQuestion;
  /** English definition/context → target-word recall, bound to one reviewed sense. */
  recall?: ActiveRecallSense;
  recallPromptId?: string;
  /** OEWN exact single-sense definition → target-word recall. */
  definitionRecall?: DefinitionQuizEntry;
  /** OEWN same-synset English → English synonym recall. */
  synonymRecall?: DefinitionQuizEntry;
  sentenceCompletion?: SentenceCompletionQuestion;
}

// Only the visible gloss changes; the English value, grading key and stored choices do not.
export function choiceGloss(question: Pick<QuizQuestion, "mode" | "answerKind">, choice: QuizChoice, answered: boolean): string {
  if (!choice.meaning || choice.meaning === choice.label) return "";
  if (answered) return choice.meaning;
  if ((question.mode !== "syn-kor-choice" && question.mode !== "syn-context-basic") || question.answerKind !== "synonym") return "";
  const gloss = choice.meaning.replace(/^같은 sense의 핵심 뜻\s*·\s*/u, "").trim();
  return /[가-힣]/u.test(gloss) && !/검수 대기/u.test(gloss) ? gloss : "";
}

export interface BuildQuizOptions {
  mode: QuizMode;
  rangeStart?: number;
  rangeEnd?: number;
  rangeId?: string;
  count: number;
  choiceLang?: ChoiceLang;
  masteredNums?: number[];
  masteredTargetKeys?: string[];
  itemNums?: number[];
  /** Explicit statistics review keeps the selected sense, not only its spelling. */
  learningTargetKeys?: string[];
  /** Focused logic practice uses the existing question/storage path. */
  logicSkill?: LogicSkill;
  logicRelation?: PassageRelation;
  /**
   * 동의어 데이터가 없는 항목을 검증된 한국어 뜻 4지선다로 전환합니다.
   * 기본값은 false라서 기존 직접 호출의 동작은 그대로 유지됩니다.
   */
  allowMeaningFallback?: boolean;
  /** 적응형 엔진이 정한 항목 순서를 셔플하지 않고 그대로 사용합니다. */
  preserveItemOrder?: boolean;
}

interface SynonymOption extends SynonymDetail {
  key: string;
}

let synonymOptions: SynonymOption[] | undefined;
// These rows are the regression fixtures that originally exposed a confirmed
// wrong-sense or wrong-part-of-speech synonym.  Their legacy synonym links were
// deliberately removed by the v1 semantic guard.  Do not silently reintroduce
// a different OEWN sense merely because the same headword has a safe synset.
const SYNONYM_EXPANSION_BLOCKED_ITEM_IDS = new Set([
  "JBKROW000203", // appropriate · 착복하다
  "JBKROW001045", // benign · 양성의
  "JBKROW009645", // smolder · 감정이 맺히다/그을다
  "JBKROW001820", // explicit · 노골적인
  "JBKROW000388", // envoy · 특사
  "JBKROW001919", // effeminate · 여성적인
  "JBKROW027217", // refrain · 후렴구
]);
function getSynonymOptions(): SynonymOption[] {
  if (synonymOptions) return synonymOptions;
  // Restoring or grading an existing question does not need the distractor pool.
  const options = new Map<string, SynonymOption>();
  const seen = new Set<string>();
  for (const item of VOCAB_WITH_SYNONYMS) {
    for (const synonym of item.s) {
      const pair = item.conceptId + "\u0000" + normalizeWord(synonym);
      if (seen.has(pair)) continue;
      seen.add(pair);
      const detail = getSynonymDetail(item, synonym);
      if (!detail) continue;
      const key = `${normalizeWord(detail.word)}\u0000${normalizeMeaning(detail.meaning)}`;
      if (!options.has(key)) options.set(key, { ...detail, key });
    }
  }
  synonymOptions = [...options.values()];
  return synonymOptions;
}

function pickUnique<T>(
  pool: readonly T[],
  count: number,
  keyOf: (item: T) => string,
  canUse: (item: T) => boolean,
): T[] {
  const selected: T[] = [];
  const used = new Set<string>();
  if (pool.length === 0) return selected;

  const start = Math.floor(Math.random() * pool.length);
  for (
    let offset = 0;
    offset < pool.length && selected.length < count;
    offset += 1
  ) {
    const candidate = pool[(start + offset) % pool.length];
    const key = keyOf(candidate);
    if (used.has(key) || !canUse(candidate)) continue;
    used.add(key);
    selected.push(candidate);
  }
  return selected;
}

function synonymChoice(
  detail: SynonymDetail,
  isCorrect: boolean,
  includeMeaning: boolean,
  index: number,
): QuizChoice {
  return {
    id: `${normalizeWord(detail.word)}-${index}`,
    value: detail.word,
    label: includeMeaning ? `${detail.word} (${detail.meaning})` : detail.word,
    word: detail.word,
    meaning: detail.meaning,
    isCorrect,
  };
}

function buildSynonymChoices(
  item: VocabItem,
  includeMeaning: boolean,
): QuizChoice[] | null {
  const correctDetails = getSynonymDetails(item);
  if (correctDetails.length === 0) return null;

  const correct =
    correctDetails[Math.floor(Math.random() * correctDetails.length)];
  const related = getRelatedWords(item);
  const targetMeanings = [
    item.k,
    item.conceptLabel,
    ...correctDetails.map((detail) => detail.meaning),
  ].filter(Boolean);
  const distractors = pickUnique(
    getSynonymOptions(),
    3,
    (option) => normalizeWord(option.word),
    (option) => {
      const word = normalizeWord(option.word);
      if (related.has(word) || isAcceptedSynonym(item, option.word))
        return false;
      const occurrences = getVocabHeadwordRows(option.word);
      if (!occurrences.length || (item.conceptId && option.conceptId === item.conceptId)) return false;
      // A different gloss in the selected row isn't enough: another known
      // sense or a reverse synonym link can still make the option correct.
      return !occurrences.some(row =>
        (!!row.conceptId && row.conceptId === item.conceptId) ||
        row.s.some(alias => related.has(normalizeWord(alias))) ||
        targetMeanings.some(meaning => meaningsOverlap(meaning, row.k))) &&
        !targetMeanings.some(meaning => meaningsOverlap(meaning, option.meaning));
    },
  );
  if (distractors.length !== 3) return null;

  return shuffle([
    synonymChoice(correct, true, includeMeaning, 0),
    ...distractors.map((detail, index) =>
      synonymChoice(detail, false, includeMeaning, index + 1),
    ),
  ]);
}

function buildMeaningChoices(item: VocabItem): QuizChoice[] | null {
  const related = getRelatedWords(item);
  const usedMeanings = new Set([normalizeMeaning(item.k)]);
  const distractors = pickUnique(
    VOCAB,
    3,
    (candidate) => normalizeMeaning(candidate.k),
    (candidate) => {
      const normalizedMeaning = normalizeMeaning(candidate.k);
      if (!normalizedMeaning || usedMeanings.has(normalizedMeaning))
        return false;
      if (related.has(normalizeWord(candidate.w))) return false;
      if (candidate.conceptId && candidate.conceptId === item.conceptId)
        return false;
      if (getVocabHeadwordRows(candidate.w).some(row =>
        (!!row.conceptId && row.conceptId === item.conceptId) ||
        row.s.some(alias => related.has(normalizeWord(alias))) ||
        meaningsOverlap(item.k, row.k))) return false;
      usedMeanings.add(normalizedMeaning);
      return true;
    },
  );
  if (distractors.length !== 3) return null;

  return shuffle([
    {
      id: `meaning-${item.num}`,
      value: item.k,
      label: item.k,
      word: item.w,
      meaning: item.k,
      isCorrect: true,
    },
    ...distractors.map((candidate) => ({
      id: `meaning-${candidate.num}`,
      value: candidate.k,
      label: candidate.k,
      word: candidate.w,
      meaning: candidate.k,
      isCorrect: false,
    })),
  ]);
}

function buildReviewedDefinitionQuestion(
  item: VocabItem,
  recall: ActiveRecallSense,
): QuizQuestion | null {
  const prompt = recall.prompts.find((candidate) => candidate.kind === "definition-recall");
  if (!prompt) return null;
  const choices = shuffle([
    {
      id: `${recall.id}:target`,
      value: item.w,
      label: item.w,
      word: item.w,
      meaning: recall.koreanMeaning,
      isCorrect: true,
    },
    ...recall.distractors.map((distractor, index) => ({
      id: `${recall.id}:distractor:${index}`,
      value: distractor.word,
      label: distractor.word,
      word: distractor.word,
      meaning: `${recall.antonyms.some((value) => normalizeWord(value) === normalizeWord(distractor.word)) ? "반대축" : "비교선지"} · ${distractor.meaningKo}`,
      isCorrect: false,
    })),
  ]);
  const question: QuizQuestion = {
    id: `${item.id}-definition-choice-${recall.id}-${prompt.id}`,
    item,
    mode: "definition-choice",
    answerKind: "target",
    choices,
    correct: item.w,
    acceptedAnswers: [item.w],
    recall,
    recallPromptId: prompt.id,
  };
  return validateQuestion(question) ? question : null;
}

function buildOewnDefinitionQuestion(item: VocabItem): QuizQuestion | null {
  const definitionRecall = getDefinitionQuizEntry(item.id);
  if (!definitionRecall) return null;
  const distractors = getDefinitionQuizDistractors(definitionRecall, 3);
  if (distractors.length !== 3) return null;
  const choices = shuffle([
    {
      id: `${definitionRecall.senseId}:target`,
      value: item.w,
      label: item.w,
      word: item.w,
      meaning: item.k_short,
      isCorrect: true,
    },
    ...distractors.map((distractor, index) => {
      const distractorItem = VOCAB_BY_ID.get(distractor.itemId);
      return {
        id: `${definitionRecall.senseId}:distractor:${index}`,
        value: distractor.headword,
        label: distractor.headword,
        word: distractor.headword,
        meaning: `${distractor.relation === "antonym" ? "반대축" : "비교선지"} · ${distractorItem?.k_short ?? "뜻 확인"}`,
        isCorrect: false,
      };
    }),
  ]);
  const question: QuizQuestion = {
    id: `${item.id}-definition-choice-${definitionRecall.senseId}`,
    item,
    mode: "definition-choice",
    answerKind: "target",
    choices,
    correct: item.w,
    acceptedAnswers: [item.w],
    definitionRecall,
  };
  return validateQuestion(question) ? question : null;
}

function buildOewnSynonymQuestion(
  item: VocabItem,
  mode: "syn-choice" | "syn-kor-choice",
): QuizQuestion | null {
  if (SYNONYM_EXPANSION_BLOCKED_ITEM_IDS.has(item.id)) return null;
  const synonymRecall = getDefinitionQuizEntry(item.id);
  if (!synonymRecall) return null;
  const exactSynonyms = getDefinitionAnswerRelations(synonymRecall).synonyms;
  if (exactSynonyms.length === 0) return null;
  const correctWord = exactSynonyms[Math.floor(Math.random() * exactSynonyms.length)];
  const relationMeanings = new Map(
    getDefinitionRelationMeanings(synonymRecall, item.k_short)
      .map((relation) => [normalizeWord(relation.word), relation.meaning]),
  );
  const reviewedMeanings = new Map(
    getSynonymDetails(item)
      .map((relation) => [normalizeWord(relation.word), relation.meaning]),
  );
  const distractors = getDefinitionQuizDistractors(synonymRecall, 3);
  if (distractors.length !== 3) return null;
  const choices = shuffle([
    {
      id: `${synonymRecall.senseId}:synonym:${normalizeWord(correctWord)}`,
      value: correctWord,
      label: correctWord,
      word: correctWord,
      meaning: reviewedMeanings.get(normalizeWord(correctWord)) ??
        relationMeanings.get(normalizeWord(correctWord)) ??
        `같은 sense의 핵심 뜻 · ${item.k_short}`,
      isCorrect: true,
    },
    ...distractors.map((distractor, index) => ({
      id: `${synonymRecall.senseId}:distractor:${index}`,
      value: distractor.headword,
      label: distractor.headword,
      word: distractor.headword,
      meaning: VOCAB_BY_ID.get(distractor.itemId)?.k_short ?? "한국어 뜻 검수 대기",
      isCorrect: false,
    })),
  ]);
  const question: QuizQuestion = {
    id: `${item.id}-${mode}-${synonymRecall.senseId}`,
    item,
    mode,
    answerKind: "synonym",
    choices,
    correct: correctWord,
    acceptedAnswers: exactSynonyms,
    synonymRecall,
  };
  return validateQuestion(question) ? question : null;
}

function makeQuestion(
  item: VocabItem,
  mode: QuizMode,
  choiceLang: ChoiceLang,
  masteredTargetKeys: ReadonlySet<string> = new Set(),
  requestedKeys: ReadonlySet<string> = new Set(),
): QuizQuestion | null {
  if (item.localBook && mode !== 'flashcard') return null;
  if (item.referenceOnly) return null;
  if (mode === "sentence-completion") {
    const completion = getSentenceCompletion(item.id);
    if (!completion || masteredTargetKeys.has(sentenceCompletionKey(completion)) ||
      (requestedKeys.size && !requestedKeys.has(sentenceCompletionKey(completion)))) return null;
    const choices = shuffle(completion.choices.map(source => ({
      id: `${completion.id}:${source.id}`, value: source.text, label: source.text,
      word: source.text, meaning: "", isCorrect: source.id === completion.correctChoiceId,
    })));
    const question: QuizQuestion = { id: completion.id, item, mode, answerKind: "completion", choices,
      correct: choices.find(c => c.isCorrect)!.value, acceptedAnswers: [], sentenceCompletion: completion };
    return validateQuestion(question) ? question : null;
  }
  if (mode === "flashcard") {
    return {
      id: `${item.id}-flashcard`,
      item,
      mode,
      answerKind: "self",
      choices: [],
      correct: item.k,
      acceptedAnswers: [item.k],
    };
  }

  if (mode === "syn-type") {
    if (item.s.length === 0) return null;
    return {
      id: `${item.id}-syn-type`,
      item,
      mode,
      answerKind: "synonym",
      choices: [],
      correct: item.s[0],
      acceptedAnswers: item.s,
    };
  }

  if (mode === "definition-choice") {
    const recallEntries = getActiveRecallSenses(item.id).filter(entry =>
      activeRecallMatchesItem(entry, item) &&
      (!requestedKeys.size || requestedKeys.has(canonicalSenseKey(entry.senseId))) &&
      !masteredTargetKeys.has(canonicalSenseKey(entry.senseId)));
    if (recallEntries.length > 0) {
      const recall = recallEntries[Math.floor(Math.random() * recallEntries.length)];
      return buildReviewedDefinitionQuestion(item, recall);
    }
    const definitionRecall = getDefinitionQuizEntry(item.id);
    if (requestedKeys.size && (!definitionRecall || !requestedKeys.has(canonicalSenseKey(definitionRecall.senseId)))) return null;
    if (definitionRecall && masteredTargetKeys.has(canonicalSenseKey(definitionRecall.senseId))) return null;
    return buildOewnDefinitionQuestion(item);
  }

  const contextual = isContextSynonymMode(mode);
  const asksForSynonym = contextual ||
    mode === "syn-choice" ||
    mode === "syn-kor-choice" ||
    (mode === "kor-choice" && choiceLang === "english");
  const reviewed = (contextual ? getContextSynonymSenses(item) : getProductionSenseQuestions(item.id)).filter(sense =>
    senseMatchesItem(sense, item) &&
    (!requestedKeys.size || requestedKeys.has(canonicalSenseKey(sense.senseId))) &&
    !masteredTargetKeys.has(canonicalSenseKey(sense.senseId)));
  // A withheld sense must not quietly fall back to the old headword-level question.
  if (reviewed.length === 0 && (contextual || hasSenseQuestionMapping(item.id))) return null;
  if (reviewed.length) {
    const sense = reviewed[Math.floor(Math.random() * reviewed.length)];
    const choices = shuffle(sense.choices.map((choice): QuizChoice => ({
      id: `${sense.id}:${choice.id}`,
      value: asksForSynonym ? choice.en : choice.ko,
      label: asksForSynonym ? choice.en : choice.ko,
      word: choice.en,
      meaning: choice.ko,
      isCorrect: choice.id === sense.correctId,
    })));
    const correct = choices.find(c => c.isCorrect)!;
    const question: QuizQuestion = {
      id: `${item.id}-${mode}-${sense.id}`, item, mode,
      answerKind: asksForSynonym ? "synonym" : "meaning",
      choices, correct: correct.label, acceptedAnswers: [correct.value], sense,
    };
    return validateQuestion(question) ? question : null;
  }
  if (masteredTargetKeys.has(getLearningTargetKey(item))) return null;
  if (mode === "syn-choice" || mode === "syn-kor-choice") {
    const oewnQuestion = buildOewnSynonymQuestion(item, mode);
    if (oewnQuestion) return oewnQuestion;
  }
  const choices = asksForSynonym
    ? buildSynonymChoices(item, false)
    : buildMeaningChoices(item);
  if (!choices) return null;

  const correctChoice = choices.find((choice) => choice.isCorrect);
  if (!correctChoice) return null;
  const question: QuizQuestion = {
    id: `${item.id}-${mode}`,
    item,
    mode,
    answerKind: asksForSynonym ? "synonym" : "meaning",
    choices,
    correct: correctChoice.label,
    acceptedAnswers: asksForSynonym ? item.s : [item.k],
  };
  return validateQuestion(question) ? question : null;
}

function withinRange(pool: VocabItem[], nums?: readonly number[]) {
  if (!nums) return pool;
  const allowed = new Map(pool.map(item => [item.num, item]));
  return [...new Set(nums)].flatMap(num => allowed.get(num) ?? []);
}

function resolvePool(options: BuildQuizOptions): VocabItem[] {
  if (options.rangeId?.startsWith("mix:")) {
    const { parts, appendix, extraCards } = rangeOptions(options.rangeId);
    if (!parts.length || options.mode === "sentence-completion" || extraCards ||
        (appendix && (options.mode !== "kor-choice" || options.choiceLang === "english"))) return [];
    const union = new Map<number, VocabItem>();
    for (const rangeId of parts) {
      for (const item of resolvePool({ ...options, rangeId, itemNums: undefined })) union.set(item.num, item);
    }
    return withinRange([...union.values()], options.itemNums);
  }
  if (options.rangeId?.startsWith("final-")) {
    const range = RANGES.find(r => r.id === options.rangeId);
    if (!range || (options.mode !== "kor-choice" && options.mode !== "flashcard") || options.choiceLang === "english") return [];
    const pool = getRangeItems(range);
    return withinRange(pool, options.itemNums);
  }
  if (options.rangeId?.startsWith("idioms-")) {
    const section = IDIOM_QUIZ_RANGES.find(r => r.id === options.rangeId);
    if (!section || options.mode === "sentence-completion") return [];
    const pool = printedQuizPool(section.label, true) ?? [];
    return withinRange(pool, options.itemNums);
  }
  if (options.itemNums) {
    return [...new Set(options.itemNums)]
      .map(getVocabItem)
      .filter((item): item is VocabItem => Boolean(item));
  }

  const range = RANGES.find((candidate) => candidate.id === options.rangeId);
  if (range && options.mode === 'flashcard') return getRangeItems(range).map(item => getVocabItem(item.num) ?? item);
  if (range?.kind === "idioms") {
    return VOCAB.filter(
      (item) => item.type === "idiom" || item.type === "phrase",
    );
  }
  if (range?.kind === "all") return VOCAB;
  if (options.mode !== "sentence-completion" && range?.group) {
    const placed = printedQuizPool(range.group);
    if (placed) return placed;
  }
  const start = range?.start ?? options.rangeStart ?? 0;
  const end = range?.end ?? options.rangeEnd ?? VOCAB.length - 1;
  const canonical = VOCAB.slice(start, end + 1);
  if (options.mode === "sentence-completion" || !range?.group || !/^V(?:101|201|301|401|501|502|601)$/.test(range.group)) return canonical;

  // Current book placements decide the numbered range, not the original
  // source slice. Only exact linked canonical rows retain grading authority.
  const idiomChapters = new Map<number, string>();
  const matchingIdioms: VocabItem[] = [];
  for (const row of getStudyVocab()) {
    if (row.book?.section !== "숙어" || row.book.historical || row.localBook) continue;
    const original = getVocabItem(row.num);
    if (!original || original.localBook || original.id !== row.id) continue;
    const chapter = getIdiomBookPlacement(row.book.id)?.section ?? row.book.concept;
    idiomChapters.set(original.num, chapter);
    if (`V${chapter}` === range.group) matchingIdioms.push(original);
  }
  const pool = new Map(canonical.filter(item => !idiomChapters.has(item.num)).map(item => [item.num, item]));
  for (const item of matchingIdioms) pool.set(item.num, item);
  return [...pool.values()];
}

function canFallBackToMeaning(mode: QuizMode, choiceLang: ChoiceLang): boolean {
  void mode;
  void choiceLang;
  return false;
}

/**
 * 실제로 출제 대상으로 사용할 수 있는 항목을 반환합니다.
 * 적응형 선정기는 이 목록만 받아 최근 노출과 정답률을 기준으로 순서를 정합니다.
 */
export function getQuizCandidateItems(options: BuildQuizOptions): VocabItem[] {
  if (!Number.isInteger(options.count) || options.count <= 0 || options.count > 200 ||
      !["sentence-completion", "definition-choice", "syn-choice", "syn-kor-choice", "syn-context", "syn-context-basic", "syn-type", "kor-choice", "flashcard"].includes(options.mode)) return [];
  if (options.logicSkill !== undefined && (options.mode !== "sentence-completion" || !isLogicSkill(options.logicSkill))) return [];
  if (options.logicRelation !== undefined && (options.mode !== "sentence-completion" || !isPassageRelation(options.logicRelation))) return [];
  const choiceLang = options.choiceLang ?? "korean";
  const mastered = new Set(options.masteredNums ?? []);
  const masteredTargets = new Set(options.masteredTargetKeys ?? []);
  let pool = resolvePool(options).filter((item) => item.k.length > 0 && (!item.localBook || options.mode === 'flashcard'));
  if (isContextSynonymMode(options.mode)) {
    const words = new Set<string>();
    const requested = new Set(options.learningTargetKeys);
    return pool.filter(item => {
      const word = normalizeWord(item.w);
      if (item.referenceOnly || words.has(word) || !getContextSynonymSenses(item).some(sense => {
        const key = canonicalSenseKey(sense.senseId);
        return !masteredTargets.has(key) && (!requested.size || requested.has(key));
      })) return false;
      words.add(word);
      return true;
    });
  }
  if (options.mode === "sentence-completion") return pool.filter(item => {
    const question = getSentenceCompletion(item.id);
    return question && (!options.logicSkill || question.logicSkill === options.logicSkill) &&
      (!options.logicRelation || question.analysis?.relation === options.logicRelation) && !masteredTargets.has(sentenceCompletionKey(question)) &&
      (!options.learningTargetKeys?.length || options.learningTargetKeys.includes(sentenceCompletionKey(question)));
  });
  if (masteredTargets.size > 0)
    pool = pool.filter((item) => !itemIsFullyMastered(item, masteredTargets));
  // Keep the legacy flashcard-only list until its one-time sense migration has
  // run. New state uses masteredTargetKeys in every mode.
  if (options.mode === "flashcard" && mastered.size > 0)
    pool = pool.filter((item) =>
      !mastered.has(item.num) || getItemLearningTargets(item).length > 1);
  const meaningFallback =
    options.allowMeaningFallback &&
    canFallBackToMeaning(options.mode, choiceLang);
  if (options.mode === "definition-choice") {
    pool = pool.filter((item) =>
      getActiveRecallSenses(item.id).some((entry) =>
        entry.prompts.some((prompt) => prompt.kind === "definition-recall"),
      ) || Boolean(getDefinitionQuizEntry(item.id)),
    );
  }
  if (
    !meaningFallback &&
    (options.mode === "syn-choice" ||
      options.mode === "syn-kor-choice" ||
      options.mode === "syn-type")
  ) {
    pool = pool.filter((item) => item.s.length > 0 ||
      Boolean(!SYNONYM_EXPANSION_BLOCKED_ITEM_IDS.has(item.id) &&
        getDefinitionQuizEntry(item.id) &&
        getDefinitionAnswerRelations(getDefinitionQuizEntry(item.id)!).synonyms.length > 0) ||
      getActiveRecallSenses(item.id).length > 0 ||
      (options.mode !== "syn-type" && getProductionSenseQuestions(item.id).length > 0));
  }
  if (
    !meaningFallback &&
    options.mode === "kor-choice" &&
    choiceLang === "english"
  ) {
    pool = pool.filter((item) => item.s.length > 0 || getActiveRecallSenses(item.id).length > 0 || getProductionSenseQuestions(item.id).length > 0);
  }
  return pool;
}

function makeQuestionWithFallback(
  item: VocabItem,
  options: BuildQuizOptions,
  choiceLang: ChoiceLang,
  masteredTargets: ReadonlySet<string>,
  requestedKeys: ReadonlySet<string>,
): QuizQuestion | null {
  const primary = makeQuestion(item, options.mode, choiceLang, masteredTargets, requestedKeys);
  if (primary && (primary.mode === "syn-kor-choice" || primary.mode === "syn-context-basic") &&
    primary.choices.some(choice => !choiceGloss(primary, choice, false))) return null;
  if (primary && requestedKeys.size && !requestedKeys.has(getQuestionLearningTargetKey(primary))) return null;
  if (primary || !options.allowMeaningFallback) return primary;
  if (!canFallBackToMeaning(options.mode, choiceLang)) return null;
  return makeQuestion(item, "kor-choice", "korean", masteredTargets);
}

function questionBuilder(options: BuildQuizOptions) {
  const mastered = new Set(options.masteredTargetKeys), requested = new Set(options.learningTargetKeys);
  const language = options.choiceLang ?? 'korean';
  return (item: VocabItem) => makeQuestionWithFallback(item, options, language, mastered, requested);
}

/** Rank the entire eligible scope, but allocate choices only when the selector
 * would actually take a row. A rejected row cannot be drawn again this session. */
export function createScopedQuizPreparation(options: BuildQuizOptions) {
  const candidates = getQuizCandidateItems(options).filter(item => !item.referenceOnly);
  const pending = new Map(candidates.map(item => [item.num, item]));
  const questions = new Map<number, QuizQuestion>();
  const build = questionBuilder(options);
  function acceptItem(num: number) {
    if (questions.has(num)) return true;
    const item = pending.get(num);
    if (!item) return false;
    pending.delete(num);
    const question = build(item);
    if (!question) return false;
    questions.set(num, question);
    return true;
  }
  return { candidates, acceptItem, questions };
}

export function buildQuizQuestions(options: BuildQuizOptions): QuizQuestion[] {
  const pool = getQuizCandidateItems(options);
  const orderedPool = options.preserveItemOrder ? pool : shuffle(pool);
  const build = questionBuilder(options);

  const questions: QuizQuestion[] = [];
  for (const item of orderedPool) {
    const question = build(item);
    if (question) questions.push(question);
    if (questions.length >= options.count) break;
  }
  return questions;
}

/** The same answer/choice checks as a live session, with a yield for rejected rows too. */
export function* inspectQuizQuestions(options: BuildQuizOptions): Generator<QuizQuestion | null> {
  const build = questionBuilder(options);
  for (const item of getQuizCandidateItems(options)) {
    yield build(item);
  }
}

export function buildReviewQuestions(
  itemNums: number[],
  count: number,
  masteredTargetKeys: readonly string[] = [],
): QuizQuestion[] {
  if (!Number.isInteger(count) || count <= 0 || count > 200) return [];
  const questions: QuizQuestion[] = [];
  const masteredKeys = new Set(masteredTargetKeys);
  const items = shuffle(
    [...new Set(itemNums)]
      .map(getVocabItem)
      .filter((item): item is VocabItem => Boolean(item)),
  );
  for (const item of items) {
    if (item.localBook || itemIsFullyMastered(item, masteredKeys)) continue;
    const mode: QuizMode = getActiveRecallSenses(item.id).some((entry) =>
      entry.prompts.some((prompt) => prompt.kind === "definition-recall"),
    ) || getDefinitionQuizEntry(item.id)
      ? "definition-choice"
      : item.s.length > 0
        ? "syn-choice"
        : "kor-choice";
    const question = makeQuestion(item, mode, "korean", masteredKeys);
    if (question) questions.push(question);
    if (questions.length >= count) break;
  }
  return questions;
}

export function isChoiceCorrect(
  question: QuizQuestion,
  choice: QuizChoice,
): boolean {
  const selected = question.choices.find(c => c.id === choice.id && c.value === choice.value);
  if (!selected) return false;
  return selected.isCorrect && matchesAnswerKey(question, selected);
}

// Check the stored key independently of its display flag. Otherwise a corrupt
// flag can make both grading and validation agree on the same wrong answer.
function matchesAnswerKey(question: QuizQuestion, choice: QuizChoice): boolean {
  if (isContextSynonymMode(question.mode) && (!isContextSynonymSnapshot(question) ||
    !getContextSynonymSenses(question.item).some(sense => sense.id === question.sense?.id))) return false;
  if (question.sentenceCompletion) return question.mode === "sentence-completion" &&
    question.answerKind === "completion" && isCurrentSentenceCompletion(question.sentenceCompletion, question.item) &&
    choice.id === `${question.sentenceCompletion.id}:${question.sentenceCompletion.correctChoiceId}` &&
    choice.value === question.sentenceCompletion.choices.find(c => c.id === question.sentenceCompletion!.correctChoiceId)?.text;
  if (question.synonymRecall) {
    if (!isCurrentDefinitionQuizEntry(question.synonymRecall, question.item)) return false;
    const accepted = new Set(getDefinitionAnswerRelations(question.synonymRecall).synonyms.map(normalizeWord));
    return (question.mode === "syn-choice" || question.mode === "syn-kor-choice") &&
      question.answerKind === "synonym" && accepted.has(normalizeWord(choice.value));
  }
  if (question.definitionRecall) {
    if (!isCurrentDefinitionQuizEntry(question.definitionRecall, question.item)) return false;
    return question.mode === "definition-choice" && question.answerKind === "target" &&
      choice.id === `${question.definitionRecall.senseId}:target` &&
      normalizeWord(choice.value) === normalizeWord(question.item.w);
  }
  if (question.recall) {
    if (!isCurrentActiveRecallSense(question.recall, question.item)) return false;
    return question.answerKind === "target" && choice.id === `${question.recall.id}:target` && choice.value === question.item.w;
  }
  if (question.sense) {
    if (!isCurrentSenseQuestion(question.sense, question.item, isContextSynonymMode(question.mode))) return false;
    // Never regrade a contextual answer against the headword-level synonym list.
    const correct = question.sense.choices.find(c => c.id === question.sense!.correctId);
    return choice.id === `${question.sense.id}:${question.sense.correctId}` &&
      choice.value === (question.answerKind === "synonym" ? correct?.en : correct?.ko);
  }
  if (question.answerKind === "synonym") {
    return isAcceptedSynonym(question.item, choice.value);
  }
  return question.answerKind === "meaning" && choice.value === question.item.k;
}

export function isTypedAnswerCorrect(
  question: QuizQuestion,
  answer: string,
): boolean {
  if (question.answerKind !== "synonym") return false;
  return isAcceptedSynonym(question.item, answer);
}

// Snapshot checks never look up today's catalog, so corrected material can still be recovered.
export function isContextSynonymSnapshot(q: QuizQuestion): boolean {
  const sense = q.sense;
  if (!sense || q.answerKind !== "synonym" || q.recall || q.recallPromptId || q.definitionRecall ||
    q.synonymRecall || q.sentenceCompletion || !contextTargetSpan(sense) ||
    q.id !== `${q.item.id}-${q.mode}-${sense.id}` || q.acceptedAnswers.length !== 1 ||
    q.acceptedAnswers[0] !== q.correct) return false;
  return q.choices.every(c => sense.choices.some(source => c.id === `${sense.id}:${source.id}` &&
    c.value === source.en && c.label === source.en && c.word === source.en && c.meaning === source.ko));
}

export function validateQuestion(question: QuizQuestion): boolean {
  if (question.item.appendixSeries && !(question.mode === 'flashcard'
    ? question.answerKind === 'self' && question.correct === question.item.k
    : question.mode === 'kor-choice' && question.answerKind === 'meaning' && question.correct === question.item.k)) return false;
  if (isContextSynonymMode(question.mode) && (!isContextSynonymSnapshot(question) ||
    !getContextSynonymSenses(question.item).some(sense => sense.id === question.sense?.id))) return false;
  if (question.item.localBook && (question.mode !== 'flashcard' || question.answerKind !== 'self' ||
    question.correct !== question.item.k || question.choices.length !== 0)) return false;
  if (question.mode === "sentence-completion" || question.sentenceCompletion || question.answerKind === "completion") {
    const completion = question.sentenceCompletion;
    if (!completion || question.id !== completion.id || question.mode !== "sentence-completion" || question.answerKind !== "completion" ||
      question.sense || question.recall || question.definitionRecall || question.synonymRecall ||
      !isCurrentSentenceCompletion(completion, question.item) ||
      !question.choices.every(c => completion.choices.some(source => c.id === `${completion.id}:${source.id}` &&
        c.value === source.text && c.label === source.text && c.meaning === "" && c.isCorrect === (source.id === completion.correctChoiceId)))) return false;
  }
  if (question.synonymRecall) {
    if ((question.mode !== "syn-choice" && question.mode !== "syn-kor-choice") ||
      question.answerKind !== "synonym" ||
      !isCurrentDefinitionQuizEntry(question.synonymRecall, question.item) ||
      question.choices.length !== 4 || question.choices.filter(choice => choice.isCorrect).length !== 1 ||
      question.choices.some(choice => /[가-힣]/u.test(choice.label)) ||
      !question.choices.every(choice => choice.isCorrect === matchesAnswerKey(question, choice))) return false;
  }
  if (question.definitionRecall) {
    if (question.mode !== "definition-choice" || question.answerKind !== "target" ||
      !isCurrentDefinitionQuizEntry(question.definitionRecall, question.item) ||
      question.choices.length !== 4 || question.choices.filter(choice => choice.isCorrect).length !== 1 ||
      !question.choices.every(choice => choice.isCorrect === matchesAnswerKey(question, choice))) return false;
  }
  if (question.recall) {
    const recall = question.recall;
    const prompt = recall.prompts.find(candidate => candidate.id === question.recallPromptId);
    if (!prompt || prompt.kind !== "definition-recall" || question.mode !== "definition-choice" ||
      question.answerKind !== "target" || !isCurrentActiveRecallSense(recall, question.item) ||
      question.choices.length !== 4 || question.choices.filter(choice => choice.isCorrect).length !== 1 ||
      !question.choices.every(choice => choice.isCorrect === matchesAnswerKey(question, choice))) return false;
  }
  if (!question.sense && question.mode !== "flashcard" && question.mode !== "syn-type" &&
    !question.recall && !question.definitionRecall && !question.synonymRecall && !question.sentenceCompletion && hasSenseQuestionMapping(question.item.id)) return false;
  if (question.sense) {
    const sense = question.sense;
    if (!isCurrentSenseQuestion(sense, question.item, isContextSynonymMode(question.mode)) || sense.status !== "production" ||
      !sense.itemIds.includes(question.item.id) || sense.headword !== question.item.w ||
      !question.choices.every(c => sense.choices.some(source => {
        const value = question.answerKind === "synonym" ? source.en : source.ko;
        const label = value;
        return c.id === `${sense.id}:${source.id}` && c.value === value && c.label === label &&
          c.meaning === source.ko && c.isCorrect === (source.id === sense.correctId);
      }))) return false;
  }
  if (question.answerKind === "self") return question.choices.length === 0;
  if (question.mode === "syn-type") return question.acceptedAnswers.length > 0;
  if (question.choices.length !== 4) return false;
  if (new Set(question.choices.map(choice => choice.id)).size !== 4) return false;
  if (!question.choices.some(choice => choice.isCorrect && choice.label === question.correct)) return false;
  if (new Set(question.choices.map((choice) => choice.label)).size !== 4)
    return false;
  if (!question.choices.every(choice => choice.isCorrect === matchesAnswerKey(question, choice)))
    return false;
  return (
    question.choices.filter((choice) => isChoiceCorrect(question, choice))
      .length === 1
  );
}
