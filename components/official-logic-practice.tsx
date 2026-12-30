import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Image, Modal, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useColors } from '@/hooks/use-colors';
import { useThemeContext } from '@/lib/theme-provider';
import { useQuestionTimer } from '@/hooks/use-question-timer';
import { useExamReviewTarget } from '@/components/exam-feedback';
import { ExamSenseReview } from '@/components/exam-sense-review';
import { ScreenContainer } from '@/components/screen-container';
import { PronunciationButton } from '@/components/pronunciation-button';
import type { ExamRecall } from '@/lib/exam-attempts';
import { choiceBookLocations, quizMemoryGroup } from '@/lib/quiz-book-reference';
import { COUNTS } from '@/lib/vocab';
import { chapterTone } from '@/lib/chapter-colors';
import { RecallSwitch } from '@/components/quiz-range-picker';
import { emptyExamProgress, examSetId, schoolRound, type ExamKind, type ScannedExamSet,
  EXAM_FILE_MAX_BYTES, importExamPack, loadExamPack, readExamProgress, readRecentExamSchools, orderExamSchools,
  newExamAttemptId, writeExamPick, writeExamRevisit, writeExamRecall, availableExamSets, mergeExamSets, examImage, originalRound,
  isSchoolVocabularyTarget, type SchoolVocabularyYear, schoolVocabularyYearScopes,
  schoolVocabularyQuestionsForYear, toggleSchoolYear, schoolYearPool, drawSchoolBatch, schoolAnswerFamily, schoolChoiceGloss, schoolChoiceContrast, needsSchoolReview } from '@/lib/official-exam-images';

const preferredSchools = ['단국대','가천대','홍익대','세종대','숭실대','인하대','서강대','한양대','중앙대','아주대','한성대','광운대','명지대','한국외대'];
const row = { flexDirection:'row', flexWrap:'wrap', gap:8 } as const;

// Keep answer text legible on both paper and dark surfaces.
const feedbackColors = {
  bright: {
    excluded: { ink:'#a11b28', fill:'#fff3f3', edge:'#d84a55', onEdge:'#ffffff' },
    correct: { ink:'#065f46', fill:'#d1fae5', edge:'#047857', onEdge:'#ffffff' },
    wrong: { ink:'#9f1239', fill:'#ffe4e6', edge:'#be123c', onEdge:'#ffffff' },
  },
  dark: {
    excluded: { ink:'#ff9d9d', fill:'#2c161d', edge:'#e55c66', onEdge:'#27070a' },
    correct: { ink:'#6ee7b7', fill:'#083a31', edge:'#34d399', onEdge:'#042f28' },
    wrong: { ink:'#fda4af', fill:'#471929', edge:'#fb7185', onEdge:'#390813' },
  },
};

function ExamButton({ label, action, selected = false, disabled = false, children, primary = false, fill = false }:
  { label: string; action: () => void; selected?: boolean; disabled?: boolean; children?: ReactNode; primary?: boolean; fill?: boolean }) {
  const c = useColors();
  return <Pressable accessibilityRole="button" accessibilityLabel={label}
    accessibilityState={{ selected, disabled }} disabled={disabled} onPress={action}
    style={({ pressed })=>({ minWidth:44, minHeight:44, paddingHorizontal:12, justifyContent:'center',
      alignItems:'center', opacity:disabled ? 0.5 : pressed ? 0.8 : 1, borderWidth:1,
      borderColor:selected||primary?c.primary:c.border, flex:fill?1:undefined,
      borderRadius:12, backgroundColor:selected||primary?c.primary:c.surface })}>
    <Text style={{color:selected||primary?'white':c.foreground,fontWeight:primary?'700':'600',fontSize:14}}>{children ?? label}</Text>
  </Pressable>;
}

function ExamFilterRow({ compact, children }: { compact: boolean; children: ReactNode }) {
  return compact ? <ScrollView horizontal showsHorizontalScrollIndicator={false}
    keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:8,paddingVertical:2}}>
    {children}
  </ScrollView> : <View style={row}>{children}</View>;
}

