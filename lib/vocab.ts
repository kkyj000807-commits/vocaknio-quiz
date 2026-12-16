import vocabRaw from "@/assets/vocab-v1.4.json";
import vocabMetaRaw from "@/assets/vocab-meta-v1.4.json";
import { makePersonalStudyItems, makeRetiredPersonalReferenceItems } from "@/lib/personal-vocab";
import type { BookEntry } from "@/lib/book-edition";
import { unpackVocabRow, type PackedVocabRow } from "@/lib/packed-study";
import appendixSeries from "@/data/appendix-series.json";
import appendixSound from "@/data/appendix-pronunciation.json";

export type VocabGroup =
  | "V101"
  | "V201"
  | "V301"
  | "V401"
  | "V501"
  | "V502"
  | "V601"
  | "APPENDIX"
  | "PERSONAL";

interface RawVocabItem {
  num: number;
  id: string;
  sourceIndex: number;
  sourceNumber: number | string;
  w: string;
  k: string;
  p: string;
  group: VocabGroup;
  conceptId: string;
  conceptLabel: string;
  majorConceptLabel: string;
  s: string[];
}

interface VocabMeta {
  version: string;
  sourceRows: number;
  sourceEntries: number;
  sourceSha256: string;
  groupCounts: Record<Exclude<VocabGroup, "PERSONAL">, number>;
  sections: Array<{
    id: string;
    group: VocabGroup;
    label: string;
    start: number;
    end: number;
    count: number;
  }>;
  concepts: Array<{
    id: string;
    group: VocabGroup;
    label: string;
    majorLabel: string;
    words: string[];
  }>;
  confirmedPairCount: number;
  synonymEntryCount: number;
  semanticGuard: {
    version: string;
    ruleCount: number;
    rawSynonymEntryCount: number;
    rawLinkedSynonymCount: number;
    blockedEntryCount: number;
    removedLinkCount: number;
    linkedSynonymCount: number;
    rules: {
      id: string;
      affectedRows: number;
      removedLinks: number;
    }[];
    samePromptConflicts: {
      groupCount: number;
      affectedRowCount: number;
      disjointGroupCount: number;
    };
  };
  legacyMigration: {
    sourceCount: number;
    mappedCount: number;
    unresolvedCount: number;
    numMap: Record<string, number>;
    unresolvedNums: number[];
  };
}

export interface VocabItem extends RawVocabItem {
  /** Verified device-local content, never an automatic answer promotion. */
  book?: BookEntry;
  localBook?: boolean;
  referenceOnly?: boolean;
  appendixSeries?: boolean;
  k_short: string;
  category: string;
  type: "word" | "idiom" | "phrase";
}

export interface SynonymDetail {
  word: string;
  meaning: string;
  conceptId: string;
}

export interface VocabRange {
  id: string;
  label: string;
  start: number;
  end: number;
  count: number;
  group?: VocabGroup;
  kind: "section" | "all" | "idioms";
  core?: boolean;
}

export const VOCAB_META = vocabMetaRaw as VocabMeta;

function inferType(word: string): VocabItem["type"] {
  if (!/\s/.test(word.trim())) return "word";
  return /\b(to|one|one's|someone|something)\b|\b(by|for|from|in|into|of|on|out|over|up|with)\b/i.test(
    word,
  )
    ? "idiom"
    : "phrase";
}

export const VOCAB: VocabItem[] = (vocabRaw as (RawVocabItem | PackedVocabRow)[]).map(row => {
  const item = Array.isArray(row) ? unpackVocabRow(row) : row;
  return {
    ...item,
    k_short: item.k,
    category: item.majorConceptLabel || item.conceptLabel || item.group,
    type: inferType(item.w),
  };
});

