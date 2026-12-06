import assert from 'node:assert/strict';

/** Byte offsets into the exact JSON.stringify output, not another copy of its content.
 * A boundary points just after '[' or ','; the final one points just after ']'. */
export function publicBookLayout(bytes: Buffer, book: { current: { entries: unknown[] }; historical: { entries: unknown[] } }) {
  const marker = Buffer.from('"entries":[');
  let cursor = 0;
  function index(rows: unknown[]) {
    const header = bytes.indexOf(marker, cursor);
    assert.ok(header >= cursor && rows.length > 0, 'Missing public book entries');
    cursor = header + marker.length;
    const edges = [cursor];
    for (let i = 0; i < rows.length; i++) {
      const row = Buffer.from(JSON.stringify(rows[i]));
      assert.ok(bytes.subarray(cursor, cursor + row.length).equals(row), 'Mismatched row');
      cursor += row.length;
      assert.equal(bytes[cursor++], i + 1 === rows.length ? 93 : 44);
      if ((i + 1) % 128 === 0 || i + 1 === rows.length) edges.push(cursor);
    }
    return edges;
  }
  return { current: index(book.current.entries), historical: index(book.historical.entries) };
}
