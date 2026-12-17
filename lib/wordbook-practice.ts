import { bookStudyDetails } from '@/lib/book-edition';
import { rangeParts } from '@/lib/quiz-ranges';
import { IDIOM_QUIZ_RANGES } from '@/lib/vocab';
import { selectBookOrderedItems } from '@/lib/integrated-wordbook';
import { getIdiomBookRevisionCount } from '@/lib/idiom-book-order';
import { excludeFullyMasteredItems, getQuizLearningTargets } from '@/lib/canonical-learning';
import { getLearningTargetState, learningPriority, masteredTargetKeys, type SenseLearningState } from '@/lib/learning-state';
import { inspectQuizQuestions, type BuildQuizOptions, type QuizQuestion } from '@/lib/quiz-engine';
import { getRangeItems, getStudyRevision, getStudyVocab, QUIZ_MODES, WORDBOOK_RANGES, type QuizMode, type VocabItem, type VocabRange } from '@/lib/vocab';

export function practiceMasteredKeys(state: SenseLearningState, includeMastered = false) {
  // Viewing the mastered list is not permission to resume its quiz targets.
  void includeMastered;
  return [...masteredTargetKeys(state)];
}

/** Current book rows only. Read-only projection, never a second progress store. */
export function getWordbookMasteryProgress(items: readonly VocabItem[], state: SenseLearningState) {
  const total = items.length;
  const remaining = excludeFullyMasteredItems(items, masteredTargetKeys(state)).length;
  const mastered = total - remaining;
  const percent = total === 0 ? 0 : remaining === 0 ? 100 : Math.min(99.99, Math.round(mastered / total * 10000) / 100);
  return { total, mastered, remaining, percent };
}

/** Section denominator ignores temporary search/bookmark/mastered-list filters. */
export function getWordbookScopeMasteryProgress(scope: Pick<WordbookPracticeScope, 'rangeId' | 'concept'>, state: SenseLearningState) {
  const items = getWordbookPracticeItems({ rangeId: scope.rangeId, concept: scope.concept, query: '',
    bookmarksOnly: false, includeMastered: true, includeLegacy: false }, new Set(), null);
  return getWordbookMasteryProgress(items, state);
}

/** Shared ranking identity: counts must follow the selector's existing dedup contract. */
export function practiceCandidate(item: VocabItem, mode: QuizMode, state: SenseLearningState, reviewKeys: string[] = []) {
  let count = 0, best = 0;
  let learningKey: string | undefined;
  let target: ReturnType<typeof getLearningTargetState> | undefined;
  for (const { key } of getQuizLearningTargets(item, mode)) {
    if (reviewKeys.length && !reviewKeys.includes(key)) continue;
    const candidate = getLearningTargetState(state, key);
    const score = learningPriority(candidate);
    // Ties keep the first target, just as the stable descending sort did.
    if (++count === 1 || score > best) {
      best = score;
      learningKey = key;
      target = candidate;
    }
  }
  return { num: item.num, conceptId: item.conceptId, word: item.w, learningKey,
    learningPriority: best, learningStatus: target?.status ?? 'NEW', lastStudiedAt: target?.lastStudiedAt ?? 0,
    scheduleEligible: count === 1 };
}

/** Read-only preflight. No session, history, storage writes or automatic fallback. */
export async function inspectWordbookPractice(options: BuildQuizOptions, state: SenseLearningState,
  limit = Infinity, cancelled: () => boolean = () => false) {
  const questions = new Map<number, QuizQuestion>();
  const keys = new Set<string>();
  const words = new Set<string>();
  let visited = 0;
  for (const question of inspectQuizQuestions(options)) {
    if (cancelled()) return null;
    if (question) {
      const candidate = practiceCandidate(question.item, options.mode, state);
      const word = candidate.word.trim().toLowerCase().replace(/\s+/g, ' ');
      const key = candidate.learningKey?.trim() || word || `num:${candidate.num}`;
      if (!keys.has(key) && (!word || !words.has(word))) { keys.add(key); if (word) words.add(word); }
      questions.set(question.item.num, question);
      if (keys.size >= limit) break;
    }
    // Keep long, sparse/private sections responsive and cancel obsolete filters.
    if (++visited % 100 === 0) await new Promise<void>(resolve => setTimeout(resolve, 0));
  }
  return cancelled() ? null : { count: keys.size, questions };
}

/** A filter, not another vocabulary/learning store or a truncated ID snapshot. */
export type WordbookPracticeScope = {
  rangeId: string;
  concept: string;
  query: string;
  bookmarksOnly: boolean;
  includeMastered: boolean;
  includeLegacy?: boolean;
};

export function buildWordbookPracticeHref(scope: WordbookPracticeScope, mode: QuizMode, count: number, recallFirst = false) {
  // Expo Router exposes the URL fragment as params['#']. Fragments remain on
  // the device: a reload must not send private search/concept text to Pages.
  // Keep the entire request together: Expo can serialize a query after the hash
  // on reload, corrupting a mixed query/fragment request.
  return `/quiz#${encodeURIComponent(`wordbook:${JSON.stringify({ ...scope, mode, count, ...(recallFirst ? { recallFirst: true } : {}) })}`)}`;
}

