/* SPDX-License-Identifier: Apache-2.0 */
/* i18n-ignore-file — data names (keys of a quantities file); words for a person are in the page (tagqty-ui.js) */
/**
 * tagqty.js — a tag schedule from the building model as quantities in the takeoff (0.8 SU.915, TakeoffCraft's side; session takeoff_PART_3). DOM-free (tested in Node).
 *
 * BimCraft's tag schedule (tags.js: columns of any field, tags included, grouped by one) leaves as a CSV. This reads such a CSV (or any CSV with a header row), lets
 * the person pick which column names the line and which holds the number, and turns each distinct name into a typed quantity (fixedqty.js's `cadcraft-quantities`
 * file, so it joins the takeoff exactly as CivilCraft's cut and fill do: updated in place when the same schedule comes again, rates and assemblies kept).
 * A file is untrusted: a cell is text or a number, nothing in it is followed.
 *
 *   readSchedule(text)                          → { ok, head, rows, over: rows past MAX_ROWS, not read } | { ok: false, error }
 *   guess(sched, before)                        → { nameCol, qtyCol | null, unit, mult }; before: as the versions that did not keep the choice guessed
 *   used(state, sched)                          → [{ project, pick: as guess() gives it }]: what the takeoff's schedules came in with, where this one has those columns too
 *   amounts(sched, pick)                        → the names of the other columns that read like a quantity
 *   build(sched, { nameCol, qtyCol, unit, mult, project, label }) → { ok, file (a quantities file), groups, skipped, dropped: groups past the limit, droppedRows } | { ok: false, error }
 *
 * Two cells are the same tag when they differ only in capitals, in the number of spaces or in characters nobody sees; anything else (a sign, a dot, an accent, any
 * script) is another tag. A tag's key in the takeoff comes from the tag alone, so it is the same whatever else the schedule holds.
 */
import { parseCsv } from './library.js';
import { QTY_FORMAT, QTY_VERSION, QTY_MAX_ITEMS } from './fixedqty.js';
import { UNITS_FOR } from './units.js';

export const clean = (s, n = 200) => String(s ?? '').replace(/[\u0000-\u001f\u007f-\u009f‪-‮⁦-⁩]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
export const MAX_ROWS = 100000;
const APP = 'Tag schedule';

/** "1,234.5" · "12.5 m²" · "-3" → a number; anything else null. */
export function parseNum(v) {
  const m = /^\s*([-+]?\d[\d,]*(?:\.\d+)?|[-+]?\.\d+)\s*[a-zA-Zµ²³/%°"' ]*$/.exec(String(v ?? ''));
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ''));
  return Number.isFinite(n) ? n : null;
}
export function readSchedule(text) {
  const all = parseCsv(text);
  if (all.length < 2) return { ok: false, error: 'empty' };
  const head = all[0].map((h) => clean(h, 80));
  if (head.filter(Boolean).length < 1) return { ok: false, error: 'header' };
  return { ok: true, over: Math.max(0, all.length - 1 - MAX_ROWS), head, rows: all.slice(1, MAX_ROWS + 1).map((r) => head.map((_, i) => String(r[i] ?? ''))) };
}
const numericShare = (sched, c) => { let n = 0, k = 0; for (const r of sched.rows.slice(0, 500)) if (r[c].trim()) { k++; if (parseNum(r[c]) !== null) n++; } return k ? n / k : 0; };
const NAMES = /(^|[^a-z])(tag|mark|type|group|assembly|class|name)([^a-z]|$)/;
/** A column name that says how much there is, "Area" and not "Area type". A width or a height says how large one thing is: often there to read, not to add up. */
const AMOUNT = /(area|length|volume|perimeter|qty|quantity|(?<!ac|dis)count)s?(?![a-z]|[^a-z]+(tag|mark|type|group|assembly|class|name)([^a-z]|$))|quantities|(^|[^a-z])m[23²³]/;
/**
 * A first choice the person can change: a column that says tag / mark / type names the line; a mostly numeric column with area, length, volume or qty in its header is the number.
 * An unreadable cell or two must not turn the quantities into a count of the rows, or the column they are in into the name: where the header says how much there is, half
 * of the cells is enough (build() leaves the others out and counts them), and with fewer it still does not name the line while another column can.
 * A column named only "Area" can hold places ("101", "Lobby"): with cells that are no numbers it gives way to a full count column, and when most of its cells are none it is no amount.
 * With every column numbers the first names the line, a length or an area too when there is a full count column (a list of sizes); a count never does.
 */
