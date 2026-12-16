import chapters from "@/data/grammar-outline.json";
import storage, { GRAMMAR_RECALL_KEY } from "@/lib/learning-storage";
import { withLearningStorageLock, writeLearningJournal } from "@/lib/learning-write-journal";

export const grammarChapters = chapters;
export const grammarTopics = chapters.flatMap((chapter, index) =>
  chapter.topics.map(topic => ({ ...topic, chapter: index })));
export type GrammarMark = "again" | "known";
export type GrammarRecord = { note?: string; mark?: GrammarMark };
export type GrammarProgress = Record<string, GrammarRecord>;
const ids = new Set(grammarTopics.map(topic => topic.id));

// Display the two printed columns in reading order. Entry IDs remain unchanged.
export const grammarColumns = [0, 12].map(start =>
  grammarChapters.slice(start, start + 12).map((chapter, i) => {
    const index = start + i;
    const prefix = index === 7 ? "Chapter" : "CHAPTER";
    return { ...chapter, index, label: `${prefix} ${String(index + 1).padStart(2, "0")}. ${chapter.title}` };
  })
);

export function printedTopicNumber(id: string) {
  return id === "106" ? id : id + ".";
}

export function grammarCounts(items: readonly { id: string }[], progress: GrammarProgress) {
  const known = items.filter(t => progress[t.id]?.mark === "known").length;
  const again = items.filter(t => progress[t.id]?.mark === "again").length;
  return { known, again, remaining: items.length - known - again };
}

export function parseGrammar(raw: string | null): GrammarProgress {
  if (raw === null) return {};
  const data = JSON.parse(raw);
  if (!data || typeof data !== "object" || Array.isArray(data) ||
      !Object.entries(data).every(([key, item]) => {
        if (!ids.has(key) || !item || typeof item !== "object" || Array.isArray(item)) return false;
        const row = item as GrammarRecord;
        return Object.keys(row).every(k => k === "note" || k === "mark") &&
          (row.note === undefined || typeof row.note === "string") &&
          (row.mark === undefined || row.mark === "known" || row.mark === "again");
      })) throw new Error("Invalid grammar progress");
  return data;
}

export async function loadGrammar() {
  return parseGrammar(await storage.getItem(GRAMMAR_RECALL_KEY));
}

// One atomic record, independent of quiz grading, session recovery and legacy snapshots.
export function saveGrammar(id: string, previous: GrammarRecord | undefined,
  edit: { note: string } | { mark: GrammarMark }) {
  return withLearningStorageLock(async () => {
    const before = await storage.getItem(GRAMMAR_RECALL_KEY);
    const current = parseGrammar(before);
    const row = current[id];
    if (!ids.has(id) || ("note" in edit
      ? !edit.note.trim() || row?.note !== previous?.note
      : row?.mark !== previous?.mark)) throw new Error("Grammar revision conflict");
    current[id] = { ...row, ...edit };
    const after = JSON.stringify(current);
    if (storage.compareAndSet) {
      await writeLearningJournal(storage, [[GRAMMAR_RECALL_KEY, after]], new Map([[GRAMMAR_RECALL_KEY, before]]));
    } else {
      // A single native key does not need a multi-key recovery entry.
      await storage.setItem(GRAMMAR_RECALL_KEY, after);
    }
    return current;
  });
}
