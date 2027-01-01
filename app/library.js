/* SPDX-License-Identifier: Apache-2.0 */
/**
 * library.js — the assembly and price library (0.4 item T9): items with their rates and assemblies, imported from CSV,
 * kept in the browser and reused across takeoffs. DOM-free (tested in Node); the app stores it (localStorage
 * "takeoffcraft.library") and shows it in the Library dialog.
 *
 *   readLibraryCsv(text)          → { ok, entries, warnings, notes, noHeight: [names], missing } | { ok: false, error }   notes: rows read, with something to check
 *                                   noHeight: items that had, or whose assembly needs, a height or depth the file does not give
 *                                   missing: [{ first, what }] items with a waste or rate the file does not give (on a part of theirs too), and its columns
 *   libraryCsv(entries)           → CSV text that reads back the same (the import format, with a header)
 *   mergeEntries(lib, entries)    → { lib, added, updated }   same name and type (any case) = the same entry, replaced
 *   entryFromItem(item)           an item of a takeoff as a library entry (rates, height, assembly; no marks)
 *   itemFromEntry(entry)          fields for model.addItem / the takeoff file
 *   repricePatches(items, lib)    → [{ id, patch }] the takeoff's items that have a library entry, with its rates; its .left: [{ name, was, is }]
 *                                   the items and parts not touched, because the library has them per another unit
 *   rateUnset(entry)              true when neither the entry nor any component has a rate ("set your rate")
 *   notGiven(entry)               which of 'waste', 'mat' and 'lab' nobody gave: 0 in the entry, but not a typed 0
 *   entryMeta(e)                  an entry's pack / source / note (0.5 TK.1), validated; trade packs themselves: packs.js
 *
 * The CSV: one row per item, then a row per component of its assembly. Columns are found by their header (any order,
 * any case, English names or the app's own export headers): Item (or Name), Type, Unit, Waste %, Material per unit,
 * Labor per unit, Height (or Depth), Component, Formula, Notes. A row is a component when its Component column is
 * filled, or its Type says Component (the app's estimate CSV: the formula is then read from its Notes, and an item's height
 * or depth from its own). The estimate CSV TakeoffCraft exports reads in as a library, so the prices of one job seed the next.
 * Last, an item's CSI number and its crew (T18): Crew production per hour, Crew size, Crew wage per hour each. Labor per unit
 * then holds the rate the crew comes to, for a reader without those columns.
 * A waste or a rate the file leaves empty, or has no column for, is 0 in the entry (or component) and named in its `blank`, like
 * ['waste', 'lab']. Without that name a 0 is a 0: a typed one, and any in a library stored before the name was kept.
 */

import { t } from './i18n.js';
import { TYPES, VARS, normalItem, normalComponent, LIMITS, crewOf, crewWork, csiOk } from './model.js';
import { parse } from './formula.js';
import { UNITS_FOR, DEFAULT_UNIT, UNITS, parseRate, parsePercent, parseLength, lengthText, lengthUnitOf, formatRate, roundTo } from './units.js';
import { csvLine } from './export.js';

export const LIBRARY_MAX = 5000;
const FIGURES = ['waste', 'mat', 'lab'];

