/* SPDX-License-Identifier: Apache-2.0 */
/**
 * tagqty-ui.js — the page side of "Tag schedule" (0.8 SU.915, TakeoffCraft's side; session takeoff_PART_3): the toolbar's Tags button and its dialog.
 * Pick the CSV a BimCraft tag schedule left as, say which column names the line and which holds the number, and each distinct name becomes a typed quantity
 * (tagqty.js → the same import as CivilCraft's cut and fill). A schedule is known by its file name; one with another name and the tags of an earlier
 * schedule may be that schedule again or one of its own, so the person says which before anything is added. Nothing is sent anywhere.
 * Mounted by takeoffcraft.js: mountTagQty(ctx) → { open, drive }.
 */
import { el } from './ui-util.js';
import { readSchedule, guess, used, amounts, build, clean, MAX_ROWS } from './tagqty.js';
import { readQuantities, alsoIn, suits, leftBehind, QTY_MAX_ITEMS, sharedBefore, sharedText } from './fixedqty.js';
import { UNITS_FOR } from './units.js';
import { t } from './i18n.js';

/** ctx: { root, model, status(text, ms), importFile(json, name, more: sentences for the status line), itemList(names) } */
export function mountTagQty(ctx) {
  const { root } = ctx;
  const btn = root.querySelector('[data-act="tagqty"]');
  btn?.addEventListener('click', () => open());
  let dlg = null, fileIn = null, sched = null, name = '', pick = null, label = '';
  let as = null;   // what the person said of a schedule with an earlier one's tags: { project } = that one again, {} = another one, null = nothing yet
  function open() {
    if (!dlg) { dlg = el('dialog', { className: 'tc-dialog tc-learn', 'aria-labelledby': 'tc-tagqty-h', dataset: { tagqtyDialog: '' } }); dlg.addEventListener('close', () => dlg.remove()); }
    as = null;   // said the last time the dialog was open, perhaps of another takeoff: asked again
    render();
    if (!dlg.isConnected) root.append(dlg);
    if (!dlg.open) dlg.showModal();
  }
  async function load(file) {
    let text;
    try { text = await file.text(); } catch { ctx.status(t('eg915.file.bad', { file: file.name }), 10000); return; }
    const s = readSchedule(text);
    if (!s.ok) { ctx.status(t('eg915.file.err', { file: file.name, why: t('eg915.err.' + s.error) }), 12000); return; }
    sched = s; name = file.name; pick = start(); label = ''; as = null;
    render();
  }
  const project = () => clean(name.replace(/\.[^.]+$/, '')).trim();   // as the takeoff keeps it: "doors  1" is "doors 1" there
  /** What the dialog starts with: the columns and unit this schedule came in with before, under its own name or as an earlier one with some of its tags; else a guess.
   *  Quantities from before the choice was kept: the guess of that time where they fit it better, so the same schedule does not come in from another column. */
  function start() {
    const { state } = ctx.model, read = (p) => readQuantities(build(sched, { ...p, project: project() }).file), before = used(state, sched);
    const again = before.find((u) => u.project === project()) || before.find((u) => { const r = read(u.pick); return r.ok && alsoIn(state, r).some((e) => e.project === u.project); });
    if (again) return again.pick;
    const fit = (p) => { const r = read(p), n = r.ok ? suits(state, r) : 0; return p.qtyCol === null ? Math.min(n, 0.5) : n; };   // counted rows: often not what was wanted, only their unit says something
    const now = guess(sched), then = guess(sched, true);
    return fit(then) > fit(now) ? then : now;
  }
  /** What would come in now: build()'s answer, and `earlier` = the schedules it may be again, `ask` = which one is still to be said, `gone` = what the chosen one has no number for now. */
  function preview() {
    const b = sched && pick ? build(sched, { ...pick, project: project(), label }) : null;
    let r = b?.ok ? readQuantities(b.file) : null;
    if (!r?.ok) return b;
    const earlier = alsoIn(ctx.model.state, r), again = earlier.find((e) => e.project === as?.project);
    if (again) { b.file.project = again.project; r = { ...r, project: again.project }; }
    return { ...b, earlier, ask: earlier.length > 0 && !again && !(as && as.project === undefined), gone: leftBehind(ctx.model.state, r) };
  }
  /** The sentence about the quantities left behind: the whole one in the dialog, the short one in the status line (one line on the screen). None → []. */
  const goneText = (b, key) => (b?.gone?.length ? [t(key, { n: b.gone.length, items: ctx.itemList(b.gone.slice(0, 8)) + (b.gone.length > 8 ? ' ' + t('mt.more', { n: b.gone.length - 8 }) : '') })] : []);
  /** What the limits leave out: rows past the first MAX_ROWS, and tags past QTY_MAX_ITEMS. */
  const leftOut = (b) => [...(sched.over ? [t('eg915.over.rows', { max: MAX_ROWS, n: sched.over })] : []), ...(b?.dropped ? [t('eg915.over.tags', { max: QTY_MAX_ITEMS, n: b.dropped, rows: b.droppedRows })] : [])];
  /** The rows are counted, and there are columns that may hold the quantities. */
  const rowsText = (names) => (names.length ? [t('eg915.rows.note', { n: names.length, items: ctx.itemList(names) })] : []);
  /** Items that held several tags in a takeoff saved before each had its own (the import says it too). */
  const together = (b) => (b?.ok ? sharedText(sharedBefore(ctx.model.state, b.file), ctx.itemList) : []);
  function addNow() {
    const b = preview();
    if (!b?.ok) { ctx.status(t('eg915.file.err', { file: name, why: t('eg915.err.' + (b?.error || 'none')) }), 12000); return null; }
    if (b.ask) { ctx.status(t('eg915.as.ask'), 12000); render(); return null; }
    ctx.importFile(b.file, name, [...leftOut(b), ...goneText(b, 'eg915.gone.short')]);
    sched = null; pick = null;      // the next time starts with a file again
    dlg?.close();
    return b;
  }
  function render() {
    if (!dlg) return;
    fileIn ??= el('input', { type: 'file', accept: '.csv,.txt,text/csv', hidden: true, dataset: { tagqtyFile: '' }, onchange: async (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) await load(f); } });
    const colSel = (value, onchange, withNone) => {
      const s = el('select', { className: 'tc-input', onchange: (e) => { onchange(e.target.value === '' ? null : +e.target.value); render(); } },
        ...(withNone ? [el('option', { value: '' }, t('eg915.rows'))] : []), ...sched.head.map((h, i) => el('option', { value: String(i) }, h || '#' + (i + 1))));
      s.value = value === null ? '' : String(value);
      return s;
    };
    const unit = el('select', { className: 'tc-input', dataset: { tagqtyUnit: '' }, onchange: (e) => { pick.unit = e.target.value; render(); } }, ...UNITS_FOR.fixed.map((u) => el('option', { value: u }, u)));
    unit.value = pick?.unit || 'EA';
    const mult = el('input', { className: 'tc-input', type: 'number', min: '0', step: 'any', value: String(pick?.mult ?? 1), style: { width: '7rem' }, dataset: { tagqtyMult: '' }, onchange: (e) => { const v = Number(e.target.value); if (v > 0) pick.mult = v; render(); } });
    const b = preview();
    const which = b?.earlier?.length ? el('select', { className: 'tc-input', dataset: { tagqtyAs: '' }, onchange: (e) => { const v = e.target.value; as = v === '' ? null : v === 'new' ? {} : { project: b.earlier[+v].project }; render(); } },
      el('option', { value: '' }, t('ui.choose')), ...b.earlier.map((e, i) => el('option', { value: String(i) }, t('eg915.as.again', { items: ctx.itemList([e.project]), n: e.n }))), el('option', { value: 'new' }, t('eg915.as.new'))) : null;
    if (which) which.value = b.ask ? '' : as.project === undefined ? 'new' : String(b.earlier.findIndex((e) => e.project === as.project));
    const body = !sched ? [el('p', { className: 'tc-learn-lead' }, t('eg915.lead.text')), el('div', { className: 'tc-learn-top' }, el('button', { type: 'button', className: 'btn-line btn-sm-cc', dataset: { tagqtyPick: '' }, onclick: () => fileIn.click() }, t('eg915.pick')), fileIn)]
      : [el('p', { className: 'tc-learn-lead' }, t('eg915.file', { file: name, n: sched.rows.length }), ' ', el('button', { type: 'button', className: 'btn-line btn-sm-cc', dataset: { tagqtyPick: '' }, onclick: () => fileIn.click() }, t('eg915.pick')), fileIn),
        el('div', { className: 'tc-learn-top' }, el('label', { className: 'tc-learn-field' }, t('eg915.name'), colSel(pick.nameCol, (v) => { pick.nameCol = v ?? 0; }, false)),
          el('label', { className: 'tc-learn-field' }, t('eg915.qty'), colSel(pick.qtyCol, (v) => { pick.qtyCol = v; }, true)),
          el('label', { className: 'tc-learn-field' }, t('eg915.unit'), unit), el('label', { className: 'tc-learn-field' }, t('eg915.mult'), mult)),
        el('p', { className: 'tc-learn-note', role: 'note', dataset: { tagqtySummary: '' } }, b?.ok ? t('eg915.summary', { n: b.groups, skipped: b.skipped }) : t('eg915.err.' + (b?.error || 'none'))),
        ...(pick.qtyCol === null ? rowsText(amounts(sched, pick)) : []).map((s) => el('p', { className: 'tc-learn-note', role: 'note', dataset: { tagqtyRows: '' } }, s)),
        which ? el('p', { className: 'tc-learn-note', role: 'note', dataset: { tagqtyAsk: '' } }, t('eg915.as.ask')) : null,
        which ? el('label', { className: 'tc-learn-field' }, t('eg915.as'), which) : null,
        ...(b?.ask ? [] : goneText(b, 'eg915.gone')).map((s) => el('p', { className: 'tc-learn-note', role: 'note', dataset: { tagqtyGone: '' } }, s)),
        ...[...leftOut(b), ...together(b)].map((s) => el('p', { className: 'tc-learn-note', role: 'note', dataset: { tagqtyNote: '' } }, s)),
        b?.ok ? el('ul', { className: 'tc-learn-list' }, ...b.file.items.slice(0, 12).map((it) => el('li', { className: 'tc-learn-row', dataset: { tagqtyRow: it.key } }, el('div', { className: 'tc-learn-main' }, el('span', { className: 'tc-learn-name' }, it.name), el('span', { className: 'tc-learn-sub' }, it.qty + ' ' + it.unit + ' - ' + it.note))))) : null,
        b?.ok && b.groups > 12 ? el('p', { className: 'tc-learn-intro' }, t('eg915.more', { n: b.groups - 12 })) : null];
    dlg.replaceChildren(el('div', { className: 'tc-dialog-head dlg-head-cc' }, el('h2', { className: 'tc-h', id: 'tc-tagqty-h' }, t('eg915.h'))), el('div', { className: 'tc-learn-body dlg-body-cc' }, ...body),
      el('div', { className: 'tc-dialog-foot dlg-foot-cc' }, sched ? el('button', { type: 'button', className: 'btn-line btn-sm-cc', dataset: { tagqtyAdd: '' }, disabled: !b?.ok || !!b.ask, onclick: addNow }, t('eg915.add')) : null,
        el('button', { type: 'button', className: 'btn-plot btn-sm-cc', onclick: () => dlg.close() }, t('btn.close'))));
  }
  return { open, drive: { load, add: addNow, state: () => ({ loaded: !!sched, pick }) } };
}
