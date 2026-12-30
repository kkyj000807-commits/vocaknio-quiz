import { beforeEach, expect, it, vi } from 'vitest';
import { quizMemoryGroup } from '@/lib/quiz-book-reference';
import type { BookEntry } from '@/lib/book-edition';

const {disk, failure} = vi.hoisted(()=>({disk:new Map<string,string>(), failure:{write:false}}));
vi.mock('@/lib/learning-storage',()=>({default:{
  getItem: async (k:string)=>disk.get(k) ?? null,
  readSnapshot: async (keys:string[]) => Object.fromEntries(keys.map(k => [k,disk.get(k) ?? null])),
  setItem: async (k:string,v:string)=>{disk.set(k,v);},
  multiSet: async (entries:[string,string][])=>{
    if (failure.write) throw new Error('storage unavailable');
    for (const [k,v] of entries) disk.set(k,v);
  },
  removeItem: async (k:string)=>{disk.delete(k);},
}}));
vi.mock('@/lib/local-book-file',()=>({readPrivateExamContent:vi.fn(),writePrivateExamContent:vi.fn()}));
import { emptyExamProgress, examProgressKey, importExamPack, readExamProgress, type ScannedExamSet,
  originalRound, writeExamPick, writeExamRecall, writeExamRevisit, readExamSummary, readRecentExamSchools, orderExamSchools, availableExamSets, isSchoolVocabularyTarget,
  SCHOOL_VOCABULARY_SETS, examSetId, schoolRound, drawSchoolBatch, schoolYearPool, toggleSchoolYear, schoolVocabularySourceYear, schoolVocabularyYearScopes,
  schoolVocabularyQuestionsForYear, schoolAnswerFamily, schoolChoiceGloss, schoolChoiceContrast, needsSchoolReview } from '@/lib/official-exam-images';

it('keeps book locations separate from the tested sense and distractor evidence',()=>{
  const row = (section:string): {book:BookEntry} => ({book:{
    id:section+'-test',order:1,chapter:4,automaticGrading:false,
    word:'languid',section,appIds:[],concept:'15. 활력/쇠약',chunk:'무기력한',
    display:{meaning_display:'활기가 없는',annotations:[],examples:[],patterns:[]}
  }});
  expect(quizMemoryGroup('languid','기력 없는·활기가 없는',[row('V301')])).toEqual({scope:'301',title:'활력/쇠약 → 무기력한'});
  expect(quizMemoryGroup('languid','다른 뜻',[row('V301')])?.title).toBe('');
  expect(quizMemoryGroup('languid','활기가 없는',[row('V301'),row('V502')])).toBeUndefined();
  expect(quizMemoryGroup('languid','활기가 없는',[row('V101')])).toBeUndefined();
  const note = (focus:string, option:string) => {
    const school=SCHOOL_VOCABULARY_SETS.find(s=>s.questions.some(q=>q.text?.focus===focus && q.text.options.includes(option)))!;
    const question=school.questions.find(q=>q.text?.focus===focus && q.text.options.includes(option))!;
    return schoolChoiceContrast(school,question,question.text!.options.indexOf(option));
  };
  expect(note('languid','restive')?.label).toBe('반대 방향');
  expect(note('languid','vigilant')?.reason).toContain('경계심');
  expect(note('partial','hostile')?.label).toBe('근거 부족');
  expect(note('preordained','unpredictable')?.label).toBe('초점 차이');
  expect(note('adept','inexperienced')?.reason).toContain('경험');
});

it('binds exclusions to exact authored options, not correct choices or private copies',()=>{
  let wrong=0,dialogue=0;
  for(const set of SCHOOL_VOCABULARY_SETS) for(const q of set.questions) {
    q.text!.options.forEach((word,i)=>{
      const note=schoolChoiceContrast(set,q,i);
      if(i+1===q.answer) return expect(note).toBeUndefined();
      expect(note?.label).toBeTruthy();
      expect(schoolChoiceContrast({...set},q,i)).toBeUndefined();
      expect(q.guide!.choices![i]).toContain(' — ');
      if(set.school==='중앙대' && q.conversation) {
        expect(note?.reason?.length).toBeGreaterThan(15);
        dialogue++;
      }
      if(q.text!.focus==='convivial' && word==='hostile') expect(note?.label).toContain('＋ → −');
      if(q.text!.focus==='aggravate' && word==='ease') expect(note?.label).toContain('− → ＋');
      if(word==='called off the party' && q.text!.focus==='let the cat out of the bag') expect(note?.label).toBe('문맥과 무관');
      wrong++;
    });
  }
  expect(wrong).toBeGreaterThanOrEqual(1881);
  expect(dialogue).toBeGreaterThanOrEqual(33);
});
import { EXAM_ATTEMPTS_KEY } from '@/lib/exam-attempts';
import { exportLearningBackup, inspectLearningBackup, restoreLearningBackup } from '@/lib/store';
import {readPrivateExamContent, writePrivateExamContent} from '@/lib/local-book-file';
import {loadExamPack,mergeExamSets} from '@/lib/official-exam-images';

