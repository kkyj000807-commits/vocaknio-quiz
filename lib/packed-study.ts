import type { BookEntry } from './book-edition';
import type { VocabGroup } from './vocab';

// Wire format only. The build checks every reconstructed row (including key
// order, which matters for existing serialized sessions) against the original.
export type PackedVocabRow = [
  number, string, number, number | string, string, string, string, VocabGroup,
  string, string, string, string[],
];

export function unpackVocabRow(row: PackedVocabRow) {
  const [num, id, sourceIndex, sourceNumber, w, k, p, group, conceptId, conceptLabel, majorConceptLabel, s] = row;
  return { num, id, sourceIndex, sourceNumber, w, k, p, group, conceptId, conceptLabel, majorConceptLabel, s };
}

type Display = [string, unknown[], unknown[], string[]] | [string, unknown[], unknown[], string[], string[], string[]];
type Pronunciation = [string, string, string | null] | [string, string, string | null, string | null];
export type PackedStudyRow = [
  string, number, string, string, string[], string, string, number | null, boolean,
  Display, Pronunciation, [string] | [string, boolean], number?,
];

export function unpackStudyRow(row: PackedStudyRow): BookEntry {
  const [id, order, section, word, appIds, concept, chunk, chapter, automaticGrading, d, p, g, printedNumber] = row;
  const display = d.length === 6
    ? { meaning_display: d[0], annotations: d[1], examples: d[2], synonym_hints: d[3], approved_aliases: d[4], patterns: d[5] }
    : { meaning_display: d[0], annotations: d[1], examples: d[2], patterns: d[3] };
  const pronunciation = p.length === 4
    ? { ipa: p[0], korean_pronunciation: p[1], korean_pronunciation_status: p[2], pronunciation_status: p[3] }
    : { ipa: p[0], korean_pronunciation: p[1], pronunciation_status: p[2] };
  const gradingReview = g.length === 2 ? { status: g[0], original_answer_preserved: g[1] } : { status: g[0] };
  const entry: BookEntry = { id, order, section, word, appIds, concept, chunk, chapter, automaticGrading, display, pronunciation, gradingReview };
  if (printedNumber !== undefined) entry.printedNumber = printedNumber;
  return entry;
}
