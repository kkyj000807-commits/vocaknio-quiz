import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import { expect, it, vi } from 'vitest';
import { isLogicSkill, isPassageRelation } from '@/lib/sentence-completion';
import { parseCompressedReview } from '@/lib/result-review';

it('passes the actual book entry to the same expanded dictionary after quiz and review answers', () => {
  for (const name of ['quiz', 'wrong-quiz']) {
    const file = ts.createSourceFile(name + '.tsx', fs.readFileSync('app/' + name + '.tsx', 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const calls: ts.JsxSelfClosingElement[] = [];
    const visit = (node: ts.Node) => {
      if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(file) === 'LearningDetails') calls.push(node);
      ts.forEachChild(node, visit);
    };
    visit(file);
    expect(calls.length).toBe(1);
    const call = calls[0];
    const props = Object.fromEntries(call.attributes.properties.filter(ts.isJsxAttribute).map(attr => [
      attr.name.getText(file), attr.initializer && ts.isJsxExpression(attr.initializer) ? attr.initializer.expression?.getText(file) : '',
    ]));
    expect(props).toEqual({ itemId: 'q.item.id', bookEntry: 'q.item.book',
      ...(name === 'wrong-quiz' ? { reviewPreview: '' } : {}) });
    let answerGate = false;
    for (let parent = call.parent; parent; parent = parent.parent) {
      if (ts.isBinaryExpression(parent) && parent.getText(file).startsWith('answered &&')) answerGate = true;
    }
    expect(answerGate).toBe(true);
  }
});

it('keeps scoped practice reachable during storage protection while record editing remains guarded', () => {
  const source = fs.readFileSync('app/(tabs)/wordbook.tsx', 'utf8');
  const file = ts.createSourceFile('wordbook.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const gates: string[] = [];
  let count = 0;
  const visit = (node: ts.Node) => {
    if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(file) === 'WordbookPractice') {
      count++;
      for (let parent = node.parent; parent; parent = parent.parent) {
        if (ts.isConditionalExpression(parent) || ts.isBinaryExpression(parent)) gates.push(parent.getText(file));
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  expect(count).toBe(1);
  expect(gates.filter(gate => gate.includes('storageIssue'))).toEqual([]);
  expect(source).toContain('readOnly={!!storageIssue || isUpdatingMaster}');
  const backup = fs.readFileSync('components/learning-backup-settings.tsx', 'utf8');
  expect(backup).not.toContain('교재 파일은 별도로');
});

// Execute the actual screen's preparation closure, not a second implementation.
// Rendering and device interaction remain separate acceptance gates.
function preparation() {
  const file = ts.createSourceFile('quiz.tsx', fs.readFileSync('app/quiz.tsx', 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let initializer = '';
  const requestDeclarations = new Map<string, string>();
  const names = ['fragment', 'retry', 'logicSkill', 'logicRelation', 'invalidLogicSelection', 'recallFirst', 'invalidRetry', 'requestKey'];
  const visit = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node)) {
      const name = node.name.getText(file);
      if (name === 'prepareQuestions') initializer = node.initializer!.getText(file);
      if (names.includes(name)) requestDeclarations.set(name, node.getText(file));
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  if (!initializer) throw new Error('Actual quiz preparation missing');
  const declarations = names.map(name => {
    const declaration = requestDeclarations.get(name);
    if (!declaration) throw new Error(`Actual quiz request missing ${name}`);
    return `const ${declaration};`;
  }).join('\n');
  return ts.transpileModule(`(() => { ${declarations} return (${initializer}); })()`, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 },
  }).outputText;
}

it('continues the exact scope after unreadable records without saving, migrating, or regrading them', async () => {
  const source = preparation();
  const selectedScope = { rangeId: 'book-idioms', query: 'same selection', concept: 'same concept', includeMastered: true, bookmarksOnly: false };
  const items = [{ num: 1000000001 }, { num: 1000000002 }];
  const questions = new Map(items.map(item => [item.num, { item, mode: 'flashcard' }]));
  const setters = Object.fromEntries([...source.matchAll(/\b(set[A-Z]\w+)\(/g)].map(match => [match[1], vi.fn()]));
  const scopeOptions: unknown[] = [];
  const ctx = {
    ...setters, printedSection: undefined, practiceOnlyRef: { current: false }, isMovingRef: { current: false }, sessionCompletedRef: { current: false },
    questionViewStatesRef: { current: new Map() }, sessionIdRef: { current: '' }, failureStage: '', cancelled: false,
    wordbookScope: JSON.stringify(selectedScope), wordbookRequest: selectedScope, requestKey: 'same-request', mode: 'flashcard', count: 2,
    params: {}, isLogicSkill, isPassageRelation, parseCompressedReview, useMemo: (factory: () => unknown) => factory(),
    rangeStart: 1, rangeEnd: 2, rangeId: 'book-idioms', choiceLang: 'korean', itemNums: [], reviewKeys: ['book-target:exact'],
    parseWordbookPracticeRequest: JSON.parse,
    loadQuizSessionForStudy: vi.fn().mockRejectedValue(new Error('unreadable original')),
    loadMastered: vi.fn(), loadSenseLearningState: vi.fn(), loadBookmarks: vi.fn(),
    createEmptySenseLearningState: () => ({ targets: {} }), practiceMasteredKeys: () => [],
    getWordbookPracticeItems: vi.fn((_scope: unknown) => items),
    createScopedQuizPreparation: vi.fn((options: unknown) => {
      scopeOptions.push(options);
      return { candidates: items, questions, acceptItem: (num: number) => questions.has(num) };
    }),
    practiceCandidate: (item: unknown) => item,
    createEmptyAdaptiveHistory: () => ({ recentSessions: [] }),
    selectAdaptiveItemNums: vi.fn(({ acceptItem }: { acceptItem: (num: number) => boolean }) => items.map(item => item.num).filter(acceptItem)),
    prepareAdaptiveQuizSession: vi.fn(), saveQuizSession: vi.fn(),
    getQuizStorageIssue: () => 'original record unreadable', createEmptyQuestionViewState: () => ({}),
  };
  const prepare = vm.runInNewContext(source, ctx) as (practice?: boolean) => Promise<void>;
  await expect(prepare()).rejects.toThrow('unreadable original');
  await prepare(true);
  expect(ctx.practiceOnlyRef.current).toBe(true);
  expect(ctx.loadQuizSessionForStudy).toHaveBeenCalledTimes(1);
  expect(ctx.loadMastered).not.toHaveBeenCalled();
  expect(ctx.loadSenseLearningState).not.toHaveBeenCalled();
  expect(ctx.prepareAdaptiveQuizSession).not.toHaveBeenCalled();
  expect(ctx.saveQuizSession).not.toHaveBeenCalled();
  expect(scopeOptions[0]).toMatchObject({ mode: 'flashcard', count: 2, itemNums: items.map(item => item.num),
    learningTargetKeys: ['book-target:exact'], allowMeaningFallback: false });
  expect(ctx.getWordbookPracticeItems.mock.calls[0][0]).toEqual(selectedScope);
  expect(setters.setQuestions).toHaveBeenLastCalledWith([...questions.values()]);
  expect(setters.setQuestionsReady).toHaveBeenLastCalledWith(true);
  expect(setters.setSessionNotice).toHaveBeenLastCalledWith(expect.stringContaining('이 탭에서만 유지'));
});

function logicPreparation(params: Record<string, string | undefined>) {
  const source = preparation();
  const setters = Object.fromEntries([...source.matchAll(/\b(set[A-Z]\w+)\(/g)].map(match => [match[1], vi.fn()]));
  const items = [{ num: 101, id: 'logic-roles-first' }, { num: 102, id: 'logic-roles-second' }];
  const learning = { targets: {} };
  const history = { sessions: [] };
  const ctx = {
    ...setters, params, printedSection: undefined, isLogicSkill, isPassageRelation, parseCompressedReview, useMemo: (factory: () => unknown) => factory(),
    mode: params.mode ?? 'sentence-completion', rangeStart: 100, rangeEnd: 110, count: 2, rangeId: 'exact-range',
    choiceLang: 'korean', itemNums: [101, 102], reviewKeys: ['sentence:logic-roles-first'], wordbookScope: undefined,
    practiceOnlyRef: { current: false }, isMovingRef: { current: false }, sessionCompletedRef: { current: false },
    questionViewStatesRef: { current: new Map() }, sessionIdRef: { current: '' }, failureStage: '', cancelled: false,
    loadQuizSessionForStudy: vi.fn().mockResolvedValue({ session: null, archived: false }),
    loadMastered: vi.fn().mockResolvedValue([]), loadSenseLearningState: vi.fn().mockResolvedValue(learning),
    loadLearningSnapshot: vi.fn().mockResolvedValue({ learning, history }),
    createEmptySenseLearningState: () => ({ targets: {} }), practiceMasteredKeys: () => [],
    buildLogicFeedback: vi.fn(() => ({ multipliers: { 'sentence:logic-roles-first': 3 } })),
    getQuizCandidateItems: vi.fn(() => items),
    practiceCandidate: (item: typeof items[number]) => ({ num: item.num, learningKey: `sentence:${item.id}`,
      learningPriority: 4, scheduleEligible: true }),
    createEmptyAdaptiveHistory: () => ({ recentSessions: [] }),
    selectAdaptiveItemNums: vi.fn(() => items.map(item => item.num)),
    prepareAdaptiveQuizSession: vi.fn().mockResolvedValue(items.map(item => item.num)),
    buildQuizQuestions: vi.fn(() => items.map(item => ({ item, mode: 'sentence-completion' }))),
    createEmptyQuestionViewState: () => ({}), saveQuizSession: vi.fn().mockResolvedValue(undefined),
    getQuizStorageIssue: () => null,
  };
  return { ctx, setters, history, run: vm.runInNewContext(source, ctx) as (practiceOnly?: boolean) => Promise<void> };
}

it.each([
  { logicSkill: 'unknown' },
  { logicSkill: '' },
  { logicSkill: '__proto__' },
  { logicSkill: 'roles', mode: 'kor-choice' },
  { logicPractice: '0' },
  { logicPractice: '1', mode: 'syn-context' },
  { logicRelation: 'unknown' },
  { logicRelation: 'contrast', mode: 'kor-choice' },
])('rejects invalid generated practice before restoring, widening, or writing: %j', async params => {
  const { ctx, run } = logicPreparation(params);
  await expect(run()).rejects.toThrow('Invalid logic training selection');
  await expect(run(true)).rejects.toThrow('Invalid logic training selection');
  expect(ctx.failureStage).toBe('CONTENT_PREPARE');
  expect(ctx.loadQuizSessionForStudy).not.toHaveBeenCalled();
  expect(ctx.loadLearningSnapshot).not.toHaveBeenCalled();
  expect(ctx.loadSenseLearningState).not.toHaveBeenCalled();
  expect(ctx.getQuizCandidateItems).not.toHaveBeenCalled();
  expect(ctx.buildQuizQuestions).not.toHaveBeenCalled();
  expect(ctx.prepareAdaptiveQuizSession).not.toHaveBeenCalled();
  expect(ctx.saveQuizSession).not.toHaveBeenCalled();
});

it('never widens compressed practice after a missing or invalid fragment', async () => {
  for (const hash of ['retry:bad', 'retry:{"nums":[],"keys":[]}']) {
    const { run, ctx } = logicPreparation({ mode: 'kor-choice', recallFirst: '1', '#': hash });
    await expect(run()).rejects.toThrow('Missing exact recall targets');
    await expect(run(true)).rejects.toThrow('Missing exact recall targets');
    expect(ctx.loadQuizSessionForStudy).not.toHaveBeenCalled();
    expect(ctx.getQuizCandidateItems).not.toHaveBeenCalled();
  }
});

it('waits for a missing web edition without drawing from the old section or overwriting the session', async () => {
  const { ctx, setters, run } = logicPreparation({ mode: 'syn-choice' });
  Object.assign(ctx, { itemNums: [], reviewKeys: [], rangeId: 'v301', printedSection: 'V301', getActiveBookEdition: () => null });
  await run();
  await run(true);
  expect(setters.setWaitingForBook).toHaveBeenLastCalledWith(true);
  expect(ctx.getQuizCandidateItems).not.toHaveBeenCalled();
  expect(ctx.prepareAdaptiveQuizSession).not.toHaveBeenCalled();
  expect(ctx.saveQuizSession).not.toHaveBeenCalled();
  Object.assign(ctx, { rangeId: 'all', printedSection: undefined });
  await run();
  expect(ctx.getQuizCandidateItems).toHaveBeenCalledOnce();
});

it('keeps the focused request identity and hands unmodified schedules to the queued selector', async () => {
  const { ctx, run } = logicPreparation({ logicPractice: '1', logicSkill: 'roles', logicRelation: 'listing' });
  await run();
  expect(JSON.parse(ctx.loadQuizSessionForStudy.mock.calls[0][0])).toMatchObject({
    mode: 'sentence-completion', logicPractice: '1', logicSkill: 'roles', logicRelation: 'listing', rangeId: 'exact-range',
    itemNums: [101, 102], reviewKeys: ['sentence:logic-roles-first'],
  });
  expect(ctx.loadLearningSnapshot).not.toHaveBeenCalled();
  expect(ctx.loadSenseLearningState).toHaveBeenCalledOnce();
  expect(ctx.buildLogicFeedback).not.toHaveBeenCalled();
  expect(ctx.getQuizCandidateItems).toHaveBeenCalledWith(expect.objectContaining({ logicSkill: 'roles', logicRelation: 'listing', allowMeaningFallback: false }));
  expect(ctx.prepareAdaptiveQuizSession).toHaveBeenCalledWith(expect.objectContaining({ candidates: [
    { num: 101, learningKey: 'sentence:logic-roles-first', learningPriority: 4, scheduleEligible: true },
    { num: 102, learningKey: 'sentence:logic-roles-second', learningPriority: 4, scheduleEligible: true },
  ] }));
  expect(ctx.buildQuizQuestions).toHaveBeenCalledWith(expect.objectContaining({ logicSkill: 'roles',
    itemNums: [101, 102], learningTargetKeys: ['sentence:logic-roles-first'], preserveItemOrder: true, allowMeaningFallback: false }));
});

it('keeps the same focused scope during storage recovery without interpreting an absent history as evidence', async () => {
  const { ctx, run } = logicPreparation({ logicPractice: '1', logicSkill: 'roles' });
  ctx.loadQuizSessionForStudy.mockRejectedValue(new Error('unreadable original'));
  await expect(run()).rejects.toThrow('unreadable original');
  await run(true);
  expect(ctx.practiceOnlyRef.current).toBe(true);
  expect(ctx.loadLearningSnapshot).not.toHaveBeenCalled();
  expect(ctx.buildLogicFeedback).not.toHaveBeenCalled();
  expect(ctx.prepareAdaptiveQuizSession).not.toHaveBeenCalled();
  expect(ctx.saveQuizSession).not.toHaveBeenCalled();
  expect(ctx.getQuizCandidateItems).toHaveBeenCalledWith(expect.objectContaining({ mode: 'sentence-completion', logicSkill: 'roles',
    rangeId: 'exact-range', itemNums: [101, 102], learningTargetKeys: ['sentence:logic-roles-first'], allowMeaningFallback: false }));
  expect(ctx.buildQuizQuestions).toHaveBeenCalledWith(expect.objectContaining({ mode: 'sentence-completion', logicSkill: 'roles',
    rangeId: 'exact-range', itemNums: [101, 102], learningTargetKeys: ['sentence:logic-roles-first'], allowMeaningFallback: false }));
  expect(ctx.selectAdaptiveItemNums).toHaveBeenCalledWith(expect.objectContaining({ candidates: [
    expect.objectContaining({ learningKey: 'sentence:logic-roles-first' }), expect.objectContaining({ learningKey: 'sentence:logic-roles-second' }),
  ] }));
});
