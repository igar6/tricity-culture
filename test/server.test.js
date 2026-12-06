import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createHandler, parseCities } from '../server.js';

const STATIC = fileURLToPath(new URL('./fixtures/static/', import.meta.url));

async function withServer(handler, fn) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('parseCities przyjmuje tylko własne klucze miast', () => {
  assert.deepEqual(parseCities('gdynia,sopot,gdansk'), ['gdynia', 'sopot', 'gdansk']);
  assert.deepEqual(parseCities('constructor'), ['gdynia']);
  assert.deepEqual(parseCities('__proto__,toString,sopot'), ['sopot']);
  assert.deepEqual(parseCities(null), ['gdynia']);
});

test('pliki statyczne: obraz binarnie z typem image/png, ścieżki spoza katalogu odrzucone', async () => {
  const handler = createHandler(STATIC);
  await withServer(handler, async (base) => {
    const res = await fetch(`${base}/pixel.png`);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('content-type'), 'image/png');
    const body = Buffer.from(await res.arrayBuffer());
    const expected = fs.readFileSync(`${STATIC}pixel.png`);
    assert.ok(body.equals(expected), 'bajty obrazu zmienione');

    const missing = await fetch(`${base}/..%2f..%2fserver.test.js`);
    assert.equal(missing.status, 404);
  });
});
