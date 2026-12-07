'use strict';
// Date range helpers and the range popover. Plain script (no import/export), loaded before app.js;
// the pure helpers are exposed on globalThis.kulturaDates so the tests can load this file in Node.
globalThis.kulturaDates = (() => {
  const MAX_DAYS = 31; // the server accepts ranges of at most 31 days

  const NAMES = {
    pl: {
      monthsGen: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'],
      months: ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień'],
      weekdays: ['pn', 'wt', 'śr', 'cz', 'pt', 'sb', 'nd'],
    },
    en: {
      monthsGen: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
      weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    },
  };
  const names = (lang) => NAMES[lang] || NAMES.pl;

  // ---------- pure helpers (ISO dates, UTC arithmetic so DST never shifts a day) ----------
  const toDate = (iso) => new Date(iso + 'T12:00:00Z');
  const toIso = (d) => d.toISOString().slice(0, 10);
  function addDays(iso, n) {
    const d = toDate(iso);
    d.setUTCDate(d.getUTCDate() + n);
    return toIso(d);
  }
  const parts = (iso) => ({ y: +iso.slice(0, 4), m: +iso.slice(5, 7) - 1, d: +iso.slice(8, 10) });

  const isDisabled = (iso, today) => iso < today;

  /** the end of a range starting at `from`, never later than from + 31 days and never before `from` */
  function clampRange(from, to) {
    const last = addDays(from, MAX_DAYS - 1);
    if (to < from) return { from, to: from };
    return { from, to: to > last ? last : to };
  }

  /**
   * One click on a day. sel = { from, to }; returns the new selection (the same object for a past day).
   * Start only → the click sets the end (capped), or restarts from that day when it is before the start.
   * Nothing or a complete range → the click sets a new start.
   */
  function pickDay(sel, iso, today) {
    if (isDisabled(iso, today)) return sel;
    if (sel.from && !sel.to) {
      if (iso < sel.from) return { from: iso, to: null };
      return clampRange(sel.from, iso);
    }
    return { from: iso, to: null };
  }

  /** weeks (Monday first) of a month as cells { iso, inMonth, disabled } */
  function monthGrid(year, month, today) {
    const first = new Date(Date.UTC(year, month, 1, 12));
    const lead = (first.getUTCDay() + 6) % 7;
    const days = new Date(Date.UTC(year, month + 1, 0, 12)).getUTCDate();
    const rows = Math.ceil((lead + days) / 7);
    const start = toIso(first);
    const weeks = [];
    for (let w = 0; w < rows; w++) {
      const week = [];
      for (let i = 0; i < 7; i++) {
        const iso = addDays(start, w * 7 + i - lead);
        week.push({ iso, inMonth: parts(iso).m === month, disabled: isDisabled(iso, today) });
      }
      weeks.push(week);
    }
    return weeks;
  }

  /** "6–12 grudnia", "28 listopada – 3 grudnia", "6 grudnia"; an open range ends in a dash */
  function rangeLabel(lang, from, to) {
    const n = names(lang);
    const a = parts(from);
    const first = `${a.d} ${n.monthsGen[a.m]}`;
    if (!to) return first + ' –';
    if (to === from) return first;
    const b = parts(to);
    if (a.m === b.m && a.y === b.y) return `${a.d}–${b.d} ${n.monthsGen[b.m]}`;
    return `${first} – ${b.d} ${n.monthsGen[b.m]}`;
  }

  /** presets: days14, weekend (the first Saturday after today with Sunday), monthEnd */
  function presetRange(name, today) {
    if (name === 'days14') return { from: today, to: addDays(today, 13) };
    if (name === 'weekend') {
      const sat = addDays(today, (6 - toDate(today).getUTCDay() + 7) % 7 || 7);
      return { from: sat, to: addDays(sat, 1) };
    }
    const p = parts(today);
    return { from: today, to: toIso(new Date(Date.UTC(p.y, p.m + 1, 0, 12))) };
  }

  /** "Pora": an end earlier than the start swaps the two times */
  function orderTimes(from, to) {
    return from && to && to < from ? [to, from] : [from, to];
  }

  // ---------- popover ----------
  /**
   * Range popover under a chip. opts: chip, root (the popover element), t(key), lang(), today(),
   * range() → { from, to } shown when opened, onApply(from, to).
   */
  function createPicker({ chip, root, t, lang, today, range, onApply }) {
    let sel = { from: null, to: null };
    let view = { y: 0, m: 0 };
    let focus = null; // ISO date holding the keyboard focus

    const isOpen = () => !root.hidden;
    const lastAllowed = () => (sel.from && !sel.to ? addDays(sel.from, MAX_DAYS - 1) : null);
    const blocked = (iso) => isDisabled(iso, today()) || (lastAllowed() && iso > lastAllowed());

    function paint(keepFocus) {
      const n = names(lang());
      const end = sel.to || sel.from;
      const cells = monthGrid(view.y, view.m, today()).map((week) => '<tr>' + week.map((c) => {
        const off = blocked(c.iso);
        const cls = ['d', c.inMonth ? '' : 'out', c.iso === today() ? 'today' : '',
          sel.from && c.iso >= sel.from && c.iso <= end ? 'in' : '',
          c.iso === sel.from ? 'start' : '', c.iso === end && sel.from ? 'end' : ''].filter(Boolean).join(' ');
        return `<td><button type="button" class="${cls}" data-day="${c.iso}" tabindex="${c.iso === focus ? 0 : -1}"${off ? ' disabled' : ''}`
          + ` aria-pressed="${sel.from && c.iso >= sel.from && c.iso <= end ? 'true' : 'false'}">${parts(c.iso).d}</button></td>`;
      }).join('') + '</tr>').join('');
      root.innerHTML = `
        <div class="pk-head">
          <button type="button" class="pk-nav" data-nav="-1" aria-label="${t('picker.prev')}">‹</button>
          <strong aria-live="polite">${n.months[view.m]} ${view.y}</strong>
          <button type="button" class="pk-nav" data-nav="1" aria-label="${t('picker.next')}">›</button>
        </div>
        <table class="pk-grid" role="grid"><thead><tr>${n.weekdays.map((w) => `<th scope="col">${w}</th>`).join('')}</tr></thead><tbody>${cells}</tbody></table>
        <div class="pk-presets">
          <button type="button" data-preset="days14">${t('picker.days14')}</button>
          <button type="button" data-preset="weekend">${t('picker.weekend')}</button>
          <button type="button" data-preset="monthEnd">${t('picker.monthEnd')}</button>
        </div>
        <p class="pk-hint">${t('picker.hint')}</p>
        <button type="button" class="pk-close" data-close>${t('picker.close')}</button>`;
      if (keepFocus) {
        const el = root.querySelector(`[data-day="${focus}"]`);
        if (el && !el.disabled) el.focus();
      }
    }

    function showMonthOf(iso) {
      const p = parts(iso);
      view = { y: p.y, m: p.m };
    }

    function open() {
      const r = range() || {};
      const t0 = today();
      sel = r.from && r.to ? { from: r.from, to: r.to } : { from: null, to: null };
      focus = sel.from && sel.from >= t0 ? sel.from : t0;
      showMonthOf(focus);
      root.hidden = false;
      backdrop.hidden = false;
      chip.setAttribute('aria-expanded', 'true');
      paint(true);
    }

    function close(returnFocus) {
      root.hidden = true;
      backdrop.hidden = true;
      chip.setAttribute('aria-expanded', 'false');
      if (returnFocus) chip.focus();
    }

    function apply(from, to) {
      close(true);
      onApply(from, to);
    }

    function pick(iso) {
      if (blocked(iso)) return;
      sel = pickDay(sel, iso, today());
      focus = iso;
      if (sel.from && sel.to) return apply(sel.from, sel.to);
      paint(true);
    }

    function move(days) {
      let next = addDays(focus, days);
      if (next < today()) next = today();
      const cap = lastAllowed();
      if (cap && next > cap) next = cap;
      focus = next;
      showMonthOf(focus);
      paint(true);
    }

    function nav(step) {
      const d = new Date(Date.UTC(view.y, view.m + step, 1, 12));
      view = { y: d.getUTCFullYear(), m: d.getUTCMonth() };
      const p = parts(today());
      if (view.y < p.y || (view.y === p.y && view.m < p.m)) view = { y: p.y, m: p.m }; // nothing to show before this month
      const f = `${view.y}-${String(view.m + 1).padStart(2, '0')}-01`;
      focus = f < today() ? today() : f;
      paint(false);
      const b = root.querySelector(`[data-nav="${step}"]`);
      if (b) b.focus();
    }

    // Dimmed backdrop behind the phone sheet; a tap on it closes the picker (iOS sends no click to the
    // document for taps on plain page content, so the outside-tap handler alone cannot close the sheet).
    const backdrop = chip.ownerDocument.createElement('div');
    backdrop.className = 'pk-backdrop';
    backdrop.hidden = true;
    root.before(backdrop);
    backdrop.addEventListener('click', () => close(false));

    // A tap inside the popover redraws it (innerHTML), which detaches ev.target before the click reaches
    // the document; remember the tap here so the outside-tap handler does not close the picker.
    let insideTap = null;

    chip.setAttribute('aria-haspopup', 'dialog');
    chip.setAttribute('aria-expanded', 'false');
    chip.addEventListener('click', () => (isOpen() ? close(false) : open()));
    root.addEventListener('click', (ev) => {
      insideTap = ev;
      const day = ev.target.closest('[data-day]');
      const step = ev.target.closest('[data-nav]');
      const preset = ev.target.closest('[data-preset]');
      if (ev.target.closest('[data-close]')) close(true);
      else if (day) pick(day.dataset.day);
      else if (step) nav(Number(step.dataset.nav));
      else if (preset) { const r = presetRange(preset.dataset.preset, today()); apply(r.from, r.to); }
    });
    root.addEventListener('keydown', (ev) => {
      const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
      if (ev.key === 'Escape') { ev.preventDefault(); close(true); }
      else if (ev.key in moves && ev.target.closest('[data-day]')) { ev.preventDefault(); move(moves[ev.key]); }
      // Enter and Space on a day button click it, which calls pick()
    });
    chip.ownerDocument.addEventListener('click', (ev) => {
      if (ev === insideTap) return;
      if (isOpen() && !root.contains(ev.target) && !chip.contains(ev.target)) close(false);
    });
    return { open, close, isOpen, repaint: () => isOpen() && paint(false) };
  }

  return { MAX_DAYS, addDays, isDisabled, clampRange, pickDay, monthGrid, rangeLabel, presetRange, orderTimes, createPicker };
})();