const set: ScannedExamSet = {school:'가천대',year:2026,kind:'logic',sourceSha256:'a'.repeat(64),form:'영어',
  choices:'①②③④',questions:[{number:15,page:4,w:400,h:600,jpeg:'unused',answer:3}]};
beforeEach(()=>disk.clear());

it('orders available schools by actual responses across vocabulary and logic',async()=>{
  const [a,b,c,d,e] = SCHOOL_VOCABULARY_SETS.filter(s=>s.school.endsWith('대'));
  expect(await readRecentExamSchools()).toEqual([]);
  const now = vi.spyOn(Date,'now');
  try {
    for(const [i,school] of [a,b,c,d,b].entries()){
      now.mockReturnValue(1770000000000+i*1000);
      await writeExamPick(school,school.questions[0].number,1);
    }
    await writeExamRevisit(e,e.questions[0].number,true);
    now.mockReturnValue(1770000005000);
    await writeExamPick({...set,school:a.school},15,1);
    now.mockReturnValue(1770000006000);
    await writeExamPick({...set,school:'목록외'},15,1);
    const saved = disk.get(EXAM_ATTEMPTS_KEY);
    const recent = await readRecentExamSchools();
    expect(recent).toEqual(['목록외',a.school,b.school,d.school,c.school]);
    const names=[e.school,b.school,c.school,d.school,a.school];
    const sorted=[...names].sort((x,y)=>x.localeCompare(y,'ko'));
    expect(orderExamSchools(names,[])).toEqual(sorted);
    expect(orderExamSchools(names,recent)).toEqual([a.school,b.school,d.school,
      ...[e.school,c.school].sort((x,y)=>x.localeCompare(y,'ko'))]);
    expect(disk.get(EXAM_ATTEMPTS_KEY)).toBe(saved);
  } finally { now.mockRestore(); }
});

it('binds reviewed study groups to the actual answer sense, never the picked distractor or a private lookalike',()=>{
  const terms = new Set<string>(),topics = new Set<string>();
  let count=0;
  for(const school of SCHOOL_VOCABULARY_SETS) for(const q of school.questions) {
    const family = schoolAnswerFamily(school,q)!;
    expect(family.answer).toBe(q.text!.options[q.answer!-1]);
    expect(family.terms.length).toBeGreaterThanOrEqual(2);
    const seen=new Set([q.text!.focus,...q.text!.options].map(x=>x.toLowerCase()));
    for(const term of family.terms) {
      expect(seen.has(term.word.toLowerCase())).toBe(false);
      seen.add(term.word.toLowerCase());
      expect(term.meaning).toMatch(/[가-힣]/);
      if(term.source){
        expect(term.source).toMatch(/^(가천대|중앙대|홍익대) (201[7-9]|202[0-6])$/);
        terms.add(term.word);
      }
    }
    if(q.text!.focus==='florid')expect(family.topic).toBe(family.answer==='ruddy'?'얼굴빛':'화려한 문체');
    expect(schoolAnswerFamily({...school},q)).toBeUndefined();
    expect(schoolAnswerFamily(school,{...q,answer:undefined})).toBeUndefined();
    count++;topics.add(family.topic);
  }
  expect(count).toBeGreaterThanOrEqual(569);
  expect(topics.size).toBeGreaterThanOrEqual(187);
  expect(terms.size).toBeGreaterThanOrEqual(130);
});

it('keeps the contextual cluster keyed to the actual sense and excludes every distractor',()=>{
  const senses = new Map<string,string>();
  let n=0;
  for (const school of SCHOOL_VOCABULARY_SETS) for (const q of school.questions) {
    const {focus,answer,cue,meaning}=schoolAnswerFamily(school,q)!.cluster!;
    expect(focus).toBe(q.text!.focus);
    expect(answer).toBe(q.text!.options[q.answer!-1]);
    expect(meaning).toMatch(/[가-힣]/u);
    expect(cue).toMatch(/[a-z]/i);
    expect([focus,...q.text!.options].map(w=>w.toLowerCase())).not.toContain(cue.toLowerCase());
    expect(q.guide!.word!.endsWith(meaning)).toBe(true);
    expect(schoolAnswerFamily(school,{...q})).toBeUndefined();
    senses.set(focus+' / '+answer,cue);
    n++;
  }
  expect(n).toBeGreaterThanOrEqual(627);
  expect(senses.get('florid / ruddy')).toBe('flushed');
  expect(senses.get('florid / overly ornate')).toBe('excessively elaborate');
  expect(senses.get('languid / sluggish')).toBe('listless');
  expect(senses.get('let the cat out of the bag / gave away the secret')).toBe('spilled the beans');
});

