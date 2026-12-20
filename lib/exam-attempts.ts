// This record contains learner choices and source coordinates only, never the
// image, original text, choices, answer key or a guessed vocabulary/sense link.
export const EXAM_ATTEMPTS_KEY = 'vocaknio_exam_attempts_v1';
export type ExamKind = 'vocabulary' | 'logic';
export type ExamIdentity = {
  school: string; year: number; form: string; kind: ExamKind; sourceSha256: string; number: number;
};
export type ExamTarget = ExamIdentity & { dueAt: number | null };
export type ExamSubmission = { id: string; expectedRevision: number; elapsedMs?: number; revealed: boolean; skip?: true; preChoice?: 'ready'|'blank' };
export const RECALL_LABELS = { instant:'바로 인출', hesitant:'망설임', missed:'못 떠올림' } as const;
export type ExamRecall = keyof typeof RECALL_LABELS;
const validRecall = (value: unknown): value is ExamRecall => typeof value==='string' && Object.hasOwn(RECALL_LABELS,value);
type Grade = { correct: number; graded: number };
type Counts = { total: number; unknown: number; first: Grade; retry: Grade; delayed: Grade };
export type ExamSummary = Counts & { wrong: ExamTarget[]; due: ExamTarget[]; scheduled: ExamTarget[]; pending: ExamTarget[] };
type Attempt = {
  skip?: true; recall?: ExamRecall; preChoice?: ExamSubmission['preChoice'];
  id: string; at: number; pick: number; elapsedMs: number | null; revealed: boolean;
  outcome: 'correct' | 'wrong' | 'unknown'; phase: 'first' | 'retry' | 'delayed';
};
type Item = {
  ref: ExamIdentity; revision: number; choices: number; legacyPick: number | null; revisit: boolean;
  attempts: Attempt[]; counts: Counts; dueAt: number | null;
};
export type ExamHistory = { schema: 1; items: Item[] };
export const emptyExamHistory = (): ExamHistory => ({ schema: 1, items: [] });
const grade = (): Grade => ({ correct: 0, graded: 0 });
const counts = (): Counts => ({ total: 0, unknown: 0, first: grade(), retry: grade(), delayed: grade() });
function key(ref: ExamIdentity) {
  return JSON.stringify([ref.sourceSha256, ref.school, ref.year, ref.form, ref.kind, ref.number]);
}
export function findExamItem(history: ExamHistory, ref: ExamIdentity) {
  const id = key(ref);
  return history.items.find(item => key(item.ref) === id);
}

const integer = (n: number) => Number.isSafeInteger(n) && n >= 0;
const timestamp = (n: number) => integer(n) && n > 0 && n <= 8.64e15;
const validPick = (n: number, choices: number) => integer(n) && n > 0 && n <= choices;
const fields = (obj: unknown, keys: string) => {
  const list = keys.split(' ');
  return !!obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).length === list.length
    && list.every(name => Object.hasOwn(obj, name));
};
const validText = (text: string, min: number) => typeof text === 'string' && text.trim().length >= min && text.length <= 100;
const phases = ['first', 'retry', 'delayed'] as const;
// Always keep the original observed response, the most recent details and
// cumulative counts per exact question. Eviction never resets its due date.
const DETAIL_LIMIT = 16;
export function isExamHistory(value: unknown): value is ExamHistory {
  const history = value as ExamHistory;
  if (!fields(history, 'schema items') || history.schema !== 1 || !Array.isArray(history.items)) return false;
  const identities = new Set<string>(), ids = new Set<string>();
  for (const item of history.items) {
    if (!fields(item, 'ref revision choices legacyPick revisit attempts counts dueAt')) return false;
    const { ref, choices, counts: c, attempts } = item;
    if (!fields(ref, 'school year form kind sourceSha256 number') || !validText(ref.school, 1) || !validText(ref.form, 0)
      || !integer(ref.year) || ref.year < 1900 || ref.year > 9999 || !integer(ref.number) || !ref.number
      || !['vocabulary', 'logic'].includes(ref.kind) || typeof ref.sourceSha256 !== 'string'
      || !/^[a-f0-9]{64}$/.test(ref.sourceSha256) || identities.has(key(ref))) return false;
    identities.add(key(ref));
    if (!integer(choices) || choices < 2 || choices > 5 || !integer(item.revision) || !item.revision
      || typeof item.revisit !== 'boolean' || (item.legacyPick !== null && !validPick(item.legacyPick, choices))
      || (item.dueAt !== null && !timestamp(item.dueAt)) || !Array.isArray(attempts)
      || !fields(c, 'total unknown first retry delayed') || !integer(c.total) || !integer(c.unknown)
      || c.total > item.revision || attempts.length !== Math.min(c.total, DETAIL_LIMIT)) return false;
    if (!phases.every(p => fields(c[p], 'correct graded') && integer(c[p].graded) && integer(c[p].correct)
      && c[p].correct <= c[p].graded) || c.first.graded > 1
      || c.total !== c.unknown + c.first.graded + c.retry.graded + c.delayed.graded) return false;
    const observed = counts();
    for (const [i, a] of attempts.entries()) {
      const skip = a?.skip === true;
      const recall = validRecall(a?.recall);
      const pre = a?.preChoice==='ready'||a?.preChoice==='blank';
      if (!fields(a, 'id at pick elapsedMs revealed outcome phase'+(skip?' skip':'')+(recall?' recall':'')+(pre?' preChoice':'')) || !validText(a.id, 1) || ids.has(a.id)
        || ((skip || recall || pre) && (ref.kind !== 'vocabulary' || a.outcome==='unknown'))
        || !timestamp(a.at) || (skip ? a.pick!==0 || a.outcome!=='wrong' : !validPick(a.pick, choices)) || typeof a.revealed !== 'boolean'
        || (a.elapsedMs !== null && (!integer(a.elapsedMs) || !a.elapsedMs))
        || !['correct', 'wrong', 'unknown'].includes(a.outcome) || !phases.includes(a.phase)
        || (a.phase === 'first') !== (i === 0 && item.legacyPick === null)
        || (a.phase === 'delayed' && (a.revealed || a.outcome === 'unknown'))) return false;
      ids.add(a.id);
      countAttempt(observed, a);
    }
    const latest = attempts.at(-1);
    if (observed.unknown > c.unknown || observed.first.graded !== c.first.graded || phases.some(p =>
      observed[p].correct > c[p].correct || observed[p].graded - observed[p].correct > c[p].graded - c[p].correct)
      || (latest?.outcome === 'wrong' && item.dueAt === null)
      || ((!latest || latest.outcome === 'unknown') && item.dueAt !== null)) return false;
  }
  return true;
}

