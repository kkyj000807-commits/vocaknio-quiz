import type { BookEntry } from "@/lib/book-edition";
import { getIdiomBookPlacement } from "@/lib/idiom-book-order";
import { getRangeItems, getStudyRevision, getStudyVocab, getVocabHeadwordRows, normalizeWord, RANGES, type VocabItem } from "@/lib/vocab";

type BookRow = Pick<VocabItem, "book">;
let indexedRows: readonly BookRow[] | undefined;
let revision = -1;
let hasVolumeOne = false;
let byWord = new Map<string, BookEntry[]>();

const glossUnits = (value: string) => value.split(/[;,/·]/u)
  .map(part => part.replace(/\([^)]*\)/gu, "").replace(/^~\s*/u, "")
    .replace(/\s+/gu, "").trim())
  .filter(Boolean);

function printedScope(entry: BookEntry): string | undefined {
  const section = entry.section === "숙어"
    ? getIdiomBookPlacement(entry.id)?.section ?? entry.concept
    : entry.section;
  if (/^V?(?:101|201|301|401|501|502|601)$/u.test(section)) return section.replace(/^V/u, "");
  if (section === "부록" || section === "APPENDIX") return "부록";
  if (section === "추가 숙어") return section;
}

function indexBook(rows: readonly BookRow[]) {
  if (rows !== indexedRows || revision !== getStudyRevision()) {
    revision = getStudyRevision();
    hasVolumeOne = false;
    indexedRows = rows;
    byWord = new Map();
    for (const { book } of rows) {
      if (!book || book.historical) continue;
      if (book.section !== "숙어" && printedScope(book)) hasVolumeOne = true;
      const key = normalizeWord(book.word);
      const entries = byWord.get(key);
      if (entries) entries.push(book);
      else byWord.set(key, [book]);
    }
  }
}

// Display-only headword locations, independent of the active quiz range and
// of the sense used to grade. The two supplementary lists share some IDs.
let supplements: Map<string, string[]> | undefined;
export function choiceBookLocations(word: string, rows: readonly BookRow[] = getStudyVocab()) {
  if (!word.trim()) return "";
  indexBook(rows);
  if (!supplements) {
    supplements = new Map();
    for (const range of RANGES.filter(r => r.id.startsWith("final-"))) {
      for (const item of getRangeItems(range)) {
        const key = normalizeWord(item.w);
        supplements.set(key, [...(supplements.get(key) ?? []), range.label]);
      }
    }
  }
  const key = normalizeWord(word);
  const locations = new Set<string>();
  for (const entry of byWord.get(key) ?? []) {
    const section = printedScope(entry);
    if (section) locations.add(entry.section === "숙어" && section !== "추가 숙어" ? "숙어 " + section : section);
  }
  for (const name of supplements.get(key) ?? []) locations.add(name);
  return [...locations].join(" · ") || "범주제외";
}

/** Only assign a location, never substitute a new answer or a learning ID.
 * Source IDs decide volume one. Idioms lack appIds, so only a unique printed
 * location can place an already gradable occurrence of that expression. */
export function printedQuizPool(group: string, idiomsOnly = false): VocabItem[] | undefined {
  indexBook(getStudyVocab());
  if (!hasVolumeOne) return undefined;
  const scope = idiomsOnly ? group : group === "APPENDIX" ? "부록" : group.slice(1);
  const result: VocabItem[] = [];
  for (const [word, entries] of byWord) {
    if (idiomsOnly && !entries.every(entry => entry.section === "숙어")) continue;
    if (scope !== "전체" && !entries.some(entry => printedScope(entry) === scope)) continue;
    for (const item of getVocabHeadwordRows(word)) {
      const linked = entries.filter(entry => entry.appIds.includes(item.id));
      const locations = linked.length ? linked : entries;
      if ((scope === "전체" || locations.every(entry => printedScope(entry) === scope)) &&
          (linked.length || locations.every(entry => entry.section === "숙어"))) result.push(item);
    }
  }
  return result;
}

/** Display location only. Spelling alone never chooses a translation or a grading sense. */
export function getQuizBookReference(word: string, meaning = "", itemId?: string, rows: readonly BookRow[] = getStudyVocab()) {
  indexBook(rows);
  const entries = byWord.get(normalizeWord(word)) ?? [];
  const paired = itemId ? entries.filter(entry => entry.appIds.includes(itemId)) : [];
  const candidates = paired.length ? paired : entries;
  const sought = new Set(glossUnits(meaning));
  const exact = candidates.filter(entry =>
    glossUnits(entry.display?.meaning_display ?? "").some(unit => sought.has(unit)));
  const scopes = new Set((exact.length ? exact : candidates).map(printedScope));
  const scope = scopes.size === 1 ? [...scopes][0] : undefined;
  // Return only a matching unit verbatim, never an unrelated sense from the same row.
  const gloss = exact.length === 1 ? exact[0].display?.meaning_display.split(/[;,/·]/u)
    .map(part => part.trim()).find(part => glossUnits(part).some(unit => sought.has(unit))) : undefined;
  return { scope, gloss };
}

/** Printed location, not synonym evidence. A merged or ambiguous sense must
 * not inherit an unrelated heading just because the spelling matches. */
export function quizMemoryGroup(word: string, meaning: string, rows: readonly BookRow[] = getStudyVocab()) {
  const ref = getQuizBookReference(word, meaning, undefined, rows);
  if (ref.scope !== '301' && ref.scope !== '502') return;
  const entries = byWord.get(normalizeWord(word))?.filter(e => e.section === 'V' + ref.scope);
  if (!entries?.length) return;
  const entry = entries.length === 1 && ref.gloss ? entries[0] : undefined;
  const title = [entry?.concept?.replace(/^\d+\.\s*/, ''), entry?.chunk]
    .filter((part, i, list) => part && list.indexOf(part) === i).join(' → ');
  return { scope: ref.scope, title };
}