// Canonical quiz input stays untouched. The private book is an additive study layer.
export const PERSONAL_STUDY_ITEMS: VocabItem[] = makePersonalStudyItems(VOCAB);
export const WORDBOOK_VOCAB = [...VOCAB, ...PERSONAL_STUDY_ITEMS];
function headwordCounts() {
  const heads = new Set<string>();
  for (const item of VOCAB) heads.add(normalizeWord(item.w).replace(/\s+/g, " "));
  const canonical = heads.size;
  for (const item of PERSONAL_STUDY_ITEMS) heads.add(normalizeWord(item.w).replace(/\s+/g, " "));
  return [canonical, heads.size] as const;
}
export const [VOCAB_HEADWORD_COUNT, WORDBOOK_HEADWORD_COUNT] = headwordCounts();
export const VOCAB_BY_NUM = new Map<number, VocabItem>();
export const VOCAB_BY_ID = new Map<string, VocabItem>();
for (const collection of [makeRetiredPersonalReferenceItems(), WORDBOOK_VOCAB]) {
  for (const item of collection) {
    VOCAB_BY_NUM.set(item.num, item);
    VOCAB_BY_ID.set(item.id, item);
  }
}
// Frozen numbers in the source data are not display positions. An identical
// word/gloss pair in the two lists reuses one record. No legacy row is rewritten.
const seriesMembers = new Map<string, VocabItem[]>();
for (const [rangeId, rows] of Object.entries(appendixSeries)) {
  const members = (rows as [number, string, string][]).map(([num, w, k]) => {
    const prior = VOCAB_BY_NUM.get(num);
    if (prior) {
      if (!prior.appendixSeries || prior.w !== w || prior.k !== k) throw new Error("Appendix identity collision");
      return prior;
    }
    const id = "final-word:" + num;
    if (VOCAB_BY_ID.has(id)) throw new Error("Appendix ID collision");
    const readings: Record<string, string[]> = appendixSound.entries;
    const item: VocabItem = { id, num, w, k, k_short: k, p: readings[w.toLowerCase()][0], s: [], type: "word", group: "APPENDIX",
      category: "APPENDIX", conceptId: "", conceptLabel: "", majorConceptLabel: "", sourceIndex: -1,
      sourceNumber: id, appendixSeries: true };
    VOCAB_BY_NUM.set(num, item);
    VOCAB_BY_ID.set(id, item);
    return item;
  });
  seriesMembers.set(rangeId, members);
}
let studyItems: VocabItem[] = WORDBOOK_VOCAB;
let studyRevision = 0;
const studyListeners = new Set<() => void>();
export const getStudyVocab = () => studyItems;
export const getStudyRevision = () => studyRevision;
export function subscribeStudyVocab(listener: () => void) { studyListeners.add(listener); return () => { studyListeners.delete(listener); }; }
export function registerStudyItems(items: VocabItem[]) {
  // Validate the full update before changing maps. Original objects stay canonical
  // for restored sessions and existing learning identities.
  for (const item of items) {
    if (!item.localBook) continue;
    const prior = VOCAB_BY_NUM.get(item.num);
    if ((prior && prior.id !== item.id) || (VOCAB_BY_ID.has(item.id) && VOCAB_BY_ID.get(item.id)!.num !== item.num))
      throw new Error('Study identity collision');
  }
  for (const item of items) {
    if (!item.localBook) continue;
    VOCAB_BY_NUM.set(item.num, item);
    VOCAB_BY_ID.set(item.id, item);
  }
  studyItems = items; studyRevision++;
  for (const listener of studyListeners) listener();
}
export const VOCAB_WITH_SYNONYMS = VOCAB.filter((item) => item.s.length > 0);
export const VOCAB_IDIOMS = VOCAB.filter(
  (item) => item.type === "idiom" || item.type === "phrase",
);
export const VOCAB_WORDS_ONLY = VOCAB.filter((item) => item.type === "word");

const CORE_GROUPS = new Set<VocabGroup>(["V301", "V501", "V502"]);

export const RANGES: VocabRange[] = [
  ...VOCAB_META.sections.map((section) => ({
    ...section,
    label: section.group === 'APPENDIX' ? '부록' : section.label,
    kind: "section" as const,
    core: CORE_GROUPS.has(section.group),
  })),
  { id: "book-b", label: "보카바이블 B", start: 0, end: -1, count: 0, kind: "section" },
  {
    id: "idioms",
    label: "숙어+관용어구",
    start: 0,
    end: VOCAB.length - 1,
    count: VOCAB_IDIOMS.length,
    kind: "idioms",
    core: true,
  },
  {
    id: "all",
    label: "전체",
    start: 0,
    end: VOCAB.length - 1,
    count: VOCAB.length,
    kind: "all",
  },
  ...Array.from(seriesMembers, ([id, members]) => ({
    id, label: "APPENDIX " + id.slice(-3), start: 0, end: -1, count: members.length, kind: "section" as const,
  })),
];

