import { beforeEach, describe, expect, it, vi } from "vitest";
import { grammarReading } from "@/lib/grammar-reading";
import storage, { GRAMMAR_RECALL_KEY, INDEXED_LEARNING_KEYS, LOGIC_RECALL_KEY } from "@/lib/learning-storage";
import { grammarColumns, printedTopicNumber, grammarCounts, grammarChapters, grammarTopics, loadGrammar, parseGrammar, saveGrammar,
  compareMessage, logicChapters, logicTopics } from "@/lib/grammar-recall";
vi.mock("@react-native-async-storage/async-storage", () => ({ default: {
  getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn(), multiSet: vi.fn(),
} }));

describe("G201 recall", () => {
  const device = new Map<string, string>();
  beforeEach(() => {
    device.clear();
    device.set("vocaknio_mastered", "[12]");
    vi.spyOn(storage, "getItem").mockImplementation(async k => device.get(k) ?? null);
    vi.spyOn(storage, "setItem").mockImplementation(async (k, v) => { device.set(k, v); });
  });

it("preserves the GP page columns, original caption case and printed numbering", () => {
    expect(grammarColumns.map(column => column.length)).toEqual([12, 12]);
    expect(grammarColumns.flat().map(ch => ch.title)).toEqual(grammarChapters.map(ch => ch.title));
    expect(grammarColumns[0][7].label).toBe("Chapter 08. 가정법 ②");
    expect(grammarColumns[1][0].label).toBe("CHAPTER 13. 동명사");
    expect(grammarColumns[0].at(-1)?.topics.at(-1)?.id).toBe("059");
    expect(grammarColumns[1][0].topics[0].id).toBe("060");
    expect(grammarColumns.flatMap(col => col.flatMap(ch => ch.topics.map(t => t.id)))).toEqual(grammarTopics.map(t => t.id));
    expect(["105","106","107"].map(printedTopicNumber)).toEqual(["105.", "106", "107."]);
  });

  it("keeps all 20 chapter pages and their independent recall keys in photo order", () => {
    expect(logicChapters.map(c => c.page)).toEqual([7,21,35,43,51,59,67,75,83,91,99,107,115,123,131,139,147,155,163,171]);
    expect(logicChapters[6].title).toBe("역접 ③: 통념반박 ①");
    expect(logicChapters[11].title).toBe("상술 ①: 예시 ②");
    expect(logicChapters[19].title).toBe("함축 ②");
    expect(new Set([...logicTopics,...grammarTopics].map(t => t.id)).size).toBe(140);
  });

  it("does not merge a logic message, assessment or conflict with GP", async () => {
    await saveGrammar("001", undefined, { note: "문법" });
    const orig = device.get(GRAMMAR_RECALL_KEY);
    const first = await saveGrammar("logic-1", undefined, { note: "통념" }, true);
    await saveGrammar("logic-1", first["logic-1"], { mark: "again" }, true);
    expect(grammarCounts(logicTopics, await loadGrammar(true))).toEqual({known:0,again:1,remaining:19});
    expect(device.get(GRAMMAR_RECALL_KEY)).toBe(orig);
    const raw = device.get(LOGIC_RECALL_KEY);
    await expect(saveGrammar("logic-1", undefined, { note: "stale" }, true)).rejects.toThrow();
    await expect(saveGrammar("001", undefined, { note: "wrong key" }, true)).rejects.toThrow();
    expect(device.get(LOGIC_RECALL_KEY)).toBe(raw);
    expect(await loadGrammar()).toEqual({"001":{note:"문법"}});
  });

  it("contrasts wording without grading non-answers or ignoring negation and scope", () => {
    expect(compareMessage("일부만", "일부 만")).toContain("일치");
    expect(compareMessage("일부만", "전체")).toContain("첫 차이");
    expect(compareMessage("인과 아님", "인과")).toContain("아님");
    expect(compareMessage("인과 아님", " ")).toBeUndefined();
  });

  it("keeps 101 readings separate from notes and hidden until recall comparison", async () => {
    const points = grammarTopics.filter(t => grammarReading(t.id, false, false, false));
    expect(points).toEqual(grammarChapters[0].topics.map(t => ({ ...t, chapter: 0 })));
    expect(points.map(t => t.id)).toEqual(["001", "002", "003", "004"]);
    for (const { id } of points) {
      expect(grammarReading(id, true, false, true)).toBeUndefined();
      expect(grammarReading(id, false, true, false)).toBeUndefined();
      const p = grammarReading(id, false, true, true)!;
      expect(p).toEqual(grammarReading(id, false, false, false));
      expect(p.cue).toMatch(/^\d\d:\d\d:\d\d · \d\d:\d\d:\d\d$/);
      expect([p.rule, p.contrast, p.check, p.recall].every(s => s.trim())).toBe(true);
    }
    expect(await loadGrammar()).toEqual({});
  });

  it("does not treat memo-only study as successful recall", async () => {
    const first = await saveGrammar("001", undefined, { note: "rule" });
    expect(grammarCounts(grammarTopics, first)).toEqual({ known: 0, again: 0, remaining: 120 });
    const second = await saveGrammar("001", first["001"], { mark: "again" });
    const third = await saveGrammar("002", undefined, { mark: "known" });
    expect(grammarCounts(grammarColumns[0][0].topics, second).again).toBe(1);
    expect(grammarCounts(grammarTopics, third)).toEqual({ known: 1, again: 1, remaining: 118 });
    expect(grammarCounts(grammarColumns[0][1].topics, third).known).toBe(0);
  });

  it("keeps the printed 001–120 order, without duplicating shared 301 chapters", () => {
    expect(grammarChapters).toHaveLength(24);
    expect(grammarTopics.map(t => t.id)).toEqual(Array.from({ length: 120 }, (_, i) => String(i+1).padStart(3, "0")));
    expect(grammarTopics[0].title).toBe("1형식: 타동사 오해 자동사");
    expect(grammarTopics[105].title).toBe("such vs. so");
    expect(grammarTopics[119].title).toBe("that절 목적어 전치사");
    expect(INDEXED_LEARNING_KEYS).not.toContain(GRAMMAR_RECALL_KEY);
  });

  it("keeps notes on regrading and merges other topics without touching vocabulary", async () => {
    expect(await loadGrammar()).toEqual({});
    const saved = await saveGrammar("001", undefined, { note: "first" });
    await saveGrammar("002", undefined, { mark: "again" });
    const graded = await saveGrammar("001", saved["001"], { mark: "again" });
    await saveGrammar("001", graded["001"], { mark: "known" });
    expect(await loadGrammar()).toEqual({ "001": { mark: "known", note: "first" }, "002": { mark: "again" } });
    expect(device.get("vocaknio_mastered")).toBe("[12]");
    expect(device.size).toBe(2);
  });

  it("does not replace an edited note with another tab's stale draft", async () => {
    const saved = await saveGrammar("012", undefined, { note: "old" });
    await saveGrammar("012", saved["012"], { note: "new" });
    await expect(saveGrammar("012", saved["012"], { note: "stale" })).rejects.toThrow();
    await expect(saveGrammar("012", { note: "new" }, { note: " " })).rejects.toThrow();
    expect((await loadGrammar())["012"].note).toBe("new");
  });

  it("rejects unreadable or unknown records without clearing the original", async () => {
    for (const raw of ["{", "[]", "null", '{"121":{}}', '{"020":{"mark":"other"}}', '{"020":{"note":3}}']) {
      device.set(GRAMMAR_RECALL_KEY, raw);
      expect(() => parseGrammar(raw)).toThrow();
      await expect(saveGrammar("001", undefined, { mark: "known" })).rejects.toThrow();
      expect(device.get(GRAMMAR_RECALL_KEY)).toBe(raw);
    }
  });
});
