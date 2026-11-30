import React from "react";
import { StyleSheet, Text, View } from "react-native";

import { useColors } from "@/hooks/use-colors";
import { RelationChips } from "@/components/relation-chips";
import {
  buildSemanticCluster,
  type RelationMeaningSource,
  type SemanticRelationTerm,
} from "@/lib/semantic-cluster";

type SemanticRelationClusterProps = {
  headword: string;
  coreMeaningKo: string;
  bridgeKo?: string;
  showDefinitionBridge?: boolean;
  showRelationNotes?: boolean;
  substitutionGuide?: boolean;
  dictionarySense?: boolean;
  contexts?: Readonly<Record<string, string>>;
  exactSynonyms?: readonly string[];
  nearSynonyms?: readonly string[];
  antonyms?: readonly string[];
  variants?: readonly string[];
  relatedWords?: readonly string[];
  choiceMeanings?: readonly RelationMeaningSource[];
  /** Label-only distinction; callers must not infer new opposition relations. */
  oppositionLabel?: string;
};

function RelationTerms({
  terms,
  showNotes,
}: {
  terms: SemanticRelationTerm[];
  showNotes: boolean;
}) {
  return <RelationChips terms={terms} showNotes={showNotes} />;
}

export function SemanticRelationCluster({
  headword,
  coreMeaningKo,
  bridgeKo,
  showDefinitionBridge = true,
  showRelationNotes = false,
  substitutionGuide = false,
  dictionarySense = false,
  contexts,
  exactSynonyms,
  nearSynonyms,
  antonyms,
  variants,
  relatedWords,
  choiceMeanings,
  oppositionLabel = "대립·대조 · 이 뜻 기준",
}: SemanticRelationClusterProps) {
  const colors = useColors();
  const contextFor = (word: string) => contexts && Object.prototype.hasOwnProperty.call(contexts, word) ? contexts[word] : undefined;
  const cluster = buildSemanticCluster({
    exactSynonyms,
    nearSynonyms,
    antonyms,
    variants,
    relatedWords,
    choiceMeanings,
  });
  if (!showDefinitionBridge && !cluster.synonyms.length && !cluster.opposites.length && !cluster.auxiliaries.length) return null;

  return (
    <View
      accessibilityLabel={`${headword} 의미 관계. 이 뜻의 유사 표현과 대립·대조 표현`}
      style={[styles.cluster, { borderColor: colors.border, backgroundColor: colors.surface }]}
    >
      <Text style={[styles.title, { color: colors.primary }]}>{dictionarySense ? '이 뜻에서 가까운 표현' : substitutionGuide ? '바꿔 쓰는 표현' : '뜻별 의미 관계'}</Text>
      {substitutionGuide && cluster.synonyms.length > 0 && <Text style={[styles.bridge, { color: colors.muted }]}>
        같은 뜻의 반복을 피할 때 참고하세요. ≈ 유사어는 초점이 다릅니다. 품사·목적어·전치사와 문맥이 맞는지 확인하세요.
      </Text>}

      {cluster.synonyms.length > 0 ? (
        <View style={styles.axis}>
          {!dictionarySense && <Text style={[styles.axisLabel, { color: colors.success }]}>동의어 · ≈ 유사어</Text>}
          {contexts && cluster.synonyms.filter(term => contextFor(term.word)).map(term =>
            <Text key={term.word} style={[styles.bridge, { color: colors.foreground }]}>
              <Text style={{ fontWeight: "700" }}>{term.word}</Text>{' · '}{contextFor(term.word)}
            </Text>)}
          {cluster.synonyms.some(term => !contextFor(term.word)) &&
            <RelationTerms terms={contexts ? cluster.synonyms.filter(term => !contextFor(term.word)) : cluster.synonyms} showNotes={showRelationNotes} />}
        </View>
      ) : null}

      {showDefinitionBridge ? <View style={[styles.core, { borderColor: colors.primary, backgroundColor: colors.card }]}>
        <Text style={[styles.coreLabel, { color: colors.primary }]}>영영 정의 · 한국어 해석</Text>
        <Text style={[styles.headword, { color: colors.foreground }]}>{headword}</Text>
        <Text style={[styles.coreMeaning, { color: colors.foreground }]}>{coreMeaningKo}</Text>
        {bridgeKo ? <Text style={[styles.bridge, { color: colors.muted }]}>{bridgeKo}</Text> : null}
      </View> : null}

      {cluster.opposites.length > 0 ? (
        <View style={styles.axis}>
          <Text style={[styles.axisLabel, { color: colors.error }]}>←→ {oppositionLabel}</Text>
          <RelationTerms terms={cluster.opposites} showNotes={showRelationNotes} />
          <Text style={[styles.emptyOpposite, { color: colors.muted }]}>이 뜻·문맥의 대립입니다. A의 부정이 곧 B를 뜻하는지는 따로 확인하세요.</Text>
        </View>
      ) : dictionarySense ? null : (
        <Text style={[styles.emptyOpposite, { color: colors.muted }]}>아직 검증된 반의어 관계 없음 · 반대말이 없다는 뜻은 아닙니다.</Text>
      )}

      {cluster.auxiliaries.length > 0 ? (
        <View style={styles.axis}>
          <Text style={[styles.auxLabel, { color: colors.muted }]}>↳ 형태·관련 표현</Text>
          <RelationTerms terms={cluster.auxiliaries} showNotes={showRelationNotes} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  cluster: { gap: 10, marginTop: 5, padding: 12, borderWidth: 1, borderRadius: 12 },
  title: { fontSize: 11, lineHeight: 17, fontWeight: "900", letterSpacing: 0.8 },
  englishPair: { gap: 3, padding: 11, borderWidth: 1.5, borderRadius: 10 },
  pairText: { fontSize: 15, lineHeight: 22, fontWeight: "900" },
  axis: { gap: 6 },
  axisLabel: { fontSize: 12, lineHeight: 18, fontWeight: "900" },
  auxLabel: { fontSize: 11, lineHeight: 17, fontWeight: "800" },
  terms: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  term: { maxWidth: "100%", gap: 2, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 9, paddingVertical: 6 },
  termTop: { flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 5 },
  kind: { fontSize: 11, lineHeight: 17, fontWeight: "900" },
  word: { fontSize: 16, lineHeight: 24, fontWeight: "700", flexShrink: 1 },
  meaning: { fontSize: 14, lineHeight: 22 },
  core: { gap: 3, padding: 11, borderWidth: 1.5, borderRadius: 10 },
  coreLabel: { fontSize: 12, lineHeight: 18, fontWeight: "900", letterSpacing: 0.4 },
  headword: { fontSize: 18, lineHeight: 24, fontWeight: "900" },
  coreMeaning: { fontSize: 14, lineHeight: 21, fontWeight: "800" },
  bridge: { fontSize: 12, lineHeight: 19 },
  emptyOpposite: { fontSize: 11, lineHeight: 17, fontWeight: "700" },
});
