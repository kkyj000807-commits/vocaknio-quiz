import batch from "@/data/context-swaps.json";
import { bookNeedsEditorialReview } from "@/lib/book-edition";
import { getActiveBookEdition } from "@/lib/integrated-wordbook";
import { VOCAB_BY_ID, type VocabItem } from "@/lib/vocab";

export type ContextSwap = typeof batch.rows[number];
const lessons = new Map(batch.rows.map(row => [row.id, row]));

// A swap illustrates a particular construction. It never becomes a quiz answer.
export function getContextSwap(item: VocabItem) {
  const entry = item.book;
  const lesson = lessons.get(entry?.id ?? item.id);
  if (!lesson || item.referenceOnly || lesson.word !== item.w || lesson.gloss !== item.k) return;
  if (entry) {
    const edition = getActiveBookEdition();
    if (entry.historical || bookNeedsEditorialReview(entry) || entry.section !== lesson.section ||
        edition?.datasetSha256 !== batch.editionHash || edition.marker !== "FINETUNE_PUBLIC_STUDY_CONTENT" ||
        edition.entries[entry.order - 1] !== entry || entry.word !== lesson.word ||
        entry.display?.meaning_display !== lesson.gloss) return;
  } else {
    const source = VOCAB_BY_ID.get(item.id);
    if (lesson.section !== "APPENDIX" || !item.appendixSeries || !source?.appendixSeries ||
        source.num !== item.num || source.w !== lesson.word || source.k !== lesson.gloss) return;
  }
  return lesson;
}
