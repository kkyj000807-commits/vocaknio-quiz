import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/use-colors";
import { BookLearningDetails } from "@/components/book-learning-details";
import { wrongReviewExample, dictionaryUsage } from "@/lib/wrong-review-example";
import type { BookEntry } from "@/lib/book-edition";
import { VOCAB_BY_ID, type VocabItem } from "@/lib/vocab";
import { getWordbookContextDrill } from "@/lib/wordbook-context-drill";
import { getPersonalVocabReference } from "@/lib/personal-vocab";
import { ReasoningPractice, LazyReasoningPractice } from "@/components/reasoning-practice";
import { SemanticRelationCluster } from "@/components/semantic-relation-cluster";
import { TextbookConceptPosition } from "@/components/semantic-relations";
import { formatExampleRelation } from "@/lib/semantic-cluster";
import { LearningEvidence } from "@/components/learning-evidence";
import { PronunciationButton } from "@/components/pronunciation-button";
import { KoreanReveal } from "@/components/korean-reveal";
import { loadLearningDetailParts } from "@/lib/learning-detail-loader";
import { getDefinitionQuizEntry, getDefinitionAnswerRelations, getDefinitionRelationMeanings } from "@/lib/definition-quiz";
import {
  getActiveRecallSenses,
  type ActiveRecallSense,
} from "@/lib/active-recall";
import {
  loadLearningEntries,
  type LearningEntry,
} from "@/lib/vocab-learning";
import {
  loadVocabDefinition,
  getEditorialExamples,
  VOCAB_DEFINITION_SOURCE,
  type VocabDefinitionEntry,
  type VocabDictionarySense,
} from "@/lib/vocab-definitions";

type LearningDetailsProps = { itemId: string; bookEntry?: BookEntry; reviewPreview?: boolean; wordbookItem?: VocabItem };

/** Mount only after an answer is revealed/graded by the parent screen. */
export function LearningDetails({ itemId, ...props }: LearningDetailsProps) {
  // Keyed state prevents an expanded previous sense from flashing on a new card.
  return <LearningDetailsPanel key={itemId} itemId={itemId} {...props} />;
}