it('opens playable school vocabulary on a fresh browser, not an import gate', () => {
  const publicSets = availableExamSets([],true);
  expect(publicSets).toBeDefined();
  expect(publicSets.map(s=>s.school)).toEqual(expect.arrayContaining(['건국대','경희대','가천대','중앙대','단국대','홍익대','한양대','동국대','숭실대','서강대','광운대','명지대','한국외대']));
  expect(new Set(publicSets.map(s=>s.sourceSha256)).size).toBe(publicSets.length);
  expect(publicSets.flatMap(s=>s.questions)).toHaveLength(708);
  for (const s of publicSets) {
    expect(s.kind).toBe('vocabulary');
    expect(new Set(s.questions.map(q=>q.number)).size).toBe(s.questions.length);
    for (const q of s.questions) {
      expect(q.practice).toBe(true);
      expect(q.jpeg).toBe('');
      expect(q.origin).toMatch(/변형|예상|유형 연습/);
      expect(q.text?.focus.trim()).toBeTruthy();
      expect(q.text?.options).toHaveLength(4);
      expect(new Set(q.text?.options).size).toBe(4);
      expect(q.answer).toBeGreaterThanOrEqual(1);
      expect(q.answer).toBeLessThanOrEqual(4);
      expect(q.guide?.choices).toHaveLength(4);
      q.text!.options.forEach((_,index)=>{
        const meaning=schoolChoiceGloss(q,index);
        expect(meaning).toMatch(/[가-힣]/);
        expect(meaning).not.toContain(' — ');
      });
      expect(q.guide?.word).toContain(q.text!.options[q.answer!-1]);
      expect(isSchoolVocabularyTarget({...s,number:q.number})).toBe(true);
    }
  }
  const privateVocab = {...set,kind:'vocabulary' as const};
  expect(availableExamSets([set,privateVocab],true)).toEqual([...SCHOOL_VOCABULARY_SETS,privateVocab]);
  expect(availableExamSets([set,privateVocab],false)).toEqual([set,privateVocab]);
  expect(isSchoolVocabularyTarget({...privateVocab,number:15})).toBe(false);
});

it('restores authored vocabulary answers through the existing journal without merging original exam IDs', async () => {
  const authored = SCHOOL_VOCABULARY_SETS[0], q = authored.questions[0];
  await writeExamPick(authored,q.number,q.answer!,{id:'school-first',expectedRevision:0,revealed:false});
  expect((await readExamProgress(authored)).picks[q.number]).toBe(q.answer);
  expect(await readExamProgress(set)).toEqual(emptyExamProgress());
  expect((await readExamSummary()).total).toBe(1);
  const target = {...authored,number:q.number};
  expect(isSchoolVocabularyTarget(target)).toBe(true);
  expect(isSchoolVocabularyTarget({...target,sourceSha256:set.sourceSha256})).toBe(false);
});

it('restarts the selected year blind after completion without deleting a miss, a pass, a mark or a due date', () => {
  const bank = SCHOOL_VOCABULARY_SETS.find(s => s.school === '건국대')!;
  const items = schoolVocabularyQuestionsForYear(bank,2025).slice(0,5);
  expect(items).toHaveLength(5);
  const record=emptyExamProgress();
  const n=items[0].number;
  record.picks[n]=0;
  record.revisit[n]=true;
  record.due[n]=12345678;
  expect(schoolRound(items,record)).toEqual({index:1,pending:null});
  expect(schoolRound(items,record,true).pending?.size).toBe(5);
  for (const item of items.slice(1)) record.picks[item.number]=item.answer===1?2:1;
  const before=JSON.stringify(record);
  const next=schoolRound(items,record);
  expect(next.index).toBe(0);
  expect([...next.pending!]).toEqual(items.map(q=>q.number));
  next.pending!.delete(n);
  expect(JSON.stringify(record)).toBe(before);
});

