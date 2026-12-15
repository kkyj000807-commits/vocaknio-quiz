import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import manifest from '../assets/public-book-manifest.json';
import type { BookEntry } from '../lib/book-edition';
import { unpackStudyRow, unpackVocabRow, type PackedStudyRow, type PackedVocabRow } from '../lib/packed-study';
import { publicBookLayout } from './lib/public-book-layout';

const digest = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');

export function packStudyBook(raw: Buffer) {
  assert.equal(raw.length, manifest.bytes, 'Incomplete public book');
  assert.equal(digest(raw), manifest.sha256, 'Unknown public book');
  const data = JSON.parse(raw.toString('utf8'));
  assert.equal(data.distribution, 'public-study');
  assert.equal(data.schema, 1);
  assert.equal(data.current.edition, manifest.edition);
  assert.equal(data.current.entries.length, manifest.entries);
  assert.equal(data.historical.entries.length, manifest.historicalEntries);
  for (const volume of [data.current, data.historical]) {
    volume.entries = volume.entries.map((entry: BookEntry) => {
      const { display, pronunciation, gradingReview } = entry;
      assert.ok(display && pronunciation && gradingReview, 'Incomplete public book row');
      // Editorial provenance stays in the original hash-pinned JSON. No study
      // fields (including pronunciation status and grading policy) may change.
      if ('evidence_fields' in pronunciation) delete pronunciation.evidence_fields;
      const packed = Object.values({
        ...entry, display: Object.values(display), pronunciation: Object.values(pronunciation),
        gradingReview: Object.values(gradingReview),
      }) as PackedStudyRow;
      assert.equal(JSON.stringify(unpackStudyRow(packed)), JSON.stringify(entry), 'Book layout changed: ' + entry.id);
      return packed;
    });
  }
  const bytes = Buffer.from(JSON.stringify(data));
  const sha256 = digest(bytes);
  const descriptor = {
    file: 'data/book/study-' + sha256.slice(0, 16) + '.json', bytes: bytes.length,
    sha256, layout: publicBookLayout(bytes, data),
  };
  return { bytes, descriptor };
}

export function packVocabulary(raw: Buffer) {
  const rows: Record<string, unknown>[] = JSON.parse(raw.toString('utf8'));
  return rows.map(row => {
    const packed = Object.values(row) as PackedVocabRow;
    assert.equal(JSON.stringify(unpackVocabRow(packed)), JSON.stringify(row), 'Vocabulary layout changed: ' + row.id);
    return packed;
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  const { bytes, descriptor } = packStudyBook(fs.readFileSync(path.join('public', manifest.file)));
  const vocab = packVocabulary(fs.readFileSync('assets/vocab-v1.4.json'));
  fs.writeFileSync(path.join(dir, 'study.json'), bytes, { flag: 'wx' });
  fs.writeFileSync(path.join(dir, 'book.json'), JSON.stringify({ ...manifest, packed: descriptor }), { flag: 'wx' });
  fs.writeFileSync(path.join(dir, 'vocab.json'), JSON.stringify(vocab), { flag: 'wx' });
  console.log('Web study: %d → %d bytes, %d vocabulary rows', manifest.bytes, bytes.length, vocab.length);
}
