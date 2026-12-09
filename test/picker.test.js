// The range popover (createPicker) driven through a small fake page: a day or month-arrow tap must keep it open.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../public/dates.js';

const D = globalThis.kulturaDates;
const TODAY = '2026-12-07'; // Monday

// ---------- a minimal DOM: enough of Element/Document for createPicker ----------
const VOID = new Set(['br', 'input', 'img', 'hr', 'meta', 'link']);

class FakeElement {
  constructor(tag, doc) {
    this.tagName = tag.toUpperCase();
    this.ownerDocument = doc;
    this.parentNode = null;
    this.children = [];
    this.attrs = {};
    this.listeners = {};
    this.style = {};
    this.text = '';
    const self = this;
    this.classList = {
      add: (...c) => { const s = new Set(self.className.split(/\s+/).filter(Boolean)); c.forEach((x) => s.add(x)); self.className = [...s].join(' '); },
      remove: (...c) => { self.className = self.className.split(/\s+/).filter((x) => x && !c.includes(x)).join(' '); },
      toggle: (c, on) => { const has = self.classList.contains(c); const want = on === undefined ? !has : on; if (want) self.classList.add(c); else self.classList.remove(c); return want; },
      contains: (c) => self.className.split(/\s+/).includes(c),
    };
  }
  get className() { return this.attrs.class || ''; }
  set className(v) { this.attrs.class = v; }
  get id() { return this.attrs.id || ''; }
  set id(v) { this.attrs.id = v; }
  get hidden() { return 'hidden' in this.attrs; }
  set hidden(v) { if (v) this.attrs.hidden = ''; else delete this.attrs.hidden; }
  get disabled() { return 'disabled' in this.attrs; }
  set disabled(v) { if (v) this.attrs.disabled = ''; else delete this.attrs.disabled; }
  get dataset() {
    const ds = {};
    for (const [k, v] of Object.entries(this.attrs)) if (k.startsWith('data-')) ds[k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = v;
    return ds;
  }
  get textContent() { return this.text + this.children.map((c) => c.textContent).join(''); }
  set textContent(v) { this.children.forEach((c) => { c.parentNode = null; }); this.children = []; this.text = String(v); }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === this.ownerDocument; }
  getAttribute(k) { return k in this.attrs ? this.attrs[k] : null; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  removeAttribute(k) { delete this.attrs[k]; }
  hasAttribute(k) { return k in this.attrs; }
  appendChild(c) { if (c.parentNode) c.remove(); c.parentNode = this; this.children.push(c); return c; }
  append(...cs) { cs.forEach((c) => this.appendChild(c)); }
  insertBefore(c, ref) {
    if (!ref) return this.appendChild(c);
    if (c.parentNode) c.remove();
    c.parentNode = this; this.children.splice(this.children.indexOf(ref), 0, c); return c;
  }
  before(c) { this.parentNode.insertBefore(c, this); }
  after(c) { const p = this.parentNode; const i = p.children.indexOf(this); p.insertBefore(c, p.children[i + 1] || null); }
  insertAdjacentElement(pos, c) {
    if (pos === 'beforebegin') this.before(c);
    else if (pos === 'afterend') this.after(c);
    else if (pos === 'afterbegin') this.insertBefore(c, this.children[0] || null);
    else this.appendChild(c);
    return c;
  }
  remove() { if (this.parentNode) { const p = this.parentNode; p.children.splice(p.children.indexOf(this), 1); this.parentNode = null; } }
  contains(n) { for (let x = n; x; x = x.parentNode) if (x === this) return true; return false; }
  matches(sel) { return sel.split(',').some((s) => matchOne(this, s.trim())); }
  closest(sel) { for (let x = this; x && x !== this.ownerDocument; x = x.parentNode) if (x.matches(sel)) return x; return null; }
  querySelectorAll(sel) {
    const out = [];
    const walk = (n) => n.children.forEach((c) => { if (c.matches(sel)) out.push(c); walk(c); });
    walk(this);
    return out;
  }
  querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  removeEventListener(type, fn) { this.listeners[type] = (this.listeners[type] || []).filter((f) => f !== fn); }
  focus() { this.ownerDocument.activeElement = this; }
  blur() {}
  getBoundingClientRect() { return { top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 }; }
  scrollIntoView() {}
  set innerHTML(html) {
    this.children.forEach((c) => { c.parentNode = null; });
    this.children = []; this.text = '';
    parseInto(this, html);
  }
  get innerHTML() { return ''; }
}

function matchOne(el, sel) {
  const re = /([a-z][a-z0-9-]*)|#([\w-]+)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/gi;
  let m; let any = false;
  while ((m = re.exec(sel))) {
    any = true;
    if (m[1] && el.tagName !== m[1].toUpperCase()) return false;
    if (m[2] && el.id !== m[2]) return false;
    if (m[3] && !el.classList.contains(m[3])) return false;
    if (m[4] && (!(m[4] in el.attrs) || (m[5] !== undefined && el.attrs[m[4]] !== m[5]))) return false;
  }
  return any;
}

function parseInto(parent, html) {
  const doc = parent.ownerDocument;
  const stack = [parent];
  const re = /<\/([a-z0-9]+)\s*>|<([a-z0-9]+)((?:\s+[\w-]+(?:="[^"]*")?)*)\s*\/?>|([^<]+)/gi;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[1]) { if (stack.length > 1) stack.pop(); continue; }
    if (m[2]) {
      const el = new FakeElement(m[2], doc);
      for (const a of m[3].matchAll(/([\w-]+)(?:="([^"]*)")?/g)) el.attrs[a[1]] = a[2] ?? '';
      top.appendChild(el);
      if (!VOID.has(m[2].toLowerCase())) stack.push(el);
      continue;
    }
    if (m[4].trim()) top.appendChild(Object.assign(new FakeElement('#text', doc), { text: m[4] }));
  }
}

function makePage() {
  const doc = new FakeElement('#document', null);
  doc.ownerDocument = doc;
  doc.createElement = (tag) => new FakeElement(tag, doc);
  doc.activeElement = null;
  const body = doc.createElement('body');
  doc.appendChild(body);
  doc.body = body;
  doc.documentElement = doc;
  const chip = doc.createElement('button');
  chip.setAttribute('data-when', 'custom');
  const root = doc.createElement('div');
  root.className = 'picker';
  root.hidden = true;
  const other = doc.createElement('p'); // plain page content outside the picker
  body.append(chip, root, other);
  return { doc, body, chip, root, other };
}

/** a click as a browser dispatches it: the path is fixed when the event starts, then it bubbles */
function click(target) {
  assert.ok(target, 'the element to tap exists');
  const doc = target.ownerDocument;
  for (let n = target; n && n !== doc; n = n.parentNode) {
    assert.ok(!n.hidden, 'only a visible element can be tapped');
  }
  assert.ok(target.isConnected, 'only an element on the page can be tapped');
  const path = [];
  for (let n = target; n; n = n === doc ? null : n.parentNode) path.push(n);
  let stopped = false;
  const ev = {
    type: 'click', target, bubbles: true, defaultPrevented: false,
    composedPath: () => path.slice(),
    stopPropagation() { stopped = true; },
    stopImmediatePropagation() { stopped = true; },
    preventDefault() { this.defaultPrevented = true; },
  };
  for (const node of path) {
    ev.currentTarget = node;
    for (const fn of [...(node.listeners.click || [])]) fn.call(node, ev);
    if (stopped) break;
  }
}

function setup() {
  const page = makePage();
  const applied = [];
  const picker = D.createPicker({
    chip: page.chip,
    root: page.root,
    t: (k) => k,
    lang: () => 'pl',
    today: () => TODAY,
    range: () => ({ from: null, to: null }),
    onApply: (from, to) => applied.push([from, to]),
  });
  return { ...page, picker, applied };
}

const day = (root, iso) => root.querySelector(`[data-day="${iso}"]`);

// ---------- the defect ----------
test('tapping a day keeps the picker open and marks it as the start', () => {
  const { chip, root, picker } = setup();
  click(chip);
  assert.equal(picker.isOpen(), true, 'opens on the chip');
  click(day(root, '2026-12-10'));
  assert.equal(picker.isOpen(), true, 'still open after the first day');
  assert.ok(day(root, '2026-12-10').classList.contains('start'), 'the tapped day is the start');
});

test('tapping the next-month arrow keeps the picker open', () => {
  const { chip, root, picker } = setup();
  click(chip);
  click(root.querySelector('[data-nav="1"]'));
  assert.equal(picker.isOpen(), true, 'still open after the month arrow');
  assert.ok(day(root, '2027-01-15'), 'January is shown');
});

test('two taps choose the range, apply it and close', () => {
  const { chip, root, picker, applied } = setup();
  click(chip);
  click(day(root, '2026-12-10'));
  click(day(root, '2026-12-12'));
  assert.deepEqual(applied, [['2026-12-10', '2026-12-12']]);
  assert.equal(picker.isOpen(), false);
});

// ---------- behaviour that must stay ----------
test('a tap on the page outside the picker still closes it', () => {
  const { chip, other, picker, applied } = setup();
  click(chip);
  click(other);
  assert.equal(picker.isOpen(), false);
  assert.deepEqual(applied, []);
});

test('tapping the chip again closes the open picker', () => {
  const { chip, picker } = setup();
  click(chip);
  click(chip);
  assert.equal(picker.isOpen(), false);
});

// ---------- the hour picker (createHourPicker) ----------
function setupHours(initial = { from: '', to: '' }) {
  const page = makePage();
  const chips = { from: page.doc.createElement('button'), to: page.doc.createElement('button') };
  page.body.append(chips.from, chips.to);
  const state = { ...initial };
  const applied = [];
  const picker = D.createHourPicker({
    chips,
    root: page.root,
    t: (k) => k,
    get: () => ({ ...state }),
    // as app.js does: an end before the start swaps the two before they are stored
    onApply: (from, to) => { [state.from, state.to] = D.orderTimes(from, to); applied.push([state.from, state.to]); },
  });
  return { ...page, chips, picker, applied, state };
}

const hour = (root, col, time) => root.querySelector(`[data-col="${col}"][data-time="${time}"]`);
const press = (target, key) => {
  let prevented = false;
  const ev = { type: 'keydown', key, target, preventDefault() { prevented = true; } };
  for (let n = target; n; n = n.parentNode) for (const fn of [...(n.listeners.keydown || [])]) fn.call(n, ev);
  return prevented;
};

test('open scrolls each list to its value and marks it', () => {
  // rows are 20px tall in the fake page: the list is 100px high, the button 20px
  const proto = FakeElement.prototype;
  const rect = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function () {
    const top = this.parentNode && this.parentNode.classList.contains('hp-list') ? this.parentNode.children.indexOf(this) * 20 : 0;
    return { top, left: 0, right: 0, bottom: 0, width: 0, height: 0 };
  };
  Object.defineProperty(proto, 'clientHeight', { configurable: true, get() { return 100; } });
  try {
    const { chips, root, picker } = setupHours({ from: '09:00', to: '' });
    click(chips.from);
    assert.equal(picker.isOpen(), true);
    assert.ok(hour(root, 'from', '09:00').classList.contains('sel'));
    assert.ok(hour(root, 'to', '').classList.contains('sel'), '"any" is marked when the value is empty');
    const lists = root.querySelectorAll('.hp-list');
    // 09:00 is entry 37 (after "any"); scrolled so it sits in the middle: 37*20 - (100 - 0) / 2
    assert.equal(lists[0].scrollTop, 37 * 20 - 50 + 0, 'scrolled to the current value');
  } finally { proto.getBoundingClientRect = rect; delete proto.clientHeight; }
});

test('picking "od" applies it and activates the "Do" column; "do" before "od" is not offered', () => {
  const { chips, root, picker, applied } = setupHours();
  click(chips.from);
  click(hour(root, 'from', '18:00'));
  assert.deepEqual(applied, [['18:00', '']]);
  assert.equal(picker.isOpen(), true, 'stays open for the end');
  assert.ok(root.querySelector('[data-colbox="to"]').classList.contains('active'));
  assert.ok(hour(root, 'to', '17:45').disabled, 'earlier than od is disabled');
  assert.ok(!hour(root, 'to', '18:00').disabled);
  assert.ok(!hour(root, 'to', '').disabled, '"any" stays available');
  click(hour(root, 'to', '17:45')); // a disabled entry does nothing
  assert.equal(applied.length, 1);
  click(hour(root, 'to', '21:00'));
  assert.deepEqual(applied.at(-1), ['18:00', '21:00']);
  assert.equal(picker.isOpen(), false, 'picking "do" closes it');
});

test('picking "od" later than "do" swaps them, and the open lists show the swapped values', () => {
  const { chips, root, picker, applied, state } = setupHours({ from: '', to: '18:00' });
  click(chips.from);
  click(hour(root, 'from', '20:00'));
  assert.deepEqual(applied, [['18:00', '20:00']], 'the pair is stored swapped');
  assert.deepEqual(state, { from: '18:00', to: '20:00' });
  assert.equal(picker.isOpen(), true, 'stays open for the end');
  assert.ok(hour(root, 'from', '18:00').classList.contains('sel'), 'od list shows the swapped start');
  assert.ok(!hour(root, 'from', '20:00').classList.contains('sel'), 'od list does not keep the unswapped start');
  assert.ok(hour(root, 'to', '20:00').classList.contains('sel'), 'do list shows the swapped end');
  assert.ok(!hour(root, 'to', '18:00').disabled, 'the start is not earlier than itself, so it stays selectable');
  assert.ok(!hour(root, 'to', '18:00').classList.contains('sel'), 'do list does not highlight the old end');
});

test('"dowolnie" clears a value', () => {
  const { chips, root, applied } = setupHours({ from: '18:00', to: '21:00' });
  click(chips.to);
  click(hour(root, 'to', ''));
  assert.deepEqual(applied, [['18:00', '']]);
});

test('Esc closes the hour picker and returns focus to the chip', () => {
  const { chips, root, picker, doc } = setupHours({ from: '', to: '' });
  click(chips.to);
  assert.equal(doc.activeElement, hour(root, 'to', ''));
  assert.equal(press(doc.activeElement, 'Escape'), true);
  assert.equal(picker.isOpen(), false);
  assert.equal(doc.activeElement, chips.to);
});

test('a tap outside or on the backdrop closes the hour picker; a tap inside does not', () => {
  const { chips, root, other, picker, body } = setupHours();
  click(chips.from);
  click(hour(root, 'from', '10:00')); // redraws the lists, must not count as an outside tap
  assert.equal(picker.isOpen(), true);
  click(other);
  assert.equal(picker.isOpen(), false);
  click(chips.from);
  const backdrop = body.querySelector('.pk-backdrop');
  click(backdrop);
  assert.equal(picker.isOpen(), false);
});

test('arrow keys move within a list', () => {
  const { chips, root, doc } = setupHours({ from: '09:00', to: '' });
  click(chips.from);
  assert.equal(doc.activeElement, hour(root, 'from', '09:00'));
  press(doc.activeElement, 'ArrowDown');
  assert.equal(doc.activeElement, hour(root, 'from', '09:15'));
  press(doc.activeElement, 'ArrowUp');
  press(doc.activeElement, 'ArrowUp');
  assert.equal(doc.activeElement, hour(root, 'from', '08:45'));
});