it('partitions only public authored vocabulary by verified origin label without changing any set or question identity', () => {
  let dated=0, undated=0;
  for (const s of SCHOOL_VOCABULARY_SETS) {
    const original = JSON.stringify(s);
    const scopes = schoolVocabularyYearScopes(s);
    expect(s.year).toBe(2027);
    expect(schoolVocabularyQuestionsForYear(s,'all')).toBe(s.questions);
    const partition = scopes.length ? scopes.slice(1).flatMap(year => schoolVocabularyQuestionsForYear(s,year)) : s.questions;
    expect(partition.map(q=>q.number).sort((a,b)=>a-b)).toEqual(s.questions.map(q=>q.number).sort((a,b)=>a-b));
    expect(partition.every(q=>s.questions.includes(q))).toBe(true);
    for (const q of s.questions) {
      const fromLabel = q.origin?.match(/어휘 변형 · (20\d{2})(?=\s|$)/)?.[1];
      const year = schoolVocabularySourceYear(s,q);
      expect(year).toBe(fromLabel ? Number(fromLabel) : null);
      if (q.prediction) {
        expect(year).toBeNull();
        expect(schoolVocabularyQuestionsForYear(s,'forecast')).toContain(q);
        expect(schoolVocabularyQuestionsForYear(s,'undated')).not.toContain(q);
        continue;
      }
      if (year===null) undated++; else dated++;
      expect(schoolVocabularyQuestionsForYear(s,year??'undated')).toContain(q);
    }
    expect(JSON.stringify(s)).toBe(original);
  }
  expect(dated).toBe(551);
  expect(undated).toBe(43);
  const privateVocab = {...set,kind:'vocabulary' as const};
  expect(schoolVocabularyYearScopes(privateVocab)).toEqual([]);
  expect(schoolVocabularyQuestionsForYear(privateVocab,2026)).toBe(privateVocab.questions);
});

it('adds new recurrence-based practice without pretending to be a dated original or duplicating a source question', () => {
  const common=SCHOOL_VOCABULARY_SETS.find(s=>s.school==='공통 예상')!;
  const forecasts=common.questions.filter(q=>q.origin?.includes('기출 재등장 어휘'));
  expect(forecasts).toHaveLength(15);
  expect(common.questions).toHaveLength(39);
  for(const q of forecasts){
    const focus=q.text!.focus.toLowerCase();
    const observations=SCHOOL_VOCABULARY_SETS.filter(s=>s!==common).flatMap(s=>s.questions
      .filter(item=>item.text?.focus.toLowerCase()===focus || (focus==='assuage'&&item.text?.focus.toLowerCase()==='assuaged'))
      .map(item=>s.school+' '+item.origin));
    expect(new Set(observations).size).toBeGreaterThanOrEqual(2);
    expect(q.origin).toContain('자체 제작');
    expect(schoolVocabularySourceYear(common,q)).toBeNull();
    expect(q.guide!.choices!.every((line,i)=>line.startsWith(q.text!.options[i]+' · '))).toBe(true);
    expect(q.guide!.why).toContain('근거: ');
  }
});

it('retains per-question progress, source identity, and exact review across filtered public years', async () => {
  const authored=SCHOOL_VOCABULARY_SETS.find(s=>s.school==='건국대')!;
  const fullId=examSetId(authored);
  const q2022=schoolVocabularyQuestionsForYear(authored,2022)[0];
  const q2026=schoolVocabularyQuestionsForYear(authored,2026)[0];
  expect(q2022.number).not.toBe(q2026.number);
  const key=examProgressKey(authored,q2022.number,'pick');
  await writeExamPick(authored,q2022.number,q2022.answer!,{id:'year2022',expectedRevision:0,revealed:false});
  await writeExamPick(authored,q2026.number,q2026.answer===1?2:1,{id:'year2026',expectedRevision:0,revealed:false});
  const restored=await readExamProgress(authored);
  expect(restored.picks[q2022.number]).toBe(q2022.answer);
  expect(restored.picks[q2026.number]).not.toBe(q2026.answer);
  expect(schoolVocabularyQuestionsForYear(authored,2022).filter(q=>restored.picks[q.number]!==undefined)).toEqual([q2022]);
  expect(schoolVocabularyQuestionsForYear(authored,2026).filter(q=>restored.picks[q.number]!==undefined)).toEqual([q2026]);
  expect(examSetId(authored)).toBe(fullId);
  expect(examProgressKey(authored,q2022.number,'pick')).toBe(key);
  expect(isSchoolVocabularyTarget({...authored,number:q2026.number})).toBe(true);
  expect((await readExamSummary()).total).toBe(2);
  expect(await readExamProgress(set)).toEqual(emptyExamProgress());
});