export function guess(sched, before = false) {
  const h = sched.head.map((x) => x.toLowerCase()), share = h.map((_, c) => numericShare(sched, c));
  const says = h.map((x) => !before && AMOUNT.test(x)), count = h.map((x, c) => says[c] && /qty|quantit|count/.test(x)), full = count.some((is, c) => is && share[c] >= 0.9);
  const amount = says.map((is, c) => is && !(/^areas?$/.test(h[c]) && share[c] < (full ? 0.9 : 0.5)));
  const isNum = share.map((n, c) => n >= (amount[c] ? 0.5 : 0.9));
  let nameCol = h.findIndex((x, c) => NAMES.test(x) && !isNum[c]);
  if (nameCol < 0) nameCol = isNum.findIndex((n, c) => !n && !(amount[c] && share[c]));
  if (nameCol < 0) nameCol = Math.max(0, (full ? count : amount).indexOf(false));
  const qtyCol = h.findIndex((x, c) => c !== nameCol && isNum[c] && /(area|length|volume|qty|quantity|count|width|height|perimeter|m2|m²|m3|m³)/.test(x));
  const q = qtyCol >= 0 ? h[qtyCol] : '';
  const unit = /volume|m3|m³|cy/.test(q) ? 'm³' : /area|m2|m²/.test(q) ? 'm²' : /length|width|height|perimeter|\bmm\b|\bm\b/.test(q) ? 'm' : 'EA';
  return { nameCol, qtyCol: qtyCol >= 0 ? qtyCol : null, unit, mult: /\bmm\b/.test(q) || /(length|width|height)/.test(q) && unit === 'm' ? 0.001 : 1 };
}
/** The other columns that read like a quantity: said where the rows are counted instead. */
export const amounts = (sched, { nameCol }) => sched.head.filter((x, c) => c !== nameCol && AMOUNT.test(x.toLowerCase()));
/** The only column with this name, or -1. */
const colOf = (sched, name) => { const c = sched.head.indexOf(name); return name && c === sched.head.lastIndexOf(name) ? c : -1; };
/** The columns, unit and multiplier each schedule in the takeoff last came in with (kept in its quantities' origin), newest first. One whose columns this file lacks is left out.
 *  Rows that were counted for want of numbers (not `rows`: a column was offered and turned down) are no choice: once a column with an amount has them, that is offered. */
export function used(state, sched) {
  const last = new Map(), first = guess(sched);
  for (const { origin: o } of state.items) if (o?.app === APP && o.cols && !(last.get(o.project)?.at >= o.at)) last.set(o.project, o);
  return [...last.values()].sort((a, b) => (a.at < b.at ? 1 : -1)).map(({ project, cols }) => {
    const pick = { nameCol: colOf(sched, cols.name), qtyCol: cols.qty === undefined ? null : colOf(sched, cols.qty), unit: cols.unit, mult: cols.mult };
    const filled = cols.qty === undefined && !cols.rows && amounts(sched, pick).includes(sched.head[first.qtyCol]);
    return { project, pick: filled ? { ...first, nameCol: pick.nameCol } : pick };
  }).filter((u) => u.pick.nameCol >= 0 && u.pick.qtyCol !== -1);
}
const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'none';
const UNSEEN = /[\u00ad\u061c\u200b\u200e\u200f\u2060\ufeff]/g;   // soft hyphen, direction marks, zero-width spaces
/** What two cells of the same tag have in common. A row with no tag is on a line of its own, "—". A character nobody sees stays in the tag where the earlier key
 *  read a break ("W<it>1" was w-1, "W1" was w1): a takeoff has an item for each, and one tag for both would leave the other item behind with its old quantity. */
