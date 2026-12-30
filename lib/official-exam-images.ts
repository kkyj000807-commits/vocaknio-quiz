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
export type ExamQuestionImage = { number: number; page: number; w: number; h: number; jpeg: string; imageRef?: { slot: `vocab:${string}`; paper:number; item:number }; originalSha256?:string; answer?: number;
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

// One slot per checked local add-on. No question text, remote fetch or learner data here.
const ADD_ONS = new Map<string, `vocab:${string}`>([
  ['1a595eafd04fece83a4a4e0e61d50ec18fccf04de82cb72ba67564ff06ef38a3', 'vocab:personal-v1'],
  ['f0be6415ab89fc83dd8df88e1eec3dc988ed318545a2979620959e61422fb6e7', 'vocab:HY-v1'],
  ['99255124fedcd6ad4516767f3965a468cf0880dcfcf127753f9b5ba556236896', 'vocab:CAU-v1'],
  ['9f044166043471015a6d341ebe1bc5e788bbf0ddcd7d7551487d971a208c1644', 'vocab:KHU-v1'],
  ['6fbbc5dbfeb51017dfba648a0af895f10236f71798d727f323c14524586fa7f0', 'vocab:DKU-v1'],
  ['cc88c7faf43223f6702e186a35a1e3168217ba83bd9bd1d2aa21efd6890e9fb2', 'vocab:HONGIK-v1'],
  ['8ce5c0d89df33d91fefd187ec78438440e3fcd5ad0fedf194adba9f62b95cd92', 'vocab:EX-01'],
  ['564d6bfab1952785911d8749ddcd972ceac3edd5d9402e7815374f9a21eadfcd', 'vocab:EX-02'],
  ['0e448a1bf96d276651e71360657c4dfa0aaba0fba58a48bd3e1080276c74ad4b', 'vocab:EX-03'],
  ['5e5834bc455a3ca102237355623ccb0025dda1c60036363aa745b7c594558a84', 'vocab:EX-04'],
  ['6c3b2c2c56b63751a3a3d999d52912ae85c5fbc6eb9ac672fb1dbcf83674b253', 'vocab:EX-05'],
  ['29f0a4c839be14193736d3a9963478ea74c8b00e062ea34832df2657ee222a89', 'vocab:EX-06'],
  ['a85f55baa5defcdc220501ffd64d4b4babe7505a8368d91a8e0781702c7b06af', 'vocab:EX-07'],
  ['372d648381a0eff5bcf6e9366cb7b2132039fdd2025ae217bbe771915ef72973', 'vocab:EX-08'],
  ['2becb006ca541e46250d0e275908a2d8044dedc62d4d9da991a8e08a4d3cef7e', 'vocab:EX-09'],
  ['4d461cb0a384a251013e7b517fe28eb8643f1f50e19e0eca3316d79f924e900e', 'vocab:EX-10'],
  ['6e1dd90943560e15825c5e33c776a57aafab5f9f73023e940d600d7a852febe0', 'vocab:EX-11'],
  ['928f626685e020373cd414085e7a47ec0fc17598b14271ac29bb3f9aeb2c2bc3', 'vocab:EX-12'],
  ['fcd4f6aa2cf3d48f9f4aaee4596bc0bc1c8d6e5bf1054dd0edb985bb0740e9d4', 'vocab:EX-13'],
]);

// Only previously matched re-scans. Use the legacy progress identity while
// retaining the source of each supplementary image on the question.
const vocabularyAliases = new Map<string,[string,string]>([
  ['6e75ee05abf39208c476c379a37208630a418a8118c6cd72cd09603494811959',['6e75ee05abf39208c476c379a37208630a418a8118c6cd72cd09603494811959','']],
  ['f12fb8426b544e1491e0e000851862da0423e99053381e8d7fab3333c4451f55',['f12fb8426b544e1491e0e000851862da0423e99053381e8d7fab3333c4451f55','']],
  ['e8fbbcb511176b44e244ff6be96ec0faf6dd968fceeefb5f48f5ce8d6f3a8b7c',['e8fbbcb511176b44e244ff6be96ec0faf6dd968fceeefb5f48f5ce8d6f3a8b7c','']],
  ['5a030cd13e4de746baf5ce8ecf22bb92be66fab67ef07d6d566a7bba55f821c1',['a7d2b16a07663a3d6252241773d0c3e873c9859199741a1f8da850bc2bbcafa4','인문']],
  ['73a98f60ac163cfee4248dd99ccb6c4e968d448c50a8a63cce3222224c82f838',['73a98f60ac163cfee4248dd99ccb6c4e968d448c50a8a63cce3222224c82f838','']],
  ['5e48b4194e917dfbcc2f67450a2f81bb761d47f7081d9254daa314d7d4c1f596',['5e48b4194e917dfbcc2f67450a2f81bb761d47f7081d9254daa314d7d4c1f596','']],
  ['db3a128c47b5dd018648485c6e0cd587ffefa1aeffabbae1edbe37478ca000cb',['db3a128c47b5dd018648485c6e0cd587ffefa1aeffabbae1edbe37478ca000cb','']],
  ['96a4e98b7ad27c216a13eaacad5ff5d0c2c1779f0e1141010d00d5d08b6c4d11',['69029c5adbc31c1953b583ec1e738357916046822933a1ddce7840f2a4b9d960','인문']],
  ['d6754521ebda36257bc3b1d36ce877564d3af9998e7c1c7901aca500d966bdc5',['fdbac5353fb83c232d3c0b2412dc445f46a8ac604aeaf89cc409c0badc31c38a','인문']],
  ['63d2ff008bddcfc6acee3f42837736ed297377d5a622290612ed9a2cdb93f486',['63d2ff008bddcfc6acee3f42837736ed297377d5a622290612ed9a2cdb93f486','인문']],
  ['33d86205caa217614a733a13ff16279b7bc8135a7d9fe02de4b2dc2f19999e50',['6c1499773a1ba216b5035529f360d6f3dcfd51c99bec190e5435d37a8585035d','인문·체육 A형']],
  ['d986fb79f303a4aff695197e4ea8696a6d5fb88c7b27d0dcb4fca0952e58b7e0',['adb18627840166a03df692fbe7174ff1dceb899328b074b69fe041de65ee6966','인문·체육 A형']],
  ['1aeb25f040f889f7ce4f578eab2712a808765af2b049868ea5897b07733da4d0',['c1732a28e8ddf50592b84a76a6c29baa6289869e605edd6c397504c24f6a9dd2','인문·체육 A형']],
  ['ce2b4668f4e4741448903fc97f6057a93b4ba7c0c80b570a7a666f0d4aa13bfb',['f7af6b06adcdb2d9f8a91ee14c8a745cec07c1c4a8d328d37f3fe884b6ef375c','인문']],
  ['f747aeae75e1ace11f80869c3c2f74d5f3b4f2b95ce8e4ba60178a3219af0eab',['ce80cd1aa3f103592fd906c5ffdcb68365ff4546aad40bbbb537935e66ba6545','인문']],
  ['4f2ecbab372e8753adeb0e208752607f19e5ce8a6ba8fdd252346b18f2a4bb53',['5a248777c8a46242767ca2ea1f924b1dc3b9f053ecc78c378e96dd6656cbb445','인문']],
  ['99d382a70c1243a42c7d92555a2666ac4f843f836f6c4a2ec5e6e49aa2f01915',['8e26c5dccc64f283f9e213b9f6d6da9a48e209379d22245316e6792d519c5e2d','오전']],
  ['38d5eda7f9fc4bf463ffb2f29118f81b0ce50d75d107a02b60376b59d6f6bf85',['c83d7e7a68a1da5349ca7f5c59fe6c34e2964efff0978fca2ea71afad6e94366','인문 A형']],
  ['5da7f573c0b446700de393a194d88f01f555a1dc66c01626d9dc15bee4d91e6c',['7341eda0c7f9142e71c64be1ef65f1165668da87345e464cc96dcff6cf416d1b','인문 A형']],
]);

function localIndex(pack:ExamPack, slot?:`vocab:${string}`, persisted=true): ExamPack {
  if (!slot) return pack;
  const lazy=persisted && slot.startsWith('vocab:EX-');
  return {sets:pack.sets.map((s,paper)=>{
    const alias=s.kind==='vocabulary' && vocabularyAliases.get(s.sourceSha256);
    return {...s, ...(alias ? {sourceSha256:alias[0],form:alias[1]} : {}),
      questions:s.questions.map((q,item)=>({...q,originalSha256:s.sourceSha256,
        ...(lazy ? {jpeg:'',imageRef:{slot,paper,item}} : {})}))};
  })};
}

export async function examImage(q:ExamQuestionImage) {
  if (!q.imageRef) return q.jpeg;
  const {slot,paper,item}=q.imageRef;
  const raw=await readPrivateExamContent(slot);
  if (!raw) throw new Error('Missing original');
  const checked=await verifyExamPack(raw);
  const s=checked.pack.sets[paper], source=s?.questions[item];
  if (checked.slot!==slot || s?.sourceSha256!==q.originalSha256 || source?.number!==q.number || !source.jpeg)
    throw new Error('Original changed');
  return source.jpeg;
}

async function verifyExamPack(raw: string) {
  if (raw.length > EXAM_FILE_MAX_BYTES || !globalThis.crypto?.subtle) throw new Error('Exam verification unavailable');
  const bytes = new TextEncoder().encode(raw);
  if (bytes.byteLength > EXAM_FILE_MAX_BYTES) throw new Error('Exam file too large');
  const hash = Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256', bytes)))
    .map(value => value.toString(16).padStart(2, '0')).join('');
  const slot = ADD_ONS.get(hash);
  if (!slot && !PRIVATE_EXAM_SHA256.has(hash)) throw new Error('Exam file checksum mismatch');
  return { pack: JSON.parse(raw) as ExamPack, slot };
}

// A partially overlapping paper must keep its previously saved items and keys.
export function mergeExamSets(groups: ScannedExamSet[][]) {
  const result = new Map<string,ScannedExamSet>();
  for (const sets of groups) for (const s of sets) {
    const key = JSON.stringify([examSetId(s),s.school,s.form]);
    const old = result.get(key);
    if (!old) { result.set(key,s); continue; }
    if (old.choices !== s.choices) throw new Error('Exam choice format changed');
    const items = new Map(old.questions.map(q=>[q.number,q]));
    for (const q of s.questions) {
      const prev = items.get(q.number);
      if (!prev) items.set(q.number,q);
      else if (prev.answer !== undefined && q.answer !== undefined && prev.answer !== q.answer)
        throw new Error('Conflicting exam key');
      else if (prev.answer === undefined && q.answer !== undefined && (prev.jpeg === q.jpeg || !!q.originalSha256))
        items.set(q.number,{...prev,...q,guide:prev.guide??q.guide});
      else if (prev.originalSha256 && !q.originalSha256 && !prev.guide && q.guide)
        items.set(q.number,{...prev,guide:q.guide});
    }
    result.set(key,{...old,questions:[...items.values()].sort((a,b)=>a.number-b.number)});
  }
  return [...result.values()];
}

export async function loadExamPack(vocabularyOnly = false) {
  let merged: ScannedExamSet[] = [];
  let failures=0;
  const slots: (boolean | `vocab:${string}`)[] = [true,false,...ADD_ONS.values()];
  for (const slot of slots) {
    try {
      const raw = await readPrivateExamContent(slot);
      if (!raw) continue;
      const checked = await verifyExamPack(raw);
      if (typeof slot === 'string' && checked.slot !== slot) throw new Error('Wrong supplement slot');
      if (typeof slot === 'boolean' && checked.slot) throw new Error('Unexpected supplement');
      const sets = localIndex(checked.pack,checked.slot).sets.filter(s=>!vocabularyOnly || s.kind==='vocabulary');
      if (sets.length) merged=mergeExamSets([merged,sets]);
    } catch { failures++; }
  }
  if (!merged.length && failures) throw new Error('Cannot open private exams');
  if (!merged.length) return null;
  return { sets:merged, failures };
}
export async function importExamPack(raw: string) {
  const {pack,slot} = await verifyExamPack(raw);
  try {
    if (slot) await writePrivateExamContent(raw,slot);
    else if (pack.sets.length && pack.sets.every(s => s.kind === 'vocabulary')) await writePrivateExamContent(raw, true);
    else await writePrivateExamContent(raw);
    return { pack:localIndex(pack,slot), persisted: true };
  } catch {
    return { pack:localIndex(pack,slot,false), persisted: false };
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
export function originalRound(sets:ScannedExamSet[],limit:number,ordered:boolean) {
  return withExamHistory(async history=>{
    const pool:{set:ScannedExamSet;number:number;seen:boolean;rank:number}[]=[];
    const ids=new Set<string>();
    for(const set of sets){
      const record=ordered ? undefined : await progressFor(set,history);
      for(const q of set.questions){
        const id=JSON.stringify([set.school,examSetId(set),set.form,q.number]);
        if(q.practice || q.prediction || q.text || ids.has(id))continue;
        ids.add(id);
        pool.push({set,number:q.number,seen:record?.picks[q.number]!==undefined,rank:ordered?0:Math.random()});
      }
    }
    pool.sort((a,b)=>ordered
      ? a.set.school.localeCompare(b.set.school,'ko') || b.set.year-a.set.year ||
        a.set.form.localeCompare(b.set.form,'ko') || a.number-b.number
      : Number(a.seen)-Number(b.seen) || a.rank-b.rank);
    return pool.slice(0,limit>0?limit:pool.length);
  });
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
