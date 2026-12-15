import type { BookEdition, BookEntry } from '@/lib/book-edition';
import { orderInstalledIdiomSubset } from '@/lib/idiom-book-order';
import { registerStudyItems, WORDBOOK_VOCAB, type VocabItem } from '@/lib/vocab';

export const LOCAL_BOOK_NUM_BASE = 1_000_000_000;
export function localBookIdentity(entry: Pick<BookEntry, 'id'>) {
  const created = /^study-new-([0-9a-f]{20})$/.exec(entry.id);
  // Separate numeric namespace for source-assigned hash IDs. Twelve hex digits
  // fit exactly in a JS safe integer; complete-batch collision checks are mandatory.
  if (created) return { id: `book:v1.5:${entry.id}`, num: 2_000_000_000 + Number.parseInt(created[1].slice(0, 12), 16) };
  const match = /^study-(\d+)$/.exec(entry.id);
  const suffix = match ? Number(match[1]) : NaN;
  if (!Number.isSafeInteger(suffix) || suffix <= 0 || suffix >= 1_000_000_000) throw new Error('Invalid stable study identity');
  return { id: `book:v1.5:${entry.id}`, num: LOCAL_BOOK_NUM_BASE + suffix };
}
const sectionGroup = (section: string): VocabItem['group'] =>
  section === '부록' ? 'APPENDIX' : /^V[1-6]0[12]$/.test(section) ? section as VocabItem['group'] : 'PERSONAL';

/** Exact display duplicates only. Spelling links/aliases NEVER authorize a sense or history merge. */
export function createIntegratedWordbook(original: readonly VocabItem[], edition: BookEdition): VocabItem[] {
  return projectEdition(original, edition, false);
}

function indexOriginal(original: readonly VocabItem[]) {
  const byWord = new Map<string, VocabItem[]>();
  const ids = new Set<string>(), nums = new Set<number>();
  for (const item of original) {
    const rows = byWord.get(item.w);
    if (rows) rows.push(item); else byWord.set(item.w, [item]);
    ids.add(item.id);
    nums.add(item.num);
  }
  return { byWord, ids, nums };
}

