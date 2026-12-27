import storage from '@/lib/learning-storage';
import { readPrivateExamContent, writePrivateExamContent } from '@/lib/local-book-file';
import { findExamItem, summarizeExams, updateExamItem, type ExamHistory, type ExamIdentity,
  type ExamKind, type ExamSubmission, type ExamRecall } from '@/lib/exam-attempts';
import { REVIEW_SCHEDULE_POLICY, validResponseMs } from '@/lib/learning-analytics';
import { withExamHistory } from '@/lib/store';
import schoolVocabulary from '@/data/school-vocabulary.json';
import answerFamilies from '@/data/school-answer-families.json';
import directSwaps from '@/data/school-direct-swaps.json';
import choiceContrasts from '@/data/school-choice-contrasts.json';

export type { ExamKind, ExamSummary, ExamTarget, ExamSubmission } from '@/lib/exam-attempts';
export type ExamQuestionImage = { number: number; page: number; w: number; h: number; jpeg: string; answer?: number;
  origin?: string; task?: string; practice?: boolean; conversation?: boolean; prediction?: number;
  text?: { before: string; focus: string; after: string; options: string[] };
  guide?: { comparison?: number; suggested?: number; word?: string; ko?: string; why?: string; choices?: string[] } };
export type ScannedExamSet = { school: string; year: number; kind: ExamKind; form: string;
  choices: string; sourceSha256: string; questions: ExamQuestionImage[] };
// Public authored sentences, never the private exam pack. Preserve these
// source IDs and question numbers when adding lessons to an existing set.
export const SCHOOL_VOCABULARY_SETS: ScannedExamSet[] = schoolVocabulary.map(set => ({ ...set, kind:'vocabulary' }));

// Study-only. Reject stale notes if a question's target, key or options change.
const contrasts: Record<string, (string[] | null)[]> = choiceContrasts;
export function schoolChoiceContrast(set: ScannedExamSet, q: ExamQuestionImage, index: number) {
  if (!q.text || !q.answer || q.answer === index+1 || !SCHOOL_VOCABULARY_SETS.includes(set) || !set.questions.includes(q)) return;
  const key = [set.school,q.number,q.text.focus,q.answer,...q.text.options].join('|');
  const entry = contrasts[key]?.[index];
  if (!entry) return;
  const [kind,reason] = entry;
  const label = kind==='긍정 → 부정' ? '＋ → − · 긍정에서 부정으로'
    : kind==='부정 → 긍정' ? '− → ＋ · 부정에서 긍정으로' : kind;
  return {label,reason};
}

// Study-only contrasts. Never infer a synonym or a grading key from membership.
const familyBindings: Record<string, {focus:string;answer:string;group:number;cue:string}> = answerFamilies.bindings;
const optionSources: Record<string,string> = answerFamilies.optionSources;
const swapsBySense: Record<string,{terms:string[][];note?:string}> = directSwaps;
export function schoolAnswerFamily(set: ScannedExamSet, q: ExamQuestionImage) {
  if (!q.text || !q.answer || !SCHOOL_VOCABULARY_SETS.includes(set) || !set.questions.includes(q)) return;
  const binding = familyBindings[set.school+':'+q.number];
  if (!binding || binding.focus!==q.text.focus || binding.answer!==q.text.options[q.answer-1]) return;
  const group = answerFamilies.groups[binding.group];
  if (!group) return;
  const seen = new Set([q.text.focus,...q.text.options].map(word=>word.trim().toLowerCase()));
  const terms = group.terms.filter(([word])=>!seen.has(word.toLowerCase()))
    .map(([word,meaning])=>({word,meaning,source:optionSources[word]}))
    .sort((a,b)=>Number(!!b.source)-Number(!!a.source));
  // Only the keyed pair and its contextual paraphrase share the concept.
  // Family terms can include contrasts; never merge them into the answer.
  const {focus,answer,cue} = binding;
  const prefix = focus+' → '+answer+' ';
  const meaning = q.guide?.word?.startsWith(prefix)
    ? q.guide.word.slice(prefix.length).replace(/^·\s*/u,'').trim() : '';
  const swaps = swapsBySense[focus+'|'+answer];
  const direct = (swaps?.terms ?? []).filter(([word,gloss])=>{
    const key = word.trim().toLowerCase();
    if (!key || !gloss.trim() || seen.has(key) || key===cue.toLowerCase()) return false;
    seen.add(key);
    return true;
  }).slice(0,5);
  const cluster = meaning && cue && !seen.has(cue.trim().toLowerCase())
    ? {focus,answer,cue,meaning,direct,note:swaps?.note} : undefined;
  if (terms.length) return {topic:group.topic,terms,answer,cluster};
}
export function availableExamSets(privateSets: ScannedExamSet[], directVocabulary: boolean) {
  return directVocabulary ? [...SCHOOL_VOCABULARY_SETS, ...privateSets.filter(set => set.kind === 'vocabulary')] : privateSets;
}
export function isSchoolVocabularyTarget(target: ExamIdentity) {
  return SCHOOL_VOCABULARY_SETS.some(set => set.sourceSha256 === target.sourceSha256 &&
    set.school === target.school && set.year === target.year && set.form === target.form &&
    set.kind === target.kind && set.questions.some(q => q.number === target.number));
}