export function parseWordbookPracticeRequest(encoded: string): WordbookPracticeScope & { mode: QuizMode; count: number; recallFirst?: boolean } {
  const scope = parseWordbookPracticeScope(encoded);
  const value = JSON.parse(encoded);
  // The menu excludes these two modes, but already-saved practice URLs still decode.
  const knownMode = value.mode === 'flashcard' || value.mode === 'syn-type' || QUIZ_MODES.some(option => option.id === value.mode);
  if (!knownMode
    || !Number.isInteger(value.count) || value.count < 1 || value.count > 30) {
    throw new Error('Invalid wordbook study options');
  }
  return { ...scope, mode: value.mode, count: value.count, ...(value.recallFirst === true ? { recallFirst: true } : {}) };
}

export function parseWordbookPracticeScope(encoded: string): WordbookPracticeScope {
  const value: unknown = JSON.parse(encoded);
  if (!value || typeof value !== 'object') throw new Error('Invalid wordbook selection');
  const scope = value as Partial<WordbookPracticeScope>;
  if (typeof scope.rangeId !== 'string' || (!WORDBOOK_RANGES.some(range => range.id === scope.rangeId) && !rangeParts(scope.rangeId).length)
    || typeof scope.concept !== 'string' || typeof scope.query !== 'string'
    || typeof scope.bookmarksOnly !== 'boolean' || typeof scope.includeMastered !== 'boolean'
    || (scope.includeLegacy !== undefined && typeof scope.includeLegacy !== 'boolean')) {
    throw new Error('Invalid wordbook selection');
  }
  return { rangeId: scope.rangeId, concept: scope.concept, query: scope.query,
    bookmarksOnly: scope.bookmarksOnly, includeMastered: scope.includeMastered,
    ...(scope.includeLegacy !== undefined ? { includeLegacy: scope.includeLegacy } : {}) };
}

// Only cache static layout, not the search text, bookmarks or progress. Registration
// also bumps the revision when a caller re-registers the same array.
let layoutRevision = -1;
let layoutHasBook = false;
const orderedRanges = new Map<string, VocabItem[]>();
function getOrderedRange(range: VocabRange, includeLegacy: boolean, bookmarksOnly: boolean) {
  if (range.id.startsWith("final-")) return getRangeItems(range);
  const revision = getStudyRevision();
  if (revision !== layoutRevision) {
    orderedRanges.clear();
    layoutHasBook = getStudyVocab().some(item => item.book);
    layoutRevision = revision;
  }
  const historical = includeLegacy || bookmarksOnly;
  const idiomsOnly = layoutHasBook && !includeLegacy && range.kind === 'idioms';
  const key = range.id + ':' + Number(historical) + ':' + Number(idiomsOnly);
  // A separately installed idiom placement table can change without a registry
  // update. Never reuse a projection across such changes in the private flow.
  const cacheable = getIdiomBookRevisionCount() === undefined;
  const prior = cacheable ? orderedRanges.get(key) : undefined;
  if (prior) return prior;
  const book = selectBookOrderedItems(getRangeItems(range), historical, layoutHasBook);
  const rows = idiomsOnly ? book.filter(item => item.book?.section === '숙어') : book;
  if (cacheable) {
    if (orderedRanges.size >= 4) orderedRanges.delete(orderedRanges.keys().next().value!);
    orderedRanges.set(key, rows);
  }
  return rows;
}

function matchesPracticeQuery(item: VocabItem, query: string) {
  const matches = (text: string) => text.toLowerCase().includes(query);
  if (matches(item.w) || matches(item.k) || matches(item.conceptLabel) || matches(item.majorConceptLabel)
    || (item.book?.chunk && matches(item.book.chunk)) || item.s.some(matches)) return true;
  const entry = item.book;
  return !!(entry?.display && (entry.display.annotations.length || entry.display.examples.length) &&
    bookStudyDetails(entry).some(note => matches(note.text)));
}

/** Shared by the list and quiz. Empty/invalid selections must never become all. */
export function getWordbookPracticeItems(scope: WordbookPracticeScope, bookmarks: ReadonlySet<number>, learningState: SenseLearningState | null) {
  if (scope.rangeId.startsWith('mix:') || scope.rangeId.startsWith('idioms-')) {
    const parts = rangeParts(scope.rangeId);
    if (!parts.length) throw new Error('Invalid quiz ranges');
    const union = new Map<number, VocabItem>();
    for (const id of parts) {
      const unit = IDIOM_QUIZ_RANGES.find(u => u.id === id);
      const selection = unit ? { ...scope, rangeId: 'idioms', concept: id === 'idioms-all' ? '' : unit.label }
        : { ...scope, rangeId: id };
      for (const row of getWordbookPracticeItems(selection, bookmarks, learningState)) union.set(row.num, row);
    }
    return [...union.values()];
  }
  const range = WORDBOOK_RANGES.find(range => range.id === scope.rangeId);
  if (!range) throw new Error('Unknown wordbook section');
  const ordered = getOrderedRange(range, !!scope.includeLegacy, scope.bookmarksOnly);
  let items = ordered;
  if (scope.bookmarksOnly) items = items.filter(item => bookmarks.has(item.num));
  if (scope.concept) items = items.filter(item => (item.book?.concept ?? item.conceptLabel) === scope.concept);
  const query = scope.query.trim().toLowerCase();
  if (query) items = items.filter(item => matchesPracticeQuery(item, query));
  if (!scope.includeMastered && learningState) {
    const keys = masteredTargetKeys(learningState);
    if (keys.size) items = excludeFullyMasteredItems(items, keys);
  }
  // Keep the caller's array mutable without giving it ownership of cached order.
  return items === ordered ? items.slice() : items;
}