export const CORE_RANGES = [
  ...RANGES.filter((range) => range.kind === "idioms"),
  ...RANGES.filter((range) => range.kind !== "idioms" && range.core),
];
// Canonical numeric slices keep their v1.4 contract. Device-only sections have
// no numeric slice and are resolved by their verified content section instead.
export const SECTION_RANGES = RANGES.filter((range) => range.kind === "section" && range.group);
// Quiz only. Keep the old "idioms" route intact for saved sessions.
export const IDIOM_QUIZ_RANGES = [
  { id: "idioms-all", label: "전체" },
  ...["101", "201", "301", "401", "501", "502", "601"].map(label => ({ id: "idioms-" + label, label })),
  { id: "idioms-appendix", label: "부록" },
  { id: "idioms-extra", label: "추가 숙어" },
];
/** Display the existing wordbook groups, never infer a section from a number or spelling. */
export function formatVocabSections(groups: readonly (string | undefined)[]): string {
  const selected = new Set(groups);
  const labels: string[] = SECTION_RANGES.filter((range) => selected.has(range.group))
    .flatMap((range) => range.group ? [range.group === "APPENDIX" ? "부록" : range.group] : []);
  if (selected.has("PERSONAL")) labels.push("개인 통합");
  return labels.length > 0 ? `단어장 · ${labels.join(" · ")}` : "섹션 연결 없음";
}
export const WORDBOOK_RANGES = [
  ...RANGES.filter((range) => range.kind === "idioms"),
  ...RANGES.filter((range) => range.kind === "all"),
  ...SECTION_RANGES,
  ...RANGES.filter(range => range.kind === 'section' && !range.group),
  ...(PERSONAL_STUDY_ITEMS.length ? [{ id: "personal", label: "개인 통합 단어장", group: "PERSONAL" as const,
    start: VOCAB.length, end: WORDBOOK_VOCAB.length - 1, count: PERSONAL_STUDY_ITEMS.length, kind: "section" as const }] : []),
];
export const COUNTS = [5, 10, 20, 30];

export type QuizMode =
  | "sentence-completion"
  | "definition-choice"
  | "syn-choice"
  | "syn-context"
  | "syn-context-basic"
  | "kor-choice"
  | "syn-kor-choice"
  | "flashcard"
  | "syn-type";

export const DEFAULT_QUIZ_MODE: QuizMode = "kor-choice";

export function isContextSynonymMode(mode: string): mode is "syn-context" | "syn-context-basic" {
  return mode === "syn-context" || mode === "syn-context-basic";
}

export const QUIZ_MODES: {
  id: QuizMode;
  icon: string;
  title: string;
  desc: string;
}[] = [
  { id: "kor-choice", icon: "🇰🇷", title: "뜻고르기", desc: "정확한 뜻 4택" },
  { id: "syn-context", icon: "≈", title: "예문 동의어 실전형", desc: "밑줄 표현 → 영어 선지" },
  { id: "sentence-completion", icon: "∴", title: "대학 기출", desc: "학교별 어휘·논리 원문 문제" },
  { id: "syn-context-basic", icon: "≈", title: "예문 동의어 기초형", desc: "밑줄 표현 → 영어 선지 + 한글 뜻" },
  { id: "syn-choice", icon: "≈", title: "동의어 실전형", desc: "영어 → 영어" },
  { id: "syn-kor-choice", icon: "≈", title: "동의어 기초형", desc: "영어 → 영어 + 한글 뜻" },
  { id: "definition-choice", icon: "EN", title: "정의고르기", desc: "영영 정의에서 정확한 단어 찾기" },
];

// Only the study-mode picker hides this entry. Old URLs and records still use QUIZ_MODES.
export const STUDY_QUIZ_MODES = QUIZ_MODES.filter(mode => mode.id !== "sentence-completion");

export function shuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

export function normalizeWord(value: string): string {
  return value.trim().toLowerCase();
}

export function normalizeMeaning(value: string): string {
  return value
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")
    .replace(/[^a-z가-힣]+/g, " ")
    .trim();
}

function meaningTokens(value: string): Set<string> {
  return new Set(
    normalizeMeaning(value)
      .split(/\s+/)
      .filter((token) => token.length > 1),
  );
}

export function meaningsOverlap(left: string, right: string): boolean {
  const normalizedLeft = normalizeMeaning(left);
  const normalizedRight = normalizeMeaning(right);
  if (!normalizedLeft || !normalizedRight) return false;
  if (normalizedLeft === normalizedRight) return true;
  if (normalizedLeft.includes(normalizedRight) || normalizedRight.includes(normalizedLeft)) return true;

  const leftTokens = meaningTokens(normalizedLeft);
  const rightTokens = meaningTokens(normalizedRight);
  for (const token of leftTokens) {
    if (rightTokens.has(token)) return true;
  }
  return false;
}

const CONCEPTS_BY_ID = new Map(VOCAB_META.concepts.map((concept) => [concept.id, concept]));
const ITEMS_BY_WORD = new Map<string, VocabItem[]>();
// Keep shared concept lists instead of copying all siblings once per word.
const RELATED_WORDS_BY_WORD = new Map<string, string[][]>();

for (const concept of VOCAB_META.concepts) {
  for (const word of concept.words) {
    if (!RELATED_WORDS_BY_WORD.has(word)) RELATED_WORDS_BY_WORD.set(word, []);
    RELATED_WORDS_BY_WORD.get(word)!.push(concept.words);
  }
}