export function OfficialLogicPractice({ synonymsOnly = false }: { synonymsOnly?: boolean } = {}) {
  const c = useColors(), router = useRouter();
  const [target, setTarget] = useExamReviewTarget();
  const [directVocabulary] = useState(synonymsOnly || (!!target && isSchoolVocabularyTarget(target)));
  const [school, setSchool] = useState<string | undefined>(target?.school);
  const [year, setYear] = useState(target?.year ?? 0);
  const [kind, setKind] = useState<ExamKind>(target?.kind ?? 'vocabulary');
  const [form, setForm] = useState(target?.form ?? '');
  const [schoolPicker, setSchoolPicker] = useState(false);
  const [recentSchools, setRecentSchools] = useState<string[]>([]);
  const [historyReady,setHistoryReady] = useState(false);
  const rememberSchool = (name:string) => setRecentSchools(old =>
    old[0]===name ? old : [name,...old.filter(v=>v!==name)]);
  useEffect(()=>{
    let active = true;
    void readRecentExamSchools().then(names=>{
      if (active) setRecentSchools(old=>[...new Set([...old,...names])]);
    }).catch(()=>{ /* The quiz already handles unavailable history; keep the picker usable. */ })
      .finally(()=>{if(active)setHistoryReady(true);});
    return ()=>{active=false;};
  },[]);
  const [packSets, setSets] = useState<ScannedExamSet[]>([]);
  const [source,setSource]=useState<'original'|'practice'|'logic'>(target && isSchoolVocabularyTarget(target) ? 'practice' : 'original');
  const canSwitch = directVocabulary && !target;
  const logicOnly = canSwitch && source==='logic';
  const sets = useMemo(()=>!canSwitch ? availableExamSets(packSets,directVocabulary)
    : source==='practice' ? [...availableExamSets([],true),...packSets.map(s=>({...s,questions:s.questions.filter(q=>q.practice || q.prediction)})).filter(s=>s.questions.length)]
    : packSets.filter(s=>s.kind===(logicOnly?'logic':'vocabulary'))
        .map(s=>({...s,questions:s.questions.filter(q=>!q.practice && !q.prediction)}))
        .filter(s=>s.questions.length>0),[canSwitch,directVocabulary,packSets,source,logicOnly]);
  const [busy, setBusy] = useState(Platform.OS === 'web');
  const [notice, setNotice] = useState('');
  const mounted = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    mounted.current = true;
    let active=true;
    if (Platform.OS === 'web') void loadExamPack()
      .then(pack=>{
        if (!active || !pack) return;
        setSets(pack.sets);
        if (pack.failures) setNotice('일부 원문 자료를 읽지 못했습니다. 확인된 자료만 표시합니다.');
      })
      .catch(()=>{ if (active) setNotice('저장된 기출 파일을 읽지 못했습니다. 검증된 원문 파일을 다시 선택하세요.'); })
      .finally(()=>{ if (active) setBusy(false); });
    return () => { active=false; mounted.current = false; };
  }, []);
  const chooseFiles = async (files: File[]) => {
    setBusy(true); setNotice('');
    let combined=packSets, failed=0, temporary=0, loaded=0;
    for (const file of files) {
      if (!mounted.current) return;
      try {
        if (file.size > EXAM_FILE_MAX_BYTES) throw new Error('Invalid file');
        const {pack,persisted}=await importExamPack(await file.text());
        combined=mergeExamSets([combined,pack.sets]);
        if (!persisted) temporary++;
        loaded++;
      } catch { failed++; }
    }
    if (!mounted.current) return;
    setSets(combined);
    if (loaded && !target) {
      setSource(combined.some(s=>s.kind==='vocabulary')?'original':'logic');
      setYear(0); setForm('');
    }
    setNotice([loaded ? '기출 파일 '+loaded+'개 확인' : '',
      failed ? failed+'개 오류 · 승인된 FINETUNE 원문 JSON과 용량을 확인하세요.' : '',
      temporary ? temporary+'개는 임시 사용 중입니다. 다음 실행 때 다시 불러오세요.' : ''].filter(Boolean).join(' · '));
    setBusy(false);
  };
  const availableSchools = new Set(sets.map(set => set.school));
  const schools = [...new Set([...preferredSchools,...availableSchools])].filter(name => availableSchools.has(name));
  const orderedSchools = orderExamSchools(schools,recentSchools);
  const selectedSchool = school && availableSchools.has(school) ? school :
    recentSchools.find(name=>availableSchools.has(name)) ?? schools[0];
  const schoolSets = sets.filter(set => set.school === selectedSchool);
  const years = [...new Set(schoolSets.map(set => set.year))].sort((a,b) => b-a);
  const selectedYear = years.includes(year) ? year : years[0];
  const yearSets = schoolSets.filter(set => set.year === selectedYear);
  const kinds = (['vocabulary', 'logic'] as const).filter(value => yearSets.some(set => set.kind === value));
  const selectedKind = kinds.includes(kind) ? kind : kinds[0];
  const forms = yearSets.filter(set => set.kind === selectedKind);
  const matches = target ? sets.filter(set => set.school === target.school && set.year === target.year &&
    set.kind === target.kind && set.form === target.form && set.sourceSha256 === target.sourceSha256 &&
    set.questions.filter(q => q.number === target.number).length === 1) : [];
  const selected = target ? matches.length === 1 ? matches[0] : undefined : forms.find(set => set.form === form) ?? forms[0];
  const compact = !!selected && directVocabulary && selected.questions.length > 0 && selected.questions.every(q=>!!q.text);
  const [mixed,setMixed]=useState(false);
  if(mixed) return <ScreenContainer containerClassName="bg-background" edges={['top','left','right','bottom']} contentMaxWidth={780}>
    <OriginalRound sets={packSets} school={selectedSchool} logic={logicOnly} remember={rememberSchool} close={()=>setMixed(false)} />
  </ScreenContainer>;
  const setup = <>
      <View style={{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:8}}>
        <Text accessibilityRole="header" style={{fontSize:compact?21:24,fontWeight:'800',color:c.foreground}}>{logicOnly ? '기출 논리완성' : directVocabulary ? (source==='practice' ? '예상·변형 연습' : '기출 원문 어휘') : '대학 기출'}</Text>
        {compact && <Pressable accessibilityRole="button" accessibilityLabel="문풀로 돌아가기"
          onPress={()=>router.replace('/')} style={{minHeight:44,justifyContent:'center',paddingHorizontal:8}}>
          <Text style={{color:c.primary,fontWeight:'600'}}>풀이 설정</Text>
        </Pressable>}
      </View>
      {canSwitch && <View style={row}>
        <ExamButton label="기출 원문" selected={source==='original'} disabled={busy} action={()=>{setSource('original');setYear(0);setForm('');}} />
        <ExamButton label="예상·변형" selected={source==='practice'} disabled={busy} action={()=>{setSource('practice');setYear(0);setForm('');}} />
        {packSets.some(s=>s.kind==='logic') && <ExamButton label="논리완성" selected={logicOnly} disabled={busy} action={()=>{setSource('logic');setYear(0);setForm('');}} />}
      </View>}
      {Platform.OS === 'web' && !busy && <>
        <input ref={fileInput} type="file" multiple accept=".json,application/json" hidden onChange={e=>{
          const files = Array.from(e.currentTarget.files ?? []); e.currentTarget.value = '';
          if (files.length) void chooseFiles(files);
        }} />
        {sets.length > 0 && <View style={row}>
          {canSwitch && source!=='practice' && <ExamButton label="여러 범위 선택" primary fill action={()=>setMixed(true)} />}
          <ExamButton label="원문 파일 추가" action={()=>fileInput.current?.click()} />
        </View>}
      </>}
      {!sets.length && !!notice && <Text accessibilityLiveRegion="polite" style={{color:c.foreground}}>{notice}</Text>}
      {busy || !historyReady ? <Text accessibilityLiveRegion="polite" style={{color:c.muted}}>기출을 불러오는 중입니다.</Text> : !sets.length ? <>
        <Text style={{color:c.foreground}}>{Platform.OS === 'web'
          ? '이 기기에 확인된 원문이 없습니다. FINETUNE 원문 파일(.json)을 선택하세요.'
          : '기출 원본은 FINETUNE 웹에서 열 수 있습니다.'}</Text>
        {Platform.OS === 'web' && <ExamButton label="기출 불러오기" action={()=>fileInput.current?.click()} />}
      </> : target && !selected ? <>
        <Text style={{color:c.foreground}}>이 기출 자료에서 요청한 원문을 확인하지 못했습니다. 다른 문항으로 대체하지 않았습니다.</Text>
        <ExamButton label="기출 목록 보기" action={() => setTarget(undefined)} />
      </> : <>
        {directVocabulary ? <>
          <Pressable accessibilityRole="button" accessibilityLabel="대학 선택" onPress={()=>setSchoolPicker(true)}
            style={{minHeight:48,paddingHorizontal:14,borderWidth:1,borderColor:c.border,borderRadius:12,justifyContent:'center'}}>
            <Text style={{color:c.foreground,fontWeight:'700',fontSize:16}}>{selectedSchool}  ▾</Text>
          </Pressable>
          <Modal visible={schoolPicker} transparent animationType="fade" onRequestClose={()=>setSchoolPicker(false)}>
            <View style={{flex:1,justifyContent:'flex-end',backgroundColor:'rgba(0,0,0,0.48)'}}>
              <Pressable accessibilityLabel="대학 선택 닫기" onPress={()=>setSchoolPicker(false)} style={{flex:1}} />
              <View style={{backgroundColor:c.surface,borderTopLeftRadius:20,borderTopRightRadius:20,padding:16,paddingBottom:28,maxHeight:'75%',gap:10}}>
                <Text accessibilityRole="header" style={{fontSize:20,fontWeight:'700',color:c.foreground}}>대학 선택</Text>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{gap:4}}>
                  {orderedSchools.map((name,index)=><Pressable key={name} accessibilityRole="button" accessibilityState={{selected:name===selectedSchool}}
                    onPress={()=>{if(name!==selectedSchool){setTarget(undefined);setSchool(name);setYear(0);setForm('');}setSchoolPicker(false);}}
                    style={{minHeight:48,justifyContent:'center',paddingHorizontal:12,borderRadius:8,backgroundColor:name===selectedSchool?c.primary:c.surface}}>
                    <Text style={{color:name===selectedSchool?'white':c.foreground,fontWeight:'600'}}>{name} · {sets.filter(s=>s.school===name).reduce((n,s)=>n+s.questions.length,0)}문항{name===selectedSchool?' ✓':''}{index<3 && recentSchools.includes(name) ? '  · 최근' : ''}</Text>
                  </Pressable>)}
                </ScrollView>
                <ExamButton label="닫기" action={()=>setSchoolPicker(false)} />
              </View>
            </View>
          </Modal>
        </> : <ExamFilterRow compact={false}>{orderedSchools.map(name => <ExamButton key={name} label={name} selected={name === selectedSchool}
          action={() => { setTarget(undefined); setSchool(name); setYear(0); setForm(''); }} />)}</ExamFilterRow>}
        {(!directVocabulary || logicOnly || years.length > 1) && <ExamFilterRow compact={compact}>{years.map(y => <ExamButton key={y} label={`${y}학년도${directVocabulary && y === 2027 ? ' 대비' : ''}`} selected={y === selectedYear}
          action={() => { setTarget(undefined); setYear(y); setForm(''); }} />)}</ExamFilterRow>}
        {!directVocabulary && <View style={row}>{kinds.map(value => <ExamButton key={value} label={value === 'vocabulary' ? '어휘' : '논리완성'}
          selected={value === selectedKind} action={() => { setTarget(undefined); setKind(value); setForm(''); }} />)}</View>}
        {forms.length > 1 && <View style={row}>{forms.map((set, index) => <ExamButton key={JSON.stringify([examSetId(set), set.form])}
          label={set.form || `시험지 ${index + 1}`} selected={set === selected} action={() => { setTarget(undefined); setForm(set.form); }} />)}</View>}
        {!compact && (selected ? <ExamQuestions key={JSON.stringify([examSetId(selected), selected.school, selected.form, target?.number])}
          set={selected} requested={target?.number} onAnswered={rememberSchool} /> : <Text style={{color:c.muted}}>이 회차에 등록된 문제가 없습니다.</Text>
        )}
      </>}
      {sets.length > 0 && !!notice && <Text accessibilityLiveRegion="polite" style={{color:c.foreground}}>{notice}</Text>}
      {!directVocabulary && !sets.length && <ExamButton label="파일 없이 예문 동의어 풀기" action={()=>router.replace({
        pathname:'/quiz', params:{ mode:'syn-context', rangeId:'all', count:10 },
      })} />}
      {target && <ExamButton label="복습 목록으로 돌아가기" action={()=>router.canGoBack() ? router.back() : router.replace('/stats')} />}
      {!compact && <ExamButton label="문풀로 돌아가기" action={()=>router.replace('/')} />}
  </>;
  return <ScreenContainer containerClassName="bg-background" edges={compact?['top','left','right','bottom']:undefined} contentMaxWidth={780}>
    {historyReady && compact && selected ? <ExamQuestions key={JSON.stringify([examSetId(selected), selected.school, selected.form, target?.number])}
      set={selected} requested={target?.number} header={setup} compact onAnswered={rememberSchool} /> :
    <ScrollView contentContainerStyle={{ width:'100%', maxWidth:780, alignSelf:'center', padding:16, paddingBottom:88, gap:12 }}>
      {setup}
    </ScrollView>
    }
  </ScreenContainer>;
}