function LearningDetailsPanel({ itemId, bookEntry, reviewPreview, wordbookItem }: LearningDetailsProps) {
  const colors = useColors();
  const s = styles(colors);
  const item = VOCAB_BY_ID.get(itemId);
  const personal = item ? getPersonalVocabReference(item.w) : undefined;
  const [expanded, setExpanded] = useState(false);
  const example = (reviewPreview || expanded) ? wrongReviewExample(item, bookEntry) : undefined;
  const drill = React.useMemo(() => {
    if (!expanded || reviewPreview || example || !wordbookItem || wordbookItem.id !== itemId || wordbookItem.book !== bookEntry) return;
    return getWordbookContextDrill(wordbookItem);
  }, [expanded, reviewPreview, example, wordbookItem, itemId, bookEntry]);
  const [entries, setEntries] = useState<LearningEntry[] | null>(null);
  const [dictionary, setDictionary] = useState<VocabDefinitionEntry | null | undefined>(undefined);
  const previewDictionary = !!reviewPreview && !example && !bookEntry?.historical;
  const usage = previewDictionary ? dictionaryUsage(dictionary, bookEntry?.word ?? item?.w ?? '',
    bookEntry ? undefined : getDefinitionQuizEntry(itemId)?.senseId) : undefined;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const loaded = useRef({ entries: false, dictionary: false });
  const activeRecallSenses = getActiveRecallSenses(itemId);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [additionalOpen, setAdditionalOpen] = useState(false);

  useEffect(() => {
    if ((!expanded && !previewDictionary) || ((!expanded || loaded.current.entries) && loaded.current.dictionary)) return;
    let cancelled = false;
    setLoading(true);
    setError(false);
    void loadLearningDetailParts({
      entries: !expanded || loaded.current.entries ? undefined : () => loadLearningEntries(itemId),
      dictionary: loaded.current.dictionary ? undefined : () => loadVocabDefinition(itemId, bookEntry?.word),
    }, {
      onEntries: value => { if (!cancelled) { loaded.current.entries = true; setEntries(value); } },
      onDictionary: value => { if (!cancelled) { loaded.current.dictionary = true; setDictionary(value); } },
      onError: () => { if (!cancelled) setError(true); },
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => {
      cancelled = true;
    };
  }, [activeRecallSenses.length, attempt, expanded, itemId, bookEntry?.word, previewDictionary]);

  return (
    <View style={s.panel}>
      {example && <View style={s.exampleBox}>
        <Text style={s.label}>예문 · {example.sense}</Text>
        <Text style={s.english}>{example.en}</Text>
        <Text style={s.note}>{example.ko}</Text>
      </View>}
      {usage && !expanded && <View style={s.exampleBox}>
        <Text style={s.label}>사전 용례</Text><Text style={s.english}>{usage.en}</Text>
        {usage.ko && <Text style={s.note}>{usage.ko}</Text>}
        <Text style={s.note}>{usage.definition}</Text>
      </View>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`영영 정의·예문·개념 관계 ${expanded ? "접기" : "펼치기"}`}
        accessibilityState={{ expanded }}
        onPress={() => setExpanded((value) => !value)}
        style={({ pressed }) => [s.toggle, pressed && s.pressed]}
      >
        <Text style={s.toggleText}>영영 정의·예문·개념 관계</Text>
        <Text style={s.toggleIcon}>{expanded ? "−" : "+"}</Text>
      </Pressable>
      {expanded && (
        <View style={s.body}>
          {drill && <View style={s.exampleBox}>
            <Text style={s.label}>문맥 예문 · 자체 제작</Text>
            <Text style={s.english}>{drill.sense.contextEn}</Text>
            <PronunciationButton text={drill.sense.contextEn} compact />
            <KoreanReveal key={drill.sense.id} label="해석·표현 비교">
              <Text style={s.text}>단서 · “{drill.sense.evidence}” → {drill.clueKo}</Text>
              <Text style={s.text}>{drill.sense.contextKo}</Text>
              <Text style={s.text}>이 문장에서 · {drill.sense.headword} ≈ {drill.correct.en} ({drill.correct.ko})</Text>
              <Text style={s.text}>{drill.sense.bridgeKo}</Text>
              <Text style={s.note}>{drill.correct.reasonKo}</Text>
            </KoreanReveal>
          </View>}
          {!bookEntry?.historical && (!bookEntry || bookEntry.word === item?.w) && <TextbookConceptPosition itemId={itemId} />}
          {(example?.source === 'OEWN 2025' || usage) && <Text style={s.note}>Open English WordNet 2025 · Princeton WordNet / Open English WordNet Team · <Text accessibilityRole="link" onPress={() => Linking.openURL('https://creativecommons.org/licenses/by/4.0/')}>CC BY 4.0</Text></Text>}
          {personal && <View style={s.memoryBox}>
            <Text style={s.senseTitle}>개인 통합 단어장 · {personal.sources.length ? "보카바이블 B" : personal.sourceSection}</Text>
            <Text style={s.note}>원문 참고·부분 검수 자료입니다. 기존 뜻·정답을 대체하지 않으며 문항 검수 완료를 뜻하지 않습니다.</Text>
            {personal.studyHoldReason ? <Text style={s.note}>학습 보류: {personal.studyHoldReason}</Text> : null}
            {personal.ipa ? <Text style={s.english}>원자료 발음 · {personal.ipa}</Text> : null}
            {personal.koreanPronunciation ? <Text style={s.note}>읽기 보조 · {personal.koreanPronunciation} (IPA와 완전히 같은 소리는 아닙니다)</Text> : null}
            <Text style={s.text}>{personal.gloss}</Text>
            {personal.sources.map(source => <View key={source.id} style={s.section}>
              <Text style={s.label}>보카바이블 B · PDF {source.page}쪽 · {source.locator}</Text>
              <Text style={s.text}>{source.text}</Text>
              {source.status.includes("partial") && <Text style={s.note}>일부 판독·검수 보류</Text>}
            </View>)}
            {personal.notes.map((text, index) => <Text key={`note-${index}`} style={s.note}>{text}</Text>)}
            {personal.examples.map((text, index) => <Text key={`example-${index}`} style={s.english}>{text}</Text>)}
            {personal.relationHints.length > 0 && <Text style={s.note}>원자료 관계어 참고(동의어 정답 인증 아님): {personal.relationHints.join(" · ")}</Text>}
          </View>}
          {activeRecallSenses.map((entry, index) => (
            <ActiveRecallStudyDetails
              key={entry.senseId}
              entry={entry}
              index={index}
              count={activeRecallSenses.length}
            />
          ))}
          {loading && (
            <View style={s.loadingRow} accessibilityLiveRegion="polite">
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={s.note}>학습 해설을 불러오는 중입니다</Text>
            </View>
          )}
          {error && (
            <View>
              <Text style={s.note}>일부 학습 자료를 불러오지 못했습니다. 불러온 해설·예문은 유지됩니다.</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setAttempt((value) => value + 1)}
                style={({ pressed }) => [s.retry, pressed && s.pressed]}
              >
                <Text style={s.linkText}>다시 불러오기</Text>
              </Pressable>
            </View>
          )}
          {activeRecallSenses.length > 0 && !!entries?.length && <Pressable accessibilityRole="button" accessibilityState={{ expanded: additionalOpen }} onPress={() => setAdditionalOpen(value => !value)} style={s.retry}>
            <Text style={s.linkText}>추가 예문·용법 {additionalOpen ? "접기" : "보기"}</Text>
          </Pressable>}
          {(activeRecallSenses.length === 0 || additionalOpen) && entries?.map((entry, index) => (
            <SenseDetails key={entry.id} entry={entry} index={index} count={entries.length} />
          ))}
          {activeRecallSenses.length > 0 && <LazyReasoningPractice itemId={itemId} />}
          {dictionary && (activeRecallSenses.length > 0 || !!entries?.length) && <Pressable accessibilityRole="button" accessibilityState={{ expanded: referenceOpen }} onPress={() => setReferenceOpen(value => !value)} style={s.retry}>
            <Text style={s.linkText}>사전 참고 · 다른 뜻·용례 {referenceOpen ? "접기" : "보기"}</Text>
          </Pressable>}
          {dictionary && ((activeRecallSenses.length === 0 && !entries?.length) || referenceOpen) && <DictionaryDefinition entry={dictionary} itemId={itemId} />}
          {bookEntry && <View style={s.exampleBox}>
            <Text style={s.label}>교재 예문·용법</Text>
            <BookLearningDetails entry={bookEntry} />
          </View>}
        </View>
      )}
    </View>
  );
}

export function ActiveRecallStudyDetails({
  entry,
  index,
  count,
}: {
  entry: ActiveRecallSense;
  index: number;
  count: number;
}) {
  const colors = useColors();
  const s = styles(colors);
  const relationMeanings = [
    ...entry.distractors.map((choice) => ({ word: choice.word, meaning: choice.meaningKo })),
    ...Object.entries(entry.relationMeaningsKo ?? {}).map(([word, meaning]) => ({ word, meaning })),
  ];

  return (
    <View style={[s.sense, index > 0 && s.nextSense]}>
      <Text style={s.senseTitle}>
        {count > 1 ? `${index + 1}. ` : ""}{entry.headword} · {entry.partOfSpeech}
      </Text>

      <View style={s.section}>
        <Text style={s.label}>영영 정의 · 사전 대조 후 편집</Text>
        <Text style={s.english}>{entry.englishDefinition}</Text>
        <Text style={s.label}>쉽게 풀면</Text>
        <Text style={s.text}>{entry.koreanMeaning}</Text>
        {entry.contextExplanationKo !== entry.koreanMeaning && <Text style={s.note}>{entry.contextExplanationKo}</Text>}
      </View>

      <SemanticRelationCluster
        headword={entry.headword}
        coreMeaningKo={entry.koreanMeaning}
        bridgeKo={entry.contextExplanationKo}
        substitutionGuide showRelationNotes
        showDefinitionBridge={false}
        exactSynonyms={entry.exactSynonyms}
        nearSynonyms={entry.nearSynonyms}
        antonyms={entry.antonyms}
        variants={entry.variants}
        relatedWords={entry.relatedWords}
        choiceMeanings={relationMeanings}
      />

      <View style={s.exampleBox}>
        <Text style={s.label}>예문 · 학습용 창작</Text>
        {entry.exampleSentences.map((example, exampleIndex) => (
          <View key={`${example.en}-${exampleIndex}`} style={s.section}>
            <Text style={s.english}>{example.en}</Text>
            <PronunciationButton text={example.en} compact />
            <KoreanReveal>
            {example.ko ? <Text style={s.text}>{example.ko}</Text> : null}
            {example.cueKo ? <Text style={s.note}>문맥 단서: {example.cueKo}</Text> : null}
            {entry.exactSynonyms.length + entry.nearSynonyms.length > 0 ? (
              <Text style={[s.relationCue, { color: colors.success }]}>≒ {[...entry.exactSynonyms, ...entry.nearSynonyms]
                .map((word) => formatExampleRelation(word, entry.relationMeaningsKo))
                .join(" · ")}</Text>
            ) : null}
            {entry.antonyms.length > 0 ? (
              <Text style={[s.relationCue, { color: colors.error }]}>←→ {entry.antonyms
                .map((word) => formatExampleRelation(word, entry.relationMeaningsKo))
                .join(" · ")}</Text>
            ) : null}
            </KoreanReveal>
          </View>
        ))}
      </View>



      <LearningEvidence entry={entry} />
    </View>
  );
}

export function DictionaryExamples({ sense, fallback = [] }: { sense: VocabDictionarySense; fallback?: string[] }) {
  const colors = useColors();
  const s = styles(colors);
  const [allOpen, setAllOpen] = useState(false);
  const sourceExamples = [...new Set(sense.examples ?? fallback)];
  // Keep the same sense's translated examples reachable in the initial preview.
  // Only reorder existing source text; never import an unrelated review entry.
  const translated = new Set(sense.reviewedExamples?.map(example => example.en) ?? []);
  const examples = [
    ...sourceExamples.filter(en => translated.has(en)),
    ...sourceExamples.filter(en => !translated.has(en)),
  ];
  if (!examples.length) return null;
  return <View style={s.exampleBox}>
    <Text style={s.label}>사전 용례 · OEWN 2025 · CC BY 4.0</Text>
    {(allOpen ? examples : examples.slice(0, 2)).map(en => {
      const translation = sense.reviewedExamples?.find(value => value.en === en);
      return <View key={en} style={s.section}>
        <Text style={s.english}>{en}</Text>
        <PronunciationButton text={en} compact />
        {translation && <KoreanReveal>
          <Text style={s.text}>{translation.ko}</Text>
          <Text style={s.note}>문맥 단서: {translation.cueKo}</Text>
        </KoreanReveal>}
      </View>;
    })}
    {examples.length > 2 && <Pressable accessibilityRole="button" accessibilityState={{ expanded: allOpen }}
      onPress={() => setAllOpen(value => !value)} style={s.sourceToggle}>
      <Text style={s.linkText}>용례 {examples.length}개 {allOpen ? "접기" : "모두 보기"}</Text>
    </Pressable>}
  </View>;
}

// Presentation only: a WordNet sense key is narrower than a spelling or a shared synset.
const relationContexts: Record<string, Record<string, string>> = {
  "adulterate%2:30:00::": {
    dilute: "술에 물을 타서 순도를 떨어뜨리면 둘 다 쓸 수 있다. dilute는 농도가 낮아지는 데 초점이 있어, 마시기 좋게 주스를 희석할 때도 쓴다.",
    debase: "은화에 값싼 금속을 섞으면 adulterate는 섞은 행위, debase는 은화의 가치가 떨어진 결과를 가리킨다. debase the debate(토론의 수준을 떨어뜨리다)에는 섞는 행위가 없다.",
    stretch: "올리브유에 값싼 기름을 섞어 양을 늘렸다면 같은 상황이다. stretch는 원래 재료를 더 오래·많이 쓰는 데 초점이 있다. 남은 수프를 두 끼로 나눠 먹어도 stretch라고 한다.",
    load: "밀가루에 값싼 충전재를 잔뜩 넣은 상황에서 겹친다. load A with B는 A에 B를 많이 넣는다는 말이고, adulterate A with B는 B를 섞어 A의 순도를 해친다는 말이다.",
  },
  "adulterate%5:00:00:impure:02": {
    adulterated: "값싼 시럽이 섞인 꿀처럼 이미 순수하지 않은 상태다. 오늘날에는 이 뜻의 형용사로 adulterate보다 adulterated honey가 자연스럽다.",
    debased: "값싼 금속이 섞인 은화를 두고 쓸 수 있다. adulterated는 불순물이 섞였다는 점, debased는 본래 가치나 품질이 낮아졌다는 점을 강조한다.",
  },
};

export function DictionaryDefinition({ entry, itemId }: { entry: VocabDefinitionEntry; itemId: string }) {
  const colors = useColors();
  const s = styles(colors);
  const [allSensesOpen, setAllSensesOpen] = useState(false);
  const reference = getDefinitionQuizEntry(itemId);
  const representative = entry.senses.find(
    (sense) => sense.senseId === entry.representativeSenseId,
  ) ?? entry.senses[0];

  if (entry.status === "source_not_found") {
    return null;
  }

  const reviewNeeded = entry.referenceOnly || entry.status !== "single_sense";
  const aliasMatched = entry.status === "dictionary_alias_unreviewed";
  const visibleSenses = allSensesOpen ? entry.senses : representative ? [representative] : [];

  return (
    <View style={s.sense}>
      <Text style={s.senseTitle}>{entry.headword}</Text>
      <View style={s.section}>
        <Text style={s.label}>
          {aliasMatched
            ? "철자·하이픈 변형으로 찾은 영영 정의 후보"
            : reviewNeeded
              ? "영영 사전 · 뜻별 참고"
              : "영영 정의"}
        </Text>
        {visibleSenses.map((sense, index) => {
          const editorialMeanings = Object.assign({}, ...getEditorialExamples(sense, itemId)
            .map(example => example.relationMeaningsKo ?? {})) as Record<string, string>;
          const sameReference = reference?.headword === entry.headword && reference.senseId === sense.senseId &&
            reference.definition === sense.definition ? reference : null;
          const sourceSynonyms = (sense.synsetMembers ?? []).filter(word => word.toLowerCase() !== entry.headword.toLowerCase());
          return (
          <View key={`${sense.senseId}-${index}`} style={s.definitionCandidate}>
            <Text style={s.note}>{sense.partOfSpeech}</Text>
            <Text style={s.english}>{sense.definition}</Text>
            {(sameReference || sourceSynonyms.length > 0 || !!sense.antonyms?.length || Object.keys(editorialMeanings).length > 0) && <>
              <SemanticRelationCluster headword={entry.headword} coreMeaningKo="" showDefinitionBridge={false} dictionarySense showRelationNotes
                oppositionLabel="사전 반의어 · 이 뜻 기준"
                contexts={relationContexts[sense.senseId]}
                exactSynonyms={sameReference ? getDefinitionAnswerRelations(sameReference).synonyms : sourceSynonyms.length ? sourceSynonyms : Object.keys(editorialMeanings)}
                antonyms={sameReference ? getDefinitionAnswerRelations(sameReference).antonyms : sense.antonyms ?? []}
                choiceMeanings={[...(sameReference ? getDefinitionRelationMeanings(sameReference, "")
                  .filter(value => value.source === "same-sense-vocab" || value.source === "linked-antonym-vocab")
                  .map(({ word, meaning }) => ({ word, meaning })) : []),
                  ...Object.entries(editorialMeanings).map(([word, meaning]) => ({ word, meaning }))]} />
            </>}
            <EditorialExamples sense={sense} itemId={itemId} />
            <DictionaryExamples key={sense.senseId} sense={sense}
              fallback={reference?.senseId === sense.senseId ? reference.examples : []} />
          </View>
        ); })}
      </View>
      {entry.senses.length > 1 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`사전 sense 후보 ${entry.senses.length}개 ${allSensesOpen ? "접기" : "모두 보기"}`}
          accessibilityState={{ expanded: allSensesOpen }}
          onPress={() => setAllSensesOpen((value) => !value)}
          style={({ pressed }) => [s.sourceToggle, pressed && s.pressed]}
        >
          <Text style={s.linkText}>
            다른 뜻 {entry.senses.length - 1}개 {allSensesOpen ? "접기 −" : "더 보기 +"}
          </Text>
        </Pressable>
      )}
      {aliasMatched && (
        <Text style={s.note}>
          표기 변형: {entry.matches?.map((match) => match.headword).join(" · ")}
        </Text>
      )}
      <Text style={s.note}>
        출처: {VOCAB_DEFINITION_SOURCE.name} {VOCAB_DEFINITION_SOURCE.edition} · {VOCAB_DEFINITION_SOURCE.license}
      </Text>
      <Text style={s.note}>{VOCAB_DEFINITION_SOURCE.attribution}</Text>
    </View>
  );
}