for (const item of VOCAB) {
  const normalized = normalizeWord(item.w);
  if (!ITEMS_BY_WORD.has(normalized)) ITEMS_BY_WORD.set(normalized, []);
  ITEMS_BY_WORD.get(normalized)!.push(item);

}

export function getVocabItem(num: number): VocabItem | undefined {
  return VOCAB_BY_NUM.get(num);
}

export function getRangeItems(range: VocabRange): VocabItem[] {
  const series = seriesMembers.get(range.id);
  if (series) return series.slice();
  if (studyItems !== WORDBOOK_VOCAB) {
    if (range.id === 'book-b') return studyItems.filter(item => item.book?.section === '보카바이블 B');
    if (range.kind === 'all') return studyItems;
    if (range.kind === 'idioms') return studyItems.filter(item => item.book?.section === '숙어' || item.type !== 'word');
    return studyItems.filter(item => item.book ? item.book.section === (range.group === 'APPENDIX' ? '부록' : range.group) : item.group === range.group);
  }
  if (range.kind === "idioms") return VOCAB_IDIOMS;
  if (range.kind === "all") return VOCAB;
  return VOCAB.slice(range.start, range.end + 1);
}

export function getWordbookRangeItems(range: VocabRange): VocabItem[] {
  if (range.id === "personal") return PERSONAL_STUDY_ITEMS;
  if (range.kind === "all") return WORDBOOK_VOCAB;
  if (range.kind === "idioms") return WORDBOOK_VOCAB.filter(item => item.type !== "word");
  return getRangeItems(range);
}

export function getAcceptedSynonyms(item: VocabItem): string[] {
  return item.s;
}

/** Other stored glosses for the same headword are references, not sense merges. */
export function getAdditionalHeadwordMeanings(item: VocabItem): string[] {
  const current = item.k.trim();
  return [...new Set((ITEMS_BY_WORD.get(normalizeWord(item.w)) ?? [])
    .map(row => row.k.trim()).filter(meaning => meaning && meaning !== current))];
}

export function isAcceptedSynonym(item: VocabItem, candidate: string): boolean {
  const normalized = normalizeWord(candidate);
  return item.s.some((synonym) => normalizeWord(synonym) === normalized);
}

/** Actual dictionary occurrences, independent of the context-selected display gloss. */
export function getVocabHeadwordRows(word: string): readonly VocabItem[] {
  return ITEMS_BY_WORD.get(normalizeWord(word)) ?? [];
}

export function getRelatedWords(item: VocabItem): Set<string> {
  const related = new Set<string>([normalizeWord(item.w), ...item.s.map(normalizeWord)]);
  const wordsToExpand = [...related];
  for (const word of wordsToExpand) {
    for (const group of RELATED_WORDS_BY_WORD.get(word) ?? []) {
      for (const candidate of group) related.add(candidate);
    }
  }
  return related;
}

function getSynonymCandidates(item: VocabItem, synonym: string): VocabItem[] {
  const normalized = normalizeWord(synonym);
  const rows = ITEMS_BY_WORD.get(normalized) ?? [];
  if (!item.conceptId || rows.length < 2) return rows;
  const conceptMatches = rows.filter(row => row.conceptId === item.conceptId);
  return conceptMatches.length > 0 ? conceptMatches : rows;
}

/** Reuse the exact candidate rows behind the existing synonym meaning lookup. */
export function getSynonymSourceGroups(item: VocabItem, synonym: string): VocabGroup[] {
  return [...new Set(getSynonymCandidates(item, synonym).map((candidate) => candidate.group))];
}

export function getSynonymDetail(item: VocabItem, synonym: string): SynonymDetail | undefined {
  const candidates = getSynonymCandidates(item, synonym);
  const meanings = [...new Set(candidates.map((candidate) => candidate.k).filter(Boolean))];
  if (!meanings.length) return undefined;
  return { word: candidates[0].w, meaning: meanings.join(" / "), conceptId: item.conceptId };
}

export function getSynonymDetails(item: VocabItem): SynonymDetail[] {
  const details: SynonymDetail[] = [];
  for (const synonym of item.s) {
    const detail = getSynonymDetail(item, synonym);
    if (detail) details.push(detail);
  }
  return details;
}

export function getConceptWords(item: VocabItem): string[] {
  if (!item.conceptId) return [];
  return CONCEPTS_BY_ID.get(item.conceptId)?.words ?? [];
}

export function migrateLegacyNum(num: number): number | undefined {
  return VOCAB_META.legacyMigration.numMap[String(num)];
}

export function isLegacyNumUnresolved(num: number): boolean {
  return VOCAB_META.legacyMigration.unresolvedNums.includes(num);
}
