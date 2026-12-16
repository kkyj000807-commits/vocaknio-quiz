import { bookNeedsEditorialReview } from '@/lib/book-edition';
import { getActiveBookEdition } from '@/lib/integrated-wordbook';
import { getContextSynonymSenses, hasSenseQuestionMapping } from '@/lib/sense-questions';
import { getStudyVocab, type VocabItem } from '@/lib/vocab';
import { wrongReviewExample } from '@/lib/wrong-review-example';
import { reviewedCardPair } from '@/lib/context-clues';

/** Only called after revealing the meaning and opening this wordbook card. */
export function getWordbookContextDrill(item: VocabItem) {
  const entry = item.book;
  if (!entry || entry.historical || item.localBook || item.referenceOnly) return;
  const expected = reviewedCardPair(entry.id);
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