function projectEdition(original: readonly VocabItem[], edition: BookEdition, bookRowsOnly: boolean, index?: ReturnType<typeof indexOriginal>): VocabItem[] {
  if (!edition.privateContent) return bookRowsOnly ? [] : [...original];
  const { byWord, ids, nums } = index ?? indexOriginal(original);
  const consumed = new Set<string>();
  const rows: VocabItem[] = [];
  const seenIds = new Set<string>();
  const seenNums = new Set<number>();
  const anchors = new Map<string, number>();
  for (const entry of edition.entries) {
    if (!entry.display?.meaning_display.trim()) throw new Error('Missing study meaning');
    if (!bookRowsOnly && !anchors.has(entry.word)) anchors.set(entry.word, entry.order);
    // Literal word/gloss/IPA match only, no editorial conflict or alias inference.
    const exact = entry.gradingReview?.status !== 'requires_editorial_policy_review'
      ? (byWord.get(entry.word) ?? []).find(item => !consumed.has(item.id) && item.k === entry.display!.meaning_display &&
        (edition.edition === '1.7.4' ? item.p === (entry.pronunciation?.ipa ?? '') :
          (!entry.pronunciation?.ipa || item.p === entry.pronunciation.ipa))) : undefined;
    if (exact) { consumed.add(exact.id); rows.push({ ...exact, book: entry }); continue; }
    const identity = localBookIdentity(entry);
    if (ids.has(identity.id) || nums.has(identity.num) || seenIds.has(identity.id) || seenNums.has(identity.num))
      throw new Error('Conflicting study identity');
    seenIds.add(identity.id); seenNums.add(identity.num);
    rows.push({ ...identity, sourceIndex: entry.order, sourceNumber: entry.id,
      w: entry.word, k: entry.display.meaning_display, k_short: entry.display.meaning_display,
      p: entry.pronunciation?.ipa ?? '', s: [], group: sectionGroup(entry.section),
      conceptId: `book:v1.5:${entry.section}:${entry.concept}`, conceptLabel: entry.concept,
      majorConceptLabel: entry.chunk || entry.concept, category: entry.section,
      type: entry.section === '숙어' ? 'idiom' : /\s/.test(entry.word) ? 'phrase' : 'word',
      localBook: true, book: entry });
  }
  if (bookRowsOnly) {
    // Same stable order as the full merge restricted to book rows. Historical
    // restoration never consumes the remaining legacy rows or their ranks.
    const section = new Map(edition.sections.map((name, index) => [name, index]));
    return rows.sort((a, b) => (section.get(a.book!.section) ?? 99) - (section.get(b.book!.section) ?? 99)
      || a.book!.order - b.book!.order);
  }
  // Different original meanings remain ordinary cards, not nested cards or links.
  const remaining = original.filter(item => !consumed.has(item.id));
  const entryByWord = new Map(edition.entries.map(entry => [entry.word, entry]));
  const sectionFor = (item: VocabItem) => item.book?.section ?? entryByWord.get(item.w)?.section ?? (item.group === 'APPENDIX' ? '부록' : item.group);
  const sectionAnchors = new Map<string, { source: number; order: number }[]>();
  for (const item of original) {
    const entry = entryByWord.get(item.w);
    if (!entry) continue;
    const section = item.group === 'APPENDIX' ? '부록' : item.group;
    if (entry.section !== section) continue;
    const points = sectionAnchors.get(section) ?? [];
    points.push({ source: item.sourceIndex, order: entry.order }); sectionAnchors.set(section, points);
  }
  for (const points of sectionAnchors.values()) points.sort((a, b) => a.source - b.source);
  const rank = (item: VocabItem) => {
    if (item.book) return item.book.order;
    if (anchors.has(item.w)) return anchors.get(item.w)! + 0.25;
    const points = sectionAnchors.get(sectionFor(item)) ?? [];
    let lo = 0, hi = points.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (points[mid].source <= item.sourceIndex) lo = mid + 1; else hi = mid; }
    return (points[Math.max(0, lo - 1)]?.order ?? Number.MAX_SAFE_INTEGER - 1) + 0.5;
  };
  const ranked = [...rows, ...remaining].map((item, index) => ({ item, index, rank: rank(item), section: edition.sections.indexOf(sectionFor(item)) }));
  ranked.sort((a, b) => (a.section < 0 ? 99 : a.section) - (b.section < 0 ? 99 : b.section) || a.rank - b.rank || a.index - b.index);
  return ranked.map(row => row.item);
}

let activeEdition: BookEdition | null = null;
export function getActiveBookEdition() { return activeEdition; }
/** Book placements are the default list, not the larger additive learning registry.
 * Extra original senses remain registered for old sessions/review and are opt-in here. */
export function selectBookOrderedItems(items: readonly VocabItem[], includeLegacy = false, hasBook = items.some(item => item.book)): VocabItem[] {
  if (!hasBook) return [...items];
  const book = orderInstalledIdiomSubset(items.filter(item => item.book && (includeLegacy || !item.book.historical)).sort((a, b) => a.book!.order - b.book!.order), includeLegacy);
  return includeLegacy ? [...book, ...items.filter(item => !item.book)] : book;
}
/** Only after complete pinned-file verification. No learner writes. */
export function activateLocalBook(edition: BookEdition) {
  if (activeEdition === edition) return;
  const items = createIntegratedWordbook(WORDBOOK_VOCAB, edition);
  registerStudyItems(items);
  activeEdition = edition;
}

/** Publish a verified revised edition, retaining old identities for bookmarks and
 * archived sessions. Historical content is not a source of current displayed meanings. */
export function activateRevisedBook(base: BookEdition, edition: BookEdition) {
  const index = indexOriginal(WORDBOOK_VOCAB);
  const current = projectEdition(WORDBOOK_VOCAB, edition, false, index);
  const currentIds = new Set(current.map(item => item.id));
  for (const item of projectEdition(WORDBOOK_VOCAB, base, true, index)) {
    if (!currentIds.has(item.id)) current.push({ ...item, book: { ...item.book!, historical: true } });
  }
  registerStudyItems(current);
  activeEdition = edition;
}