type RoundItem={set:ScannedExamSet;number:number};
function OriginalRound({sets,school,logic,close,remember}:{
  sets:ScannedExamSet[];school:string;logic:boolean;close:()=>void;remember:(name:string)=>void;
}){
  const c=useColors();
  const [names,namesTo]=useState<string[]>([school]);
  const [years,yearsTo]=useState<number[]>([]);
  const [kinds,kindsTo]=useState<ExamKind[]>([logic?'logic':'vocabulary']);
  const [limit,limitTo]=useState(10);
  const [order,orderTo]=useState(false);
  const [round,roundTo]=useState<RoundItem[]>([]);
  const [pos,move]=useState(0);
  const [busy,loading]=useState(false);
  const [notice,notify]=useState('');
  const schools=[...new Set(sets.map(s=>s.school))].sort((a,b)=>a.localeCompare(b,'ko'));
  const range=sets.filter(s=>(!names.length||names.includes(s.school))&&(!kinds.length||kinds.includes(s.kind)));
  const dates=[...new Set(range.map(s=>s.year))].sort((a,b)=>b-a);
  const pool=range.filter(s=>!years.length||years.includes(s.year));
  const total=pool.reduce((n,s)=>n+s.questions.filter(q=>!q.practice&&!q.prediction).length,0);
  const toggle=<T,>(xs:T[],v:T)=>xs.includes(v)?xs.filter(x=>x!==v):[...xs,v];
  async function start(){
    if (busy || !total) return;
    loading(true);notify('');
    try{
      const entries=await originalRound(pool,limit,order);
      roundTo(entries);move(0);
    }catch{notify('풀이 기록을 확인하지 못했습니다. 선택 범위를 유지합니다.');}
    finally{loading(false);}
  }
  const current=round[pos];
  if(current)return <>
    <View style={{padding:12,gap:6}}>
      <Text style={{color:c.foreground,fontWeight:'700'}}>{pos+1} / {round.length} · {current.set.kind==='logic'?'논리완성':'어휘'}</Text>
      <View style={{height:3,backgroundColor:c.border}}><View style={{height:3,width:`${100*(pos+1)/round.length}%`,backgroundColor:c.primary}} /></View>
    </View>
    <ScrollView key={pos} contentContainerStyle={{padding:16,paddingBottom:44}}>
      <ExamQuestions set={current.set} requested={current.number} onAnswered={remember} mixed />
    </ScrollView>
    <View style={{flexDirection:'row',gap:8,padding:12}}>
      <ExamButton label="범위" action={()=>roundTo([])} />
      <ExamButton label="이전" disabled={!pos} fill action={()=>move(pos-1)} />
      <ExamButton label={pos+1===round.length?'완료':'다음'} primary fill action={()=>pos+1===round.length?roundTo([]):move(pos+1)} />
    </View>
  </>;
  return <>
    <ScrollView contentContainerStyle={{padding:16,gap:12}}>
      <Text style={{color:c.foreground,fontSize:20,fontWeight:'800'}}>기출 원문 · 복수 선택</Text>
      <Text style={{color:c.muted}}>대학</Text>
      <View style={row}><ExamButton label="전체 대학" selected={!names.length} action={()=>namesTo([])}/>
        {schools.map(name=><ExamButton key={name} label={name} selected={names.includes(name)} action={()=>namesTo(toggle(names,name))}/>)}</View>
      <Text style={{color:c.muted}}>영역 · 선택 해제 시 통합</Text>
      <View style={row}>{(['vocabulary','logic'] as const).map(k=><ExamButton key={k} label={k==='logic'?'논리완성':'어휘'} selected={!kinds.length||kinds.includes(k)}
        action={()=>kindsTo(toggle(kinds,k))}/>)}</View>
      <Text style={{color:c.muted}}>학년도</Text>
      <View style={row}><ExamButton label="전체 연도" selected={!years.length} action={()=>yearsTo([])}/>
        {[...new Set([...dates,...years])].sort((a,b)=>b-a).map(y=><ExamButton key={y} label={String(y)} selected={years.includes(y)} action={()=>yearsTo(toggle(years,y))}/>)}</View>
      <Text style={{color:c.muted}}>문제 수 · 범위 내 {total}문항</Text>
      <View style={row}>{[0,...COUNTS].map(n=><ExamButton key={n} label={n?n+'문제':'전체'} selected={limit===n} action={()=>limitTo(n)}/>)}</View>
      <View style={row}><ExamButton label="미풀이 먼저 · 랜덤" selected={!order} action={()=>orderTo(false)}/><ExamButton label="시험지 순서" selected={order} action={()=>orderTo(true)}/></View>
      {(!total||notice) && <Text style={{color:c.foreground}}>{notice||'이 조합에 해당하는 원문이 없습니다. 학교 또는 연도를 변경하세요.'}</Text>}
    </ScrollView>
    <View style={{padding:12,flexDirection:'row',gap:8}}>
      <ExamButton label="취소" action={close} disabled={busy}/>
      <ExamButton primary fill label={busy?'준비 중…':Math.min(limit||total,total)+'문항 시작'} action={()=>void start()} disabled={!total||busy}/>
    </View>
  </>;
}