export function EditorialExamples({ sense, itemId }: { sense: VocabDictionarySense; itemId: string }) {
  const colors = useColors();
  const s = styles(colors);
  const examples = getEditorialExamples(sense, itemId);
  if (!examples.length) return null;
  return <View style={s.exampleBox}>
    <Text style={s.label}>학습 예문 · FINETUNE 자체 작성</Text>
    {examples.map(example => <View key={example.en} style={s.section}>
      <Text style={s.english}>{example.en}</Text>
      <PronunciationButton text={example.en} compact />
      <KoreanReveal>
        <Text style={s.text}>{example.ko}</Text>
        <Text style={s.note}>문맥 단서: {example.cueKo}</Text>
        {example.usageKo ? <Text style={s.note}>용법·주의: {example.usageKo}</Text> : null}
      </KoreanReveal>
    </View>)}
  </View>;
}

export function SenseDetails({ entry, index, count }: { entry: LearningEntry; index: number; count: number }) {
  const colors = useColors();
  const s = styles(colors);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [linkError, setLinkError] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const nuance = entry.nuance;
  const core = entry.reasoning?.coreMeaning;

  const openSource = async (url: string) => {
    setLinkError(false);
    try {
      await Linking.openURL(url);
    } catch {
      setLinkError(true);
    }
  };

  return (
    <View style={[s.sense, index > 0 && s.nextSense]}>
      <Text style={s.senseTitle}>
        {count > 1 ? `${index + 1}. ` : ""}{entry.headword} · {entry.partOfSpeech}
      </Text>

      <View style={s.section}>
        <Text style={s.label}>{entry.definitionKind === "editorial" ? "영영 정의 · 사전 대조 후 편집" : "영영 정의"}</Text>
        <Text style={s.english}>{entry.definitionEn}</Text>
        <Text style={s.label}>쉽게 풀면</Text>
        <Text style={s.text}>{entry.definitionKo}</Text>
        {core?.bridgeKo && core.bridgeKo !== entry.definitionKo && <Text style={s.note}>{core.bridgeKo}</Text>}
      </View>
      <SemanticRelationCluster headword={entry.headword} coreMeaningKo={entry.definitionKo} showDefinitionBridge={false}
        substitutionGuide showRelationNotes
        exactSynonyms={entry.exactSynonyms} nearSynonyms={entry.nearSynonyms}
        choiceMeanings={Object.entries(entry.relationMeaningsKo ?? {}).map(([word, meaning]) => ({ word, meaning }))} />
      {!!entry.sharedBookReferences?.length && <Text style={s.note}>제본·앱 공통 해설 연결 확인 · 원문 출현과 학습 기록은 별도 유지</Text>}
      <View style={s.exampleBox}>
        <Text style={s.label}>예문 · {entry.example.kind === "editorial" ? "학습용 창작" : "출처 원문"}</Text>
        <Text style={s.english}>{entry.example.en}</Text>
        <PronunciationButton text={entry.example.en} compact />
        <KoreanReveal key={`${entry.id}:${entry.example.en}`}>
          <Text style={s.text}>{entry.example.ko}</Text>
          {entry.example.cueKo && entry.example.cueKo !== entry.examTrapKo &&
            <Text style={s.note}>문맥 단서: {entry.example.cueKo}</Text>}
          <Text style={s.note}>정확성 점검: {entry.examTrapKo}</Text>
        </KoreanReveal>
      </View>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: detailsOpen }} onPress={() => setDetailsOpen(value => !value)} style={s.sourceToggle}>
        <Text style={s.linkText}>의미 차이·구문·상세 해설 {detailsOpen ? "접기" : "보기"}</Text>
      </Pressable>
      {detailsOpen && <>
      {core && <View style={s.memoryBox}>
        <Text style={s.label}>1. 핵심 뜻</Text>
        <Text style={s.text}>{core.keyMeaningKo}</Text>
        <Text style={s.label}>2. 영영 의미핵 · 사전 대조 후 편집</Text>
        <Text style={s.english}>{core.semanticCoreEn}</Text>

        <Text style={s.label}>4. 의미 확장 지도</Text>
        {core.extensions.map((extension) => <View key={extension.senseKo} style={s.section}>
          <Text style={s.contrastWord}>{extension.senseKo}</Text>
          <Text style={s.text}>{extension.stepsKo.join(" → ")}</Text>
          <Text style={s.english}>{extension.exampleEn}</Text>
          <Text style={s.text}>{extension.exampleKo}</Text>
          <Text style={s.note}>문맥 단서: {extension.cueKo}</Text>
        </View>)}
        <Text style={s.note}>구분: 현대 의미의 개념 설명 · 역사적 어원 아님</Text>
        <Text style={s.note}>{core.evidenceNoteKo}</Text>
        <Text style={s.note}>적용 한계: {core.limitsKo}</Text>
      </View>}

      {!core && <View style={s.memoryBox}>
        <Text style={s.label}>기억 고리</Text>
        <Text style={s.text}>{entry.memoryKo}</Text>
      </View>}

      {entry.composition && <View style={s.section}>
        <Text style={s.label}>왜 이 조합이 이 뜻일까?</Text>
        {entry.composition.parts.map((part) => <Text key={part.text} style={s.text}><Text style={s.contrastWord}>{part.text}</Text> — {part.roleKo}</Text>)}
        <Text style={s.text}>{entry.composition.combinedKo}</Text>
        <Text style={s.note}>주의: {entry.composition.limitKo}</Text>
      </View>}

      <View style={s.section}>
        <Text style={s.label}>3. 문맥 설명</Text>
        {nuance?.register && <Text style={s.text}>격식·문체: {nuance.register}</Text>}
        {nuance?.connotation && <Text style={s.text}>어감: {nuance.connotation}</Text>}
        <Text style={s.text}>{entry.contextExplanationKo}</Text>
        {nuance?.intensity && (
          <View style={s.intensityBox}>
            <Text style={s.label}>이 뜻에서의 상대적 강도 · 약 → 강</Text>
            <Text style={s.scale}>{nuance.intensity.scale.join(" → ")}</Text>
            <Text style={s.note}>{nuance.intensity.noteKo}</Text>
          </View>
        )}
      </View>

      {entry.contrasts.length > 0 && (
        <View style={s.section}>
          <Text style={s.label}>4. 뜻의 경계 · 유사·대립·혼동 구별</Text>
          {entry.contrasts.map((contrast: LearningEntry["contrasts"][number], contrastIndex: number) => (
            <Text key={`${contrast.word}-${contrastIndex}`} style={s.text}>
              <Text style={s.contrastWord}>{contrast.word}</Text> — {contrast.noteKo}
            </Text>
          ))}
        </View>
      )}

      {entry.reasoning && <>
        {!core && <View style={s.section}>
          <Text style={s.label}>직역 → 의미 연결</Text>
          <Text style={s.text}>{entry.reasoning.literalKo}</Text>
          <Text style={s.text}>{entry.reasoning.bridgeKo}</Text>
          <Text style={s.note}>{entry.reasoning.originNoteKo}</Text>
        </View>}
        <View style={s.section}>
          <Text style={s.label}>같은 의미로 묶되, 차이는 기억하기</Text>
          {entry.reasoning.neighbors.map((neighbor) => <Text key={neighbor.expression} style={s.text}><Text style={s.contrastWord}>{neighbor.expression}</Text> — {neighbor.noteKo}</Text>)}
        </View>
        <ReasoningPractice lesson={entry.reasoning} />
      </>}

      </>}

      {entry.audio && (
        <Text style={s.note}>
          발음 · 미국식 실제 녹음 · {entry.audio.source} · {entry.audio.license}
        </Text>
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`사전 출처와 검수 정보 ${sourcesOpen ? "접기" : "펼치기"}`}
        accessibilityState={{ expanded: sourcesOpen }}
        onPress={() => setSourcesOpen((value) => !value)}
        style={({ pressed }) => [s.sourceToggle, pressed && s.pressed]}
      >
        <Text style={s.linkText}>사전 출처·검수 정보 {sourcesOpen ? "−" : "+"}</Text>
      </Pressable>
      {sourcesOpen && (
        <View style={s.sourceBody}>
          <Text style={s.note}>뜻 대조 일치 · {entry.verification.checkedAtKst}</Text>
          <Text style={s.note}>검수: {entry.verification.reviewer}</Text>
          {core && <>
            <Text style={s.note}>의미핵 대조: {core.checkedAtKst} · 영영 의미핵/한국어 설명/대조 예문은 자체 편집·창작</Text>
            {core.sources.map((source) => <Pressable key={source.url} accessibilityRole="link" accessibilityLabel={`${source.name} 의미핵 근거 열기`} onPress={() => void openSource(source.url)} style={s.sourceLink}>
              <Text style={s.linkText}>{source.name} · 의미핵 근거 ↗</Text>
            </Pressable>)}
          </>}
          {entry.sources.map((source: LearningEntry["sources"][number], sourceIndex: number) => (
            <Pressable
              key={`${source.url}-${sourceIndex}`}
              accessibilityRole="link"
              accessibilityLabel={`${source.name} 출처 열기`}
              onPress={() => void openSource(source.url)}
              style={({ pressed }) => [s.sourceLink, pressed && s.pressed]}
            >
              <Text style={s.linkText}>{source.name} ↗</Text>
              <Text style={s.note}>{source.edition} · {source.license}</Text>
              {source.attribution && <Text style={s.note}>표시: {source.attribution}</Text>}
            </Pressable>
          ))}
          {linkError && <Text style={s.note}>출처 페이지를 열지 못했습니다. 잠시 후 다시 눌러 주세요.</Text>}
          <Text style={s.note}>
            한국어 해설·학습 예문: FINETUNE
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = (c: ReturnType<typeof useColors>) => StyleSheet.create({
  panel: { marginTop: 8, borderWidth: 1, borderColor: c.border, borderRadius: 10, backgroundColor: c.card },
  toggle: { minHeight: 44, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingHorizontal: 12, paddingVertical: 8 },
  toggleText: { flex: 1, color: c.primary, fontSize: 13, lineHeight: 19, fontWeight: "700" },
  toggleIcon: { color: c.primary, fontSize: 20, width: 22, textAlign: "center" },
  pressed: { opacity: 0.65 },
  body: { paddingHorizontal: 12, paddingBottom: 12 },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  retry: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start", paddingHorizontal: 8 },
  sense: { gap: 14 },
  nextSense: { marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: c.border },
  senseTitle: { fontSize: 14, lineHeight: 20, fontWeight: "700", color: c.foreground },
  section: { gap: 6 },
  definitionCandidate: { gap: 3, paddingVertical: 3 },
  label: { fontSize: 11, lineHeight: 17, fontWeight: "700", color: c.primary },
  text: { fontSize: 13, lineHeight: 21, color: c.foreground, flexShrink: 1 },
  english: { fontSize: 14, lineHeight: 22, color: c.foreground, flexShrink: 1 },
  note: { fontSize: 11, lineHeight: 18, color: c.muted, flexShrink: 1 },
  memoryBox: { gap: 4, padding: 10, borderRadius: 8, backgroundColor: c.surface },
  intensityBox: { gap: 5, marginTop: 3, padding: 10, borderWidth: 1, borderColor: c.border, borderRadius: 8 },
  scale: { fontSize: 13, lineHeight: 21, color: c.primary, fontWeight: "700" },
  contrastWord: { fontWeight: "700", color: c.primary },
  exampleBox: { gap: 6, paddingLeft: 10, borderLeftWidth: 2, borderLeftColor: c.border },
  relationCue: { fontSize: 11, lineHeight: 17, fontWeight: "800" },
  sourceToggle: { minHeight: 44, justifyContent: "center" },
  sourceBody: { gap: 5 },
  sourceLink: { minHeight: 44, justifyContent: "center", paddingVertical: 6, gap: 2 },
  linkText: { fontSize: 12, lineHeight: 18, fontWeight: "600", color: c.primary, textDecorationLine: "underline" },
});
