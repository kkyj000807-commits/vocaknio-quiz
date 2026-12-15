import { afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { publicBookLayout } from '../scripts/lib/public-book-layout';
import { packStudyBook, packVocabulary } from '../scripts/pack-web-study';
import { unpackVocabRow } from '../lib/packed-study';
import manifest from '../assets/public-book-manifest.json';
import { inspectPublicBook, loadPublicBook } from '../lib/public-book';
import { activateRevisedBook } from '../lib/integrated-wordbook';

vi.mock('@/lib/integrated-wordbook', () => ({ activateRevisedBook: vi.fn() }));
afterEach(() => { vi.unstubAllGlobals(); vi.clearAllMocks(); });
const bytes = () => fs.readFileSync(`public/${manifest.file}`);
describe('approved public book without owner import or password', () => {
  it('round-trips every canonical vocabulary row and refuses unknown fields', () => {
    const raw = fs.readFileSync('assets/vocab-v1.4.json');
    const restored = packVocabulary(raw).map(unpackVocabRow);
    const digest = (data: string) => createHash('sha256').update(data).digest('hex');
    expect(digest(JSON.stringify(restored))).toBe(digest(JSON.stringify(JSON.parse(raw.toString('utf8')))));
    expect(() => packVocabulary(Buffer.from(JSON.stringify([{ ...restored[0], newField: true }])))).toThrow('layout');
  });
  it('restores both public editions exactly except for editorial pronunciation evidence, retaining the full file offline', async () => {
    const raw = bytes();
    const { bytes: packed, descriptor } = packStudyBook(raw);
    expect(packed.length).toBeLessThan(raw.length / 2);
    const expected = JSON.parse(raw.toString('utf8'));
    for (const volume of [expected.current, expected.historical]) {
      for (const entry of volume.entries) delete entry.pronunciation.evidence_fields;
    }
    const digest = (data: unknown) => createHash('sha256').update(JSON.stringify(data)).digest('hex');
    const actual = await inspectPublicBook(new Uint8Array(packed).buffer, descriptor);
    expect(digest(actual)).toBe(digest(expected));
    const corrupted = new Uint8Array(packed);
    corrupted[500] ^= 1;
    await expect(inspectPublicBook(corrupted.buffer, descriptor)).rejects.toThrow('checksum');
    const fetcher = vi.fn().mockRejectedValue(new Error('offline'));
    vi.stubGlobal('fetch', fetcher);
    const match = vi.fn(async (url: string) => new Response(url.endsWith(manifest.file) ? raw : corrupted));
    vi.stubGlobal('caches', { open: async () => ({ match }) });
    Object.assign(manifest, { packed: descriptor });
    try {
      await loadPublicBook();
      expect(fetcher.mock.calls[0][0]).toContain(descriptor.file);
      expect(match.mock.calls[1][0]).toContain(manifest.file);
      expect(activateRevisedBook).toHaveBeenCalledOnce();
    } finally { Reflect.deleteProperty(manifest, 'packed'); }
  }, 15000);
  it('verifies exact publication hash, current counts and historical identities', async () => {
    const raw = bytes();
    const decode = vi.spyOn(TextDecoder.prototype, 'decode');
    const data = await inspectPublicBook(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer)
      .finally(() => {
        const max = Math.max(...decode.mock.calls.map(([input]) => input?.byteLength ?? 0));
        decode.mockRestore();
        expect(max).toBeGreaterThan(0);
        expect(max).toBeLessThan(512 * 1024);
      });
    expect(publicBookLayout(raw, data)).toEqual(manifest.layout);
    expect(createHash('sha256').update(JSON.stringify(data)).digest('hex')).toBe(manifest.sha256);
    expect(data.current.entries).toHaveLength(17906);
    expect(data.current.sourceCounts.V301).toBe(2501);
    expect(data.current.sourceCounts['숙어']).toBe(5789);
    expect(data.historical.entries).toHaveLength(manifest.historicalEntries);
    expect(data.current.entries[0].word).toBe('docile');
    await expect(inspectPublicBook(new ArrayBuffer(10))).rejects.toThrow('Incomplete');
    const changed = new Uint8Array(bytes()); changed[500] ^= 1;
    await expect(inspectPublicBook(changed.buffer)).rejects.toThrow('checksum');
  });
  it('shares overlapping loads without cloning the body when caches/IndexedDB are disabled', async () => {
    vi.stubGlobal('indexedDB', undefined);
    vi.stubGlobal('caches', { open: vi.fn().mockRejectedValue(new Error('blocked')) });
    const response = new Response(bytes());
    const clone = vi.spyOn(response, 'clone');
    const read = vi.spyOn(response, 'arrayBuffer');
    const fetcher = vi.fn().mockResolvedValue(response);
    vi.stubGlobal('fetch', fetcher);
    await Promise.all([loadPublicBook(), loadPublicBook()]);
    expect(activateRevisedBook).toHaveBeenCalledOnce();
    expect(fetcher).toHaveBeenCalledOnce();
    expect(clone).not.toHaveBeenCalled();
    expect(read).toHaveBeenCalledOnce();
    expect(String(fetcher.mock.calls[0][0])).toContain(manifest.file);
  });
  it('retries a failed load and caches only the verified bytes without cloning the download', async () => {
    const put = vi.fn<(url: string, response: Response) => Promise<void>>().mockResolvedValue(undefined);
    vi.stubGlobal('caches', { open: async () => ({ match: async () => undefined, put }) });
    const response = new Response(bytes());
    const clone = vi.spyOn(response, 'clone');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValueOnce(new Response('incomplete')).mockResolvedValueOnce(response));
    await expect(loadPublicBook()).rejects.toThrow('Incomplete');
    expect(put).not.toHaveBeenCalled();
    await loadPublicBook();
    expect(clone).not.toHaveBeenCalled();
    expect(activateRevisedBook).toHaveBeenCalledOnce();
    expect(put).toHaveBeenCalledOnce();
    const [url, stored] = put.mock.calls[0];
    expect(url).toContain(manifest.file);
    expect(stored.headers.get('content-type')).toBe('application/json');
    const digest = await crypto.subtle.digest('SHA-256', await stored.arrayBuffer());
    expect(Buffer.from(digest).toString('hex')).toBe(manifest.sha256);
  });
  it('uses verified cached content offline without an import; rejects corrupt downloads', async () => {
    vi.stubGlobal('caches', { open: async () => ({ match: async () => new Response(bytes()) }) });
    const fetcher = vi.fn().mockRejectedValue(new Error('offline')); vi.stubGlobal('fetch', fetcher);
    await loadPublicBook();
    expect(fetcher).not.toHaveBeenCalled();
    vi.stubGlobal('caches', undefined);
    fetcher.mockResolvedValueOnce(new Response('invalid'));
    await expect(loadPublicBook()).rejects.toThrow();
    expect(activateRevisedBook).toHaveBeenCalledOnce();
  });
  it('removes password/file-import steps and keeps root navigation accessible on migration failure', () => {
    const wordbook = fs.readFileSync('app/(tabs)/wordbook.tsx', 'utf8');
    const settings = fs.readFileSync('app/(tabs)/settings.tsx', 'utf8');
    const root = fs.readFileSync('app/_layout.tsx', 'utf8');
    expect(wordbook).not.toContain('<EncryptedBookUnlock');
    expect(wordbook).not.toContain('단권화 불러오기');
    expect(settings).not.toContain('<LocalBookImport');
    expect(root).toContain('loadPublicBook()');
    expect(root).not.toContain('setMigrationStatus("error")');
  });
  it('keeps same quiz constraints and prevents session-only answers from changing stored history', () => {
    const quiz = fs.readFileSync('app/quiz.tsx', 'utf8');
    expect(quiz).toContain('await prepareQuestions(true)');
    expect(quiz).toContain("failureStage !== 'CONTENT_PREPARE'");
    expect(quiz).toContain('practiceOnly ? { session: null, archived: false }');
    expect(quiz).toContain('if (!practiceOnly && nextQuestions.length) await saveQuizSession');
    expect(quiz.match(/if \(!practiceOnlyRef.current\) recordOneAnswer/g)).toHaveLength(4);
    expect(quiz).not.toContain("markLearningTargetMastered(");
    expect(quiz).not.toContain("onPress={handleFlashMaster}");
    expect(quiz).toContain("setMasteredOnCard(snapshot.mastered)");
    expect(quiz).toContain('learningTargetKeys: reviewKeys.length ? reviewKeys : undefined');
    expect(quiz).toContain('itemNums: scopedNums ??');
    expect(fs.readFileSync('app/result.tsx', 'utf8')).toContain("params.practiceOnly === '1'");
  });
});