// Source-year is a presentation-only facet of the public authored set.
// It must never become set.year, sourceSha256, number, or a new exam identity.
export type SchoolVocabularyYear = 'all' | 'forecast' | 'undated' | number;
export function schoolVocabularySourceYear(set: ScannedExamSet, q: ExamQuestionImage): number | null {
  if (!SCHOOL_VOCABULARY_SETS.includes(set) || !set.questions.includes(q)) return null;
  const prefixes = [set.school + ' 기출 어휘 변형 · ', set.school + ' 독해 어휘 변형 · '];
  const prefix = prefixes.find(value => q.origin?.startsWith(value));
  const year = prefix && q.origin?.slice(prefix.length).match(/^(20\d{2})(?=\s|$)/)?.[1];
  return year ? Number(year) : null;
}
export function schoolVocabularyYearScopes(set: ScannedExamSet): SchoolVocabularyYear[] {
  if (!SCHOOL_VOCABULARY_SETS.includes(set)) return [];
  const years = set.questions.filter(q=>!q.prediction).map(q => schoolVocabularySourceYear(set, q));
  const forecast = set.questions.some(q=>q.prediction===2027);
  const known = [...new Set(years.filter((year): year is number => year !== null))].sort((a,b) => b-a);
  // Common expected questions have no source year, so don't invent one.
  return known.length || forecast ? ['all', ...(forecast?['forecast' as const]:[]), ...known, ...(years.includes(null) ? ['undated' as const] : [])] : [];
}
export function schoolVocabularyQuestionsForYear(set: ScannedExamSet, year: SchoolVocabularyYear) {
  if (year === 'all' || !SCHOOL_VOCABULARY_SETS.includes(set)) return set.questions;
  if (year==='forecast') return set.questions.filter(q=>q.prediction===2027);
  return set.questions.filter(q => !q.prediction && schoolVocabularySourceYear(set, q) === (year === 'undated' ? null : year));
}
type ExamPack = { sets: ScannedExamSet[] };
export const EXAM_FILE_MAX_BYTES = 24 * 1024 ** 2;
// This digest identifies the verified private artifact. The artifact itself
// must not be committed, bundled, fetched, or sent to a server.
const PRIVATE_EXAM_SHA256 = new Set([
  '0ac30e833da2b68d40ee00d202b273a4b754c6ab05ddb93917963eef8da2b023',
  'cf1d64107b7afe0850f2f095ab7a0045a35120acae22b99092b83eab88b85ffa',
]);

async function verifyExamPack(raw: string): Promise<ExamPack> {
  if (raw.length > EXAM_FILE_MAX_BYTES || !globalThis.crypto?.subtle) throw new Error('Exam verification unavailable');
  const bytes = new TextEncoder().encode(raw);
  if (bytes.byteLength > EXAM_FILE_MAX_BYTES) throw new Error('Exam file too large');
  const hash = Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes)))
    .map(value => value.toString(16).padStart(2, '0')).join('');
  if (!PRIVATE_EXAM_SHA256.has(hash)) throw new Error('Exam file checksum mismatch');
  return JSON.parse(raw) as ExamPack;
}

export async function loadExamPack(vocabularyOnly = false) {
  const vocab = await readPrivateExamContent(true);
  if (vocabularyOnly && vocab) return verifyExamPack(vocab);
  const raw = await readPrivateExamContent();
  if (!vocab) return raw === undefined ? null : verifyExamPack(raw);
  const pack = await verifyExamPack(vocab);
  if (!raw) return pack;
  const legacy = await verifyExamPack(raw);
  const ids = new Set(pack.sets.map(examSetId));
  return { sets: [...pack.sets, ...legacy.sets.filter(s => !ids.has(examSetId(s)))] };
}
export async function importExamPack(raw: string) {
  const pack = await verifyExamPack(raw);
  try {
    if (pack.sets.length && pack.sets.every(s => s.kind === 'vocabulary')) await writePrivateExamContent(raw, true);
    else await writePrivateExamContent(raw);
    return { pack, persisted: true };
  } catch {
    // The checked original is usable even if this browser cannot retain it.
    // Do not retry or change learner storage on a content write failure.
    return { pack, persisted: false };
  }
}

