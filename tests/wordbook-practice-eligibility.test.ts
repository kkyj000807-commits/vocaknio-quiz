import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useWordbookPractice as renderPractice } from '@/hooks/use-wordbook-practice';
import type { SenseLearningState } from '@/lib/learning-state';
import type { QuizMode, VocabItem } from '@/lib/vocab';

const harness = vi.hoisted(() => ({
  value: null as unknown,
  cleanup: undefined as (() => void) | undefined,
  inspect: vi.fn(),
}));
vi.mock('react', () => ({
  useState: () => [harness.value, (next: unknown) => { harness.value = next; }],
  useEffect: (effect: () => (() => void) | undefined) => {
    harness.cleanup?.();
    harness.cleanup = effect();
  },
}));
vi.mock('@/lib/wordbook-practice', () => ({
  practiceMasteredKeys: () => ['mastered'],
  inspectWordbookPractice: harness.inspect,
}));

const state = { targets: {} } as SenseLearningState;
const items = [{ num: 21 }, { num: 44 }] as VocabItem[];
function renderPanel(mode: QuizMode = 'kor-choice', count = 10, rows = items, open = true, learning = state) {
  return renderPractice(open, rows, learning, false, mode, count);
}

beforeEach(() => {
  vi.useFakeTimers();
  harness.value = null;
  harness.inspect.mockReset().mockImplementation(async (_options, _state, limit) => ({ count: limit }));
});
afterEach(() => {
  harness.cleanup?.();
  harness.cleanup = undefined;
  vi.useRealTimers();
});

describe('wordbook practice eligibility', () => {
  it('does no work while closed and caps the selected mode at the requested count', async () => {
    renderPanel('kor-choice', 10, items, false);
    await vi.runAllTimersAsync();
    expect(harness.inspect).not.toHaveBeenCalled();
    renderPanel('syn-choice', 5);
    await vi.runAllTimersAsync();
    expect(harness.inspect).toHaveBeenCalledTimes(1);
    expect(harness.inspect).toHaveBeenCalledWith({
      mode: 'syn-choice', count: 5, itemNums: [21, 44], masteredTargetKeys: ['mastered'],
    }, state, 5, expect.any(Function));
    expect(renderPanel('syn-choice', 5).counts).toEqual({ 'syn-choice': 5 });
    expect(renderPanel('syn-choice', 20).counts['syn-choice']).toBeUndefined();
    await vi.runAllTimersAsync();
    expect(renderPanel('syn-choice', 20).counts['syn-choice']).toBe(20);
    renderPanel('syn-choice', 10);
    await vi.runAllTimersAsync();
    expect(harness.inspect).toHaveBeenCalledTimes(2);
  });

  it('reuses an exhausted section but not a different filter or learning snapshot', async () => {
    harness.inspect.mockResolvedValueOnce({ count: 2 });
    renderPanel();
    await vi.runAllTimersAsync();
    expect(renderPanel('kor-choice', 30).counts['kor-choice']).toBe(2);
    await vi.runAllTimersAsync();
    expect(harness.inspect).toHaveBeenCalledTimes(1);
    expect(renderPanel('kor-choice', 10, [...items]).counts).toEqual({});
    expect(renderPanel('kor-choice', 10, items, true, { ...state }).counts).toEqual({});
  });

  it('ignores late completion after a mode change and keeps an empty result distinct from pending', async () => {
    let finish!: (value: { count: number }) => void;
    harness.inspect.mockReturnValueOnce(new Promise(resolve => { finish = resolve; }))
      .mockResolvedValueOnce({ count: 0 });
    renderPanel();
    await vi.advanceTimersByTimeAsync(0);
    expect(renderPanel('syn-context').counts['syn-context']).toBeUndefined();
    await vi.runAllTimersAsync();
    finish({ count: 10 });
    await Promise.resolve();
    expect(renderPanel('syn-context').counts).toEqual({ 'syn-context': 0 });
  });

  it('retries only the failed type and preserves the previous verified result', async () => {
    renderPanel();
    await vi.runAllTimersAsync();
    harness.inspect.mockRejectedValueOnce(new Error('interrupted'));
    renderPanel('definition-choice');
    await vi.runAllTimersAsync();
    const failed = renderPanel('definition-choice');
    expect(failed.failed).toBe(true);
    expect(failed.counts).toEqual({ 'kor-choice': 10 });
    failed.retry();
    renderPanel('definition-choice');
    await vi.runAllTimersAsync();
    expect(renderPanel('definition-choice').counts).toEqual({ 'kor-choice': 10, 'definition-choice': 10 });
    expect(harness.inspect).toHaveBeenCalledTimes(3);
  });
});