it('keeps a vocabulary-only import separate and retains previous review targets', async () => {
  const vocab = {...set,kind:'vocabulary' as const};
  const raw = JSON.stringify({sets:[vocab]});
  const digest = Uint8Array.from(Buffer.from('cf1d64107b7afe0850f2f095ab7a0045a35120acae22b99092b83eab88b85ffa', 'hex')).buffer;
  vi.stubGlobal('crypto', {subtle:{digest:async()=>digest}});
  try {
    await importExamPack(raw);
    expect(writePrivateExamContent).toHaveBeenCalledWith(raw, true);
    vi.mocked(readPrivateExamContent).mockImplementation(async only => only ? raw : JSON.stringify({sets:[vocab,set]}));
    expect((await loadExamPack(true))?.sets).toEqual([vocab]);
    expect((await loadExamPack())?.sets).toEqual([vocab,set]);
    expect(disk.size).toBe(0);
  } finally {
    vi.mocked(readPrivateExamContent).mockReset();
    vi.mocked(writePrivateExamContent).mockClear();
    vi.unstubAllGlobals();
  }
});

it('records each source question and review mark separately and restores only the selected set',async()=>{
  const vocab = {...set,kind:'vocabulary' as const};
  const otherSchool = {...set,school:'중앙대'};
  disk.set('vocaknio_stats','existing records');
  await writeExamPick(set,15,2);
  await writeExamRevisit(set,15,true);
  await writeExamPick(vocab,15,3);
  expect(await readExamProgress(set)).toEqual({ratings:{},rateable:{},picks:{15:2},revisit:{15:true},revisions:{15:2},wrongAt:{15:expect.any(Number)},due:{15:expect.any(Number)}});
  expect(await readExamProgress(vocab)).toEqual({ratings:{},rateable:{},picks:{15:3},revisit:{},revisions:{15:1},due:{}});
  expect(await readExamProgress(otherSchool)).toEqual(emptyExamProgress());
  expect(await readExamProgress({...set,form:'다른 시험지'})).toEqual(emptyExamProgress());
  expect(disk.get('vocaknio_stats')).toBe('existing records');
});

it('preserves legacy picks and marks without fabricating first answers or overwriting either original', async () => {
  const key = examProgressKey(set, 15, 'pick');
  const mark = examProgressKey(set, 15, 'revisit');
  disk.set(key, '2'); disk.set(mark, '1');
  expect(await readExamProgress(set)).toMatchObject({picks:{15:2}, revisit:{15:true}});
  expect((await readExamSummary()).total).toBe(0);
  await writeExamPick(set,15,3,{id:'retake',expectedRevision:0,revealed:true,elapsedMs:900});
  await writeExamRevisit(set,15,false,1);
  expect(await readExamSummary()).toMatchObject({total:1,first:{graded:0},retry:{correct:1},delayed:{graded:0}});
  expect(disk.get(key)).toBe('2'); expect(disk.get(mark)).toBe('1');
  expect(await readExamProgress(set)).toMatchObject({picks:{15:3},revisit:{}});
});

it('deduplicates replay after storage failure, rejects stale updates and restores only the validated snapshot', async () => {
  const submit = { id:'first', expectedRevision:0, revealed:false, elapsedMs:2300 };
  disk.set('vocaknio_vocab_storage_version','v1.4');
  failure.write = true;
  try { await expect(writeExamPick(set,15,2,submit)).rejects.toThrow(); }
  finally { failure.write = false; }
  expect(disk.has(EXAM_ATTEMPTS_KEY)).toBe(false);
  await writeExamPick(set,15,2,submit);
  await writeExamPick(set,15,2,submit);
  await expect(writeExamPick(set,15,1,{...submit,id:'stale'})).rejects.toThrow('Stale');
  await expect(writeExamRevisit(set,15,true,0)).rejects.toThrow('Stale');
  expect((await readExamSummary()).total).toBe(1);
  const backup = await exportLearningBackup();
  const raw = backup.records[EXAM_ATTEMPTS_KEY]!;
  expect(raw).not.toContain('jpeg'); expect(raw).not.toContain('unused');
  disk.delete(EXAM_ATTEMPTS_KEY);
  const old = structuredClone(backup);
  delete old.records[EXAM_ATTEMPTS_KEY];
  expect((await inspectLearningBackup(JSON.stringify(old))).conflicts).toEqual([]);
  const invalid = structuredClone(backup);
  invalid.records[EXAM_ATTEMPTS_KEY] = JSON.stringify({...JSON.parse(raw),jpeg:'private'});
  await expect(inspectLearningBackup(JSON.stringify(invalid))).rejects.toThrow();
  await restoreLearningBackup(await inspectLearningBackup(JSON.stringify(backup)));
  expect(disk.get(EXAM_ATTEMPTS_KEY)).toBe(raw);
  expect((await readExamSummary()).wrong).toHaveLength(1);
});