/** RFC 4180 CSV → rows of strings. Takes ',' or ';' or a tab (whichever the header line has most of); a BOM is dropped. */
export function parseCsv(text) {
  const s = String(text ?? '').replace(/^\uFEFF/, '');
  const first = s.slice(0, s.search(/\r?\n|$/));
  const counts = [',', ';', '\t'].map((d) => [d, first.split(d).length]);
  const sep = counts.sort((a, b) => b[1] - a[1])[0][0];
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"' && cell === '') q = true;
    else if (c === sep) { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const key = (s) => String(s).toLowerCase().replace(/[^a-z0-9\u00c0-\uffff]+/g, '');
/** The key of a unit: key() drops a superscript, so it is made a digit first (m² = m2, m³ = m3, and neither is m). */
const unitKey = (s) => key(String(s).replace(/[²³㎡㎥]/g, (c) => c.normalize('NFKC')));
/**
 * Header names → their fields. English names, then the app's export headers (in the language it runs in), which go before those.
 * A language may have one word for two of its headers, as Tajik has for the estimate's Item and the library's Component: that word
 * has both fields, in this order.
 */
function headerMap() {
  const m = new Map(), own = new Map();
  const add = (field, ...names) => { for (const n of names) if (n) m.set(key(n), [field]); };
  const addOwn = (field, name) => { const k = key(name), had = own.get(k) || []; if (k && !had.includes(field)) own.set(k, [...had, field]); };
  add('name', 'item', 'name', 'description', 'itemname', 'condition');
  add('type', 'type', 'kind', 'measure');
  add('unit', 'unit', 'uom', 'units');
  add('waste', 'waste', 'waste%', 'wastepercent', 'wastepct');
  add('mat', 'material', 'materialperunit', 'materialrate', 'materialunit', 'mat', 'matrate', 'materialcost', 'materialprice');
  add('lab', 'labor', 'labour', 'laborperunit', 'labourperunit', 'laborrate', 'labourrate', 'lab', 'laborcost', 'labourcost');
  add('height', 'height', 'depth', 'heightdepth', 'heightordepth', 'thickness');
  add('component', 'component', 'part', 'assemblycomponent');
  add('formula', 'formula', 'quantityformula', 'qtyformula');
  add('notes', 'notes', 'note', 'comments');
  add('csi', 'csinumber', 'csi');
  add('crewprod', 'crewproductionperhour');                       // only these: a list of one's own may name a crew in columns of its own
  add('crewsize', 'crewsize');
  add('crewwage', 'crewwageperhoureach');
  // the estimate CSV's own headers (x.head.*), so an export reads back
  for (const [k, f] of [['item', 'name'], ['type', 'type'], ['unit', 'unit'], ['waste', 'waste'], ['matu', 'mat'], ['labu', 'lab'], ['notes', 'notes']]) addOwn(f, t('x.head.' + k));
  for (const [k, f] of [['name', 'name'], ['type', 'type'], ['unit', 'unit'], ['waste', 'waste'], ['mat', 'mat'], ['lab', 'lab'], ['height', 'height'], ['component', 'component'], ['formula', 'formula'], ['csi', 'csi'], ['crewprod', 'crewprod'], ['crewsize', 'crewsize'], ['crewwage', 'crewwage']]) addOwn(f, t('lib.head.' + k));
  return new Map([...m, ...own]);
}
/** A header row → { field: column }, the first column of each. A word for both is the item, unless another column is that: a word of its own, or the same word before it. */
function columnsOf(head) {
  const hm = headerMap(), cols = {};
  const fields = head.map((h) => hm.get(key(h)) || []);
  const named = new Set(fields.filter((fs) => fs.length === 1).flat());
  fields.forEach((fs, i) => {
    const f = fs.find((x, n) => !(x in cols) && (n === fs.length - 1 || !named.has(x)));
    if (f) cols[f] = i;
  });
  // alone beside a Formula column the word is the component: such a list names its items in a word the app does not know
  if (fields[cols.name]?.includes('component') && 'formula' in cols && !('component' in cols)) delete cols.name;
  return cols;
}

/** "Linear", "LF", "area", "SF", "Count", "EA", the app's own type names … → 'linear' | 'area' | 'count' | 'component' | null */
function readType(v) {
  const k = unitKey(v);
  if (!k) return null;
  if (k === key(t('x.component')) || k === 'component' || k === 'part') return 'component';
  for (const ty of TYPES) if (k === key(t('type.' + ty)) || k === ty) return ty;
  if (['lf', 'length', 'len', 'lin', 'm', 'meter', 'metre', 'linearfeet', 'line', 'run'].includes(k)) return 'linear';
  if (['sf', 'sy', 'm2', 'm²', 'sqft', 'surface', 'squarefeet', 'floor'].includes(k)) return 'area';
  if (['ea', 'each', 'no', 'pcs', 'qty', 'number', 'cnt'].includes(k)) return 'count';
  return null;
}
/** A unit as typed → a unit id of `type` (null when it is none of its units). */
function readUnit(v, type) {
  const k = unitKey(v);
  if (!k) return null;
  for (const u of UNITS_FOR[type]) if (unitKey(u) === k || unitKey(UNITS[u].label) === k) return u;
  return type === 'area' && k === 'm' ? 'm²' : null;   // a row that says Area and m is in square meters
}
/** The unit of a row whose own does not fit its type: the type's usual one, and a metric one when the row is in m² or m³. */
const unitInstead = (v, type) => (['m2', 'm3'].includes(unitKey(v)) && { linear: 'm', area: 'm²' }[type]) || DEFAULT_UNIT[type];
// a typed quantity (TK.5+) only when the Type column says so: a bare CY or LS row is not guessed into one
const typeOfUnit = (v) => { for (const ty of TYPES) if (ty !== 'fixed' && readUnit(v, ty)) return ty; return null; };

/**
 * A row's crew → { crew } | { error }, or {} without a production (labor is then the row's own rate). A crew with a part
 * missing or unreadable is an error: filled in with a guess, it would price labor wrong.
 */
function readCrew(prodRaw, sizeRaw, wageRaw) {
  if (!prodRaw) return {};
  const num = (v) => Number(v.replace(/[,\s]/g, ''));
  const size = num(sizeRaw), wage = parseRate(wageRaw);
  const crew = crewOf({ prod: num(prodRaw), size, wage: wage.rate4 });   // puts its own value in the place of one it does not take
  if (!crew) return { error: t('crew.err.prod') };
  if (crew.size !== size) return { error: t('crew.err.size') };
  if (!wageRaw || !wage.ok) return { error: wage.error || t('rate.err.read') };
  return crew.wage === wage.rate4 ? { crew } : { error: t('rate.err.big') };
}

/** One of the estimate's notes (x.note.formula …) as a pattern: its fills are the groups. */
const notePattern = (k, ...fills) => new RegExp('^' + t(k, Object.fromEntries(fills.map((f) => [f, '\u0000']))).replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('\u0000', '(.+)') + '$');
/** Does the entry's assembly use a height or depth (H, or a linear item's wall area A)? */
const usesHeight = (e) => e.components.some((c) => parse(c.formula, VARS[e.type]).uses?.some((v) => v === 'H' || (v === 'A' && e.type === 'linear')));

/** CSV text → library entries. Rows it cannot read are skipped, each with a warning. */
export function readLibraryCsv(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) return { ok: false, error: t('lib.err.empty') };
  const cols = columnsOf(rows[0]);
  if (!('name' in cols)) return { ok: false, error: t('lib.err.head') };
  const formulaNote = [notePattern('x.note.formula', 'formula')];
  const heightNote = { linear: [notePattern('x.note.height', 'value'), /^Height (.+)$/], area: [notePattern('x.note.depth', 'value'), /^Depth (.+)$/] };   // the English words too: a language writes them until it has its own
  const secondNote = [notePattern('export.cond.note', 'type')], wallNote = [notePattern('x.note.wall', 'value', 'unit'), notePattern('x.note.wallnet', 'value', 'unit', 'gross', 'deductions')];
  const entries = [], warnings = [], notes = [], walls = new Set();
  const total = key(t('x.total')), base = key(t('export.alt.base')), altHead = key(t('export.alt.h'));
  const groups = new Set([...TYPES.map((ty) => t('type.' + ty)), t('x.sub')].map((v) => key(t('x.head.type') + v))), subtotal = key(t('lay.subtotal'));
  const cell = (r, f) => (f in cols ? String(r[cols[f]] ?? '').trim() : '');
  const noted = (r, patterns) => { for (const part of cell(r, 'notes').split(/;\s*/)) for (const p of patterns) { const m = p.exec(part.trim()); if (m) return (m[1] ?? '').trim(); } return ''; };
  let last = null, ended = false;
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], line = i + 1;
    const name = cell(r, 'name').replace(/^'/, ''), comp = cell(r, 'component').replace(/^'/, '');
    const tyRaw = cell(r, 'type');
    let ty = readType(tyRaw);
    if (!name && !comp) continue;
    if ((key(name) === total || key(name) === base) && !tyRaw) { ended = true; continue; }  // the estimate's "Job total" / "Base bid" row
    if (key(name) === altHead && !comp) break;                          // its alternates (T17) follow: not items
    // its other lines that are no items have no unit and no rates: the office layout's headings and subtotals; under the total, the bid summary and the sign-off
    if (!comp && !cell(r, 'unit') && !cell(r, 'mat') && !cell(r, 'lab') && (ended ? !tyRaw || tyRaw.endsWith('%') : !tyRaw && (groups.has(key(name)) || key(name).replace(/\d+$/, '') === subtotal))) { last = null; continue; }
    const waste = parsePercent(cell(r, 'waste').replace(/^'/, '')), mat = parseRate(cell(r, 'mat')), lab = parseRate(cell(r, 'lab'));
    const empty = FIGURES.filter((f) => cell(r, f).search(/\d/) < 0);    // a % or $ sign alone is no figure
    if (!waste.ok || !mat.ok || !lab.ok) { warnings.push(t('lib.warn.row', { line, why: (!waste.ok ? waste : !mat.ok ? mat : lab).error })); if (!comp && ty !== 'component' && !noted(r, secondNote)) last = null; continue; }   // a skipped item's parts are not the item's above it
    if (comp || ty === 'component') {
      if (!last) { warnings.push(t('lib.warn.orphan', { line })); continue; }
      const formula = cell(r, 'formula').replace(/^'/, '') || noted(r, formulaNote);
      if (!formula) { warnings.push(t('lib.warn.formula', { line })); continue; }
      if (last.components.length >= LIMITS.components) { warnings.push(t('lib.warn.comps', { line })); continue; }
      const c = normalComponent({ id: 'c' + (last.components.length + 1), name: comp || name, unit: cell(r, 'unit') || 'EA', formula, waste: waste.bp, mat: mat.rate4, lab: lab.rate4 });
      last.components.push({ ...c, ...blankOf(empty, c) });
      continue;
    }
    const { crew, error: crewError } = readCrew(cell(r, 'crewprod'), cell(r, 'crewsize'), cell(r, 'crewwage'));
    if (crewError) { warnings.push(t('lib.warn.row', { line, why: crewError })); last = null; continue; }
    if (!ty) ty = typeOfUnit(cell(r, 'unit'));
    if (!ty) { warnings.push(t('lib.warn.type', { line, type: tyRaw || '—' })); last = null; continue; }
    const unitRaw = cell(r, 'unit');
    const fits = readUnit(unitRaw || tyRaw, ty);                         // no Unit: the Type may name one (SY, m²)
    const unit = fits || unitInstead(unitRaw, ty);
    if (unitRaw && !fits) warnings.push(t('lib.warn.unit', { line, unit: unitRaw, def: UNITS[unit].label }));
    let heightFt = 0;
    const hNote = noted(r, heightNote[ty] || []), hRaw = cell(r, 'height') || (hNote.match(/['"a-z]/i) ? hNote : '');   // the estimate's note always has its unit; a person's "Height 2400" does not say which
    if (hRaw && ty !== 'count') {
      const h = parseLength(hRaw, { defaultUnit: unit === 'm' || unit === 'm²' ? 'm' : 'ft' });
      if (h.ok) heightFt = h.ft; else if (cell(r, 'height')) warnings.push(t('lib.warn.height', { line, why: h.error }));   // a note such as "Height varies" is no height
    }
    const above = last;
    if (entries.length >= LIBRARY_MAX) { warnings.push(t('lib.warn.max', { n: LIBRARY_MAX })); break; }
    last = { name: name.slice(0, LIMITS.name), type: ty, unit, heightFt, waste: waste.bp, mat: mat.rate4, lab: lab.rate4, components: [] };
    Object.assign(last, blankOf(empty, { ...last, crew }));
    entries.push(last);
    if (crew) {
      last.crew = crew;
      last.lab = crewWork(crew, 0).rate;
      if (cell(r, 'lab') && Math.abs(lab.rate4 - last.lab) > last.lab / 1e8) notes.push(t('lib.note.crew', { line, rate: formatRate(last.lab), typed: formatRate(lab.rate4) }));   // a rate above $50,000 may come back 0.0001 off
    }
    const csi = cell(r, 'csi').replace(/\s+/g, ' ').replace(/^\d$/, '0$&');   // a spreadsheet makes 9 of division 09
    if (csiOk(csi)) last.csi = csi;
    else if (csi) notes.push(t('lib.warn.row', { line, why: t('item.csi.err') }));
    if (noted(r, wallNote)) walls.add(last);
    if (noted(r, secondNote)) last = above;                             // an item's second kind: the assembly under it is the item's
  }
  if (!entries.length) return { ok: false, error: warnings[0] || t('lib.err.none') };
  const list = mergeEntries([], entries).lib;
  const noHeight = 'height' in cols ? [] : list.filter((e) => !(e.heightFt > 0) && (walls.has(e) || usesHeight(e))).map((e) => e.name);
  const missing = [];
  for (const e of list) {
    const x = [e, ...e.components].find((y) => y.blank);
    if (x) missing.push({ first: x === e ? e.name : e.name + ' · ' + x.name, what: x.blank.map((k) => t('lib.head.' + k)).join(', ') });
  }
  return { ok: true, entries: list, warnings, notes, noHeight, missing };
}

/**
 * The figures nobody gave an entry or a component of it: those its price list left empty, and a trade pack's rates until they are
 * set (a pack brings none). One that has a value since, or labor that comes from a crew, is given.
 */
export const notGiven = (x, pack = x.pack) => FIGURES.filter((k) => !x[k] && !(k === 'lab' && x.crew) && (x.blank?.includes(k) || (!!pack && k !== 'waste')));
/** { blank } for an entry or component x, from names that may be anything (storage): only figures it does not have; {} when none. */
function blankOf(names, x) {
  const blank = notGiven({ ...x, blank: Array.isArray(names) ? names : [] }, null);
  return blank.length ? { blank } : {};
}

const sameEntry = (a, b) => a.type === b.type && a.name.trim().toLowerCase() === b.name.trim().toLowerCase();
const SPELLED = [['ea', 'each', 'pc', 'piece', 'unit'], ['lf', 'ft', 'linearfeet', 'linearfoot'], ['sf', 'sqft', 'ft2', 'squarefeet', 'squarefoot'], ['sy', 'sqyd', 'yd2'], ['cy', 'cuyd', 'yd3'], ['m2', 'sqm'], ['m3', 'cum'], ['gal', 'gallon']];
/** A part's unit, which is free text, without its spelling: "pcs" is EA, "sq. ft." is SF, m2 is m² and boxes are a box, but "1.5 gal" is not "15 gal". */
const partUnit = (u) => {
  const k = u.normalize('NFKC').toLowerCase().replace(/\s|\.(?!\d)/g, '').replace(/(..)s$/, '$1').replace(/(x|ch)e$/, '$1');
  return SPELLED.find((same) => same.includes(k))?.[0] ?? k;
};

/** Add entries to a library: one with the same name and type replaces it (in its place), the others go at the end. */
export function mergeEntries(lib, entries) {
  const out = lib.slice();
  let added = 0, updated = 0;
  for (const e of entries) {
    const i = out.findIndex((x) => sameEntry(x, e));
    if (i >= 0) { out[i] = e; updated++; } else if (out.length < LIBRARY_MAX) { out.push(e); added++; }
  }
  return { lib: out, added, updated };
}

/** A takeoff item → a library entry (what is worth reusing: unit, height, waste, rates, assembly). */
export function entryFromItem(it) {
  return {
    name: it.name, type: it.type, unit: it.unit, heightFt: it.heightFt || 0, waste: it.waste, mat: it.mat, lab: it.lab,
    ...(it.crew ? { crew: { ...it.crew } } : {}),                  // T18: a crew travels with the item
    ...(it.csi ? { csi: it.csi } : {}),                            // TK.4: its CSI MasterFormat number
    components: (it.components || []).map((c, i) => ({ id: 'c' + (i + 1), name: c.name, unit: c.unit, formula: c.formula, waste: c.waste, mat: c.mat, lab: c.lab })),
  };
}
/** A library entry → item fields (the model gives it an id, a colour and component ids). */
export function itemFromEntry(e) {
  const it = normalItem({ id: 'x', name: e.name, type: e.type, unit: e.unit, heightFt: e.heightFt, waste: e.waste, mat: e.mat, lab: e.lab, crew: e.crew, csi: e.csi, components: e.components || [] });
  delete it.id;
  return it;
}

/**
 * What a library entry may carry beyond its item fields (0.5 TK.1, trade packs): `pack` {id, version, name} (the pack it was
 * installed from — Remove takes those entries out in one step), `src` (where its assembly comes from), `note` (what to check).
 * Untrusted (storage, a pack file): anything else is dropped.
 */
export function entryMeta(e) {
  const o = {};
  const p = e?.pack;
  if (p && typeof p === 'object' && typeof p.id === 'string' && PACK_ID_RE.test(p.id) && typeof p.version === 'string' && SEMVER_RE.test(p.version)) {
    o.pack = { id: p.id, version: p.version, name: clean(p.name, LIMITS.name) || p.id };
  }
  const src = clean(e?.src, 1000), note = clean(e?.note, 1000);
  if (src) o.src = src;
  if (note) o.note = note;
  return o;
}
const clean = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max) : '');
/** Pack ids are add-on ids (docs/ADDONS-SPEC.md §2); versions semver. */
export const PACK_ID_RE = /^(?!.*(?:\.\.|--))[a-z][a-z0-9.-]{0,62}[a-z0-9]$/;
export const SEMVER_RE = /^(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})\.(0|[1-9]\d{0,5})(?:-[0-9A-Za-z.]{1,20})?$/;

/** Library entries as read from storage (anything else dropped). */
export function readStored(json) {
  const list = Array.isArray(json) ? json : [];
  const out = [];
  for (const e of list.slice(0, LIBRARY_MAX)) {
    if (!e || typeof e.name !== 'string' || !TYPES.includes(e.type)) continue;
    const it = normalItem({ id: 'x', ...e, components: (Array.isArray(e.components) ? e.components : []).map((c, i) => ({ ...c, id: 'c' + (i + 1) })) });
    const entry = entryFromItem(it);
    entry.components = entry.components.map((c, i) => ({ ...c, ...blankOf(e.components[i]?.blank, c) }));
    out.push({ ...entry, ...blankOf(e.blank, entry), ...entryMeta(e) });
  }
  return out;
}

/** The library as CSV in the import format (reads back the same). A figure nobody gave is an empty cell. */
export function libraryCsv(entries) {
  const head = ['name', 'type', 'unit', 'waste', 'mat', 'lab', 'height', 'component', 'formula', 'csi', 'crewprod', 'crewsize', 'crewwage'].map((k) => t('lib.head.' + k));
  const lines = [csvLine(head)];
  const money = (r4) => roundTo(r4 / 10000, 4);
  for (const e of entries) {
    const crew = e.crew;
    const given = (x, k, value) => (notGiven(x, e.pack).includes(k) ? '' : value);
    lines.push(csvLine([e.name, t('type.' + e.type), UNITS[e.unit].label, given(e, 'waste', e.waste / 100), given(e, 'mat', money(e.mat)), given(e, 'lab', money(crew ? crewWork(crew, 0).rate : e.lab)), e.heightFt > 0 ? lengthText(e.heightFt, lengthUnitOf(e.unit) === 'm') : '', '', '', e.csi || '', ...(crew ? [crew.prod, crew.size, money(crew.wage)] : ['', '', ''])]));
    for (const c of e.components || []) lines.push(csvLine(['', t('x.component'), c.unit, given(c, 'waste', c.waste / 100), given(c, 'mat', money(c.mat)), given(c, 'lab', money(c.lab)), '', c.name, c.formula, '', '', '', '']));
  }
  return lines.join('\r\n') + '\r\n';
}

export const rateUnset = (e) => !e.mat && !e.lab && !e.crew && (e.components || []).every((c) => !c.mat && !c.lab);

/**
 * New prices for the takeoff's items that the library has (same name and type): waste and rates, and the same for each
 * assembly component of the same name. Height, unit and formulas stay as they are. → [{ id, patch }] (changed ones only)
 * A rate that is not set never replaces one in the takeoff: an entry without any rate gives nothing, and a trade pack's entry
 * gives only the rates it has been given since (a pack brings no prices; its waste, and a crew if it has one, are starting
 * figures). In any other entry a 0 beside a rate is a price, unless its price list left that figure empty: an assembly may be
 * priced through its components alone.
 * A rate per one unit never goes on a quantity in another: such an item or component is left as it is, as Price memory leaves it, and
 * named in `left`. An item's components stay with it: one says EA until someone changes that, also where its formula gives the item's SF or m².
 */
export function repricePatches(items, lib) {
  const out = [], left = [];
  for (const it of items) {
    const e = lib.find((x) => sameEntry(x, it));
    if (!e || rateUnset(e)) continue;
    if (e.unit !== it.unit) { left.push({ name: it.name, was: UNITS[e.unit].label, is: UNITS[it.unit].label }); continue; }
    const news = (from, to) => {                                   // what `from` (the entry or a component of it) changes in `to`
      const none = notGiven(from);
      const keys = e.pack ? ['mat', 'lab'].filter((k) => from[k]) : FIGURES.filter((k) => !none.includes(k));
      return Object.fromEntries(keys.filter((k) => from[k] !== to[k]).map((k) => [k, from[k]]));
    };
    const patch = news(e, it);
    if (e.crew && !e.pack && JSON.stringify(e.crew) !== JSON.stringify(it.crew)) patch.crew = { ...e.crew };
    let compChanged = false;
    const components = it.components.map((c) => {
      const named = (e.components || []).filter((x) => x.name.trim().toLowerCase() === c.name.trim().toLowerCase());
      const ec = named.find((x) => partUnit(x.unit) === partUnit(c.unit)) || named[0];
      const change = ec ? news(ec, c) : {}, changes = Object.keys(change).length > 0;
      if (ec && partUnit(ec.unit) !== partUnit(c.unit)) {
        if (changes || ec.mat || ec.lab) left.push({ name: it.name + ' · ' + c.name, was: ec.unit, is: c.unit });
        return c;
      }
      if (!changes) return c;
      compChanged = true;
      return { ...c, ...change };
    });
    if (compChanged) patch.components = components;
    if (Object.keys(patch).length) out.push({ id: it.id, patch });
  }
  out.left = left;
  return out;
}
