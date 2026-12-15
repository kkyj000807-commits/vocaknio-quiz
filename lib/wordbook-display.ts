import bookOrder from "@/assets/wordbook-order.json";
import type { VocabItem, VocabRange } from "@/lib/vocab";

const managed = new Set(["V101", "V201", "V301", "V401", "V501", "V502", "V601"]);
const volumeOneSections = new Set([...managed, "APPENDIX", "부록"]);
const ranks = new Map(bookOrder.headwords.map((word, index) => [word, index]));
export type DisplayWord = VocabItem & { displaySourceIds?: string[]; displaySourceGroups?: string[]; displayDuplicates?: VocabItem[] };

/** A stable random rank per card until the learner toggles shuffle again. */
export function shuffledCards<T extends Pick<VocabItem, "num">>(items: readonly T[], seed: number): T[] {
  const rank = (num: number) => {
    let x = num ^ Math.imul(Math.floor(num / 0x100000000), 0x9e3779b1) ^ seed;
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    return (x ^ (x >>> 16)) >>> 0;
  };
  return [...items].sort((a, b) => rank(a.num) - rank(b.num) || a.num - b.num);
}

export function isVolumeOneWord(item: VocabItem): boolean {
  return item.type === "word" && volumeOneSections.has(item.book?.section ?? item.group);
}

/** Searching the book's main volume must not add unprinted legacy rows. */
export function includeLegacySearch(isPrivate: boolean, query: string, range: Pick<VocabRange, 'id' | 'group'>, edition?: string): boolean {
  // The revised book is authoritative, including idiom search. Old identities
  // remain available through bookmarks/review, never as extra search cards.
  if (edition === '1.7.4') return false;
  return isPrivate && !!query.trim() && range.id !== 'all' && !volumeOneSections.has(range.group ?? '');
}

/** Group only identical headwords for display. All underlying rows remain accessible. */
export function groupWordbookHeadwords(items: readonly DisplayWord[]): DisplayWord[] {
  const seen = new Map<string, DisplayWord>();
  const output: DisplayWord[] = [];
  for (const item of items) {
    if (!isVolumeOneWord(item)) { output.push(item); continue; }
    const key = item.w.trim().toLowerCase().replace(/\s+/g, ' ');
    const prior = key ? seen.get(key) : undefined;
    if (prior) {
      prior.displayDuplicates!.push(item);
      for (const id of item.displaySourceIds ?? [item.id]) if (!prior.displaySourceIds!.includes(id)) prior.displaySourceIds!.push(id);
      for (const group of item.displaySourceGroups ?? [item.group]) if (!prior.displaySourceGroups!.includes(group)) prior.displaySourceGroups!.push(group);
    } else {
      const copy = { ...item, displaySourceIds: [...(item.displaySourceIds ?? [item.id])],
        displaySourceGroups: [...(item.displaySourceGroups ?? [item.group])], displayDuplicates: [...(item.displayDuplicates ?? [])] };
      output.push(copy);
      if (key) seen.set(key, copy);
    }
  }
  return output;
}

/** Display folding only; never feed representatives back into quiz/store/migration. */
export function arrangeWordbook(
  items: readonly VocabItem[],
  statePartition: (item: VocabItem) => string = () => "",
  preserveOrder = false,
): DisplayWord[] {
  const sorted = items.map((item, index) => ({ item, index })).sort((a, b) => {
    if (preserveOrder) return a.index - b.index;
    const ra = managed.has(a.item.group) ? ranks.get(a.item.w) : undefined;
    const rb = managed.has(b.item.group) ? ranks.get(b.item.w) : undefined;
    return (ra ?? Number.MAX_SAFE_INTEGER) - (rb ?? Number.MAX_SAFE_INTEGER) || a.index - b.index;
  });
  const groups = new Map<string, DisplayWord>();
  const output: DisplayWord[] = [];
  for (const { item } of sorted) {
    // Only fully identical private content within its original section folds.
    // Original row/order/ID remain available, with independent record controls.
    const { id: bookId, order: bookOrderIndex, ...bookContent } = item.book ?? {};
    void bookId; void bookOrderIndex;
    // Exact values only: no case folding, punctuation removal, meaning overlap,
    // empty gloss merging, pronunciation loss or inferred synonym equivalence.
    const key = managed.has(item.group) && item.w.trim() && item.k.trim()
      ? JSON.stringify([item.w, item.k, item.p, item.type, item.referenceOnly ?? false,
        item.conceptLabel, item.majorConceptLabel, item.s, item.localBook ? bookContent : '', statePartition(item)])
      : `unmerged:${item.id}`;
    const prior = groups.get(key);
    if (prior) {
      prior.displaySourceIds!.push(item.id);
      prior.displayDuplicates!.push(item);
      if (!prior.displaySourceGroups!.includes(item.group)) prior.displaySourceGroups!.push(item.group);
    } else {
      const copy = { ...item, displaySourceIds: [item.id], displaySourceGroups: [item.group], displayDuplicates: [] };
      output.push(copy);
      groups.set(key, copy);
    }
  }
  return output;
}
