import { expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import manifest from '../assets/public-book-manifest.json';
import { inspectPublicBook } from '../lib/public-book';
import { createIntegratedWordbook, activateRevisedBook } from '../lib/integrated-wordbook';
import { getStudyVocab, WORDBOOK_VOCAB, SECTION_RANGES, VOCAB, IDIOM_QUIZ_RANGES, STUDY_QUIZ_MODES, normalizeWord } from '../lib/vocab';
import { practiceCandidate, getWordbookPracticeItems } from '../lib/wordbook-practice';
import { getWordbookContextDrill } from '../lib/wordbook-context-drill';
import { getContextSwap } from '../lib/context-swaps';
import swaps from '../data/context-swaps.json';
import { getContextSynonymSenses } from '../lib/sense-questions';
import { createEmptySenseLearningState } from '../lib/learning-state';
import { selectAdaptiveItemNums, createEmptyAdaptiveHistory } from '../lib/adaptive-quiz';
import { getQuizCandidateItems, buildQuizQuestions, validateQuestion } from '../lib/quiz-engine';
import { createEmptyQuestionViewState, parseQuizSession, isQuizSessionContentCurrent } from '../lib/quiz-session';

it('preserves the complete ordered registry and restores 20 actual V301 synonym questions', async () => {
  const raw = fs.readFileSync('public/' + manifest.file);
  const data = await inspectPublicBook(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer);
  const current = createIntegratedWordbook(WORDBOOK_VOCAB, data.current);
  const ids = new Set(current.map(item => item.id));
  const historical = createIntegratedWordbook(WORDBOOK_VOCAB, data.historical)
    .filter(item => item.book && !ids.has(item.id)).map(item => ({ ...item, book: { ...item.book!, historical: true } }));
  activateRevisedBook(data.historical, data.current);
  assert.deepStrictEqual(getStudyVocab(), [...current, ...historical]);

  const linked = new Set<string>();
  const examples = new Set<string>();
  for (const [rangeId, count] of [['v501',828], ['v601',783], ['final-001',758], ['final-002',1000]] as const) {
    const scope = { rangeId, concept: '', bookmarksOnly: false, includeMastered: false, query: '' };
    const cards = getWordbookPracticeItems(scope, new Set(), null);
    const lessons = cards.filter(item => getContextSwap(item));
    console.log('Context links', rangeId, lessons.length, '/', cards.length);
    assert.equal(lessons.length, count);
    if (rangeId === 'final-001' || rangeId === 'final-002') {
      for (const id of ['final-word:850000136', 'final-word:850000178', 'final-word:850000537', 'final-word:850000539', 'final-word:850000547']) {
        assert.equal(lessons.filter(item => getContextSwap(item)?.id === id).length, 1);
      }
    }
    for (const card of lessons) {
      const row = getContextSwap(card)!;
      assert.equal(row.gloss, card.k);
      assert.equal(row.word, card.w);
      assert.equal(getContextSwap({ ...card, k: '다른 뜻' }), undefined);
      assert.equal(getContextSwap({ ...card, referenceOnly: true }), undefined);
      if (card.book) assert.equal(getContextSwap({ ...card, book: { ...card.book, historical: true } }), undefined);
      linked.add(row.id);
      assert.ok([row.definition, row.literal, row.natural, row.why, row.ko].every(t => t.trim()));
      assert.equal(new Set([row.target, ...row.swaps]).size, 3);
      for (const phrase of [row.target, ...row.swaps]) examples.add(row.prefix + phrase + row.suffix);
    }
  }
  assert.equal(linked.size, swaps.rows.length);
  for (const row of swaps.rows.filter(row => row.why.startsWith('“') && row.why.includes('”\n'))) {
    const [clue, reading] = row.why.split('”\n');
    assert.ok((row.prefix + row.target + row.suffix).includes(clue.slice(1)), row.id);
    assert.match(reading, /[가-힣]/);
  }
  assert.equal(examples.size, linked.size * 3);

  const combined = new Set<number>();
  const heads = new Set<string>();
  for (const [rangeId, length, digest] of [
    ['final-001', 800, 'd4f5d33d02d422abdedc3c3ac389182563f0c67335dc898ad2e1841b48e77733'],
    ['final-002', 1439, '5ecc5a3f1840b7b3fd9ee6812a255215d8878246fdac4ef09be73fa7890945be'],
  ] as const) {
    const scope = { rangeId, concept: '', bookmarksOnly: false, includeMastered: false, query: '' };
    const cards = getWordbookPracticeItems(scope, new Set(), null);
    const words = cards.map(item => item.w.trim().toLowerCase());
    assert.equal(words.length, length);
    assert.equal(new Set(words).size, length);
    assert.equal(createHash('sha256').update(cards.map(row => row.w + ':' + row.k).join('|')).digest('hex'), digest);
    const members = new Set(cards.map(row => row.num));
    for (const row of cards) {
      assert.ok(row.k.trim());
      assert.match(row.p, /^\/[^/]+\/( · \/[^/]+\/)*$/u, row.w);
      if (row.w === 'resume') assert.equal(row.p, '/rɪˈzum/');
      combined.add(row.num);
      heads.add(row.w.toLowerCase());
    }
    const opts = { mode: 'kor-choice', count: 10, rangeId } as const;
    const questions = buildQuizQuestions(opts);
    assert.equal(questions.length, 10);
    for (const q of questions) assert.ok(members.has(q.item.num) && q.item.appendixSeries && q.item.k === q.correct && validateQuestion(q));
    const one = cards[0];
    const itemNums = [one.num, VOCAB.find(row => !members.has(row.num))!.num];
    assert.deepEqual(getQuizCandidateItems({ ...opts, itemNums }), [one]);
    assert.deepEqual(getQuizCandidateItems({ ...opts, mode: 'syn-choice' }), []);
    assert.deepEqual(getQuizCandidateItems({ ...opts, itemNums: [] }), []);
    assert.deepEqual(getQuizCandidateItems({ ...opts, rangeId: 'final-003' }), []);
    const flash = buildQuizQuestions({ ...opts, itemNums, mode: 'flashcard' });
    assert.equal(flash.length, 1);
    assert.equal(flash[0].item.num, one.num);
    assert.ok(validateQuestion(flash[0]));
  }
  assert.equal(combined.size, 1884);
  assert.equal(heads.size, 1874);

  const idioms = data.current.entries.filter(e => e.section === '숙어');
  const union = new Set<number>();
  for (const r of IDIOM_QUIZ_RANGES.slice(1, -1)) {
    const terms = new Set(idioms.filter(e => e.concept === r.label).map(e => normalizeWord(e.word)));
    for (const { id: mode } of STUDY_QUIZ_MODES) {
      const options = { mode, count: 5, rangeId: r.id };
      const pool = getQuizCandidateItems(options);
      if (mode === 'kor-choice') {
        expect(pool.length, r.id).toBeGreaterThan(0);
        for (const item of pool) union.add(item.num);
      }
      assert.ok(pool.every(row => terms.has(normalizeWord(row.w))), r.id);
      const qs = buildQuizQuestions(options);
      if (mode === 'kor-choice') expect(qs.length, r.id).toBeGreaterThan(0);
      assert.ok(qs.every(q => terms.has(normalizeWord(q.item.w))), mode);
    }
  }
  const idiomOptions = { mode: 'kor-choice', count: 20, rangeId: 'idioms-all' } as const;
  expect(new Set(getQuizCandidateItems(idiomOptions).map(e => e.num))).toEqual(union);
  expect(getQuizCandidateItems({ ...idiomOptions, rangeId: 'idioms-999' })).toEqual([]);
  expect(getQuizCandidateItems({ ...idiomOptions, rangeId: 'idioms-601', itemNums: [978] })).toEqual([]);
  const mixed = { ...idiomOptions, rangeId: 'mix:v501,v601,idioms-501,idioms-301,final-001,final-002' };
  const expected = new Set(mixed.rangeId.slice(4).split(',').flatMap(rangeId =>
    getQuizCandidateItems({ ...idiomOptions, rangeId }).map(item => item.num)));
  const combinedPool = getQuizCandidateItems(mixed);
  expect(combinedPool).toHaveLength(expected.size);
  expect(new Set(combinedPool.map(item => item.num))).toEqual(expected);
  const picked = combinedPool.slice(-8).map(item => item.num);
  const drawn = buildQuizQuestions({ ...mixed, itemNums: [...picked, -1], preserveItemOrder: true });
  expect(drawn.map(q => q.item.num)).toEqual(picked);
  for (const rangeId of ['mix:', 'mix:v501,all', 'mix:v301,invalid', 'mix:idioms-101,idioms-all']) {
    expect(getQuizCandidateItems({ ...mixed, rangeId })).toEqual([]);
  }
  const both = getWordbookPracticeItems({ rangeId: 'mix:final-001,final-002', query: '', concept: '',
    includeMastered: false, bookmarksOnly: false }, new Set(), null);
  expect(both.length).toBe(1884);

  // Reuse the verified registry. The card must use the original, current
  // question and answer, not a second synonym/answer ledger.
  const card = (id: string) => getStudyVocab().find(row => row.book?.id === id && !row.book.historical)!;
  const word = card('study-00099');
  const idiom = card('study-16747');
  for (const [row, id, answer] of [[word, 'JBKROW000115', 'propose'], [idiom, 'JBKROW000641', 'with all their might']] as const) {
    expect(row.id).toBe(id);
    const [original] = getContextSynonymSenses(row);
    const drill = getWordbookContextDrill({ ...row });
    expect(drill?.sense).toBe(original);
    expect(drill?.correct.en).toBe(answer);
    expect(drill?.correct.id).toBe(original.correctId);
    expect(original.contextEn).toContain(original.evidence);
  }
  expect(getWordbookContextDrill(card('study-02363'))).toBeUndefined(); // conflate: broad vs mistaken identification
  expect(getWordbookContextDrill({ ...word, id: 'JBKROW002957' })).toBeUndefined(); // same book appIds
  expect(getWordbookContextDrill({ ...word, k: '입증하다' })).toBeUndefined();
  expect(getWordbookContextDrill({ ...word, conceptId: 'other-sense' })).toBeUndefined();
  expect(getWordbookContextDrill({ ...word, p: '' })).toBeUndefined();
  expect(getWordbookContextDrill({ ...word, localBook: true })).toBeUndefined();
  expect(getWordbookContextDrill({ ...word, book: { ...word.book! } })).toBeUndefined();
  expect(getWordbookContextDrill({ ...word, book: { ...word.book!, historical: true } })).toBeUndefined();
  expect(getWordbookContextDrill({ ...idiom, book: undefined })).toBeUndefined();
  // Recheck the Korean clue if an editor changes the quoted words in a drill.
  const clues = getStudyVocab().flatMap(row => {
    const drill = getWordbookContextDrill(row);
    if (!drill) return [];
    expect(drill.clueKo).toMatch(/[가-힣]/);
    expect(drill.sense.contextEn).toContain(drill.sense.evidence);
    return [[row.book!.id, drill.sense.id, drill.sense.evidence]];
  });
  expect(clues).toHaveLength(62);
  expect(createHash('sha256').update(JSON.stringify(clues.sort())).digest('hex'))
    .toBe('d09c63d50731bd9e64e88f9da1ffe86232a0c480ace9732248553dd854e89bce');

  // The old slices have 14,455 source rows assigned to a different printed section.
  const placements = new Map<string, string>();
  for (const entry of data.current.entries) {
    const scope = entry.section === '숙어' ? entry.concept : entry.section;
    for (const id of entry.appIds) placements.set(id, scope === '부록' ? 'APPENDIX' : scope);
  }
  const placed = new Map<string, string>();
  for (const range of SECTION_RANGES) {
    const pool = getQuizCandidateItems({ mode: 'kor-choice', rangeId: range.id, count: 20 });
    for (const row of pool) {
      assert.equal(placed.has(row.id), false, 'duplicate section: ' + row.id);
      placed.set(row.id, range.group!);
    }
  }
  for (const [id, group] of placements) assert.equal(placed.get(id), group, id);
  expect(placed.get('JBKROW000978')).toBe('V301'); // espouse: previously drawn from V101
  const all = getQuizCandidateItems({ mode: 'kor-choice', rangeId: 'all', count: 20 });
  expect(all).toHaveLength(VOCAB.length);
  const excluded = all.find(row => !placed.has(row.id))!;
  expect(excluded).toBeDefined();
  expect(getQuizCandidateItems({ mode: 'kor-choice', count: 1, itemNums: [excluded.num] })).toEqual([excluded]);

  const options = { mode: 'syn-choice', rangeId: 'v301', rangeStart: 8044, rangeEnd: 12897, count: 20, choiceLang: 'korean' } as const;
  const state = createEmptySenseLearningState();
  const candidates = getQuizCandidateItems(options).map(item => practiceCandidate(item, options.mode, state));
  let seed = 31;
  const random = vi.spyOn(Math, 'random').mockImplementation(() => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32));
  try {
    const itemNums = selectAdaptiveItemNums({ ...options, candidates, history: createEmptyAdaptiveHistory(), strategy: 'weighted' });
    const questions = buildQuizQuestions({ ...options, itemNums, preserveItemOrder: true });
    expect(questions).toHaveLength(20);
    expect(questions.every(q => q.mode === options.mode && q.choices.length === 4 && q.choices.filter(c => c.isCorrect).length === 1)).toBe(true);
    const states = questions.map(() => createEmptyQuestionViewState());
    states[0] = { ...states[0], answered: true, selectedChoice: 0 };
    const session = parseQuizSession(JSON.parse(JSON.stringify({ schema: 1, requestKey: 'v301-syn', sessionId: 'fixture',
      currentIndex: 1, completed: false, questions, states })));
    expect(session?.currentIndex).toBe(1);
    expect(session?.states[0].selectedChoice).toBe(0);
    expect(session && isQuizSessionContentCurrent(session)).toBe(true);
  } finally { random.mockRestore(); }
});