function OriginalImage({q,loaded,failed}:{q:ScannedExamSet['questions'][number];loaded:()=>void;failed:()=>void}) {
  const [jpeg,setJpeg]=useState(q.jpeg);
  const onFailure=useRef(failed);
  onFailure.current=failed;
  useEffect(()=>{
    if (!q.imageRef) return;
    let active=true;
    void examImage(q).then(value=>{if(active)setJpeg(value);}).catch(()=>{if(active)onFailure.current();});
    return ()=>{active=false;};
  },[q]);
  const style={width:'100%' as const,maxWidth:670,alignSelf:'center' as const,aspectRatio:q.w/q.h,backgroundColor:'white'};
  return jpeg ? <Image accessibilityLabel={q.number+'번 기출 지문과 선지 원본'} source={{uri:'data:image/jpeg;base64,'+jpeg}}
    onLoad={loaded} onError={failed} resizeMode="contain" style={style} /> : <View style={style} />;
}

function AnswerFamily({family}: {family: NonNullable<ReturnType<typeof schoolAnswerFamily>>}) {
  const c = useColors();
  const [hidden, setHidden] = useState(false);
  const [expanded,setExpanded] = useState(false);
  const toggle = <ExamButton label={expanded?'관련어·대조 접기':'관련어·대조 보기'} action={()=>setExpanded(value=>!value)} />;
  if (!expanded) return toggle;
  const terms = family.terms.filter(term => term.word.toLowerCase()!==family.cluster?.cue.toLowerCase() &&
    !family.cluster?.direct.some(([word])=>word.toLowerCase()===term.word.toLowerCase()))
    .map(term => ({...term, group:quizMemoryGroup(term.word,term.meaning)}))
    .sort((a,b) => (a.group?.scope ?? 'other').localeCompare(b.group?.scope ?? 'other') ||
      (a.group?.title ?? '').localeCompare(b.group?.title ?? '', 'ko'));
  return <View style={{borderTopWidth:1,borderTopColor:c.border,marginTop:4,paddingTop:6,gap:6}}>
    {toggle}
    {!hidden && !!family.cluster?.note && <Text style={{fontSize:14,lineHeight:22,color:c.foreground}}>{family.cluster.note}</Text>}
    <View style={{flexDirection:'row',alignItems:'center',gap:6}}>
      <View style={{flex:1,minWidth:0}}>
        <Text style={{fontWeight:'700',fontSize:12,color:c.metadata}}>비교 어휘 · 뜻의 차이</Text>
        <Text style={{fontWeight:'700',fontSize:15,lineHeight:22,color:c.foreground}}>{family.answer} · {family.topic}</Text>
      </View>
      <ExamButton label={hidden?'뜻 보기':'뜻 가리기'} action={()=>setHidden(value=>!value)} />
    </View>
    {terms.map(({word,meaning,source,group},i)=><View key={word}>
      {(!i || group?.scope!==terms[i-1].group?.scope) && (group || terms[0].group) &&
        <Text style={{fontSize:12,fontWeight:'700',marginTop:3,color:group ? chapterTone(group.scope,c.background)?.ink ?? c.metadata : c.metadata}}>
          {group ? '단어장 '+group.scope : '연관 표현'}
        </Text>}
      <View style={{flexDirection:'row',alignItems:'center',gap:10,paddingVertical:4}}>
      <View style={{flex:1,minWidth:0}}>
        <Text style={{fontSize:15,lineHeight:21,fontWeight:'600',color:c.foreground}}>{word}</Text>
        {!hidden && !!group?.title && <Text style={{color:c.metadata,fontSize:12,lineHeight:17}}>{group.title}</Text>}
        {source && <Text style={{fontSize:11,lineHeight:17,color:c.metadata}}>{source} 선지</Text>}
      </View>
      <Text style={{flex:1,minWidth:0,fontSize:14,lineHeight:21,color:hidden?c.metadata:c.foreground}}>{hidden?'···':meaning}</Text>
      </View>
    </View>)}
  </View>;
}

