import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createHandler, parseCities, parseRegion, warmUp } from '../server.js';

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

test('parseRegion: unknown or missing region is Trójmiasto; parseCities checks the region\'s own cities', () => {
  assert.equal(parseRegion('slask'), 'slask');
  assert.equal(parseRegion('trojmiasto'), 'trojmiasto');
  assert.equal(parseRegion('mars'), 'trojmiasto');
  assert.equal(parseRegion('constructor'), 'trojmiasto');
  assert.equal(parseRegion(null), 'trojmiasto');
  assert.deepEqual(parseCities('katowice,gdynia,tychy', 'slask'), ['katowice', 'tychy']);
  assert.deepEqual(parseCities('gdynia', 'slask'), ['katowice']);
  assert.deepEqual(parseCities(null, 'slask'), ['katowice']);
  assert.deepEqual(parseCities('katowice'), ['gdynia']);
});

test('/api/events: region passed to the aggregator and echoed; without region the request is Trójmiasto as before', async () => {
  const calls = [];
  const fake = async (q) => { calls.push(q); return { region: q.region, cities: q.cities, events: [] }; };
  await withServer(createHandler(STATIC, { getEvents: fake }), async (base) => {
    const slask = await (await fetch(`${base}/api/events?region=slask&cities=katowice,gdynia&okolice=1`)).json();
    assert.equal(slask.region, 'slask');
    assert.deepEqual(slask.cities, ['katowice']);
    const plain = await (await fetch(`${base}/api/events?cities=gdynia,sopot`)).json();
    assert.equal(plain.region, 'trojmiasto');
    assert.deepEqual(plain.cities, ['gdynia', 'sopot']);
  });
  assert.equal(calls[0].region, 'slask');
  assert.equal(calls[0].okolice, true);
  assert.equal(calls[1].region, 'trojmiasto');
});

test('warmUp: Trójmiasto first, Silesia only after it, each on its default city; one failure does not stop the next', async () => {
  const order = [];
  const queries = [];
  let releaseTm;
  const tmDone = new Promise((r) => { releaseTm = r; });
  const fake = async (q) => {
    order.push(`start ${q.region}`);
    queries.push(q);
    if (q.region === 'trojmiasto') { await tmDone; throw new Error('boom'); }
    order.push(`end ${q.region}`);
    return { events: [], complete: true };
  };
  const logs = [];
  const run = warmUp({ getEvents: fake, from: '2026-12-07', log: (...a) => logs.push(a.join(' ')) });
  await new Promise((r) => setImmediate(r));
  assert.deepEqual(order, ['start trojmiasto'], 'Silesia waits for Trójmiasto');
  releaseTm();
  await run;
  assert.deepEqual(order, ['start trojmiasto', 'start slask', 'end slask']);
  assert.deepEqual(queries.map((q) => [q.region, q.cities, q.from, q.to]), [
    ['trojmiasto', ['gdynia'], '2026-12-07', '2026-12-13'],
    ['slask', ['katowice'], '2026-12-07', '2026-12-13'],
  ]);
  assert.ok(logs.some((l) => /boom/.test(l)), 'failure logged');
});
