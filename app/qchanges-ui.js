/* SPDX-License-Identifier: Apache-2.0 */
/**
 * qchanges-ui.js — Quantity changes (MW.354): the table of what each item measured before and after a revision, in the compare bar and in Export. The numbers and the files are
 * qchanges.js (bin/test-takeoffcraft-qchanges-1209.mjs); the record is kept in the project file (`qchg`) in the same undo step as the move.
 *
 *   mountQchanges({ root, model, app, status, host, busy, sheetLabel, selectMarks(itemIds), projectTypes, cur(), PDFLib() }) → { begin(old), record(c) → qchg, show(), api }
 *
 *   begin(old)   when a comparison starts: the quantities of every item are kept (app.cmp.qty0)
 *   record(c)    when the takeoff is moved: the record that goes in the file, with the names (and PDF dates) of the two revisions
 *   show()       the dialog: the table (a line per item: before, now, difference in its unit and in percent, difference in money; new and gone items marked; unchanged ones can be
 *                hidden; the foot has the net change), Save as CSV / XLSX / PDF page, and "Compare with another takeoff": the same table for a saved takeoff file against this one.
 *                A line is a button: it closes the dialog and selects that item's marks on their sheet (the ones the revision changed carry the orange halo).
 */
import { el, ask, safeName } from './ui-util.js';
import { t } from './i18n.js';
import { baseEstimate, readProject } from './model.js';
import { formatCents, currencySymbol, roundTo } from './units.js';
import { writeXlsx } from './xlsx.js';
import { snapshotOf, diff, changesCsv, changesRows, changesPdf } from './qchanges.js';

const WORDS = ['title', 'from', 'to', 'item', 'status', 'unit', 'before', 'now', 'diff', 'pct', 'money', 'st_new', 'st_gone', 'st_changed', 'st_same', 'net', 'netmoney', 'netunit', 'counts', 'counts_text', 'worked', 'totalbefore', 'totalafter', 'part', 'cond', 'page'];

