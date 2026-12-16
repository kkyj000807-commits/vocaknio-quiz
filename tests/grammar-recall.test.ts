import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@react-native-async-storage/async-storage", () => ({ default: {
  getItem: vi.fn(), setItem: vi.fn(), removeItem: vi.fn(), multiSet: vi.fn(),
} }));
import storage, { GRAMMAR_RECALL_KEY, INDEXED_LEARNING_KEYS } from "@/lib/learning-storage";
import { grammarChapters, grammarTopics, loadGrammar, parseGrammar, saveGrammar } from "@/lib/grammar-recall";

describe("G201 recall", () => {
  const device = new Map<string, string>();
  beforeEach(() => {
    device.clear();
    device.set("vocaknio_mastered", "[12]");
    vi.spyOn(storage, "getItem").mockImplementation(async k => device.get(k) ?? null);
    vi.spyOn(storage, "setItem").mockImplementation(async (k, v) => { device.set(k, v); });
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
