import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/dates.js';

const D = globalThis.kulturaDates;
const TODAY = '2026-12-07'; // Monday

test('pickDay: first click sets the start, second the end, a second click before the start restarts', () => {
  let sel = D.pickDay({ from: null, to: null }, '2026-12-10', TODAY);
  assert.deepEqual(sel, { from: '2026-12-10', to: null });
  assert.deepEqual(D.pickDay(sel, '2026-12-12', TODAY), { from: '2026-12-10', to: '2026-12-12' });
  assert.deepEqual(D.pickDay(sel, '2026-12-10', TODAY), { from: '2026-12-10', to: '2026-12-10' });
  // before the start: begins again from that day
  assert.deepEqual(D.pickDay(sel, '2026-12-08', TODAY), { from: '2026-12-08', to: null });
  // a complete range starts over
  assert.deepEqual(D.pickDay({ from: '2026-12-10', to: '2026-12-12' }, '2026-12-20', TODAY), { from: '2026-12-20', to: null });
});

test('pickDay ignores past days; clampRange caps the range at 31 days', () => {
  const sel = { from: null, to: null };
  assert.equal(D.pickDay(sel, '2026-12-06', TODAY), sel);
  assert.equal(D.isDisabled('2026-12-06', TODAY), true);
  assert.equal(D.isDisabled(TODAY, TODAY), false);
  assert.deepEqual(D.clampRange('2026-12-10', '2027-03-01'), { from: '2026-12-10', to: '2027-01-09' });
  assert.deepEqual(D.clampRange('2026-12-10', '2026-12-20'), { from: '2026-12-10', to: '2026-12-20' });
  // a far second click is capped, never rejected
  assert.deepEqual(D.pickDay({ from: '2026-12-10', to: null }, '2027-03-01', TODAY), { from: '2026-12-10', to: '2027-01-09' });
});

test('monthGrid starts on Monday, pads with neighbouring days and marks past days', () => {
  const weeks = D.monthGrid(2026, 11, TODAY); // December 2026 starts on Tuesday
  assert.ok(weeks.every((w) => w.length === 7));
  assert.equal(weeks[0][0].iso, '2026-11-30');
  assert.equal(weeks[0][0].inMonth, false);
  assert.equal(weeks[0][1].iso, '2026-12-01');
  assert.equal(weeks[0][1].disabled, true);
  assert.equal(weeks.flat().find((c) => c.iso === TODAY).disabled, false);
  const last = weeks[weeks.length - 1];
  assert.equal(last[6].iso >= '2026-12-31', true);
  assert.equal(weeks.flat().filter((c) => c.inMonth).length, 31);
});

test('rangeLabel in Polish and English', () => {
  assert.equal(D.rangeLabel('pl', '2026-12-06', '2026-12-12'), '6–12 grudnia');
  assert.equal(D.rangeLabel('pl', '2026-11-28', '2026-12-03'), '28 listopada – 3 grudnia');
  assert.equal(D.rangeLabel('pl', '2026-12-06', '2026-12-06'), '6 grudnia');
  assert.equal(D.rangeLabel('en', '2026-12-06', '2026-12-12'), '6–12 December');
  assert.equal(D.rangeLabel('en', '2026-11-28', '2026-12-03'), '28 November – 3 December');
  assert.equal(D.rangeLabel('pl', '2026-12-06', null), '6 grudnia –');
});

test('presetRange: 14 days, next weekend, end of month', () => {
  assert.deepEqual(D.presetRange('days14', TODAY), { from: '2026-12-07', to: '2026-12-20' });
  assert.deepEqual(D.presetRange('weekend', TODAY), { from: '2026-12-12', to: '2026-12-13' });
  assert.deepEqual(D.presetRange('weekend', '2026-12-12'), { from: '2026-12-19', to: '2026-12-20' }); // Saturday: the following one
  assert.deepEqual(D.presetRange('weekend', '2026-12-11'), { from: '2026-12-12', to: '2026-12-13' });
  assert.deepEqual(D.presetRange('monthEnd', TODAY), { from: '2026-12-07', to: '2026-12-31' });
  assert.deepEqual(D.presetRange('monthEnd', '2026-02-10'), { from: '2026-02-10', to: '2026-02-28' });
});

test('orderTimes swaps an end earlier than the start and leaves the rest alone', () => {
  assert.deepEqual(D.orderTimes('18:00', '12:00'), ['12:00', '18:00']);
  assert.deepEqual(D.orderTimes('12:00', '18:00'), ['12:00', '18:00']);
  assert.deepEqual(D.orderTimes('12:00', '12:00'), ['12:00', '12:00']);
  assert.deepEqual(D.orderTimes('18:00', ''), ['18:00', '']);
  assert.deepEqual(D.orderTimes('', '09:00'), ['', '09:00']);
});

test('timeSlots lists every quarter hour of the day', () => {
  const slots = D.timeSlots();
  assert.equal(slots.length, 96);
  assert.deepEqual([slots[0], slots[1], slots[4], slots[95]], ['00:00', '00:15', '01:00', '23:45']);
});
