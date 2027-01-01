/* SPDX-License-Identifier: Apache-2.0 */
/**
 * qchanges.js — Quantity changes (MW.354): what each item of the estimate measured before and after a revision, with the difference in its unit, in percent and in money.
 * DOM-free; bin/test-takeoffcraft-qchanges-1209.mjs drives it. The panel is qchanges-ui.js.
 *
 *   snapshotOf(est, { label, when }) → { label, when, total, lines: [{ key, name, unit, qty, total, rated, kind, item }] }
 *       est = baseEstimate(state) (model.js): one line per estimate row that has a quantity (a formula error has none). Quantities are kept to 6 decimals, money in whole cents.
 *       `rated`: the line has a price: a rate, a crew, or an amount of its own, as a chosen bid has.
 *   diff(before, after, { hideUnchanged, byName }) → { lines, shown, totals: { money, moneyBefore, moneyAfter, added, gone, changed, same, byUnit: [{ unit, diff }] }, before, after }
 *       one takeoff before and after a revision: a line is matched by its key (item id, kind, part; a chosen bid by its package) while its unit is the same, and what is left by name and unit;
 *       `byName` (two takeoff files, whose ids say nothing about each other): by name and unit only. Lines that share a name and unit are then added together: nothing says which is which.
 *       A row's `items` are the ids of the items it stands for. A line only on one side is `new` or `gone`;
 *       `same` means the quantity and the money are both unchanged (to 6 decimals / the cent); money is null for a line with no price on either side.
 *   cleanQchg(raw) → the record kept in the project file { at, before, old, now } | null (untrusted)
 *   changesCsv(d, info), changesRows(d, info) (worksheet rows for xlsx.js), changesPdf(PDFLib, d, info) → bytes
 *   info = { title, from: { name, date }, to: { name, date }, words }  (words = the panel's language strings by key)
 */
import { roundTo, formatCents } from './units.js';

const fin = (v) => typeof v === 'number' && Number.isFinite(v);
const q6 = (v) => Math.round(v * 1e6) / 1e6;
export const MAX_LINES = 8000;
const EPS = 5e-7;

/** A line with a price. A chosen bid is an amount with no rate (level.js); quantities kept by 0.17 and before say `rated: false` for it, so the line itself is asked too. */
const hasPrice = (l) => l.rated || l.kind === 'subcontract' || l.total !== 0;
/** 0.17 and before gave every chosen bid this key: it does not say which package the bid is for. */
const noPackage = (l) => l.key === 'subcontract::' && !l.rated;

export function snapshotOf(est, { label = '', when = new Date().toISOString() } = {}) {
  const lines = [];
  let owner = '';
  for (const r of est.rows) {
    if (r.kind === 'item') owner = r.name;
    if (r.error || !fin(r.qty)) continue;
    const has = (r.mat || 0) !== 0 || (r.lab || 0) !== 0 || !!r.crew, total = Math.round(fin(r.total) ? r.total : 0);
    lines.push({
      key: r.kind + ':' + (r.itemId || r.pkg || '') + ':' + (r.compId || r.cond || ''), name: r.name, unit: String(r.unit || ''), qty: q6(r.qty), total, rated: hasPrice({ rated: has, kind: r.kind, total }),
      kind: r.kind, item: r.itemId || '', ...(r.kind === 'component' ? { owner } : {}), ...(r.kind === 'condition' ? { cond: r.cond || '' } : {}),
    });
    if (lines.length >= MAX_LINES) break;
  }
  return { label, when, total: Math.round(est.total || 0), lines };
}

const norm = (s) => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
/** Lines not matched yet, by name and unit; a part or a second condition also by the name and unit of its item. → Map(name → [line]) */
function named(lines, used) {
  const unitOf = new Map(lines.filter((l) => l.kind === 'item').map((l) => [l.item, l.unit]));
  const out = new Map();
  for (const l of lines) {
    if (used.has(l)) continue;
    const k = [l.kind, l.name, l.unit, l.cond || '', l.owner || '', l.kind === 'item' ? '' : unitOf.get(l.item) || ''].map(norm).join('\n');
    (out.get(k) || out.set(k, []).get(k)).push(l);
  }
  return out;
}
/** Several lines as one: their quantities and money added. */
const added = (list) => (list.length === 1 ? list[0] : { ...list[0], qty: q6(list.reduce((n, l) => n + l.qty, 0)), total: list.reduce((n, l) => n + l.total, 0), rated: list.some((l) => l.rated), items: [...new Set(list.map((l) => l.item).filter(Boolean))] });