function ExamQuestions({set, requested, header, compact=false,onAnswered,mixed=false}: {mixed?:boolean;set: ScannedExamSet; requested?: number; header?: ReactNode; compact?: boolean; onAnswered:(school:string)=>void}) {
  const c = useColors();
  const router = useRouter();
  const [started,setStarted] = useState(!compact || requested !== undefined);
  const [showResult,setShowResult] = useState(false);
  const tones = feedbackColors[useThemeContext().colorScheme === 'dark' ? 'dark' : 'bright'];
  const [hide,setHide]=useState(false);
  const [preChoice,setPreChoice]=useState<'ready'|'blank'>();
  const [pendingRound,setPendingRound]=useState<Set<number>|null>(null);
  const [limit,setLimit]=useState(0);
  const clock = useQuestionTimer();
  const [progress,setProgress] = useState(emptyExamProgress);
  const [busy,setBusy] = useState(true);
  const [ready,setReady] = useState(false);
  const [message,setMessage] = useState('');
  const [years,setYears] = useState<SchoolVocabularyYear[]>([]);
  const [batch,setBatch] = useState<typeof set.questions | null>(null);
  const [conversation,setConversation] = useState(false);
  // Freeze this pass. Correcting or unmarking an item must not move the
  // selected question onto the next row before its feedback is read.
  const [review,setReview] = useState<typeof set.questions | null>(null);
  const [index,setIndex] = useState(0);
  const [retry,setRetry] = useState<'blind' | 'revealed' | null>(requested === undefined ? null : 'blind');
  const [loaded,setLoaded] = useState<number>();
  const [imageError,setImageError] = useState(false);
  const attempt = useRef<{ id: string; value: number; elapsedMs?: number } | null>(null);
  const [writable,setWritable] = useState(false);
  const writing = useRef(false);
  const scroll = useRef<ScrollView>(null);
  const pendingEvidence = useRef<number | null>(null);
  const evidence = useRef<View>(null);
  const contentY = useRef(0);
  const questionY = useRef(0);
  const focusAfterLayout = useRef(false);
  const hideBeforeRecap = useRef(false);
  useEffect(()=>{
    let active = true;
    void readExamProgress(set).then(record=>{
      if (!active) return;
      setWritable(true);
      setProgress(record);
      clock.reset();
      const pending = set.questions.findIndex(q=>record.picks[q.number] === undefined);
      if (requested === undefined) {
        setIndex(Math.max(0, pending));
        if (compact) {
          const initial=drawSchoolBatch(set.questions,record,0);
          setBatch(initial);
          setIndex(0);
          setPendingRound(schoolRound(initial,record).pending);
        }
      }
    }).catch(()=>{if (active) setMessage('저장된 답안을 읽지 못했습니다. 기존 답안은 덮어쓰지 않습니다.');})
      .finally(()=>{if (active) { setReady(true); setBusy(false); }});
    return ()=>{active = false;};
  },[set, requested, clock, compact]);
  if (!ready) return <View style={{padding:16,gap:10}}>{header}<Text style={{ color:c.muted }}>풀이 기록 확인 중…</Text></View>;
  const sourceYears = requested === undefined ? schoolVocabularyYearScopes(set) : [];
  const yearQuestions = schoolYearPool(set, years, requested);
  const dialogues = yearQuestions.filter(item=>item.conversation);
  const pool = conversation ? dialogues : yearQuestions;
  const scope = batch ?? pool;
  const unseen=pool.filter(item=>progress.picks[item.number]===undefined).length;
  const recap = !!review && !!pendingRound;
  const weak = (showResult ? (review ?? scope) : pool).filter(item=>needsSchoolReview(item,progress));
  const marked = pool.filter(item=>progress.revisit[item.number] || needsSchoolReview(item,progress));
  const list = review ?? scope;
  const position = Math.min(index, Math.max(0,list.length-1));
  const q = list[position];
  const roundPick = (number: number) => pendingRound?.has(number) ? undefined : progress.picks[number];
  const pick = q && !retry ? roundPick(q.number) : undefined;
  const covered=compact && hide && !preChoice && pick===undefined;
  const family = pick!==undefined && compact ? schoolAnswerFamily(set,q) : undefined;
  const cluster = family?.cluster;
  const headings = new Map<string,string[]>();
  if (cluster) for (const word of [cluster.focus,cluster.answer,cluster.cue]) {
    const group = quizMemoryGroup(word,cluster.meaning);
    if (!group) continue;
    const label = [group.scope,group.title].filter(Boolean).join(' · ');
    headings.set(label, [...(headings.get(label) ?? []),word]);
  }
  const feedback = (number: number) => {
    if (pick === undefined || q.answer === undefined) return;
    if (number === q.answer) return { ...tones.correct, label:'✓ 정답' };
    if (number === pick) return { ...tones.wrong, label:'✕ 내 선택' };
    if (compact) return { ...tones.excluded, label:'− 제외' };
  };
  const change = (next: number, nextList = list) => {
    if (busy || writing.current) return;
    pendingEvidence.current = null;
    setShowResult(false);
    if (nextList[next]?.number !== q?.number) {
      setPreChoice(undefined);
      setLoaded(undefined); setImageError(false); setRetry(null); attempt.current = null;
      clock.reset();
      if (writable) setMessage('');
      if(compact) scroll.current?.scrollTo({ y:contentY.current+questionY.current, animated:false });
    }
    setIndex(next);
  };
  const begin = (next: typeof scope, restart = false) => {
    if (busy || writing.current || !next.length) return;
    const pass = schoolRound(next,progress,restart);
    if (recap) setHide(hideBeforeRecap.current);
    setBatch(next);
    setPendingRound(pass.pending);
    setReview(null);
    setShowResult(false);
    setIndex(pass.index);
    pendingEvidence.current=null;
    setPreChoice(undefined);setRetry(null);attempt.current=null;clock.reset();
    if (restart) {
      if (showResult) focusAfterLayout.current = true;
      else scroll.current?.scrollTo({y:contentY.current+questionY.current,animated:false});
    }
  };
  const draw = (items: typeof scope, count=limit) => {
    if (busy || writing.current || !items.length) return;
    setLimit(count);
    begin(drawSchoolBatch(items,progress,count));
  };
  const configure = (filters: SchoolVocabularyYear[], dialogueOnly=conversation) => {
    if (busy || writing.current) return;
    const next = schoolYearPool(set,filters,requested).filter(item=>!dialogueOnly || item.conversation);
    if (!next.length) return;
    setConversation(dialogueOnly);
    setYears(filters);
    draw(next);
  };
  const choose = async (value: number) => {
    if (busy || writing.current || pick !== undefined || (!q.text && loaded !== q.number)) return;
    writing.current = true; setBusy(true);
    try {
      if (writable) {
        if (!attempt.current || attempt.current.value !== value) {
          const { responseMs } = clock.read();
          attempt.current = { id: newExamAttemptId(), value, elapsedMs: responseMs > 0 ? responseMs : undefined };
        }
        const { id, elapsedMs } = attempt.current;
        setProgress(await writeExamPick(set,q.number,value,{ id, elapsedMs, skip:value===0?true:undefined, expectedRevision: progress.revisions[q.number] ?? 0,
          preChoice, revealed: (recap || retry === 'revealed') && q.answer !== undefined }));
        setMessage('');
      } else setProgress(before=>({...before,picks:{...before.picks,[q.number]:value}}));
      onAnswered(set.school);
      if (compact && q.text && q.guide?.why) pendingEvidence.current = q.number;
      if (pendingRound?.has(q.number)) setPendingRound(current=>{const remaining=new Set(current);remaining.delete(q.number);return remaining;});
      setRetry(null);
    } catch { setMessage('저장을 확인하지 못했습니다. 같은 답을 다시 누르거나 기록을 다시 열어 주세요.'); }
    finally { writing.current=false;setBusy(false); }
  };
  const rate = async (rating: ExamRecall) => {
    if (busy || writing.current || !writable || pick===undefined || rating===progress.ratings[q.number]) return;
    writing.current=true; setBusy(true);
    try {
      setProgress(await writeExamRecall(set,q.number,rating,progress.revisions[q.number]));
      setMessage('');
    } catch { setMessage('인출 평가를 저장하지 못했습니다. 기록을 다시 열어 주세요.'); }
    finally { writing.current=false;setBusy(false); }
  };
  const toggleMark = async () => {
    if (busy || writing.current) return;
    writing.current = true; setBusy(true);
    const markedNow = !progress.revisit[q.number];
    try {
      if (writable) {
        setProgress(await writeExamRevisit(set,q.number,markedNow,progress.revisions[q.number] ?? 0));
        setMessage('');
      } else setProgress(before=>({...before,revisit:{...before.revisit,[q.number]:markedNow}}));
    } catch { setMessage('표시를 저장하지 못했습니다. 다시 눌러 주세요.'); }
    finally { writing.current=false;setBusy(false); }
  };
  const startRecap = () => {
    if (busy || writing.current || !weak.length) return;
    setShowResult(false);
    if (!recap) hideBeforeRecap.current=hide;
    pendingEvidence.current=null;
    if (showResult) focusAfterLayout.current=true;
    setStarted(true);
    setReview(weak);setPendingRound(new Set(weak.map(item=>item.number)));setHide(true);
    setPreChoice(undefined);setRetry(null);setIndex(0);attempt.current=null;clock.reset();
    scroll.current?.scrollTo({y:contentY.current+questionY.current,animated:false});
  };
  // A pending recap still has a historical pick. A pass (0) is a completed response.
  const remaining = list.findIndex((item,i)=> i === position ? pick === undefined :
    roundPick(item.number) === undefined);
  const atEnd = position === list.length-1;
  const goToSetup = () => {
    if (compact && requested === undefined) setStarted(false);
    if (compact && requested !== undefined) { router.replace('/'); return; }
    setShowResult(false);
    scroll.current?.scrollTo({y:0,animated:false});
  };
  const footer = q && <View style={{gap:8}}>
    <View style={{flexDirection:'row',gap:8}}>
      <ExamButton label="범위" disabled={busy} action={goToSetup} />
      <ExamButton label="이전" fill disabled={busy || position===0} action={()=>change(position-1)}>← 이전 문제</ExamButton>
      {!atEnd ? <ExamButton label="다음" fill primary disabled={busy} action={()=>change(position+1)}>다음 문제 →</ExamButton>
        : remaining<0 ? <ExamButton label="결과 보기" fill primary disabled={busy} action={()=>setShowResult(true)}>결과 보기 →</ExamButton>
        : remaining!==position ? <ExamButton label="남은 문제" fill primary disabled={busy} action={()=>change(remaining)}>남은 문제 →</ExamButton>
        : <ExamButton label="문제 보기" fill disabled={busy} action={()=>scroll.current?.scrollTo({y:contentY.current+questionY.current,animated:false})} />}
    </View>
  </View>;
  const answeredCount=scope.filter(item=>(review ? progress.picks[item.number] : roundPick(item.number)) !== undefined).length;
  const correctCount=list.filter(item=>item.answer!==undefined&&roundPick(item.number)===item.answer).length;
  const wrongCount=list.filter(item=>item.answer!==undefined&&roundPick(item.number)!==undefined&&roundPick(item.number)!==item.answer).length;
  const content = <View style={{gap:10}} onLayout={e=>{if(compact)contentY.current=e.nativeEvent.layout.y;}}>
    {(!compact || !started) && <>
    <Text style={{color:c.foreground,fontWeight:'700'}}>{set.school} {set.year}학년도{set.questions[0]?.text ? ' 대비' : ''}{set.form ? ` · ${set.form}` : ''} · {scope.length}문항</Text>
    {sourceYears.length > 0 && <View style={{gap:6}}>
      <Text style={{color:c.muted}}>출처 연도 · 복수 선택</Text>
      <View style={row}>{sourceYears.map(year => <ExamButton key={year}
        label={year === 'all' ? '출처 전체' : year === 'forecast' ? '2027 예상' : year === 'undated' ? '연도 미표기' : `${year}년 출처`}
        selected={year==='all'?!years.length:years.includes(year)} disabled={busy || (conversation && !schoolVocabularyQuestionsForYear(set,year).some(item=>item.conversation))}
        action={()=>configure(toggleSchoolYear(years,year))}>{typeof year==='number'?String(year):year==='all'?'전체':year==='forecast'?'2027 예상':'연도 미표기'}</ExamButton>)}</View>
    </View>}
    {compact && (limit>0 || pool.length > COUNTS[0]) && <View style={{gap:6}}>
      <Text style={{color:c.muted}}>문제 수</Text>
      <View style={{flexDirection:'row',gap:6}}>
        {[0,...COUNTS.filter(n=>n<pool.length || n===limit)].map(n=><ExamButton key={n} fill
          label={n?n+'문제':'모든 문제'} selected={limit===n} disabled={busy}
          action={()=>{if(n!==limit){draw(pool,n);}}}>{n||'전체'}</ExamButton>)}
      </View>
    </View>}
    <View style={row}>
      {requested===undefined && set.questions.some(item=>item.conversation) && <ExamButton label="생활영어" selected={conversation} disabled={busy || !dialogues.length}
        action={()=>configure(years,!conversation)} />}
      {requested===undefined && <ExamButton label={`전체 · ${answeredCount}/${scope.length} 풀이`} selected={!review} disabled={busy} action={()=>{if(compact && (review || answeredCount===scope.length)) draw(pool);else {setReview(null);change(0,scope);}}} />}
      {requested===undefined && <ExamButton label={`다시 볼 문제 · ${marked.length}`} selected={!!review&&!recap} disabled={busy||!marked.length} action={()=>{
        if(recap)setHide(hideBeforeRecap.current);
        setPendingRound(null);setReview(marked);change(0,marked);
        if(compact){setStarted(true);scroll.current?.scrollTo({y:0,animated:false});}
      }} />}
    </View>
    {compact && <View style={{flexDirection:'row',alignItems:'center',gap:10}}>
      <View style={{flex:1}}><RecallSwitch recallFirst={hide} onToggle={()=>{if(!busy){setHide(!hide);setPreChoice(undefined);}}} /></View>
      <ExamButton label={`압축 복습 · ${weak.length}개`} selected={!!recap} disabled={busy||!weak.length} action={startRecap}/>
    </View>}
    {compact && requested===undefined && <ExamButton label="문제 풀기" primary disabled={busy || !pool.length} action={()=>{
      if (review || answeredCount===scope.length) draw(pool);
      setStarted(true);clock.reset();
      scroll.current?.scrollTo({y:0,animated:false});
    }}>
      {review || answeredCount===scope.length ? (unseen?'다음 미풀이':'랜덤 복습') : answeredCount?'이어서 풀기':'문제 풀기'} · {review || answeredCount===scope.length ? Math.min(limit||Infinity,unseen||pool.length) : scope.length}문제 →
    </ExamButton>}
    </>}
    {(!compact || started) && <>
    {!q ? <Text style={{color:c.muted}}>다시 볼 문제를 표시하면 여기에 모입니다.</Text> : <>
      {q.text ? <View style={{gap:6}}>
        <View style={{flexDirection:'row',justifyContent:'space-between',alignItems:'center'}}>
          <Text style={{color:c.metadata,fontSize:12,fontVariant:['tabular-nums']}}>{position+1} / {list.length}</Text>
          {compact && <Text style={{color:c.metadata,fontSize:12,fontWeight:'600'}}><Text style={{color:tones.correct.ink}}>정답 {correctCount}</Text> · <Text style={{color:tones.wrong.ink}}>오답 {wrongCount}</Text></Text>}
        </View>
        {compact && <View accessibilityRole="progressbar" accessibilityLabel="문제 풀이 진행률"
          accessibilityValue={{min:0,max:list.length,now:position+1}}
          style={{height:3,backgroundColor:c.border,borderRadius:2,overflow:'hidden'}}>
          <View style={{height:3,width:`${100*(position+1)/list.length}%`,backgroundColor:c.primary,borderRadius:2}} />
        </View>}
      </View> : <View style={row}>{list.map((item,i)=><ExamButton key={item.number} label={`${item.number}번`} selected={i===position}
        disabled={busy} action={()=>change(i)}>{item.practice ? (item.number >= 200 ? '예상 ' : '변형 ') + item.number % 100 : item.number}{progress.picks[item.number] !== undefined ? ' ✓' : ''}</ExamButton>)}</View>
      }
      <View onLayout={e=>{
        if (!compact) return;
        questionY.current=e.nativeEvent.layout.y;
        if (focusAfterLayout.current) {
          focusAfterLayout.current=false;
          requestAnimationFrame(()=>scroll.current?.scrollTo({y:contentY.current+questionY.current,animated:false}));
        }
      }}
        style={compact?{backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:14,padding:12,gap:10,minWidth:0}:{gap:10}}>
      <Text style={{color:compact?c.metadata:c.foreground,fontWeight:'600',fontSize:compact?12:14,lineHeight:18}}>{q.origin ?? (q.number + '번 · 기출 원문')}{progress.wrongAt?.[q.number] ? '  ·  오답 기록 '+new Date(progress.wrongAt[q.number]).toLocaleString('ko-KR',{year:'2-digit',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}) : ''}</Text>
      {q.text ? <Text style={{fontSize:18,lineHeight:28,color:c.foreground,padding:12,backgroundColor:c.background,borderRadius:10}}>
        {q.text.before}<Text style={{fontWeight:'700',textDecorationLine:'underline'}}>{q.text.focus}</Text>{q.text.after}
      </Text> : <OriginalImage key={q.number} q={q}
        loaded={() => { if (loaded !== q.number) { clock.reset(); setLoaded(q.number); setImageError(false); } }}
        failed={() => { setLoaded(undefined); setImageError(true); }} />}
      {imageError && <Text accessibilityRole="alert" style={{ color:c.foreground }}>원문 이미지를 표시하지 못해 선택을 중지했습니다.</Text>}
      {(set.kind === 'vocabulary' || !!q.task) && <Text style={{color:c.metadata,fontSize:13,lineHeight:19}}>{q.task ?? '밑줄과 문맥상 뜻이 가장 가까운 표현은?'}</Text>}
      {covered ? <View style={{gap:8}}>
        <Text style={{color:c.muted}}>뜻을 먼저 떠올린 뒤 선지를 확인하세요.</Text>
        <View style={{flexDirection:'row',gap:8}}>
          <ExamButton label="떠올랐어요" fill disabled={busy} action={()=>setPreChoice('ready')} />
          <ExamButton label="안 떠올랐어요" fill disabled={busy} action={()=>setPreChoice('blank')} />
        </View>
      </View> : q.text ? <View style={{gap:8}}>{q.text.options.map((option,i)=>{
        const tone = feedback(i+1);
        const gloss = pick!==undefined ? schoolChoiceGloss(q,i) : '';
        const section = pick!==undefined ? choiceBookLocations(option) : undefined;
        return <Pressable key={i} accessibilityRole="button" accessibilityLabel={`${set.choices[i]} ${option}${gloss?', '+gloss:''}${tone ? ', '+tone.label : ''}${section?', 단어장 '+section:''}`}
          accessibilityState={{disabled:busy || pick!==undefined,selected:pick===i+1}}
          disabled={busy || pick!==undefined} onPress={()=>{void choose(i+1);}}
          style={({pressed})=>({minHeight:58,paddingVertical:6,paddingHorizontal:10,flexDirection:'row',alignItems:'center',gap:8,borderRadius:12,borderWidth:2,
            borderColor:tone?.edge??c.border,backgroundColor:tone?.fill??c.card,opacity:pressed?0.8:1})}>
          <View style={{width:26,height:26,borderRadius:7,alignItems:'center',justifyContent:'center',backgroundColor:tone?.edge??c.border}}>
            <Text style={{fontSize:13,fontWeight:'700',color:tone?.onEdge??c.foreground}}>{set.choices[i]}</Text>
          </View>
          <View style={{flex:1,minWidth:0,flexDirection:'row',flexWrap:'wrap',alignItems:'center',columnGap:7}}>
            <Text style={{color:tone?.ink??c.foreground,fontSize:16,lineHeight:22,flexShrink:1}}>{option}</Text>
            {!!gloss && <Text style={{fontSize:13,lineHeight:18,color:tone?.ink??c.foreground,flexShrink:1}}>{gloss}</Text>}
          </View>
          <View style={{width:60,alignItems:'flex-end'}}>
            {tone && <Text style={{fontSize:12,lineHeight:18,fontWeight:'700',color:tone.ink}}>{tone.label}</Text>}
            {section && <Text style={{fontSize:12,lineHeight:15,textAlign:'right',color:chapterTone(section,c.background)?.ink??c.metadata}}>{section.replaceAll('APPENDIX ','A')}</Text>}
          </View>
        </Pressable>;
      })}</View> : <View style={row}>{Array.from(set.choices).map((label,i)=>
        <ExamButton key={label} label={`${label} 선택`} selected={pick===i+1} disabled={busy || loaded !== q.number || pick!==undefined} action={()=>{void choose(i+1);}}>{label}</ExamButton>)}</View>}
      {pick===undefined && !covered && compact && q.text && q.answer!==undefined &&
        <ExamButton label="모르겠다 (패스)" disabled={busy} action={()=>{void choose(0);}} />}
      {pick!==undefined && <Text accessibilityLiveRegion="polite" style={{color:c.foreground,fontWeight:'700',fontSize:14,lineHeight:21}}>
        {q.answer===undefined ? `선택 ${set.choices[pick-1]} · 공식 정답 미확인` :
          <><Text style={{color:q.answer===pick?tones.correct.ink:tones.wrong.ink}}>{pick===0?'패스 (오답 처리)':q.answer===pick ? '정답' : '오답'}</Text> · <Text style={{color:tones.correct.ink}}>{q.practice || q.prediction ? '연습 정답' : '공식 정답'} {set.choices[q.answer-1]}</Text></>}
      </Text>}
      {!q.text && <View style={row}>
        {!mixed && <><ExamButton label="이전" disabled={busy || position===0} action={()=>change(position-1)} />
        <ExamButton label="다음" disabled={busy || position>=list.length-1} action={()=>change(position+1)} /></>}
        {pick!==undefined && <ExamButton label="다시 풀기" disabled={busy} action={()=>{ attempt.current = null; clock.reset(); setRetry('revealed'); }} />}
        <ExamButton label={progress.revisit[q.number]?'표시 해제':'다시 볼 문제 표시'} disabled={busy} action={()=>{void toggleMark();}} />
      </View>}
      {pick !== undefined && q.guide && <View style={{gap:8,backgroundColor:compact?c.background:undefined,borderRadius:12,padding:compact?12:0}}>
        {!q.answer && (q.guide.comparison || q.guide.suggested) && <Text style={{color:c.primary,fontWeight:'700'}}>
          {q.guide.comparison ? '대조표' : '풀이안'} · {set.choices[(q.guide.comparison ?? q.guide.suggested!) - 1]} · 점수 제외
        </Text>}
        <View ref={evidence} style={{gap:6,paddingBottom:4}} onLayout={() => {
          // Only a fresh submission can move the viewport. Restores, navigation
          // and self-ratings keep the reader's position.
          if (pendingEvidence.current !== q.number) return;
          pendingEvidence.current = null;
          const node = evidence.current;
          if (typeof HTMLElement === 'undefined' || !(node instanceof HTMLElement)) return;
          requestAnimationFrame(() => {
            if (node.isConnected && node === evidence.current) {
              const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
              node.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced ? 'instant' : 'smooth'});
            }
          });
        }}>
        {q.guide.word && <View style={{flexDirection:'row',alignItems:'center',gap:8}}>
          {cluster ? <View style={{flex:1,minWidth:0,gap:3}}>
            <Text style={{fontSize:14,lineHeight:21,fontWeight:'700',color:c.foreground}}>문맥 동의어 · {cluster.meaning}</Text>
            <Text selectable style={{fontWeight:'700',fontSize:16,lineHeight:23,color:c.primary}}>
              {cluster.focus} ≈ <Text style={{color:tones.correct.ink}}>{cluster.answer}</Text> ≈ {cluster.cue}
            </Text>
            {cluster.direct.length>0 && <Text selectable style={{fontSize:15,lineHeight:23,color:c.foreground}}>
              {cluster.direct.map(([word,gloss])=>word+'('+gloss+')').join(' · ')}
            </Text>}
          </View> : <Text style={{flex:1,minWidth:0,color:compact?c.primary:c.foreground,fontWeight:'700',fontSize:16,lineHeight:24}}>{q.guide.word}</Text>}
          {compact && q.text && <PronunciationButton text={q.text.focus} compact />}
        </View>}
        {q.guide.why && <><Text style={{color:q.answer===undefined?c.metadata:tones.correct.ink,fontSize:13,fontWeight:'700'}}>정답 근거</Text>
          <Text style={{color:c.foreground,lineHeight:23,fontSize:15}}>{compact ? q.guide.why.replace(/^근거:\s*/, '') : q.guide.why}</Text></>}
        </View>
        {[...headings].sort(([a],[b])=>a.localeCompare(b,'ko')).map(([label,words])=>
          <Text key={label} style={{color:c.metadata,fontSize:13,lineHeight:19}}>{label} · {words.join(', ')}</Text>)}
        {q.guide.ko && <><Text style={{color:c.metadata,fontSize:12,fontWeight:'600'}}>문장 해석</Text>
          <Text style={{color:c.foreground,lineHeight:24}}>{q.guide.ko}</Text></>}
        {family && <AnswerFamily key={set.school+':'+q.number} family={family} />}
        {!!q.guide.choices?.length && <Text style={{color:c.metadata,fontSize:12,fontWeight:'600'}}>선지별 뜻과 차이</Text>}
        {q.guide.choices?.map((choice,i) => {
          const tone = feedback(i+1);
          const contrast = compact ? schoolChoiceContrast(set,q,i) : undefined;
          const detail = contrast?.reason ? choice.split(' — ')[0]+' — '+contrast.reason : choice;
          return <View key={i} style={tone && {backgroundColor:tone.fill,borderLeftWidth:4,borderLeftColor:tone.edge,borderRadius:8,padding:9}}>
            {tone && <Text style={{color:tone.ink,fontWeight:'700',fontSize:13,lineHeight:20}}>{tone.label}{contrast?' · '+contrast.label:''}</Text>}
            <Text style={{color:tone?.ink??c.foreground,lineHeight:22}}>{set.choices[i]} {detail}</Text>
          </View>;
        })}
      </View>}
      {pick!==undefined && compact && q.text && writable && progress.rateable[q.number] && !progress.preChoice?.[q.number] && <View style={row}>
        <ExamButton label="떠올랐어요" fill selected={progress.ratings[q.number]==='instant'}
          disabled={busy} action={()=>{void rate('instant');}} />
        <ExamButton label="안 떠올랐어요" fill selected={progress.ratings[q.number]==='missed'}
          disabled={busy} action={()=>{void rate('missed');}} />
      </View>}
      {q.text && <View style={row}>
        {!compact && <><ExamButton label="이전" disabled={busy || position===0} action={()=>change(position-1)} />
        <ExamButton label="다음" disabled={busy || position>=list.length-1} action={()=>change(position+1)} /></>}
        {pick!==undefined && <ExamButton label="다시 풀기" disabled={busy} action={()=>{setPreChoice(undefined);attempt.current=null;clock.reset();setRetry('revealed');}} />}
        <ExamButton label={progress.revisit[q.number]?'표시 해제':'다시 볼 문제 표시'} disabled={busy} action={()=>{void toggleMark();}} />
      </View>}
      {pick !== undefined && !q.text && <ExamSenseReview key={'review-'+q.number} target={{ school:set.school, year:set.year, form:set.form, kind:set.kind,
        sourceSha256:set.sourceSha256, number:q.number, dueAt:progress.due[q.number] ?? null }} />}
      {pick!==undefined && compact && !!weak.length && <ExamButton label={`압축 복습 시작 · ${weak.length}개`} disabled={busy} action={startRecap} />}
      </View>
    </>}
    </>}
    {!!message && <Text accessibilityLiveRegion="polite" style={{color:c.foreground}}>{message}</Text>}
  </View>;
  if (compact && showResult && q && remaining<0) {
    const right=list.filter(item=>item.answer!==undefined&&progress.picks[item.number]===item.answer).length;
    const unknown=list.filter(item=>item.answer===undefined).length;
    const passed=list.filter(item=>item.answer!==undefined&&progress.picks[item.number]===0).length;
    const yearLabel=years.map(y=>y==='forecast'?'2027 예상':y==='undated'?'연도 미표기':y+'년').join(' · ')||'출처 전체';
    return <ScrollView key="summary" contentContainerStyle={{padding:16,gap:12}}>
      <Text accessibilityRole="header" style={{color:c.foreground,fontSize:22,fontWeight:'800'}}>
        {recap?'압축 복습':review?'다시 볼 문제':'풀이'} 완료
      </Text>
      <Text style={{color:c.metadata}}>{set.school} · {yearLabel}{conversation?' · 생활영어':''} · {list.length}문항</Text>
      <View style={{backgroundColor:c.surface,borderRadius:14,padding:16,gap:6}}>
        <Text style={{fontSize:18,fontWeight:'700',lineHeight:28}}>
          <Text style={{color:tones.correct.ink}}>정답 {right}</Text>
          <Text style={{color:tones.wrong.ink}}>　오답 {list.length-right-unknown}</Text>
        </Text>
        {!!passed && <Text style={{color:c.metadata}}>오답에 패스 {passed}개 포함</Text>}
        {!!unknown && <Text style={{color:c.metadata}}>정답 미확인 {unknown}개</Text>}
      </View>
      {!!message && <Text style={{color:c.foreground}}>{message}</Text>}
      {!!weak.length && <ExamButton label={`선택 범위 압축 복습 · ${weak.length}개`} primary action={startRecap} />}
      {requested===undefined && <ExamButton label={unseen?'다음 미풀이':'랜덤 복습'} primary action={()=>{focusAfterLayout.current=true;draw(pool);}} />}
      <ExamButton label="이번 묶음 다시 풀기" action={()=>begin(list,true)} />
      <ExamButton label="다른 학교·연도 선택" action={goToSetup} />
      <ExamButton label="문풀 홈" action={()=>router.replace('/')} />
      <ExamButton label="해설로 돌아가기" action={()=>setShowResult(false)} />
    </ScrollView>;
  }
  return compact ? <View style={{flex:1,minHeight:0}}>
    <ScrollView ref={scroll} style={{flex:1,minHeight:0}} contentContainerStyle={{padding:12,paddingBottom:20,gap:10}}
      showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {!started && header}{content}
    </ScrollView>
    {started && footer && <View style={{paddingHorizontal:12,paddingVertical:8,borderTopWidth:1,borderColor:c.border,backgroundColor:c.background}}>{footer}</View>}
  </View> : content;
}
