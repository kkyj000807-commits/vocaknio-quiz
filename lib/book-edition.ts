import edition from '@/assets/book-edition-v1.5.json';
import { VOCAB_BY_ID } from '@/lib/vocab';

export interface BookEntry {
  historical?: boolean;
  printedNumber?: number;
  id: string; order: number; section: string; word: string; appIds: string[];
  concept: string; chunk: string; chapter: number | null; automaticGrading: boolean;
  display?: { meaning_display: string; annotations: unknown[]; examples: unknown[]; patterns: string[];
    synonym_hints?: string[]; approved_aliases?: string[] };
  pronunciation?: { ipa: string; korean_pronunciation: string; pronunciation_status: string | null;
    korean_pronunciation_status?: string | null };
  gradingReview?: { status: string; original_answer_preserved?: boolean };
}
export interface BookEdition {
  schema: number; edition: string; datasetSha256: string; pdfSha256: string;
  privateContent: boolean; sections: string[]; sourceCounts: Record<string, number>; entries: BookEntry[];
  canonicalSha256: string; localFileSha256?: string; marker?: string;
}
// Legacy imports and offline fallback only; the current public book is already verified.
let legacyEdition: BookEdition | undefined;
export function getLegacyBookEdition(): BookEdition {
  return legacyEdition ??= JSON.parse(edition.payload) as BookEdition;
}
export function bookMeanings(entry: BookEntry, source = getLegacyBookEdition()): string {
  if (source.privateContent && entry.display) return entry.display.meaning_display;
  return [...new Set(entry.appIds.map(id => VOCAB_BY_ID.get(id)?.k).filter(Boolean))].join(' / ');
}
export function bookNotes(entry: BookEntry, source = getLegacyBookEdition()): string[] {
  if (!source.privateContent || !entry.display) return [];
  return bookStudyDetails(entry).map(note => `${note.label}: ${note.text}${note.source ? ` · 출처: ${note.source}` : ''}`);
}
export interface BookStudyDetail { label: string; text: string; source?: string }
// Pure projection of supplied editorial content. Never invent corrections, senses or aliases.
export function bookStudyDetails(entry: BookEntry): BookStudyDetail[] {
  if (!entry.display) return [];
  const project = (values: unknown[], fallback: string): BookStudyDetail[] => values.flatMap(value => {
    if (typeof value === 'string') return value.trim() ? [{ label: fallback, text: value }] : [];
    if (!value || typeof value !== 'object') return [];
    const note = value as Record<string, unknown>;
    if (typeof note.text !== 'string' || !note.text.trim()) return [];
    return [{ label: typeof note.kind === 'string' ? note.kind : fallback, text: note.text,
      ...(typeof note.source === 'string' ? { source: note.source } : {}) }];
  });
  const seen = new Set<string>();
  return [...project(entry.display.annotations, '학습 주석'), ...project(entry.display.examples, '예문')].filter(note => {
    const key = JSON.stringify([note.text.trim().replace(/\s+/g, ' '), note.source ?? '']);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
/** Presentation only: retain distinct senses, omit exact repeated patterns. */
export function bookStudyPatterns(entry: BookEntry): string[] {
  const normalize = (text: string = '') => text.trim().replace(/\s+/g, ' ');
  const seen = new Set([entry.word, entry.concept, entry.chunk, entry.display?.meaning_display ?? '',
    ...bookStudyDetails(entry).map(note => note.text)].map(normalize));
  return (entry.display?.patterns ?? []).filter(pattern => {
    const key = normalize(pattern);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
export function bookNeedsEditorialReview(entry: BookEntry): boolean {
  return entry.gradingReview?.status === 'requires_editorial_policy_review';
}
export function bookPronunciation(entry: BookEntry): string {
  if (!entry.pronunciation) return '';
  const ipa = entry.pronunciation.ipa || 'IPA 미확인';
  const korean = entry.pronunciation.korean_pronunciation.trim();
  return korean ? `${ipa} · ${korean.startsWith('≈') ? korean : `≈ ${korean}`}` : ipa;
}
export function selectBookEntries(section: string, concept: string, search: string, source = getLegacyBookEdition()): BookEntry[] {
  const query = search.trim().toLowerCase();
  return source.entries.filter(entry => (!section || entry.section === section) &&
    (!concept || entry.concept === concept) && (!query ||
      [entry.word, entry.concept, entry.chunk, bookMeanings(entry, source)].some(text => text.toLowerCase().includes(query))));
}
