import fs from "node:fs";
import { URL } from "node:url";
import vm from "node:vm";
import ts from "typescript";
import React from "react";
import * as jsx from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_QUIZ_MODE, QUIZ_MODES, RANGES, STUDY_QUIZ_MODES, isPausedStudyMode } from "@/lib/vocab";
import { buildWordbookPracticeHref, parseWordbookPracticeRequest, type WordbookPracticeScope } from "@/lib/wordbook-practice";

// Exercise the actual setup component without mounting native modules, loading
// learner storage, or navigating a real session. The PNG is an inert fixture.
function renderSetup(localContent = false, wordbook?: { scope: WordbookPracticeScope; label: string; availableCount: number; hasLocalContent: boolean; counts?: Record<string, number | undefined>; searchPending?: boolean }) {
  const buttons: { label: string; selected?: boolean; press: () => void }[] = [];
  const push = vi.fn();
  const save = vi.fn();
  const load = vi.fn(async () => ({ choiceLang: "english" }));
  const state: unknown[] = []; let cursor = 0;
  const effects: (() => void)[] = [];
  const testReact = { ...React,
    useState: (initial: unknown) => {
      const index = cursor++;
      if (!(index in state)) state[index] = initial;
      return [state[index], (value: unknown) => { state[index] = typeof value === 'function' ? value(state[index]) : value; }];
    },
    useEffect: (effect: () => void) => { effects.push(effect); },
  };
  const label = (node: React.ReactNode): string => React.Children.toArray(node).map(child => {
    if (React.isValidElement<{ children?: React.ReactNode }>(child)) return label(child.props.children);
    return typeof child === "string" || typeof child === "number" ? String(child) : "";
  }).join("");
  const element = (tag: string) => function Host(props: {
    children?: React.ReactNode; onPress?: () => void; accessibilityState?: { selected?: boolean };
  }) {
    if (props.onPress) buttons.push({ label: label(props.children), selected: props.accessibilityState?.selected, press: props.onPress });
    return React.createElement(tag, {}, props.children);
  };
  const dependencies: Record<string, unknown> = {
    react: testReact, "react/jsx-runtime": jsx,
    "react-native": { View: element("div"), Text: element("span"), ScrollView: element("div"), Pressable: element("button"),
      Image: () => null, StyleSheet: { create: (value: unknown) => value }, Platform: { OS: "web" }, Alert: { alert: vi.fn() } },
    "expo-router": { useRouter: () => ({ push }) }, "expo-haptics": {},
    "react-native-reanimated": { __esModule: true, default: { View: element("div") }, FadeIn: { duration: () => ({}) } },
    "@/components/screen-container": { ScreenContainer: element("div") },
    "@/lib/layout": { SCROLL_END_PADDING: 16, STUDY_PAGE_GUTTER: 12, STUDY_CARD_PADDING: 12, MIN_TOUCH_TARGET: 44 },
    "@/lib/vocab": { DEFAULT_QUIZ_MODE, STUDY_QUIZ_MODES, RANGES, COUNTS: [5, 10, 20, 30] },
    "@/hooks/use-colors": { useColors: () => ({ primary: "#456", foreground: "#222", muted: "#666", card: "#fff", border: "#ddd" }) },
    "@/hooks/use-study-vocab": { useStudyVocab: () => localContent ? [{ localBook: true }] : [] },
    "@/constants/brand": { PRODUCT_NAME: "FINETUNE", PRODUCT_PHILOSOPHY: "Study" },
    "@/lib/quiz-engine": { getQuizCandidateItems: () => [] },
    "@/lib/store": { loadQuizSettings: load, saveQuizSettings: save },
    "@/lib/wordbook-practice": { buildWordbookPracticeHref },
    "@/hooks/use-wordbook-practice": { useWordbookPractice: () => ({ counts: wordbook?.counts ?? Object.fromEntries(QUIZ_MODES.map(mode => [mode.id, wordbook?.availableCount ?? 0])) }) },
    "@/assets/images/finetune-home-v2.png": "image-fixture",
  };
  const source = fs.readFileSync(new URL(wordbook ? "../components/wordbook-practice.tsx" : "../app/(tabs)/index.tsx", import.meta.url), "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  } }).outputText;
  const exports: { default?: React.ComponentType; WordbookPractice?: React.ComponentType<NonNullable<typeof wordbook>> } = {};
  vm.runInNewContext(compiled, { exports, require: (name: string) => {
    if (!(name in dependencies)) throw new Error(`Unexpected setup dependency: ${name}`);
    return dependencies[name];
  } });
  const render = () => { cursor = 0; buttons.length = 0; return renderToStaticMarkup(wordbook
    ? React.createElement(exports.WordbookPractice!, wordbook) : React.createElement(exports.default!)); };
  const html = render();
  return { html, buttons, push, save, load, effects, render };
}

describe("study setup starts with Korean meaning and keeps other modes available", () => {
  it('explains the device-book self-assessment boundary with the meaning default', () => {
    const { html, buttons } = renderSetup(true);
    expect(html).not.toContain('v1.5 단권화 전체 구성');
    expect(html).not.toContain('3초 인출');
    expect(buttons.find(button => button.label.includes('정확한 뜻 4택'))?.selected).toBe(true);
  });
  it("keeps meaning as default and puts both contextual synonym modes first", () => {
    expect(STUDY_QUIZ_MODES.map(mode => mode.id)).toEqual([
      "kor-choice", "syn-context", "syn-context-basic", "syn-choice", "syn-kor-choice", "definition-choice",
    ]);
    const { html, buttons } = renderSetup();
    const positions = STUDY_QUIZ_MODES.map(mode => buttons.findIndex(button => button.label.includes(mode.desc)));
    expect(positions.every((at, i) => at >= 0 && (!i || at > positions[i - 1]))).toBe(true);
    expect(html).not.toMatch(/3초 인출|직접 입력|그 외 학습 방식/);
    expect(buttons.find(button => button.label.includes("정확한 뜻 4택"))?.selected).toBe(true);
  });

  it("shows every section immediately and starts all-range practice without overwriting saved settings", () => {
    const { html, buttons, push, save } = renderSetup();
    expect(html).not.toContain("전체 구간");
    expect(buttons.some(button => button.label === "핵심")).toBe(false);
    const ranges = buttons.filter(button => RANGES.some(range => range.label === button.label));
    expect(ranges[0]).toMatchObject({ label: "전체", selected: true });
    expect(ranges).toHaveLength(RANGES.length - 1);
    for (const range of RANGES.filter(range => range.id !== 'book-b')) expect(ranges.some(button => button.label === range.label)).toBe(true);
    expect(html).not.toContain('보카바이블');
    expect(html).not.toContain('보카니오');
    expect(html).toContain('숙어+관용어구');
    expect(html).toContain('부록');
    buttons.find(button => button.label === "문제 풀기→")!.press();
    const all = RANGES.find(range => range.id === "all")!;
    expect(push).toHaveBeenCalledWith({ pathname: "/quiz", params: {
      mode: "kor-choice", rangeStart: all.start, rangeEnd: all.end, count: 10, rangeId: "all", choiceLang: "korean",
    } });
    expect(save).not.toHaveBeenCalled();
  });
  it('does not use or overwrite old English-choice preferences for the new meaning default', async () => {
    const view = renderSetup();
    view.effects.forEach(effect => effect()); await Promise.resolve(); view.render();
    view.buttons.find(button => button.label === '문제 풀기→')!.press();
    expect(view.push.mock.calls[0][0].params).toMatchObject({ mode: 'kor-choice', choiceLang: 'korean' });
    expect(view.save).not.toHaveBeenCalled();
  });
  it.each(STUDY_QUIZ_MODES.map(mode => [mode.id, mode.desc]))('can select and start retained mode %s', (id, description) => {
    const view = renderSetup();
    view.buttons.find(button => button.label.includes(description))!.press(); view.render();
    view.buttons.find(button => button.label === '문제 풀기→')!.press();
    expect(view.push.mock.calls[0][0].params.mode).toBe(id);
  });
  it('does not display exam entry or any exam file prompts', () => {
    const { html, buttons } = renderSetup(true);
    expect(html).not.toMatch(/대학 기출|기출 열기|기출 자료가 필요/);
    expect(buttons.some(button => button.label === '문제 풀기→')).toBe(true);
  });
});

describe("old exam entry points", () => {
  const readRoute = (route: string, params: Record<string, string>) => {
    const source = fs.readFileSync(new URL(route, import.meta.url), "utf8");
    const compiled = ts.transpileModule(source, { compilerOptions: {
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
    } }).outputText;
    const Redirect = () => null;
    const exports: { default?: () => React.ReactElement<{ href?: string }> } = {};
    vm.runInNewContext(compiled, { exports, require: (name: string) => {
      if (name === "react/jsx-runtime") return jsx;
      if (name === "expo-router") return { Redirect, useLocalSearchParams: () => params };
      if (name === "@/lib/vocab") return { isPausedStudyMode };
      if (name === "@/lib/wordbook-practice") return { parseWordbookPracticeRequest };
      return {}; // Don't mount quiz runtime, storage, or native modules.
    } });
    const element = exports.default!();
    return { redirected: element.type === Redirect, href: element.props.href };
  };
  it("returns old exam routes to study selection rather than mounting an import screen or quiz", () => {
    expect(readRoute("../app/(tabs)/exam.tsx", {})).toEqual({ redirected: true, href: "/" });
    expect(readRoute("../app/quiz.tsx", { mode: "sentence-completion" })).toEqual({ redirected: true, href: "/" });
    const scope = { rangeId: RANGES.find(range => range.group === 'V301')!.id,
      concept: '', query: '', bookmarksOnly: false, includeMastered: false };
    expect(readRoute("../app/quiz.tsx", {
      '#': `wordbook:${JSON.stringify({ ...scope, mode: "sentence-completion", count: 10 })}`,
    })).toEqual({ redirected: true, href: "/" });
    for (const mode of ["kor-choice", "syn-context", "syn-context-basic"]) {
      expect(readRoute("../app/quiz.tsx", { mode }).redirected).toBe(false);
    }
  });
});

describe('wordbook section practice setup', () => {
  const scope: WordbookPracticeScope = { rangeId: RANGES.find(range => range.group === 'V301')!.id,
    concept: '선택 개념', query: 'selected', bookmarksOnly: true, includeMastered: false };
  const setup = (availableCount = 250) => renderSetup(true, { scope, label: 'V301', availableCount, hasLocalContent: true });
  it('keeps the panel open but never starts practice on stale search rows', () => {
    const fixture = { scope, label: 'V301', availableCount: 30, hasLocalContent: true, searchPending: true };
    const view = renderSetup(true, fixture);
    view.buttons[0].press();
    expect(view.render()).toContain('검색 결과를 확인하는 중이에요.');
    view.buttons.find(button => button.label === '검색 중…')!.press();
    expect(view.push).not.toHaveBeenCalled();
    expect(view.buttons.some(button => button.label.startsWith('뜻 확인 학습'))).toBe(false);
    fixture.searchPending = false;
    fixture.scope = { ...scope, query: 'new result' };
    view.render();
    view.buttons.find(button => button.label === '학습 시작 · 10문제')!.press();
    expect(view.push).toHaveBeenCalledWith(buildWordbookPracticeHref(fixture.scope, 'kor-choice', 10));
  });
  it('stays collapsed until opened and defaults to ten meaning questions', () => {
    const view = setup();
    expect(view.html).not.toContain('문제 수');
    view.buttons.find(button => button.label.startsWith('이 범위 학습'))!.press();
    const html = view.render();
    expect(html).toContain('V301'); expect(html).toContain('선택 개념');
    expect(html).toContain('유형 선택 · 뜻고르기');
    expect(html).toContain('자동채점은 검수된 단어만');
    view.buttons.find(button => button.label === '학습 시작 · 10문제')!.press();
    expect(view.push).toHaveBeenCalledWith(buildWordbookPracticeHref(scope, 'kor-choice', 10));
    expect(view.save).not.toHaveBeenCalled();
  });
  it.each([5, 10, 20, 30])('lets the learner choose %s questions', count => {
    const view = setup(); view.buttons[0].press(); view.render();
    view.buttons.find(button => button.label === `${count}개`)!.press(); view.render();
    view.buttons.find(button => button.label === `학습 시작 · ${count}문제`)!.press();
    expect(JSON.parse(decodeURIComponent(new URL(view.push.mock.calls[0][0], 'https://fixture.invalid').hash.slice(1)).slice('wordbook:'.length)).count).toBe(count);
  });
  it('does not present school exam numbers as a filtered vocabulary section', () => {
    const view = setup(); view.buttons[0].press(); view.render();
    view.buttons.find(button => button.label.startsWith('유형 선택'))!.press(); view.render();
    expect(view.render()).not.toContain('대학 기출');
  });
  it.each(QUIZ_MODES.filter(option => option.id !== 'sentence-completion').map(option => [option.id, option.title]))('starts explicit type %s without dropping section filters', (mode, title) => {
    const view = setup(); view.buttons[0].press(); view.render();
    view.buttons.find(button => button.label.startsWith('유형 선택'))!.press(); view.render();
    view.buttons.find(button => button.label === title)!.press(); view.render();
    view.buttons.find(button => button.label.startsWith('학습 시작'))!.press();
    expect(view.push).toHaveBeenCalledWith(buildWordbookPracticeHref(scope, mode as typeof DEFAULT_QUIZ_MODE, 10));
  });
  it('bounds a short selection and does not navigate an empty one', () => {
    const short = setup(2); short.buttons[0].press(); short.render();
    short.buttons.find(button => button.label === '학습 시작 · 2문제')!.press();
    expect(JSON.parse(decodeURIComponent(new URL(short.push.mock.calls[0][0], 'https://fixture.invalid').hash.slice(1)).slice('wordbook:'.length)).count).toBe(2);
    const empty = setup(0); empty.buttons[0].press(); empty.render();
    empty.buttons.find(button => button.label === '이 유형의 문제가 없어요')!.press();
    expect(empty.push).not.toHaveBeenCalled();
  });
  it("does not start an old recall mode or auto-grade unreviewed book items", () => {
    const view = renderSetup(true, { scope, label: '숙어', availableCount: 0, hasLocalContent: true,
      counts: { 'kor-choice': 0, flashcard: 7 } });
    view.buttons[0].press(); view.render();
    view.buttons.find(button => button.label.startsWith('유형 선택'))!.press();
    expect(view.render()).not.toMatch(/뜻 확인 학습|3초 인출|직접 입력/);
    view.buttons.find(button => button.label === '이 유형의 문제가 없어요')!.press();
    expect(view.push).not.toHaveBeenCalled();
    expect(view.save).not.toHaveBeenCalled();
  });
  it.each(['flashcard', 'syn-type'] as const)('keeps previously saved %s links decodable', mode => {
    const url = new URL(buildWordbookPracticeHref(scope, mode, 5), 'https://fixture.invalid');
    const saved = decodeURIComponent(url.hash.slice(1)).slice('wordbook:'.length);
    expect(parseWordbookPracticeRequest(saved)).toEqual({ ...scope, mode, count: 5 });
  });
  it('uses verified mode counts instead of visible rows and blocks unavailable or pending modes', () => {
    const view = renderSetup(true, { scope, label: 'V301', availableCount: 250, hasLocalContent: true,
      counts: { 'kor-choice': 2, 'syn-choice': 0, 'definition-choice': undefined, flashcard: 30 } });
    view.buttons[0].press(); view.render();
    expect(view.buttons.some(button => button.label === '학습 시작 · 2문제')).toBe(true);
    view.buttons.find(button => button.label.startsWith('유형 선택'))!.press(); view.render();
    view.buttons.find(button => button.label === '동의어 실전형 · 없음')!.press(); view.render();
    expect(view.buttons.some(button => button.label === '학습 시작 · 2문제')).toBe(true);
    view.buttons.find(button => button.label === '정의고르기')!.press();
    expect(view.render()).toContain('출제 가능한 문제 확인 중');
    view.buttons.find(button => button.label === '확인 중…')!.press();
    expect(view.push).not.toHaveBeenCalled();
  });
});
