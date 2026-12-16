import { beforeEach, describe, expect, it, vi } from "vitest";
import storage, { GRAMMAR_RECALL_KEY, INDEXED_LEARNING_KEYS } from "@/lib/learning-storage";
import { grammarColumns, printedTopicNumber, grammarCounts, grammarChapters, grammarTopics, loadGrammar, parseGrammar, saveGrammar } from "@/lib/grammar-recall";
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