export function mountQchanges({ root, model, app, status, host, busy, selectMarks, projectTypes, cur, PDFLib }) {
  const now = () => new Date().toISOString();
  const words = () => Object.fromEntries(WORDS.map((k) => [k, t('qc.w.' + k)]));
  const pdfDate = (v) => { const m = /^D:(\d{4})(\d{2})(\d{2})/.exec(String(v || '')); return m ? m[1] + '-' + m[2] + '-' + m[3] : ''; };
  /** A sheet's revision: its title, its file and the date the PDF says it was made or changed (empty when it says none). */
  async function revInfo(sheet) {
    let date = '';
    try { const md = await sheet.file.doc.getMetadata(); date = pdfDate(md?.info?.ModDate) || pdfDate(md?.info?.CreationDate); } catch { /* a sheet with no metadata */ }
    return { name: sheet.title || '', file: sheet.file?.name || '', date };
  }
  const snap = (label) => snapshotOf(baseEstimate(model.state), { label, when: now() });

  function begin(old) { return { qty0: snap(old?.title || ''), oldRev: null }; }
  async function record(c) {
    const [o, n] = [await revInfo(c.old), await revInfo(cur())];
    return { at: now(), before: c.qty0, old: o, now: n };
  }

  // ---- the three sources of a table
  function sourceNow() {
    const c = app.cmp;
    if (c?.qty0) return { before: c.qty0, from: { name: c.old.title, date: '' }, to: { name: cur()?.title || '', date: '' }, live: true };
    const q = model.state.qchg;
    if (q) return { before: q.before, from: { name: q.old.name, date: q.old.date }, to: { name: q.now.name, date: q.now.date } };
    return null;
  }
  const dateOf = (iso) => String(iso || '').slice(0, 10);
  async function pickFile() {
    const list = await host.openFile({ types: projectTypes });
    if (!list?.length) return null;
    let json;
    try { const f = await list[0].file(); json = JSON.parse(await f.text()); } catch { status(t('open.notjson', { file: list[0].name }), 10000); return null; }
    const r = readProject(json);
    if (!r.ok) { status(r.error, 10000); return null; }
    const before = snapshotOf(baseEstimate(r.state), { label: list[0].name, when: typeof json.savedAt === 'string' ? json.savedAt : '' });
    return { before, byName: true, from: { name: r.state.name + ' (' + list[0].name + ')', date: dateOf(json.savedAt) }, to: { name: model.state.name, date: '' } };   // another file: its item ids are its own
  }

  // ---- the dialog
  const sign = (n, f) => (n > 0 ? '+' : n < 0 ? '−' : '') + f(Math.abs(n));
  const q2 = (v) => (v === null ? '' : roundTo(v, 2).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 0 }));
  function tableOf(d, hide) {
    const lines = hide ? d.lines.filter((r) => r.status !== 'same') : d.lines;
    const head = el('tr', {}, ...['item', 'unit', 'before', 'now', 'diff', 'pct', 'money'].map((k, i) => el('th', { scope: 'col', className: i > 1 ? 'is-num' : '' }, t('qc.w.' + k))));
    const body = lines.map((r) => el('tr', { className: 'is-' + r.status, dataset: { qcRow: r.key, qcStatus: r.status } },
      el('td', {}, r.items.length && r.status !== 'gone' ? el('button', { type: 'button', className: 'btn-link-cc', dataset: { key: 'row:' + JSON.stringify(r.items) } }, label(r)) : label(r), r.status === 'new' || r.status === 'gone' ? el('span', { className: 'tc-qc-tag' }, ' ' + t('qc.w.st_' + r.status)) : null),
      el('td', {}, r.unit),
      el('td', { className: 'is-num', dataset: { qcBefore: '' } }, q2(r.before)),
      el('td', { className: 'is-num', dataset: { qcNow: '' } }, q2(r.now)),
      el('td', { className: 'is-num', dataset: { qcDiff: '' } }, r.status === 'same' ? '0' : sign(r.diff, q2)),
      el('td', { className: 'is-num', dataset: { qcPct: '' } }, r.pct === null ? '' : sign(r.pct, (v) => roundTo(v, 1).toFixed(1)) + '%'),
      el('td', { className: 'is-num', dataset: { qcMoney: '' } }, r.money === null ? '' : sign(r.money, formatCents))));
    const T = d.totals;
    const foot = [
      el('tr', { className: 'tc-qc-net', dataset: { qcNet: '' } }, el('th', { scope: 'row', colSpan: 6 }, t('qc.w.netmoney')), el('td', { className: 'is-num', dataset: { qcNetMoney: '' } }, sign(T.money, formatCents))),
      ...T.byUnit.map((u) => el('tr', { className: 'tc-qc-net' }, el('th', { scope: 'row', colSpan: 4 }, t('qc.w.netunit', { unit: u.unit })), el('td', { className: 'is-num' }, sign(u.diff, q2)), el('td', { colSpan: 2 }))),
      el('tr', {}, el('td', { colSpan: 7, className: 'tc-note', dataset: { qcCounts: '' } }, t('qc.w.counts') + ': ' + t('qc.w.counts_text', T))),
    ];
    return el('table', { className: 'tc-qc-table', dataset: { qcTable: '' } }, el('thead', {}, head), el('tbody', {}, ...body), el('tfoot', {}, ...foot));
  }
  const label = (r) => (r.kind === 'component' ? t('qc.w.part', { owner: r.owner, name: r.name }) : r.kind === 'condition' ? t('qc.w.cond', { name: r.name, type: t('type.' + r.cond).toLowerCase() }) : r.name);

  function infoOf(src, d) {
    return { title: model.state.name, from: src.from, to: src.to.name ? src.to : { name: model.state.name, date: '' }, worked: dateOf(now()), words: words(), currency: currencySymbol() };
  }
  async function save(kind, src, hide) {
    const d = diff(src.before, snapshotOf(baseEstimate(model.state), { label: model.state.name, when: now() }), { hideUnchanged: hide, byName: src.byName });
    const info = infoOf(src, d), stem = safeName(t('qc.file', { name: model.state.name }));
    if (kind === 'csv') { host.download('﻿' + changesCsv(d, info), stem + '.csv', 'text/csv;charset=utf-8'); status(t('qc.saved', { file: stem + '.csv' })); }
    else if (kind === 'xlsx') { const bytes = await writeXlsx([{ name: t('qc.sheet'), rows: changesRows(d, info), cols: [44, 12, 8, 12, 12, 12, 10, 16], freeze: 0 }], { title: model.state.name }); host.download(bytes, stem + '.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); status(t('qc.saved', { file: stem + '.xlsx' })); }
    else { busy?.(t('qc.pdf.busy')); try { const bytes = await changesPdf(await PDFLib(), d, info); host.download(bytes, stem + '.pdf', 'application/pdf'); status(t('qc.saved', { file: stem + '.pdf' })); } finally { busy?.(null); } }
  }

  // FX.1123: the table is a panel beside the drawing, not a modal dialog over it: the drawing stays in reach (a line selects its marks and the
  // panel stays), and the panel can be dragged by its title. It opens at the lower right, where it covers the least.
  let panel = null;
  async function show(preset = null) {
    panel?.close();
    let src = preset || sourceNow();
    let hide = false;
    const closeX = el('button', { type: 'button', 'aria-label': t('btn.close'), dataset: { key: 'cancel' } }, el('i', { className: 'bi bi-x-lg', 'aria-hidden': 'true' }));
    const head = el('div', { className: 'tc-dialog-head dlg-head-cc tc-qc-drag' }, el('h2', { className: 'tc-h', id: 'tc-qc-h' }, t('qc.title')), closeX);
    const bodyBox = el('div', { className: 'tc-ask-body dlg-body-cc tc-qc-body' });
    const foot = el('div', { className: 'tc-dialog-foot dlg-foot-cc' });
    const dlg = el('dialog', { className: 'tc-dialog tc-qc-panel', 'aria-labelledby': 'tc-qc-h', dataset: { qcPanel: '' } }, head, bodyBox, foot);
    panel = dlg;
    const render = () => {
      const after = snapshotOf(baseEstimate(model.state), { label: model.state.name, when: now() });
      if (!src) bodyBox.replaceChildren(el('p', { className: 'tc-ask-text' }, t('qc.none')));
      else {
        const d = diff(src.before, after, { byName: src.byName });
        const holder = el('div', { className: 'tc-qc-wrap', dataset: { qcWrap: '' } }, d.lines.length ? tableOf(d, hide) : el('p', { className: 'tc-note' }, t('qc.empty')));
        const chk = el('input', { type: 'checkbox', checked: hide, dataset: { qcHide: '' } });
        chk.addEventListener('change', () => { hide = chk.checked; holder.replaceChildren(tableOf(d, hide)); });
        const meta = el('dl', { className: 'tc-qc-meta' }, el('dt', {}, t('qc.w.from')), el('dd', { dataset: { qcFrom: '' } }, [src.from.name, src.from.date].filter(Boolean).join(', ')), el('dt', {}, t('qc.w.to')), el('dd', { dataset: { qcTo: '' } }, [src.to.name || model.state.name, src.to.date].filter(Boolean).join(', ')));
        bodyBox.replaceChildren(el('div', { className: 'tc-qc' }, meta, el('label', { className: 'tc-qc-hide' }, chk, ' ' + t('qc.hide')), holder));
      }
      const buttons = [['cancel', t('btn.close'), 'btn-line'], ['file', t('qc.file.btn'), 'btn-line']];
      if (src) buttons.push(['csv', t('qc.csv'), 'btn-line'], ['xlsx', t('qc.xlsx'), 'btn-line'], ['pdf', t('qc.pdf'), 'btn-line']);
      foot.replaceChildren(...buttons.map(([key, label, cls]) => el('button', { type: 'button', className: cls + ' btn-sm-cc', dataset: { key } }, label)));
    };
    dlg.addEventListener('click', async (e) => {
      const b = e.target.closest('button[data-key]');
      if (!b) return;
      const k = b.dataset.key;
      if (k === 'cancel') { dlg.close(); return; }
      if (k === 'file') { const p = await pickFile(); if (p) { src = p; render(); } return; }
      if (k === 'csv' || k === 'xlsx' || k === 'pdf') { try { await save(k, src, hide); } catch (err) { console.error(err); status(err.message, 9000); } return; }
      if (k.startsWith('row:')) { const n = await selectMarks(JSON.parse(k.slice(4))); if (n) status(t('qc.marks', { n })); }
    });
    dlg.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); dlg.close(); } else if (e.target.matches('input, select')) e.stopPropagation(); });
    // drag by the title
    head.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button')) return;
      const r = dlg.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      const move = (m) => { dlg.style.left = Math.max(0, Math.min(window.innerWidth - 80, m.clientX - dx)) + 'px'; dlg.style.top = Math.max(0, Math.min(window.innerHeight - 40, m.clientY - dy)) + 'px'; dlg.style.right = 'auto'; dlg.style.bottom = 'auto'; };
      const up = () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); };
      document.addEventListener('pointermove', move); document.addEventListener('pointerup', up);
      e.preventDefault();
    });
    return new Promise((done) => {
      dlg.addEventListener('close', () => { dlg.remove(); if (panel === dlg) panel = null; done(); });
      root.append(dlg);
      render();
      dlg.show();   // not modal
    });
  }
  return { begin, record, show, api: { snap, diff, sourceNow } };
}