export function diff(before, after, { hideUnchanged = false, byName = false } = {}) {
  const used = new Set();
  const out = [];
  const pairs = [];   // [before | null, after | null, place in the table]
  if (!byName) {
    const byKey = new Map(before.lines.filter((l) => !noPackage(l)).map((l) => [l.key, l]));
    after.lines.forEach((a, i) => { const b = byKey.get(a.key); if (b && !used.has(b) && norm(b.unit) === norm(a.unit)) { used.add(b).add(a); pairs.push([b, a, i]); } });
  }
  const was = named(before.lines, used), now = named(after.lines, used);
  const place = new Map([...after.lines, ...before.lines].map((l, i) => [l, i]));   // the open takeoff's order, then what is gone
  for (const k of new Set([...now.keys(), ...was.keys()])) {
    const b = was.get(k), a = now.get(k);
    if (byName || (a && b)) pairs.push([b ? added(b) : null, a ? added(a) : null, place.get((a || b)[0])]);
    else for (const l of a || b) pairs.push([b ? l : null, a ? l : null, place.get(l)]);
  }
  const make = (b, a) => {
    const qb = b ? b.qty : null, qa = a ? a.qty : null, d = (qa || 0) - (qb || 0);
    const rated = !!((b && hasPrice(b)) || (a && hasPrice(a)));
    const money = rated ? (a ? a.total : 0) - (b ? b.total : 0) : null;
    const same = !!(a && b) && Math.abs(d) <= EPS && (money === null || money === 0);
    const status = !b ? 'new' : !a ? 'gone' : same ? 'same' : 'changed';
    const ref = a || b;
    return { key: ref.key, name: ref.name, owner: ref.owner || '', kind: ref.kind, cond: ref.cond || '', item: ref.item, items: ref.items || (ref.item ? [ref.item] : []), unit: ref.unit, before: qb, now: qa, diff: Math.abs(d) <= EPS ? 0 : d, pct: qb > 0 && Math.abs(d) > EPS ? (d / qb) * 100 : (qb > 0 ? 0 : null), money, status };
  };
  const rows = pairs.sort((x, y) => x[2] - y[2]).map(([b, a]) => make(b, a));
  const totals = { money: 0, moneyBefore: before.total, moneyAfter: after.total, added: 0, gone: 0, changed: 0, same: 0, byUnit: [] };
  const units = new Map();
  for (const r of rows) {
    totals[r.status === 'new' ? 'added' : r.status === 'gone' ? 'gone' : r.status]++;
    if (r.money !== null) totals.money += r.money;
    if (r.kind === 'item' || r.kind === 'condition') units.set(r.unit, (units.get(r.unit) || 0) + r.diff);
  }
  totals.byUnit = [...units].filter(([, v]) => Math.abs(v) > EPS).map(([unit, v]) => ({ unit, diff: v }));
  out.push(...rows);
  return { lines: out, shown: hideUnchanged ? out.filter((r) => r.status !== 'same') : out, totals, before: { label: before.label, when: before.when }, after: { label: after.label, when: after.when } };
}

// ---------------------------------------------------------------------------------------------------------------- the file
const s = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f]/g, ' ').slice(0, n) : '');
function cleanLine(l) {
  if (!l || typeof l !== 'object' || !fin(l.qty) || Math.abs(l.qty) > 1e15 || !fin(l.total) || Math.abs(l.total) > 1e15) return null;
  const kind = ['item', 'condition', 'component', 'subcontract'].includes(l.kind) ? l.kind : 'item';
  return { key: s(l.key, 120), name: s(l.name, 200), unit: s(l.unit, 20), qty: q6(l.qty), total: Math.round(l.total), rated: l.rated === true, kind, item: s(l.item, 40), ...(l.owner ? { owner: s(l.owner, 200) } : {}), ...(l.cond ? { cond: s(l.cond, 20) } : {}) };
}
const cleanRev = (r) => (r && typeof r === 'object' ? { name: s(r.name, 200), file: s(r.file, 255), date: s(r.date, 40) } : { name: '', file: '', date: '' });
/** The record the project file keeps after a takeoff is moved onto a revised sheet; null when it is not a good one. */
export function cleanQchg(raw) {
  if (!raw || typeof raw !== 'object' || !raw.before || !Array.isArray(raw.before.lines)) return null;
  const lines = raw.before.lines.slice(0, MAX_LINES).map(cleanLine).filter(Boolean);
  if (!lines.length) return null;
  return { at: s(raw.at, 40), before: { label: s(raw.before.label, 200), when: s(raw.before.when, 40), total: fin(raw.before.total) ? Math.round(raw.before.total) : 0, lines }, old: cleanRev(raw.old), now: cleanRev(raw.now) };
}