export type ExamProgress = { wrongAt?: Record<number, number>; picks: Record<number, number>; revisit: Record<number, boolean>;
  preChoice?: Record<number, ExamSubmission['preChoice']>;
  ratings: Record<number, ExamRecall>; rateable: Record<number, boolean>;
  revisions: Record<number, number>; due: Record<number, number> };
export const emptyExamProgress = (): ExamProgress => ({ picks: {}, revisit: {}, revisions: {}, due: {}, ratings:{}, rateable:{} });
// A new pass hides historical answers without erasing attempts, due dates or marks.
export function schoolRound(items: ExamQuestionImage[], progress: ExamProgress, restart = false) {
  const first = items.findIndex(item => progress.picks[item.number] === undefined);
  return restart || first < 0
    ? { index: 0, pending: new Set(items.map(item => item.number)) }
    : { index: first, pending: null };
}
function readRating(progress: ExamProgress, number: number, item: ExamHistory['items'][number]) {
  // Only retained, graded wrong choices carry a timestamp. Never infer one from a due date.
  const wrong = item.attempts.slice().reverse().find(a => a.outcome === 'wrong' && !a.skip);
  if (wrong) (progress.wrongAt ??= {})[number] = wrong.at;
  else if (progress.wrongAt) delete progress.wrongAt[number];
  const last = item.attempts.at(-1);
  if(last?.preChoice) (progress.preChoice??={})[number]=last.preChoice;
  else if(progress.preChoice) delete progress.preChoice[number];
  if (last && last.outcome!=='unknown' && isSchoolVocabularyTarget(item.ref)) progress.rateable[number]=true;
  if (last?.recall) progress.ratings[number]=last.recall;
  else delete progress.ratings[number];
}
export function schoolChoiceGloss(q: ExamQuestionImage, index:number) {
  const word=q.text?.options[index], line=q.guide?.choices?.[index];
  return word && line?.startsWith(word+' ') ? line.slice(word.length).split(' — ')[0].replace(/^\s*·?\s*/u,'').trim() : '';
}
export function needsSchoolReview(q: ExamQuestionImage,p:ExamProgress) {
  const n=q.number;
  return q.answer!==undefined && p.picks[n]!==undefined && (p.picks[n]!==q.answer ||
    p.preChoice?.[n]==='blank' || p.ratings[n]==='hesitant' || p.ratings[n]==='missed');
}
export function examSetId(set: ScannedExamSet) {
  return `${set.sourceSha256}:${set.year}:${set.kind}`;
}
export function examProgressKey(set: ScannedExamSet, number: number, field: 'pick' | 'revisit') {
  if (!set.questions.some(q => q.number === number)) throw new Error('Exam question does not exist');
  return `finetune_private_exam_v1:${examSetId(set)}:${number}:${field}`;
}
function identity(set: ScannedExamSet, number: number): ExamIdentity {
  const { school, year, kind, form, sourceSha256 } = set;
  return { school, year, kind, form, sourceSha256, number };
}

async function progressFor(set: ScannedExamSet, history: ExamHistory) {
  const result = emptyExamProgress();
  await Promise.all(set.questions.map(async q => {
    const item = findExamItem(history, identity(set, q.number));
    if (item) {
      if (item.choices !== set.choices.length) throw new Error('Changed exam format');
      const pick = item.attempts.at(-1)?.pick ?? item.legacyPick;
      if (pick !== null) result.picks[q.number] = pick;
      if (item.revisit) result.revisit[q.number] = true;
      if (item.dueAt !== null) result.due[q.number] = item.dueAt;
      result.revisions[q.number] = item.revision;
      readRating(result,q.number,item);
      return;
    }
    // Read only the legacy pair belonging to this verified source and number.
    // An old pick is not evidence of a first attempt, time, or error cause.
    const [pick, revisit] = await Promise.all([
      storage.getItem(examProgressKey(set,q.number,'pick')), storage.getItem(examProgressKey(set,q.number,'revisit')),
    ]);
    if (pick !== null) {
      if (!/^[1-5]$/.test(pick) || Number(pick) > set.choices.length) throw new Error('Invalid saved answer');
      result.picks[q.number] = Number(pick);
    }
    if (revisit !== null && revisit !== '1' && revisit !== '0') throw new Error('Invalid review mark');
    if (revisit === '1') result.revisit[q.number] = true;
  }));
  return result;
}
export function readExamProgress(set: ScannedExamSet) {
  return withExamHistory(history => progressFor(set, history));
}
export function readExamSummary(now = Date.now()) {
  return withExamHistory(history => summarizeExams(history, now));
}

