import catalog from "../data/sentence-completion.json";
import { validateSentenceCompletionCatalog, blankPosition, sentenceCompletionKey, isSentenceCompletionEligible, LOGIC_SKILL_IDS, PASSAGE_RELATION_IDS, SYNTAX_CUES } from "../lib/sentence-completion";
import { LOGIC_MUTATION_TYPES } from "../lib/learning-analytics";
const questions = validateSentenceCompletionCatalog(catalog).questions;
const eligible = questions.filter(isSentenceCompletionEligible);
if (questions.some(q => blankPosition(q).start < 0)) throw new Error("Missing blank");
console.log(JSON.stringify({ sentenceCompletion: {
  questions: questions.length, stableKeys: new Set(questions.map(sentenceCompletionKey)).size,
  eligible: eligible.length,
  held: questions.filter(q => q.reviewHold).length,
  logicTypes: new Set(questions.map(q => q.logicType)).size,
  difficulties: [...new Set(questions.map(q => q.difficulty))],
  generated: questions.filter(q => q.authorship === "generated").length,
  pastExam: questions.filter(q => q.authorship === "past-exam").length,
  focusedSkills: Object.fromEntries(LOGIC_SKILL_IDS.map(skill => [skill, eligible.filter(q => q.logicSkill === skill).length])),
  passageRelations: Object.fromEntries(PASSAGE_RELATION_IDS.map(relation => [relation, eligible.filter(q => q.analysis?.relation === relation).length])),
  syntaxCues: Object.fromEntries(Object.keys(SYNTAX_CUES).map(cue => [cue, eligible.filter(q => q.analysis?.syntax?.kind === cue).length])),
  mutationCoverage: Object.fromEntries(LOGIC_MUTATION_TYPES.map(kind => {
    const contexts = eligible.filter(q => q.choices.some(choice => choice.mutation?.kind === kind)).length;
    return [kind, { contexts, otherAfterTwo: Math.max(0, contexts - 2) }];
  })),
  note: "Structure/link validation only; not independent exam-equivalence or learning-effect evidence",
} }, null, 2));
