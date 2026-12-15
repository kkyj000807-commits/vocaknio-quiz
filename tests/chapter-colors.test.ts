import { expect, it } from "vitest";
import { chapterTone } from "@/lib/chapter-colors";
import { shuffledCards } from "@/lib/wordbook-display";

it("keeps the printed chapter on book, choice and idiom labels without inferring unknown locations", () => {
  const inks = ["#00776E","#2E6AAD","#7555B2","#A74962","#8E620F","#A24E34","#3D6E8B"];
  for (const bg of ["#07080f", "#F8FAFC", "#F5F0E6"]) {
    ["101","201","301","401","501","502","601"].forEach((key, index) => {
      expect(chapterTone(key, bg)).toEqual(chapterTone("V" + key, bg));
      expect(chapterTone(key, bg)?.accent).toBe(inks[index]);
    });
    expect(chapterTone("APPENDIX", bg)).toEqual(chapterTone("부록", bg));
    expect(chapterTone("추가 숙어", bg)?.accent).toBe("#BA287B");
    expect(chapterTone("PERSONAL", bg)).toBeUndefined();
    expect(chapterTone(undefined, bg)).toBeUndefined();
  }
});

it("keeps a random study order stable across bookmarks, mastery and search", () => {
  const source = Array.from({ length: 40 }, (_, num) => ({ num: num + 2 ** 40 }));
  const order = shuffledCards(source, 100);
  expect(order).not.toEqual(source);
  expect(order).not.toEqual(shuffledCards(source, 101));
  const remaining = source.filter((_, i) => i % 3 !== 1);
  expect(shuffledCards(remaining, 100)).toEqual(order.filter(item => remaining.includes(item)));
  expect(source[0].num).toBe(2 ** 40);
});
