import { VOCAB_BY_ID, VOCAB_META } from "@/lib/vocab";

const conceptsById = new Map(VOCAB_META.concepts.map(concept => [concept.id, concept]));

/** This is the book's explicit classification, never an inferred hypernym graph. */
export function getTextbookConceptPosition(itemId: string) {
  const item = VOCAB_BY_ID.get(itemId);
  const concept = item?.conceptId ? conceptsById.get(item.conceptId) : undefined;
  if (!item || !concept || !concept.label ||
      item.conceptLabel !== concept.label || item.majorConceptLabel !== concept.majorLabel) return null;
  return {
    itemId: item.id,
    itemGroup: item.group,
    conceptId: concept.id,
    conceptGroup: concept.group,
    // One-level categories should not render the same label twice.
    labels: [...new Set([concept.majorLabel, concept.label].filter(Boolean))],
  };
}