function countAttempt(c: Counts, attempt: Attempt) {
  c.total++;
  if (attempt.outcome === 'unknown') c.unknown++;
  else {
    c[attempt.phase].graded++;
    if (attempt.outcome === 'correct') c[attempt.phase].correct++;
  }
}

type ExamChange = { mark: boolean; expectedRevision?: number } | { recall: ExamRecall; expectedRevision: number } | {
  skip?: true; preChoice?: ExamSubmission['preChoice'];
  id: string; expectedRevision?: number; pick: number; answer?: number; at: number; elapsedMs: number | null;
  revealed: boolean; wrongDelayMs: number;
};
/** Mutate only the freshly decoded, queued snapshot; validation precedes commit. */
export function updateExamItem(history: ExamHistory, ref: ExamIdentity, choices: number,
  legacy: { pick?: number; revisit?: boolean }, change: ExamChange) {
  const previous = findExamItem(history, ref);
  const item: Item = previous ?? { ref, revision: 0, choices, legacyPick: legacy.pick ?? null,
    revisit: !!legacy.revisit, attempts: [], counts: counts(), dueAt: null };
  if (item.choices !== choices) throw new Error('Changed exam format');
  if ('id' in change) {
    const replay = item.attempts.find(a => a.id === change.id);
    if (replay) {
      if (replay.pick !== change.pick) throw new Error('Conflicting exam submission');
      return;
    }
  }
  if (change.expectedRevision !== undefined && change.expectedRevision !== item.revision)
    throw new Error('Stale exam response');
  if ('mark' in change) item.revisit = change.mark;
  else if ('recall' in change) {
    const last = item.attempts.at(-1);
    if (!last || ref.kind!=='vocabulary' || last.outcome==='unknown' || !validRecall(change.recall)
      || change.expectedRevision!==item.revision) throw new Error('Invalid recall');
    last.recall = change.recall;
  }
  else {
    const known = change.answer !== undefined && validPick(change.answer, choices);
    if (change.skip===true ? change.pick!==0 || ref.kind!=='vocabulary' || !known : !validPick(change.pick, choices))
      throw new Error('Invalid answer');
    const outcome = !known ? 'unknown' : change.pick === change.answer ? 'correct' : 'wrong';
    const delayed = known && !change.revealed && item.dueAt !== null && change.at >= item.dueAt;
    const phase = item.counts.total === 0 && item.legacyPick === null ? 'first' : delayed ? 'delayed' : 'retry';
    const attempt: Attempt = { id: change.id, at: change.at, pick: change.pick, elapsedMs: change.elapsedMs,
      revealed: known && change.revealed, outcome, phase, ...(change.skip ? {skip:true} : {}),
      ...(change.preChoice ? {preChoice:change.preChoice} : {}) };
    countAttempt(item.counts, attempt);
    if (item.attempts.length === DETAIL_LIMIT) item.attempts.splice(1, 1);
    item.attempts.push(attempt);
    // An early or just-revealed success cannot clear a scheduled blind check.
    if (outcome === 'wrong') item.dueAt = change.at + change.wrongDelayMs;
    else if (delayed || !known) item.dueAt = null;
  }
  item.revision++;
  if (!previous) history.items.push(item);
}

export function summarizeExams(history: ExamHistory, now: number): ExamSummary {
  const summary: ExamSummary = { ...counts(), wrong: [], due: [], scheduled: [], pending: [] };
  for (const { ref, dueAt, attempts, counts: c } of history.items) {
    summary.total += c.total;
    summary.unknown += c.unknown;
    for (const phase of phases) {
      summary[phase].correct += c[phase].correct;
      summary[phase].graded += c[phase].graded;
    }
    const target = { ...ref, dueAt };
    const outcome = attempts.at(-1)?.outcome;
    if (outcome === 'unknown') summary.pending.push(target);
    if (outcome === 'wrong') summary.wrong.push(target);
    if (dueAt !== null) (dueAt <= now ? summary.due : summary.scheduled).push(target);
  }
  for (const items of [summary.due, summary.scheduled]) items.sort((a, b) => a.dueAt! - b.dueAt!);
  return summary;
}
