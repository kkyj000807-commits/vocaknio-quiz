import { useEffect, useState } from 'react';
import type { SenseLearningState } from '@/lib/learning-state';
import type { QuizMode, VocabItem } from '@/lib/vocab';
import { inspectWordbookPractice, practiceMasteredKeys } from '@/lib/wordbook-practice';

type Check = { count: number; limit: number };

export function useWordbookPractice(open: boolean, items: readonly VocabItem[], state: SenseLearningState | null,
  includeMastered: boolean, mode: QuizMode, count: number) {
  const [result, setResult] = useState<{ items: readonly VocabItem[]; state: SenseLearningState;
    includeMastered: boolean; checks: Partial<Record<QuizMode, Check>>; failure?: { mode: QuizMode; count: number } } | null>(null);
  const current = result?.items === items && result.state === state && result.includeMastered === includeMastered
    ? result : undefined;
  const counts: Partial<Record<QuizMode, number>> = {};
  // Hitting the limit proves a lower bound, not that the section is exhausted.
  // Never start 5 questions while a larger request is still being checked.
  for (const key of Object.keys(current?.checks ?? {}) as QuizMode[]) {
    const check = current?.checks[key];
    if (check && (check.count < check.limit || check.limit >= count)) counts[key] = check.count;
  }
  const available = counts[mode];
  const failed = current?.failure?.mode === mode && current.failure.count === count;
  useEffect(() => {
    if (!open || !state || available !== undefined || failed) return;
    let cancelled = false;
    // Yield before even projecting the IDs. A quick selection change cancels
    // the old work, and unopened modes never build candidates or choices.
    const timer = setTimeout(async () => {
      try {
        const itemNums = items.map(item => item.num);
        const masteredTargetKeys = practiceMasteredKeys(state, includeMastered);
        const inspected = await inspectWordbookPractice({ mode, count, itemNums, masteredTargetKeys }, state, count, () => cancelled);
        if (!cancelled && inspected) setResult({ items, state, includeMastered,
          checks: { ...current?.checks, [mode]: { count: inspected.count, limit: count } } });
      } catch {
        if (!cancelled) setResult({ items, state, includeMastered, checks: current?.checks ?? {}, failure: { mode, count } });
      }
    }, 0);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [open, items, state, includeMastered, mode, count, available, failed, current]);
  return { counts, failed, retry: () => { if (current && failed) setResult({ ...current, failure: undefined }); } };
}
