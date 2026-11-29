import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { URL } from "node:url";
import { CONTEXT_DRILLS, SENSE_QUESTIONS, contextDistractorRevisionCount, contextTargetSpan, getContextSynonymSenses, getSenseQuestionCoverage, senseMatchesItem } from "../lib/sense-questions";
import { canonicalSenseKey, getItemLearningTargets } from "../lib/canonical-learning";
import { VOCAB, WORDBOOK_VOCAB, normalizeWord, type VocabItem } from "../lib/vocab";
import { createIntegratedWordbook } from "../lib/integrated-wordbook";
import type { BookEdition } from "../lib/book-edition";
import bookManifest from "../assets/public-book-manifest.json";
import reviews from "../data/synonym-reviews.json";
import { attachSynonymReviews, synonymReviewCatalogSchema } from "./lib/synonym-reviews";

const reviewed = synonymReviewCatalogSchema.parse(reviews).entries;
const bindings = attachSynonymReviews(VOCAB, reviewed).bindings;

const all = [...SENSE_QUESTIONS, ...CONTEXT_DRILLS];
const rowsById = new Map(VOCAB.map(row => [row.id, row]));
assert.equal(new Set(all.map(q => q.id)).size, all.length, "duplicate question ID");
assert.equal(new Set(CONTEXT_DRILLS.map(q => q.contextEn.trim().toLowerCase())).size, CONTEXT_DRILLS.length,
  "duplicate authored context");
const activeContextBySense = new Map<string, string>();
for (const q of CONTEXT_DRILLS.filter(q => q.status === "production" && q.contextBinding)) {
  const previous = activeContextBySense.get(q.senseId);
  assert.ok(!previous, `duplicate active contextual sense ${q.senseId}: ${previous} and ${q.id}`);
  activeContextBySense.set(q.senseId, q.id);
}
for (const q of all) {
  for (const id of q.itemIds) {
    const row = rowsById.get(id);
    assert.equal(row?.w, q.headword, `${q.id}: invalid word/sense mapping ${id}`);
    assert.ok(row && senseMatchesItem(q, row), `${q.id}: source sense changed ${id}`);
    if (q.contextBinding)
      assert.ok(row && contextTargetSpan(q) && getItemLearningTargets(row).some(x => x.key === canonicalSenseKey(q.senseId)),
        `${q.id}: context drill would introduce a new learning key`);
  }
  if (q.relation) {
    const r = q.relation;
    const source = reviewed.find(review => review.id === r.reviewId);
    assert.ok(source && source.status !== "candidate", `${q.id}: relation not cross-checked`);
    assert.equal(q.senseId, source.senseId);
    assert.equal(r.targetSenseId, source.targetSenseId);
    assert.equal(r.targetWord, source.synonym);
    assert.deepEqual(r.excludedTargetSenseIds, source.excludedSenseIds);
    for (const id of q.itemIds) assert.ok(bindings.some(b => b.reviewId === r.reviewId && b.itemId === id && !b.stale), `${q.id}: stale relation ${id}`);
  }
}
// A repeated source row does not improve headword coverage. A headword with
// one question still does not imply that all of its meanings are covered.
function measureContextCoverage(rows: Iterable<VocabItem>, scopes: (row: VocabItem) => string[]) {
  const contextual = new Map<string, { words: Set<string>; gradableRows: Set<string>; covered: Set<string>; questionIds: Set<string> }>();
  for (const row of rows) {
    const key = normalizeWord(row.w);
    const hasGradableRow = !row.localBook && !row.referenceOnly;
    const questions = hasGradableRow ? getContextSynonymSenses(row) : [];
    for (const group of ["all", ...scopes(row)]) {
      const entry = contextual.get(group) ?? { words: new Set<string>(), gradableRows: new Set<string>(), covered: new Set<string>(), questionIds: new Set<string>() };
      entry.words.add(key);
      if (hasGradableRow) entry.gradableRows.add(key);
      if (questions.length) entry.covered.add(key);
      for (const question of questions) entry.questionIds.add(question.id);
      contextual.set(group, entry);
    }
  }
  return Object.fromEntries([...contextual].map(([group, entry]) => [group, {
    uniqueExpressions: entry.words.size, coveredExpressions: entry.covered.size,
    expressionsWithoutQuestion: entry.words.size - entry.covered.size, questions: entry.questionIds.size,
    // At expression grain: a second reference-only spelling row must never
    // move a known gradable expression back into the linkage queue.
    linkedButWithoutQuestion: entry.gradableRows.size - entry.covered.size,
    withoutGradableRow: entry.words.size - entry.gradableRows.size,
  }]));
}
const contextualCanonicalCoverage = measureContextCoverage(VOCAB.filter(row => !row.referenceOnly && row.k.trim()),
  row => [row.group, ...(row.type !== "word" ? ["idioms"] : [])]);
let contextualPrintedCoverage;
if (process.argv.includes("--book-coverage")) {
  const bytes = readFileSync(new URL(`../public/${bookManifest.file}`, import.meta.url));
  assert.equal(createHash("sha256").update(bytes).digest("hex"), bookManifest.sha256, "public book digest");
  const { current } = JSON.parse(bytes.toString("utf8")) as { current: BookEdition };
  assert.equal(current.entries.length, bookManifest.entries, "public book count");
  const printed = createIntegratedWordbook(WORDBOOK_VOCAB, current).filter(row => row.book && !row.book.historical);
  contextualPrintedCoverage = measureContextCoverage(printed, row =>
    row.book!.section === "숙어" ? ["숙어", `숙어 ${row.book!.concept}`] : [row.book!.section]);
}
console.log(JSON.stringify({ status: "pass", ...getSenseQuestionCoverage(),
  supplementalContextDrills: CONTEXT_DRILLS.length,
  contextualDistractorRevisions: contextDistractorRevisionCount,
  contextualCanonicalCoverage, ...(contextualPrintedCoverage ? { contextualPrintedCoverage } : {}),
  limitations: "Expression-level exact bindings only, not complete sense coverage. linkedButWithoutQuestion does not guarantee a reviewed sense for every gloss. Semantic plausibility requires editorial review; legacy questions are not A-certified." }, null, 2));