it('separates original forecast sets from past papers, including two CAU conversations',()=>{
  for(const s of SCHOOL_VOCABULARY_SETS){
    const qs=schoolVocabularyQuestionsForYear(s,'forecast');
    expect(qs.length).toBe(({건국대:2,경희대:2,중앙대:14,가천대:19,홍익대:19,단국대:8,
      세종대:5,숭실대:5,인하대:5,서강대:5,한양대:5,아주대:5,한성대:5,광운대:5,명지대:5,한국외대:5} as Record<string,number>)[s.school]??0);
    expect(qs.filter(q=>q.conversation)).toHaveLength(s.school==='중앙대'?2:0);
    for(const q of qs){
      expect(q.origin).toContain('2027 예상');
      expect(q.origin).not.toContain('기출');
      expect(q.guide!.choices!.every((line,i)=>line.startsWith(q.text!.options[i]+' · '))).toBe(true);
      expect(q.guide!.why).toContain('근거:');
    }
  }
});

it('keeps the dialogue subset inside the selected source year and separates missing sources',()=>{
  for(const s of SCHOOL_VOCABULARY_SETS.filter(s=>['가천대','홍익대','중앙대'].includes(s.school))){
    for(let year=2017;year<=2026;year++){
      const qs=schoolVocabularyQuestionsForYear(s,year);
      expect(qs.length>0).toBe(!(s.school==='홍익대' && year===2017));
      expect(qs.filter(q=>q.conversation)).toHaveLength(s.school==='중앙대' && year!==2019?1:0);
    }
  }
});

it('preserves a real pass and optional self-rating without inventing a distractor or double scoring',async()=>{
  disk.set('vocaknio_vocab_storage_version','v1.4');
  const s=SCHOOL_VOCABULARY_SETS[0], q=s.questions[0], n=q.number;
  const submit={id:'pass',expectedRevision:0,revealed:false,skip:true as const};
  await expect(writeExamPick(s,n,0)).rejects.toThrow();
  await expect(writeExamPick(set,15,0,submit)).rejects.toThrow();
  await writeExamPick(s,n,0,submit);
  await writeExamPick(s,n,0,submit);
  const due=(await readExamProgress(s)).due[n];
  expect(due).toBeGreaterThan(0);
  await writeExamRecall(s,n,'missed',1);
  await expect(writeExamRecall(s,n,'instant',1)).rejects.toThrow('Stale');
  const backup=await exportLearningBackup();
  disk.delete(EXAM_ATTEMPTS_KEY);
  await restoreLearningBackup(await inspectLearningBackup(JSON.stringify(backup)));
  const restored=await readExamProgress(s);
  expect(restored.picks[n]).toBe(0);
  expect(restored.rateable[n]).toBe(true);
  expect(restored.ratings[n]).toBe('missed');
  expect((await readExamSummary()).total).toBe(1);
  expect((await readExamSummary()).wrong).toHaveLength(1);
  await writeExamPick(s,n,q.answer!,{id:'retry',expectedRevision:2,revealed:true});
  expect((await readExamProgress(s)).ratings[n]).toBeUndefined();
  await writeExamRecall(s,n,'hesitant',3);
  const legacy = await readExamProgress(s);
  expect(legacy.due[n]).toBe(due);
  expect(legacy.ratings[n]).toBe('hesitant');
  expect(needsSchoolReview(q,legacy)).toBe(true);
  expect((await readExamSummary()).retry).toEqual({correct:1,graded:1});
});

it('keeps recognition-only answers in compressed review until recalled on a new attempt',async()=>{
  const s=SCHOOL_VOCABULARY_SETS[0],q=s.questions[0],n=q.number;
  expect(needsSchoolReview(q,emptyExamProgress())).toBe(false);
  await writeExamPick(s,n,q.answer!,{id:'blank',preChoice:'blank',expectedRevision:0,revealed:false});
  await writeExamRecall(s,n,'instant',1);
  const p=await readExamProgress(s);
  expect(needsSchoolReview(q,p)).toBe(true);
  expect(needsSchoolReview(s.questions[1],p)).toBe(false);
  await writeExamPick(s,n,q.answer!,{id:'ready',preChoice:'ready',expectedRevision:2,revealed:true});
  expect(needsSchoolReview(q,await readExamProgress(s))).toBe(false);
  expect((await readExamSummary()).total).toBe(2);
});

