import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { toIcs, warsawToUtc } from '../src/ics.js';
import { createHandler } from '../server.js';

const NOW = new Date('2026-12-06T10:00:00Z');
const lines = (ics) => ics.split('\r\n');
const prop = (ics, name) => lines(ics.replace(/\r\n /g, '')).find((l) => l.startsWith(name));

async function withServer(handler, fn) {
  const server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    return await fn(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('czas zimowy i letni z Europe/Warsaw na UTC (także dzień zmiany czasu)', () => {
  assert.equal(warsawToUtc('2026-01-15', '19:00').toISOString(), '2026-01-15T18:00:00.000Z');
  assert.equal(warsawToUtc('2026-07-15', '19:00').toISOString(), '2026-07-15T17:00:00.000Z');
  assert.equal(warsawToUtc('2026-03-29', '03:30').toISOString(), '2026-03-29T01:30:00.000Z');
  assert.equal(warsawToUtc('2026-10-25', '20:00').toISOString(), '2026-10-25T19:00:00.000Z');

  const ics = toIcs({ title: 'Koncert', date: '2026-07-15', time: '19:00', endTime: '21:30', url: 'https://x.pl/a', now: NOW });
  assert.equal(prop(ics, 'DTSTART'), 'DTSTART:20260715T170000Z');
  assert.equal(prop(ics, 'DTEND'), 'DTEND:20260715T193000Z');
});

test('bez godziny końca wydarzenie trwa 2 godziny; koniec po północy przechodzi na następny dzień', () => {
  const ics = toIcs({ title: 'Spektakl', date: '2026-01-15', time: '19:00', now: NOW });
  assert.equal(prop(ics, 'DTSTART'), 'DTSTART:20260115T180000Z');
  assert.equal(prop(ics, 'DTEND'), 'DTEND:20260115T200000Z');
  const late = toIcs({ title: 'Impreza', date: '2026-01-15', time: '22:00', endTime: '02:00', now: NOW });
  assert.equal(prop(late, 'DTEND'), 'DTEND:20260116T010000Z');
});

test('bez godziny – wydarzenie całodniowe, wielodniowe obejmuje swoje daty', () => {
  const one = toIcs({ title: 'Wystawa', date: '2026-01-15', now: NOW });
  assert.equal(prop(one, 'DTSTART'), 'DTSTART;VALUE=DATE:20260115');
  assert.equal(prop(one, 'DTEND'), 'DTEND;VALUE=DATE:20260116');
  const many = toIcs({ title: 'Festiwal', date: '2026-12-30', endDate: '2027-01-02', now: NOW });
  assert.equal(prop(many, 'DTEND'), 'DTEND;VALUE=DATE:20270103');
});

test('struktura, UID, LOCATION, URL i DESCRIPTION z linkiem', () => {
  const ev = { title: 'Koncert', date: '2026-07-15', time: '19:00', venue: 'Teatr Muzyczny', address: 'pl. Grunwaldzki 1', city: 'Gdynia', url: 'https://x.pl/a', now: NOW };
  const ics = toIcs(ev);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n'));
  assert.ok(ics.endsWith('END:VEVENT\r\nEND:VCALENDAR\r\n'));
  assert.ok(!/[^\r]\n/.test(ics), 'każdy wiersz kończy się CRLF');
  assert.equal(prop(ics, 'LOCATION'), 'LOCATION:Teatr Muzyczny\\, pl. Grunwaldzki 1\\, Gdynia');
  assert.equal(prop(ics, 'URL'), 'URL:https://x.pl/a');
  assert.ok(prop(ics, 'DESCRIPTION').includes('https://x.pl/a'));
  assert.equal(prop(ics, 'DTSTAMP'), 'DTSTAMP:20261206T100000Z');
  // ten sam url, data i godzina -> ten sam UID; inna godzina -> inny
  assert.equal(prop(toIcs(ev), 'UID'), prop(ics, 'UID'));
  assert.notEqual(prop(toIcs({ ...ev, time: '20:00' }), 'UID'), prop(ics, 'UID'));
});

test('przecinki, średniki i nowe wiersze ucieczkowane, długie wiersze zawijane CRLF + spacja', () => {
  const title = 'Ala, ma; kota\\psa\nnowa linia ' + 'Żółć gęślą jaźń '.repeat(10);
  const ics = toIcs({ title, date: '2026-01-15', time: '19:00', now: NOW });
  for (const l of lines(ics)) assert.ok(Buffer.byteLength(l) <= 75, `za długi wiersz: ${l}`);
  assert.ok(ics.includes('\r\n '), 'brak zawinięcia');
  const summary = prop(ics, 'SUMMARY');
  assert.ok(summary.startsWith('SUMMARY:Ala\\, ma\\; kota\\\\psa\\nnowa linia Żółć'));
  assert.ok(!summary.includes('�'), 'znak wielobajtowy rozcięty');
});

test('/api/ics zwraca załącznik text/calendar, a bez tytułu lub z błędną datą 400', async () => {
  await withServer(createHandler(), async (base) => {
    const q = new URLSearchParams({ title: 'Łódź – koncert "nocny"', date: '2026-07-15', time: '19:00', venue: 'Klub', city: 'Gdynia', url: 'https://x.pl/a' });
    const res = await fetch(`${base}/api/ics?${q}`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type'), /^text\/calendar; charset=utf-8/);
    const cd = res.headers.get('content-disposition');
    assert.match(cd, /^attachment; filename="[A-Za-z0-9-]+\.ics"$/);
    assert.equal(cd, 'attachment; filename="lodz-koncert-nocny.ics"');
    const body = await res.text();
    assert.ok(body.includes('DTSTART:20260715T170000Z'));

    for (const bad of ['date=2026-07-15', 'title=X', 'title=X&date=2026-13-40', 'title=X&date=2026-07-15&time=25:00', 'title=X&date=jutro']) {
      const r = await fetch(`${base}/api/ics?${bad}`);
      assert.equal(r.status, 400, bad);
      await r.text();
    }
  });
});