const tagOf = (cell) => {
  const all = String(cell ?? ''), seen = all.replace(UNSEEN, '');
  return clean(seen === all || slug(seen) === slug(all) ? seen : all, Infinity).normalize('NFC').toLowerCase() || '—';
};
/** FNV-1a, 64 bit, of the text's UTF-8 bytes. */
const fnv = (s) => { let h = 0xcbf29ce484222325n; for (const b of new TextEncoder().encode(s)) h = BigInt.asUintN(64, (h ^ BigInt(b)) * 0x100000001b3n); return h.toString(36); };
/** A tag's key: readable, and with a fingerprint when the readable part is not the whole tag. Takeoffs keep it: a change here would add every quantity again. */
const keyOf = (tag) => { const s = slug(tag); return 'tag:' + s + (s === tag ? '' : '.' + fnv(tag)); };
export function build(sched, { nameCol = 0, qtyCol = null, unit = 'EA', mult = 1, project = 'Tag schedule', label = '' } = {}) {
  if (!sched?.ok && !sched?.rows) return { ok: false, error: 'empty' };
  if (!UNITS_FOR.fixed.includes(unit)) return { ok: false, error: 'unit' };
  if (!(Number.isFinite(mult) && mult > 0 && mult < 1e9)) return { ok: false, error: 'mult' };
  if (!(nameCol >= 0 && nameCol < sched.head.length) || (qtyCol !== null && !(qtyCol >= 0 && qtyCol < sched.head.length))) return { ok: false, error: 'column' };
  const groups = new Map();
  let skipped = 0;
  for (const r of sched.rows) {
    const name = clean(r[nameCol], 120);
    let q = 1;
    if (qtyCol !== null) { q = parseNum(r[qtyCol]); if (q === null || q < 0) { if (r[qtyCol].trim()) skipped++; continue; } q *= mult; }
    const k = tagOf(r[nameCol]);
    const g = groups.get(k) || { tag: k, name: k === '—' ? k : name, was: 'tags:' + slug(name), qty: 0, n: 0 };   // was: the key takeoffs were saved with before, which different tags could share
    g.qty += q; g.n++;
    groups.set(k, g);
  }
  if (!groups.size) return { ok: false, error: 'none' };
  const all = [...groups.values()].sort((a, b) => b.qty - a.qty), list = all.slice(0, QTY_MAX_ITEMS), over = all.slice(QTY_MAX_ITEMS);
  const cols = [nameCol, ...(qtyCol === null ? [] : [qtyCol])].map((c) => sched.head[c]), known = cols.every((c) => colOf(sched, c) >= 0);   // by name: a newer file may have its columns in another order
  const rounded = (v) => Math.round(v * 1e6) / 1e6;
  return { ok: true, skipped, groups: list.length, dropped: over.length, droppedRows: over.reduce((n, g) => n + g.n, 0),
    file: { format: QTY_FORMAT, version: QTY_VERSION, app: APP, project: clean(project), made: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      ...(known ? { cols: { name: cols[0], ...(cols.length > 1 ? { qty: cols[1] } : guess(sched).qtyCol === null ? {} : { rows: true }), unit, mult } } : {}),
      items: list.map((g) => ({ key: keyOf(g.tag), was: g.was, name: (label ? label + ': ' : '') + g.name, unit, qty: rounded(g.qty), note: g.n + (g.n === 1 ? ' row' : ' rows') })) } };   // i18n-ignore: a note kept with the quantity
}
