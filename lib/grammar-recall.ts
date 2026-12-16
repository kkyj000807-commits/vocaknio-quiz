import chapters from "@/data/grammar-outline.json";
import storage, { GRAMMAR_RECALL_KEY, LOGIC_RECALL_KEY } from "@/lib/learning-storage";
import { withLearningStorageLock, writeLearningJournal } from "@/lib/learning-write-journal";

export const grammarChapters = chapters;
export const grammarTopics = chapters.flatMap((chapter, index) =>
  chapter.topics.map(topic => ({ ...topic, chapter: index })));
export type GrammarMark = "again" | "known";
export type GrammarRecord = { note?: string; mark?: GrammarMark };
export type GrammarProgress = Record<string, GrammarRecord>;
// User's printed contents. Only chapter titles and page numbers are supplied.
const pairs = [
  ["로직트리 개요", 7, 21], ["역접 ①: 역접", 35, 43],
  ["역접 ②: 양보", 51, 59], ["역접 ③: 통념반박", 67, 75],
  ["나열", 83, 91], ["상술 ①: 예시", 99, 107], ["상술 ②: 인과", 115, 123],
  ["상술 ③: 부연", 131, 139], ["구두점", 147, 155], ["함축", 163, 171],
] as const;
export const logicChapters = pairs.flatMap(([name, first, second], pair) =>
  [first, second].map((page, part) => {
    const index = pair * 2 + part;
    const title = name + (part ? " ②" : " ①");
    const label = `CHAPTER ${index + 1}  ${title}`;
    return { title, index, page, label,
      topics: [{ id: "logic-" + (index + 1), title: "핵심 메시지", chapter: index }] };
  }));
export const logicTopics = logicChapters.flatMap(ch => ch.topics);
export const logicColumns = [logicChapters.slice(0, 10), logicChapters.slice(10)];
const grammarIds = new Set(grammarTopics.map(topic => topic.id));
const logicIds = new Set(logicTopics.map(topic => topic.id));

// Compare wording, not inferred understanding. Match Unicode equivalents and ignore spacing only.
export function compareMessage(reference: string, draft: string) {
  const units = (s: string) => Array.from(s.normalize("NFC").replace(/\s+/gu, ""));
  const a = units(reference), b = units(draft);
  if (!a.length || !b.length) return;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === a.length && i === b.length) return "메모와 일치 · 공백 제외";
  const excerpt = (s: string[]) => s.slice(i, i + 8).join("") || "(끝)";
  return `첫 차이 · 메모 ‘${excerpt(a)}’ / 인출 ‘${excerpt(b)}’`;
}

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

export function parseGrammar(raw: string | null, logic = false): GrammarProgress {
  const ids = logic ? logicIds : grammarIds;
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

export async function loadGrammar(logic = false) {
  return parseGrammar(await storage.getItem(logic ? LOGIC_RECALL_KEY : GRAMMAR_RECALL_KEY), logic);
}

// One atomic record, independent of quiz grading, session recovery and legacy snapshots.
export function saveGrammar(id: string, previous: GrammarRecord | undefined,
  edit: { note: string } | { mark: GrammarMark }, logic = false) {
  const key = logic ? LOGIC_RECALL_KEY : GRAMMAR_RECALL_KEY;
  const ids = logic ? logicIds : grammarIds;
  return withLearningStorageLock(async () => {
    const before = await storage.getItem(key);
    const current = parseGrammar(before, logic);
    const row = current[id];
    if (!ids.has(id) || ("note" in edit
      ? !edit.note.trim() || row?.note !== previous?.note
      : row?.mark !== previous?.mark)) throw new Error("Grammar revision conflict");
    current[id] = { ...row, ...edit };
    const after = JSON.stringify(current);
    if (storage.compareAndSet) {
      await writeLearningJournal(storage, [[key, after]], new Map([[key, before]]));
    } else {
      // A single native key does not need a multi-key recovery entry.
      await storage.setItem(key, after);
    }
    return current;
  });
}