// School recency spans vocabulary and logic, never mere visits or bookmark edits.
export function readRecentExamSchools() {
  return withExamHistory(history => {
    const latest = new Map<string, number>();
    for (const { ref, attempts } of history.items) {
      const at = attempts.at(-1)?.at;
      if (at && at > (latest.get(ref.school) ?? 0)) latest.set(ref.school, at);
    }
    return [...latest].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0],'ko')).map(([name]) => name);
  });
}

export function orderExamSchools(names: string[], recent: string[]) {
  const rest = new Set(names);
  const first: string[] = [];
  for (const name of recent) {
    if (rest.delete(name)) first.push(name);
    if (first.length === 3) break;
  }
  return [...first,...[...rest].sort((a,b)=>a.localeCompare(b,'ko'))];
}
export function newExamAttemptId(): string {
  return globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
}
function writeExamChange(set: ScannedExamSet, number: number, change: Parameters<typeof updateExamItem>[4]) {
  return withExamHistory(async history => {
    if (!set.questions.some(q => q.number === number)) throw new Error('Exam question does not exist');
    const ref = identity(set, number);
    const progress = await progressFor(set, history);
    updateExamItem(history, ref, set.choices.length,
      { pick: progress.picks[number], revisit: progress.revisit[number] }, change);
    const item = findExamItem(history, ref)!;
    const pick = item.attempts.at(-1)?.pick ?? item.legacyPick;
    if (pick !== null) progress.picks[number] = pick;
    if (item.revisit) progress.revisit[number] = true;
    else delete progress.revisit[number];
    if (item.dueAt !== null) progress.due[number] = item.dueAt;
    else delete progress.due[number];
    progress.revisions[number] = item.revision;
    readRating(progress,number,item);
    return progress;
  }, true);
}
export function writeExamPick(set: ScannedExamSet, number: number, pick: number, submission?: ExamSubmission) {
  if (submission?.skip && !SCHOOL_VOCABULARY_SETS.includes(set)) return Promise.reject(new Error('Unsupported skip'));
  return writeExamChange(set, number, {
    skip:submission?.skip,preChoice:SCHOOL_VOCABULARY_SETS.includes(set)?submission?.preChoice:undefined,
    id: submission?.id ?? newExamAttemptId(), expectedRevision: submission?.expectedRevision,
    pick, answer: set.questions.find(q => q.number === number)?.answer, at: Date.now(),
    elapsedMs: validResponseMs(submission?.elapsedMs) || null, revealed: submission?.revealed ?? false,
    wrongDelayMs: REVIEW_SCHEDULE_POLICY.wrongDays * 86_400_000,
  });
}
export function writeExamRecall(set: ScannedExamSet, number: number, recall: ExamRecall, expectedRevision: number) {
  if (!SCHOOL_VOCABULARY_SETS.includes(set)) return Promise.reject(new Error('Unsupported recall'));
  return writeExamChange(set,number,{recall,expectedRevision});
}
export function writeExamRevisit(set: ScannedExamSet, number: number, marked: boolean, expectedRevision?: number) {
  return writeExamChange(set, number, { mark: marked, expectedRevision });
}

// A source year is a filter, never part of an attempt identity.
export function toggleSchoolYear(active: SchoolVocabularyYear[], value: SchoolVocabularyYear) {
  if (value === 'all') return [];
  return active.includes(value) ? active.filter(y => y !== value) : [...active, value];
}
export function schoolYearPool(set: ScannedExamSet, years: SchoolVocabularyYear[], requested?: number) {
  if (requested !== undefined) {
    const exact = set.questions.filter(q => q.number === requested);
    return !years.length && exact.length === 1 ? exact : [];
  }
  if (!years.length || years.includes('all')) return set.questions;
  if (!SCHOOL_VOCABULARY_SETS.includes(set)) return [];
  const chosen = new Set(years.flatMap(y => schoolVocabularyQuestionsForYear(set,y)));
  return set.questions.filter(q => chosen.has(q));
}
export function drawSchoolBatch(items: ExamQuestionImage[], record: ExamProgress,
    limit: number, random = Math.random) {
  const fresh = items.filter(q => record.picks[q.number] === undefined);
  const copy = fresh.length ? fresh : items.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i],copy[j]] = [copy[j],copy[i]];
  }
  return limit > 0 ? copy.slice(0,limit) : copy;
}