// ---------------------------------------------------------------------------------------------------------------- the table in files
// i18n-ignore: English fallback words; the panel passes its translated words (qchanges-ui.js, qc.w.*)
const W0 = { title: 'Quantity changes', from: 'From', to: 'To', item: 'Item', status: 'Status', unit: 'Unit', before: 'Before', now: 'Now', diff: 'Difference', pct: 'Percent', money: 'Money difference', st_new: 'New', st_gone: 'Gone', st_changed: 'Changed', st_same: 'Unchanged', net: 'Net change', netmoney: 'Net change in money', netunit: 'Net change in {unit}', counts: 'Items', counts_text: '{added} new, {gone} gone, {changed} changed, {same} unchanged', worked: 'Worked out', totalbefore: 'Estimate total before', totalafter: 'Estimate total now', part: '{owner}: {name}', cond: '{name} ({type})' };
const wd = (info) => ({ ...W0, ...(info.words || {}) });
const fill = (text, o) => String(text).replace(/\{(\w+)\}/g, (_, k) => (o[k] !== undefined ? o[k] : ''));
const lineName = (r, W) => (r.kind === 'component' ? fill(W.part, { owner: r.owner, name: r.name }) : r.name);
const num2 = (v) => (v === null || v === undefined ? '' : roundTo(v, 2));
const revText = (r, W) => [r.name, r.date].filter(Boolean).join(', ');
const csvCell = (v) => { let x = v === null || v === undefined ? '' : String(v); if (/^[=+\-@\t\r]/.test(x) && !/^-?\d+([.,]\d+)?([eE][+-]?\d+)?$/.test(x)) x = "'" + x; return /[",\r\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
const dollarsNum = (c) => (c === null || c === undefined ? '' : (c / 100).toFixed(2));

function table(d, info) {
  const W = wd(info);
  const head = [W.item, W.status, W.unit, W.before, W.now, W.diff, W.pct, W.money + (info.currency ? ' (' + info.currency.trim() + ')' : '')];
  const body = d.shown.map((r) => [lineName(r, W), W['st_' + r.status], r.unit, num2(r.before), num2(r.now), num2(r.diff), r.pct === null ? '' : roundTo(r.pct, 1), dollarsNum(r.money)]);
  const foot = [];
  foot.push([W.netmoney, '', '', '', '', '', '', dollarsNum(d.totals.money)]);
  for (const u of d.totals.byUnit) foot.push([fill(W.netunit, { unit: u.unit }), '', u.unit, '', '', num2(u.diff), '', '']);
  foot.push([W.counts, fill(W.counts_text, d.totals), '', '', '', '', '', '']);
  foot.push([W.totalbefore, '', '', '', '', '', '', dollarsNum(d.totals.moneyBefore)], [W.totalafter, '', '', '', '', '', '', dollarsNum(d.totals.moneyAfter)]);
  const top = [[W.title, info.title || ''], [W.from, revText(info.from, W)], [W.to, revText(info.to, W)], info.worked ? [W.worked, info.worked] : null].filter(Boolean);
  return { W, head, body, foot, top };
}

export function changesCsv(d, info) {
  const T = table(d, info);
  const lines = [...T.top.map((r) => r.map(csvCell).join(',')), '', T.head.map(csvCell).join(','), ...T.body.map((r) => r.map(csvCell).join(',')), ...T.foot.map((r) => r.map(csvCell).join(','))];
  return lines.join('\r\n') + '\r\n';
}
/** Worksheet rows for xlsx.js (cells: null | text | number | { v, s }). */
export function changesRows(d, info) {
  const T = table(d, info);
  const rows = T.top.map(([a, b]) => [{ v: a, s: 'bold' }, b]);
  rows.push([], T.head.map((h) => ({ v: h, s: 'head' })));
  d.shown.forEach((r, i) => { const x = T.body[i]; rows.push([x[0], x[1], x[2], x[3] === '' ? null : { v: x[3], s: 'qty' }, x[4] === '' ? null : { v: x[4], s: 'qty' }, x[5] === '' ? null : { v: x[5], s: 'qty' }, x[6] === '' ? null : x[6], r.money === null ? null : { v: r.money / 100, s: 'money' }]); });
  rows.push([]);
  for (const f of T.foot) rows.push([{ v: f[0], s: 'bold' }, f[1] || null, f[2] || null, null, null, f[5] === '' ? null : { v: Number(f[5]), s: 'qty' }, null, f[7] === '' ? null : { v: Number(f[7]), s: 'boldMoney' }]);
  return rows;
}

const winAnsi = (x) => String(x).replace(/[^\x20-\x7E\xA0-\xFF€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ\n]/g, '?');
/** The table as a PDF (Letter, landscape), to send as the backing of a variation: a head with the two revisions, the table over as many pages as it needs, the net change at the foot. */
export async function changesPdf(PDFLib, d, info) {
  const { PDFDocument, StandardFonts, rgb } = PDFLib;
  const T = table(d, info), W = T.W;
  const doc = await PDFDocument.create();
  doc.setTitle(winAnsi(W.title + (info.title ? ': ' + info.title : ''))); doc.setCreator('TakeoffCraft'); doc.setProducer('TakeoffCraft (pdf-lib)');
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const PW = 792, PH = 612, M = 40, ink = rgb(0.1, 0.1, 0.12), grey = rgb(0.4, 0.4, 0.44), rule = rgb(0.75, 0.75, 0.78);
  const cols = [{ x: M, w: 250, a: 'l' }, { x: M + 255, w: 56, a: 'l' }, { x: M + 315, w: 38, a: 'l' }, { x: M + 360, w: 70, a: 'r' }, { x: M + 435, w: 70, a: 'r' }, { x: M + 510, w: 70, a: 'r' }, { x: M + 585, w: 50, a: 'r' }, { x: M + 640, w: 72, a: 'r' }];
  let page = doc.addPage([PW, PH]), y = PH - M, no = 1;
  const cut = (txt, f, size, w) => { let x = winAnsi(txt); if (f.widthOfTextAtSize(x, size) <= w) return x; while (x.length > 1 && f.widthOfTextAtSize(x + '…', size) > w) x = x.slice(0, -1); return x + '…'; };
  const cell = (txt, c, size = 8.5, f = font, color = ink) => { const x = cut(String(txt), f, size, c.w); const w = f.widthOfTextAtSize(x, size); page.drawText(x, { x: c.a === 'r' ? c.x + c.w - w : c.x, y, size, font: f, color }); };
  const foot = () => page.drawText(winAnsi(fill(W.page || 'Page {n}' /* i18n-ignore: fallback, the panel passes qc.w.page */, { n: no })), { x: PW - M - 40, y: M - 22, size: 8, font, color: grey });
  const need = (h) => { if (y - h < M + 10) { foot(); page = doc.addPage([PW, PH]); no++; y = PH - M; headRow(); } };
  const headRow = () => { T.head.forEach((h, i) => cell(h, cols[i], 8.5, bold, grey)); page.drawLine({ start: { x: M, y: y - 4 }, end: { x: PW - M, y: y - 4 }, thickness: 0.6, color: rule }); y -= 15; };
  page.drawText(winAnsi(W.title), { x: M, y, size: 20, font: bold, color: ink }); y -= 24;
  for (const [k, v] of T.top.slice(1)) { page.drawText(winAnsi(k), { x: M, y, size: 9.5, font: bold, color: grey }); page.drawText(cut(v, font, 9.5, PW - 2 * M - 60), { x: M + 60, y, size: 9.5, font, color: ink }); y -= 13; }
  if (info.title) { page.drawText(winAnsi(info.title), { x: M, y, size: 9.5, font, color: grey }); y -= 13; }
  y -= 8; headRow();
  d.shown.forEach((r, i) => { need(13); const x = T.body[i]; x.forEach((v, k) => cell(v, cols[k], 8.5, font, k === 1 && r.status !== 'same' ? ink : ink)); y -= 12.5; });
  y -= 4; need(40); page.drawLine({ start: { x: M, y: y + 8 }, end: { x: PW - M, y: y + 8 }, thickness: 0.8, color: ink });
  for (const f of T.foot) { need(14); cell(f[0], cols[0], 9, bold); if (f[1]) cell(f[1], { x: cols[1].x, w: 260, a: 'l' }, 9); if (f[5] !== '') cell(f[5], cols[5], 9, bold); if (f[7] !== '') cell(f[7], cols[7], 9, bold); y -= 13; }
  foot();
  return doc.save();
}

export { formatCents };