it('rejects invalid records and cannot write answers outside that exam form',async()=>{
  const key = examProgressKey(set,15,'pick');
  disk.set(key,'5');
  await expect(readExamProgress(set)).rejects.toThrow();
  await expect(writeExamPick(set,15,5)).rejects.toThrow();
  await expect(writeExamPick(set,16,1)).rejects.toThrow();
  expect(disk.get(key)).toBe('5');
});

it('rejects an arbitrary local import without replacing stored content',async()=>{
  await expect(importExamPack(JSON.stringify({kind:'finetune-private-exam-images',sets:[]}))).rejects.toThrow();
  expect(writePrivateExamContent).not.toHaveBeenCalled();
});

it.each([true, false])('only reports persistence after the verified file is saved (persisted=%s)', async persisted => {
  const verifiedHash = '0ac30e833da2b68d40ee00d202b273a4b754c6ab05ddb93917963eef8da2b023';
  const digest = vi.fn(async () => Uint8Array.from(Buffer.from(verifiedHash, 'hex')).buffer);
  const write = vi.mocked(writePrivateExamContent);
  if (persisted) write.mockResolvedValueOnce(undefined);
  else write.mockRejectedValueOnce(new Error('Device storage unavailable'));
  const raw = JSON.stringify({ sets:[set] });
  vi.stubGlobal('crypto', {subtle:{digest}});
  try {
    const result = await importExamPack(raw);
    expect(digest).toHaveBeenCalledOnce();
    expect(write).toHaveBeenLastCalledWith(raw);
    expect(result).toEqual({ pack:{sets:[set]}, persisted });
    expect(disk.size).toBe(0);
  } finally {
    vi.unstubAllGlobals();
  }
});


it('never expands an exact review into school-wide practice, including a missing or repeated number',()=>{
  for(const s of [...SCHOOL_VOCABULARY_SETS,set]){
    for(const q of s.questions){
      const only=schoolYearPool(s,[],q.number);
      expect(only).toEqual([q]);
      expect(drawSchoolBatch(only,emptyExamProgress(),30)).toEqual([q]);
      expect(schoolYearPool(s,['forecast'],q.number)).toEqual([]);
      expect(schoolYearPool({...s,questions:[q,q]},[],q.number)).toEqual([]);
    }
    expect(schoolYearPool(s,[],-1)).toEqual([]);
  }
});
it('shows actual wrong-choice times only; a pass, correction and reopening do not invent a timestamp',async()=>{
  const s=SCHOOL_VOCABULARY_SETS.find(s=>s.school==='홍익대')!;
  const q=s.questions[0], n=q.number, wrong=q.answer===1?2:1;
  const clock=vi.spyOn(Date,'now');
  try{
    const at=Date.UTC(2026,11,22,3);
    clock.mockReturnValue(at);
    const submit=async(pick:number,rev:number,id:string)=>writeExamPick(s,n,pick,{id,expectedRevision:rev,revealed:false,...(pick===0?{skip:true as const}:{})});
    expect((await submit(0,0,'pass')).wrongAt?.[n]).toBeUndefined();
    clock.mockReturnValue(at+1000);
    expect((await submit(wrong,1,'wrong')).wrongAt?.[n]).toBe(at+1000);
    clock.mockReturnValue(at+2000);
    await submit(wrong,1,'wrong');
    expect((await submit(q.answer!,2,'correct')).wrongAt?.[n]).toBe(at+1000);
    const fresh=await readExamProgress(s);
    expect(fresh.wrongAt?.[n]).toBe(at+1000);
    expect(fresh.revisions[n]).toBe(3);
    expect(needsSchoolReview(q,fresh)).toBe(false);
    expect((await submit(wrong,3,'again')).wrongAt?.[n]).toBe(at+2000);
  } finally {clock.mockRestore();}
});
it('toggles years and forecasts and samples unseen before applying the cap',()=>{
  const bank=SCHOOL_VOCABULARY_SETS.find(s=>s.school==='단국대')!;
  const before=bank.questions.slice();
  const filter=toggleSchoolYear(toggleSchoolYear([],2025),'forecast');
  const pool=schoolYearPool(bank,filter);
  expect(pool.length).toBeGreaterThan(10);
  expect(pool.every(q=>q.prediction===2027 || schoolVocabularySourceYear(bank,q)===2025)).toBe(true);
  expect(schoolYearPool(bank,toggleSchoolYear(filter,2025))).toHaveLength(8);
  expect(toggleSchoolYear(toggleSchoolYear(filter,2025),'forecast')).toEqual([]);
  expect(toggleSchoolYear(filter,'all')).toEqual([]);
  expect(schoolYearPool(bank,[1999])).toEqual([]);
  const progress=emptyExamProgress();
  const first=drawSchoolBatch(pool,progress,5,()=>0);
  expect(first).not.toEqual(pool.slice(0,5));
  for(const q of first) progress.picks[q.number]=0;
  const next=drawSchoolBatch(pool,progress,5,()=>0);
  expect(new Set([...first,...next]).size).toBe(10);
  for(const q of pool.slice(0,-1)) progress.picks[q.number]=2;
  delete progress.picks[pool.at(-1)!.number];
  expect(drawSchoolBatch(pool,progress,5)).toEqual([pool.at(-1)]);
  expect(drawSchoolBatch([],progress,5)).toEqual([]);
  progress.picks[pool.at(-1)!.number]=1;
  expect(drawSchoolBatch(pool,progress,5)).toHaveLength(5);
  expect(bank.questions).toEqual(before);
});

