import type { BookEntry } from "@/lib/book-edition";
import { getIdiomBookPlacement } from "@/lib/idiom-book-order";
import { getStudyVocab, normalizeWord, type VocabItem } from "@/lib/vocab";

type BookRow = Pick<VocabItem, "book">;
let indexedRows: readonly BookRow[] | undefined;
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

/** Display location only. Spelling alone never chooses a translation or a grading sense. */
export function getQuizBookReference(word: string, meaning = "", itemId?: string, rows: readonly BookRow[] = getStudyVocab()) {
  if (rows !== indexedRows) {
    indexedRows = rows;
    byWord = new Map();
    for (const { book } of rows) {
      if (!book || book.historical) continue;
      const key = normalizeWord(book.word);
      const entries = byWord.get(key);
      if (entries) entries.push(book);
      else byWord.set(key, [book]);
    }
  }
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
