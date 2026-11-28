import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";
import { classifyQuizSwipe, getNextQuizIndex, canReorderQuizQuestion } from "@/lib/quiz-navigation";

describe("touch navigation without grading", () => {
  it("fades a fresh answer once but not a restored answer or a different card", () => {
    const source = readFileSync("hooks/use-quiz-answer-reveal.ts", "utf8");
    const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
    const calls: { duration: number; reduceMotion: string }[] = [];
    const progress = { value: 1 };
    const previous = { current: null };
    const exports: { useQuizAnswerReveal?: (id: string, index: number, answered: boolean, callback?: () => void) => { opacity: number };
      quizAnswerScrollTarget?: (top: number, card: number | null) => number | null } = {};
    vm.runInNewContext(compiled, { exports, require: (name: string) => name === "react"
      ? { useRef: () => previous, useLayoutEffect: (apply: () => void) => apply() }
      : { useSharedValue: () => progress, useAnimatedStyle: (style: () => unknown) => style(),
        withTiming: (value: number, options: typeof calls[number]) => { calls.push(options); return value; },
        Easing: { out: () => null }, ReduceMotion: { System: "system" } } });
    const update = exports.useQuizAnswerReveal!;
    let returns = 0;
    const go = () => { returns++; };
    expect(update("a", 0, true, go)).toEqual({ opacity: 1 });
    update("b", 1, false, go); update("b", 1, true, go); update("b", 1, true, go); update("a", 0, true, go);
    expect(calls).toHaveLength(1);
    expect(returns).toBe(1);
    expect(calls[0]).toMatchObject({ duration: 210, reduceMotion: "system" });
    const anchor = exports.quizAnswerScrollTarget!;
    expect(anchor(0, 96)).toBeNull();
    expect(anchor(106, 96)).toBeNull();
    expect(anchor(330, 96)).toBe(96);
    expect(anchor(330, null)).toBeNull();
  });
  it("starts the visual transition after the new question commits and never runs a second scroll animation", () => {
    const source = readFileSync("app/quiz.tsx", "utf8");
    const motion = source.slice(source.indexOf("  const presentedQuestionId"), source.indexOf("  const isBookmarked"));
    expect(motion).toContain("useLayoutEffect");
    expect(motion).toContain("scrollTo({ y: 0, animated: false })");
    expect(motion).toContain("reduceMotion: ReduceMotion.System");
    expect(motion).toContain("pendingCardDirection.current = null");
    expect(motion).not.toMatch(/saveQuizSession|recordOneAnswer|setCurrentIdx/);
    expect(source).not.toContain("scrollTo({ y: 0, animated: true })");
  });
  it("moves forward before answering without modifying responses", () => {
    const states = [{ answered: false }, { answered: false }];
    expect(getNextQuizIndex(0, states)).toBe(1);
    expect(states).toEqual([{ answered: false }, { answered: false }]);
  });
  it("returns to remaining questions at the end and never finishes unanswered work", () => {
    expect(getNextQuizIndex(2, [{ answered: false }, { answered: true }, { answered: true }])).toBe(0);
    expect(getNextQuizIndex(0, [{ answered: false }])).toBe(0);
    expect(getNextQuizIndex(2, [{ answered: true }, { answered: true }, { answered: true }])).toBeNull();
  });
  it("keeps vertical/diagonal movement and taps out of horizontal navigation", () => {
    expect(classifyQuizSwipe(-90, 15)).toBe("next");
    expect(classifyQuizSwipe(90, 15)).toBe("previous");
    expect(classifyQuizSwipe(10, 95)).toBeNull();
    expect(classifyQuizSwipe(60, 65)).toBeNull();
    expect(classifyQuizSwipe(20, 3)).toBeNull();
    expect(classifyQuizSwipe(NaN, 0)).toBeNull();
  });
  it("does not shuffle questions with an answer, draft, or revealed hint", () => {
    expect(canReorderQuizQuestion(undefined)).toBe(true);
    expect(canReorderQuizQuestion({ answered: false })).toBe(true);
    for (const state of [{ answered: true }, { typedAnswer: "draft" }, { hintLevel: 1 }, { revealed: true }, { mastered: true }]) {
      expect(canReorderQuizQuestion(state)).toBe(false);
    }
  });
});

// Run the real screen's touch callbacks; no DOM-only imitation of gesture logic.
function touchHandlers() {
  const source = readFileSync("app/quiz.tsx", "utf8");
  const handlers = source.slice(source.indexOf("  const handleWebTouchStart"), source.indexOf("  // 네이티브 제스처"));
  const moves: string[] = [];
  const suppressed = { current: 0 };
  const trace = { current: null };
  const code = ts.transpileModule(`${handlers}\nresult={handleWebTouchStart,handleWebTouchMove,handleWebTouchEnd};`, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText;
  const context = { result: undefined, Platform: { OS: "web" }, useCallback: (fn: unknown) => fn,
    webSwipeTraceRef: trace, suppressTouchPressUntilRef: suppressed, currentIdx: 3,
    handleNext: () => moves.push("next"), handlePrevious: () => moves.push("previous"), classifyQuizSwipe,
    getTouchPoint: (e: any, end = false) => { const t = (end ? e.nativeEvent.changedTouches : e.nativeEvent.touches)[0]; return { x: t.pageX, y: t.pageY }; },
  };
  vm.runInNewContext(code, context);
  const result = context.result as unknown as Record<"handleWebTouchStart" | "handleWebTouchMove" | "handleWebTouchEnd", (event: unknown) => void>;
  const event = (x: number, y: number, count = 1, editing = false) => ({
    target: { closest: () => editing },
    nativeEvent: { touches: Array.from({ length: count }, () => ({ pageX: x, pageY: y })), changedTouches: [{ pageX: x, pageY: y }] },
  });
  return { ...result, event, moves, suppressed };
}

it("screen responders navigate an unanswered card in both directions and suppress accidental answer taps", () => {
  const h = touchHandlers();
  h.handleWebTouchStart(h.event(220, 100));
  h.handleWebTouchMove(h.event(120, 105));
  h.handleWebTouchEnd(h.event(90, 105));
  expect(h.moves).toEqual(["next"]);
  expect(h.suppressed.current).toBeGreaterThan(Date.now());
  h.handleWebTouchStart(h.event(100, 100));
  h.handleWebTouchEnd(h.event(230, 105));
  expect(h.moves).toEqual(["next", "previous"]);
});

it("screen responders do not convert vertical scrolling, pinch or text editing into navigation", () => {
  const h = touchHandlers();
  h.handleWebTouchStart(h.event(100, 100));
  h.handleWebTouchMove(h.event(105, 155));
  h.handleWebTouchEnd(h.event(230, 160));
  h.handleWebTouchStart(h.event(100, 100, 2));
  h.handleWebTouchEnd(h.event(230, 100));
  h.handleWebTouchStart(h.event(100, 100, 1, true));
  h.handleWebTouchEnd(h.event(230, 100));
  expect(h.moves).toEqual([]);
});
