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

// Navigation only: do not reassign G201 numbers or create new learning keys.
export const grammarMap = [
  { name: "문장 구조·일치", start: 1, end: 4 },
  { name: "시제·가정법", start: 5, end: 8 },
  { name: "관계사·문장 연결", start: 9, end: 12 },
  { name: "준동사·태·조동사", start: 13, end: 16 },
  { name: "비교·도치·강조", start: 17, end: 19 },
  { name: "명사·수식·전치사", start: 20, end: 24 },
].map(group => ({
  ...group,
  chapters: grammarChapters.slice(group.start - 1, group.end),
  topics: grammarTopics.filter(t => t.chapter >= group.start - 1 && t.chapter < group.end),
}));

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
