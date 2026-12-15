import manifest from '@/assets/public-book-manifest.json';
import type { BookEdition } from '@/lib/book-edition';
import { activateRevisedBook } from '@/lib/integrated-wordbook';
import { unpackStudyRow, type PackedStudyRow } from '@/lib/packed-study';

type PublicBook = { schema: number; distribution: string; current: BookEdition; historical: BookEdition };
type Asset = Pick<typeof manifest, 'file' | 'bytes' | 'sha256' | 'layout'>;

// The manifest's byte ranges refer to this exact checksum-verified file. Keep
// the native JSON parser, but don't materialize a second, book-sized UTF-16 string.
async function decodeVerifiedBook(bytes: Uint8Array, asset: Asset): Promise<PublicBook> {
  const decode = new TextDecoder('utf-8', { fatal: true });
  const { current, historical } = asset.layout;
  const text = (a: number, b: number) => decode.decode(bytes.subarray(a, b));
  const end = (edges: number[]) => edges[edges.length - 1] - 1;
  const data: PublicBook = JSON.parse(text(0, current[0]) +
    text(end(current), historical[0]) + text(end(historical), bytes.length));
  let lastYield = Date.now();
  for (const [edition, edges] of [[data.current, current], [data.historical, historical]] as const) {
    for (let i = 1; i < edges.length; i++) {
      const batch = JSON.parse('[' + text(edges[i - 1], edges[i] - 1) + ']');
      if (asset === manifest) edition.entries.push(...batch);
      else for (const row of batch as PackedStudyRow[]) edition.entries.push(unpackStudyRow(row));
      if (Date.now() - lastYield >= 18) {
        await new Promise<void>(resolve => setTimeout(resolve, 0));
        lastYield = Date.now();
      }
    }
  }
  return data;
}
export async function inspectPublicBook(bytes: ArrayBuffer, asset: Asset = manifest): Promise<PublicBook> {
  if (bytes.byteLength !== asset.bytes) throw new Error('Incomplete public book');
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  if (Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('') !== asset.sha256)
    throw new Error('Public book checksum mismatch');
  const data = await decodeVerifiedBook(new Uint8Array(bytes), asset);
  if (data.schema !== 1 || data.distribution !== 'public-study' || data.current.edition !== manifest.edition
    || data.current.entries.length !== manifest.entries || data.historical.entries.length !== manifest.historicalEntries
    || JSON.stringify(data.current.sourceCounts) !== JSON.stringify(manifest.sourceCounts)) throw new Error('Public book coverage mismatch');
  return data;
}

function bookUrl(asset: Asset) {
  const prefix = typeof location !== 'undefined' && location.pathname.startsWith('/vocaknio-quiz') ? '/vocaknio-quiz/' : '/';
  return prefix + asset.file;
}

// Cache only validated bytes. A stream over this view doesn't tee the download or
// copy the entire book into a second Response body while reading the first.
async function cacheVerifiedBook(cache: Cache, url: string, bytes: ArrayBuffer) {
  const body = typeof ReadableStream === 'undefined' ? bytes : new ReadableStream<Uint8Array>({
    start(controller) { controller.enqueue(new Uint8Array(bytes)); controller.close(); },
  });
  await cache.put(url, new Response(body, { headers: { 'Content-Type': 'application/json' } }));
}

let pendingLoad: Promise<void> | undefined;
/** Concurrent callers share verification and activation. A failure is retryable;
 * this is not a second registry of active editions or learner data. */
export function loadPublicBook(): Promise<void> {
  return pendingLoad ??= readAndActivatePublicBook().finally(() => { pendingLoad = undefined; });
}

/** A disabled/full cache must never prevent study, clear a learner record,
 * or ask the owner to import a private file. */
async function readAndActivatePublicBook(): Promise<void> {
  const asset = (manifest as typeof manifest & { packed?: Asset }).packed ?? manifest;
  const url = bookUrl(asset);
  let cache: Cache | undefined;
  const deadline = <T>(promise: Promise<T>, ms: number) => new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Content cache timeout')), ms);
    promise.then(value => { clearTimeout(timer); resolve(value); }, error => { clearTimeout(timer); reject(error); });
  });
  try {
    cache = typeof caches === 'undefined' ? undefined : await deadline(caches.open('finetune-public-study-v1'), 1500);
    const cached = cache && await deadline(cache.match(url), 1500);
    if (cached) {
      const data = await inspectPublicBook(await cached.arrayBuffer(), asset);
      activateRevisedBook(data.historical, data.current);
      return;
    }
  } catch { /* Cache is optional. Fetch and verify again; never touch learner keys. */ }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  let data: PublicBook;
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('Public book unavailable');
    const bytes = await response.arrayBuffer();
    data = await inspectPublicBook(bytes, asset);
    // Activation does not wait for a cache write. The content remains available
    // for this visit even if the browser denies persistent storage.
    if (cache) void cacheVerifiedBook(cache, url, bytes).catch(() => undefined);
  } catch (error) {
    // Offline upgrades may have only the older, full-size file in their cache.
    // Its own pinned hash and coverage checks still have to pass.
    if (asset === manifest || !cache) throw error;
    const original = await deadline(cache.match(bookUrl(manifest)), 1500).catch(() => undefined);
    if (!original) throw error;
    data = await inspectPublicBook(await original.arrayBuffer());
  } finally { clearTimeout(timer); }
  activateRevisedBook(data.historical, data.current);
}