it("isolates the new Gachon and Hongik practice items from original years and grades",()=>{
  const sets=SCHOOL_VOCABULARY_SETS;
  const all=sets.flatMap(s=>s.questions);
  for(const [school,n] of [["가천대",117],["홍익대",65]] as const){
    const s=sets.find(s=>s.school===school)!;
    const batch=schoolVocabularyQuestionsForYear(s,"forecast").filter(q=>q.number>=n);
    expect(batch.map(q=>q.number)).toEqual([0,1,2,3,4,5,6,7].map(i=>i+n));
    for(const q of batch){
      const t=q.text!,g=q.guide!;
      expect(q.practice).toBe(true);
      expect(q.prediction).toBe(2027);
      expect(q.jpeg).toBe("");
      expect(all.filter(other=>other.text?.focus.toLowerCase()===t.focus.toLowerCase())).toHaveLength(1);
      expect(s.questions.filter(other=>other.number===q.number)).toHaveLength(1);
      expect(new Set(t.options).size).toBe(4);
      expect(t.before+t.focus+t.after).toContain(g.why!.split(" — ")[0].slice(4));
      expect(g.choices).toHaveLength(4);
      expect(g.ko).toMatch(/[가-힣]/);
      expect(schoolAnswerFamily(s,q)?.cluster?.answer).toBe(t.options[q.answer!-1]);
      for(let y=2017;y<=2026;y++)expect(schoolVocabularyQuestionsForYear(s,y)).not.toContain(q);
    }
  }
});

it('separates direct replacements from distractors, related terms and antonyms',()=>{
  let count=0;
  for(const s of SCHOOL_VOCABULARY_SETS) for(const q of s.questions){
    const c=schoolAnswerFamily(s,q)!.cluster!;
    if(c.focus==='maladaptive'){
      expect(c.note).toContain('counterproductive');
      expect(c.direct.map(([w])=>w)).not.toContain('counterproductive');
    }
    if(q.prediction===2027)expect(c.direct.length).toBeGreaterThanOrEqual(3);
    if(!c.direct.length)continue;
    count++;
    expect(c.direct.length).toBeGreaterThanOrEqual(3);
    expect(c.direct.length).toBeLessThanOrEqual(5);
    const seen=new Set([c.focus,c.cue,...q.text!.options].map(w=>w.toLowerCase()));
    for(const [word,gloss] of c.direct){
      expect(seen.has(word.toLowerCase())).toBe(false);
      seen.add(word.toLowerCase());
      expect(gloss).toMatch(/[가-힣]/);
    }
  }
  expect(count).toBe(115);
});

it('keeps extra papers, distinct forms and original numbers across repeated imports',()=>{
  const a={...set,kind:'vocabulary' as const};
  const b={...a,questions:[{...a.questions[0],number:17}]};
  const c={...a,form:'B'};
  const combined=mergeExamSets([[a],[a,b,c],[b]]);
  expect(combined.map(s=>s.questions.map(q=>q.number))).toEqual([[15,17],[15]]);
  expect(a.questions).toHaveLength(1);
  expect(()=>mergeExamSets([[a],[{...a,questions:[{...a.questions[0],answer:1}]}]])).toThrow();
});

it('retains paper identities when mixing original scopes and limits after filtering',async()=>{
  const real={...set,kind:'vocabulary' as const};
  const other={...real,school:'한성대',sourceSha256:'c'.repeat(64)};
  const forecast={...real,school:'별도',questions:real.questions.map(q=>({...q,practice:true}))};
  const all=await originalRound([real,real,other,forecast],0,true);
  expect(all).toHaveLength(2);
  expect(new Set(all.map(v=>v.set.school))).toEqual(new Set([real.school,other.school]));
  expect(await originalRound([forecast,real,other],1,true)).toEqual(all.slice(0,1));
});
