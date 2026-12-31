/* SPDX-License-Identifier: Apache-2.0 */
/**
 * model.js — the takeoff project: items (+ assembly components), marks, sheet scales, undo,
 * quantities and the priced estimate. DOM-free (tested in Node).
 *
 * State (plain data; what the .takeoff.json file holds):
 *   files   [{ hash (sha-256 hex), name, size, pages }]            the PDFs it was taken off
 *   sheets  { "<hash>:<page index>": { scale: {method (preset | calibrated | drawing: read from a CAD drawing), ftPerUnit, preset, label, cal} | null, level?: feet (T4: its floor's
 *           elevation, to stack sheets in 3D) } }
 *   items   [{ id, name, type: linear|area|count, color, unit, heightFt, waste (bp), mat, lab (1/10000 $),
 *              components: [{ id, name, unit, formula, waste, mat, lab }],
 *              backout (area items: its marks are back-outs, T14), backoutOf [area item ids it deducts from],
 *              pitch (rise per 12: area items' surface, linear items' rakes and hips — T15), slope (linear: 'rake' | 'hip'),
 *              csi (a CSI MasterFormat number, "09 21 16": groups the estimate by division — 0.5 TK.4),
 *              type 'fixed' only (0.6 TK.5+): qty (typed, in its unit), area (a bid area id), origin { app, project, key, at }
 *              (where an imported quantity came from: a later import of the same key updates it instead of adding another),
 *              3D only (T5): thickFt (linear: wall thickness), baseFt (linear, area: height above the floor), headFt (linear: an
 *              opening's head — a deducted segment keeps the wall above it) }]
 *   marks   [{ id, item, sheet, kind, pts: [{x,y}], holes: [[{x,y}]], …extras }]   PDF user space
 *           extras (optional, MARK_EXTRAS; validated by readProject, carried by files and the clipboard):
 *             deducts  [segment index]   linear: segments drawn but not counted (a door in a wall run) — T2
 *             opens    [[width, height]]  linear, feet: the door and window openings in this wall run (0.10 BK.11). Each is deducted
 *                                         once from the wall area (run × the item's height) by the shared rule, quantities/rules.js
 *                                         'wall.side'. BimCraft's takeoff hands them over; the run's length is not changed
 *             area     bid area id        the building / floor / phase the mark belongs to — T12
 *             flag     'rev'              the drawing changed under it when it moved to a revised sheet: check it — T13
 *             pitch    rise per 12        this mark's own pitch (instead of its item's) — T15
 *             slopes   [{ k, p } | null]  linear: per segment, 'flat' | 'rake' | 'hip' and its own pitch — T15
 *             group    typical group id   taken off once, counted `repeat` times — T16
 *             z        feet               count: a spot elevation, handed to CivilCraft as a point file — 0.5 TK.5
 *   areas   [{ id, name, alt? }]   bid areas, in order (T12); a mark without `area` is in no bid area. `alt` (T17):
 *           'add' — an add alternate, left out of the base bid; 'deduct' — in the base bid, offered as a deduction
 *   groups  [{ id, name, repeat }]   typical groups (T16): a unit taken off once and counted `repeat` times
 *   notes   [{ id, sheet, kind: 'note' | 'cloud' | 'highlight', pts, text, status: 'open' | 'answered' | 'closed' }]   markups
 *           (T22): a note pins a point, a cloud or a highlight spans two corners; never counted, drawn in the marked PDF
 *   bids    [{ id, pkg, bidder, amount (cents), excl: [item ids], note }]   subcontractor bids by package, for leveling (0.6 LC.13, level.js)
 *   bidreqs [{ uuid, pkg, title, at, due, opens, n }]   packages sent to the website for bids (0.7 LC.13 B4, level.js)
 *   awards  [{ pkg, bid }]   the bid chosen for a package: in the base bid it is the package's price (0.7 LC.13 B3, level.js applyAwards)
 *   bid     { burden (labor burden, TK.4), tax, overhead, profit, bond (basis points), pct4? (bid.js), to, project, by, incl, excl, terms, items }   the bid summary and
 *           proposal (T19, bid.js)
 *
 * Every edit goes through `change(label, fn)` — one undo step. Quantities are always computed
 * from the marks and the sheet scales, never stored, so a changed scale re-measures everything.
 */

import { cleanAddonData } from './addons.js';
import { segmentLengths, areaWithHoles, isConvex, overlapArea, bounds } from './geom.js';
import { normalBid, patchBid, bidUsed } from './bid.js';
import { cleanBids, cleanAwards, applyAwards, cleanRequests } from './level.js';
import { UNITS, UNITS_FOR, DEFAULT_UNIT, lengthText, lengthUnitOf, areaUnitOf, ftTo, sqftTo, withWaste, extendCents, MAX_PITCH, slopeFactor, hipFactor, roundTo, currencySymbol } from './units.js';
import { parse, evaluate } from './formula.js';
import { t } from './i18n.js';
import { wallSide, deducts } from './quantities/rules.js';   // 0.10 BK.11 (bk-quantities-10): the one stated measuring rule, shared with BimCraft
// 0.10 BK.42 (bk-measure-10): the measurement method the takeoff carries (set by BimCraft's hand-over; none = the CadCraft default)
import { cleanMethod, findMethod, defaultMethod, isDefault, methodRule, methodLine, builtinMethods } from './quantities/methods.js';
import { readSupply, writeSupply } from './supply.js';
import { cleanQchg } from './qchanges.js';   // MW.354: what each item measured before a revision
import { makeSignoff, cleanSignoff, holds } from './tables/signoff.js';   // 0.10 BK.62 (bk-r3-schedules-10): the estimate's sign-off, recorded in the file
import { readCarbon, writeCarbon } from './carbon.js';   // 0.8 EG.14 (takeoff_PART_3): embodied carbon choices, kept in the project file   // 0.8 EG.51 (takeoff_PART_2): supplier stock and lead-time files, kept in the project file
import { openBlock, nextNumber, savedCounter, dropBlocks, idNumbers, narrowIds, maxOf, FILE_IDS, TAKEOFF_LIMIT } from './history/ids.js';   // 0.11 DC.27: each session's ids from its own random tag
import { readLearn, writeLearn } from './learn.js';   // 0.8 SU.811 (sx-learn): what it learned, kept in the project file

export const FORMAT = 'takeoffcraft-project';
export const FORMAT_VERSION = 1;
/**
 * Item types. `fixed` (0.6 TK.5+) is a typed quantity: a lump sum, an allowance or a number that came from elsewhere (CivilCraft's
 * cut and fill, fixedqty.js) — it takes no marks; its quantity is `qty` in its unit, and `area` may put it in one bid area.
 */
export const TYPES = ['linear', 'area', 'count', 'fixed'];
/** The kinds a mark can be (every type but `fixed`). */
export const MARK_KINDS = ['linear', 'area', 'count'];
/** Item type names (from the language file, read when used). */
export const TYPE_LABELS = { get linear() { return t('type.linear'); }, get area() { return t('type.area'); }, get count() { return t('type.count'); }, get fixed() { return t('type.fixed'); } };
export const PALETTE = ['#D62728', '#1F77B4', '#2CA02C', '#FF7F0E', '#9467BD', '#8C564B', '#E377C2', '#17BECF', '#BCBD22', '#5A5A5A'];
export const LIMITS = { items: 2000, marks: 200000, points: 5000, holes: 200, components: 50, name: 200, formula: 500, areas: 200, groups: 500, repeat: 10000, notes: 5000, noteText: 2000, qty: 1e12 };

/** Variables a component formula may use, by item type. */
export const VARS = { linear: ['L', 'H', 'A', 'N'], area: ['A', 'P', 'H', 'N'], count: ['N'], fixed: ['Q'] };
const varHelp = (type, names) => Object.defineProperties({}, Object.fromEntries(names.map((k) => [k, { enumerable: true, get: () => t('var.' + type + '.' + k.toLowerCase()) }])));
export const VAR_HELP = { linear: varHelp('linear', VARS.linear), area: varHelp('area', VARS.area), count: varHelp('count', VARS.count), fixed: varHelp('fixed', VARS.fixed) };

/**
 * Multi-condition items (T8): an item measured with more than one kind of mark. `type` is its main condition (unit,
 * waste, rates, height and every other field); `conds` adds the other kinds, each with its own unit, waste and rates:
 * [{ kind, unit, waste, mat, lab }]. A mark's kind must be one of `kindsOf(item)`. Marks of a second kind are measured
 * plainly (no height, pitch or back-out: those belong to the main condition) and priced on their own estimate row.
 */
/** The unit an item measures marks of `kind` in: its own, or that condition's. */
export const unitOf = (it, kind) => (kind === it.type ? it.unit : it.conds?.find((c) => c.kind === kind)?.unit || DEFAULT_UNIT[kind]);
export const kindsOf = (it) => (it && it.type !== 'fixed' ? [it.type, ...(it.conds || []).map((c) => c.kind)] : []);
export function normalCond(f, type) {
  const kind = type !== 'fixed' && MARK_KINDS.includes(f?.kind) && f.kind !== type ? f.kind : null;
  if (!kind) return null;
  return { kind, unit: UNITS_FOR[kind].includes(f.unit) ? f.unit : DEFAULT_UNIT[kind], waste: int(f.waste, 0, 100000), mat: int(f.mat, 0, 1e13), lab: int(f.lab, 0, 1e13) };
}

/**
 * Crew labor (T18): an item's labor priced from a crew instead of a rate per unit — `crew: { prod, size, wage }`:
 * prod units (of the item's unit) per crew-hour, size workers, wage per worker-hour (1/10000 $). The quantity with waste
 * takes qtyW / prod crew-hours = × size worker-hours = ÷ CREW_DAY crew-days; labor = worker-hours × wage.
 */
export const CREW_DAY = 8;
export function crewOf(c) {
  if (!c || typeof c !== 'object') return null;
  const prod = Number.isFinite(c.prod) && c.prod > 0 && c.prod < 1e7 ? c.prod : null;
  if (!prod) return null;
  return { prod, size: Number.isInteger(c.size) && c.size >= 1 && c.size <= 1000 ? c.size : 1, wage: Number.isInteger(c.wage) && c.wage >= 0 && c.wage <= 1e9 ? c.wage : 0 };
}
/** Hours and labor of a crew on a quantity (with waste). */
export function crewWork(crew, qtyW) {
  const hours = qtyW / crew.prod, workerHours = hours * crew.size;
  return { hours, workerHours, days: hours / CREW_DAY, labExt: Math.round(roundTo(workerHours * crew.wage / 100, 0)), rate: Math.round(crew.size * crew.wage / crew.prod) };
}

export const NOTE_KINDS = ['note', 'cloud', 'highlight'];
export const NOTE_STATUS = ['open', 'answered', 'closed'];
/** A markup (T22), clean, or null. Points as {x, y} (a note: one, a cloud or highlight: two corners). */
export function normalNote(f) {
  if (!f || !NOTE_KINDS.includes(f.kind) || typeof f.sheet !== 'string') return null;
  const want = f.kind === 'note' ? 1 : 2;
  const pts = (Array.isArray(f.pts) ? f.pts : []).map((p) => (Array.isArray(p) ? { x: p[0], y: p[1] } : { x: p?.x, y: p?.y }));
  if (pts.length !== want || pts.some((p) => !(Number.isFinite(p.x) && Number.isFinite(p.y) && Math.abs(p.x) < 1e7 && Math.abs(p.y) < 1e7))) return null;
  if (want === 2 && (Math.abs(pts[0].x - pts[1].x) < 1e-6 || Math.abs(pts[0].y - pts[1].y) < 1e-6)) return null;
  const text = String(f.text ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').slice(0, LIMITS.noteText);
  return { id: String(f.id), sheet: f.sheet, kind: f.kind, pts, text, status: NOTE_STATUS.includes(f.status) ? f.status : 'open' };
}

export const MARK_EXTRAS = ['deducts', 'area', 'flag', 'pitch', 'slopes', 'group', 'z', 'opens', 'junc'];
const juncOk = (j) => Array.isArray(j) && j.length === 2 && j.every((v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e7) && (j[0] > 0 || j[1] > 0);
export const MAX_OPENS = 500;   // openings on one wall run
const openOk = (o) => Array.isArray(o) && o.length === 2 && feetOk(o[0]) && feetOk(o[1]);
export const SLOPE_KINDS = ['flat', 'rake', 'hip'];
const pitchOk = (p) => typeof p === 'number' && Number.isFinite(p) && p >= 0 && p <= MAX_PITCH;
/** 0.9: an item's temperature (a spec such as the lowest pour or install temperature), held in kelvin: above 0 K, below 10,000 K. */
const kelvinOk = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 1e4;
const feetOk = (v) => typeof v === 'number' && Number.isFinite(v) && v > 0 && v < 1e4;
export const sheetKey = (hash, pageIndex) => hash + ':' + pageIndex;

/** A mark's optional fields beyond its geometry, as plain data (what files and the clipboard carry). */
export function markExtras(m) {
  const o = {};
  if (m.kind === 'linear' && m.deducts?.length) o.deducts = m.deducts.slice();
  if (m.kind === 'linear' && m.opens?.length) o.opens = m.opens.map((x) => [x[0], x[1]]);
  if (m.kind === 'linear' && juncOk(m.junc)) o.junc = [m.junc[0], m.junc[1]];
  if (m.area) o.area = m.area;
  if (m.group) o.group = m.group;
  if (m.flag) o.flag = m.flag;
  if (m.pitch !== undefined) o.pitch = m.pitch;
  if (m.kind === 'linear' && m.slopes?.some(Boolean)) o.slopes = m.slopes.map((x) => (x ? { ...x } : null));
  if (m.kind === 'count' && zOk(m.z)) o.z = m.z;
  return o;
}
/** A spot elevation in feet (0.5 TK.5): any finite number under 100,000 ft, negative and zero included. */
const zOk = (z) => typeof z === 'number' && Number.isFinite(z) && Math.abs(z) < 1e5;
/**
 * Validate the optional fields of an untrusted mark `raw` whose geometry `m` is already clean.
 * ctx.areas / ctx.groups: the ids of the takeoff's bid areas and typical groups (a mark is in one of each at most).
 */
export function readExtras(raw, m, ctx = {}) {
  const o = {};
  if (typeof raw?.area === 'string' && ctx.areas?.has(raw.area)) o.area = raw.area;
  if (typeof raw?.group === 'string' && ctx.groups?.has(raw.group)) o.group = raw.group;
  if (raw?.flag === 'rev') o.flag = 'rev';
  if (m.kind === 'count' && zOk(raw?.z)) o.z = raw.z;
  if (m.kind !== 'count' && pitchOk(raw?.pitch)) o.pitch = raw.pitch;
  if (m.kind === 'linear' && Array.isArray(raw?.slopes)) {
    const n = m.pts.length - 1;
    const sl = Array.from({ length: n }, (_, i) => {
      const x = raw.slopes[i];
      if (!x || typeof x !== 'object' || !SLOPE_KINDS.includes(x.k)) return null;
      return pitchOk(x.p) ? { k: x.k, p: x.p } : { k: x.k };
    });
    if (raw.slopes.length === n && sl.some(Boolean)) o.slopes = sl;      // other segments than the run has: dropped
  }
  if (m.kind === 'linear' && Array.isArray(raw?.opens)) {                 // 0.10 BK.11: a wrong entry is dropped, the others kept
    const op = raw.opens.filter(openOk).slice(0, MAX_OPENS).map((x) => [x[0], x[1]]);
    if (op.length) o.opens = op;
  }
  if (m.kind === 'linear' && juncOk(raw?.junc)) o.junc = [raw.junc[0], raw.junc[1]];   // 0.10 BK.42: [to the face, overlap] square feet off this run's wall face where walls meet
  if (m.kind === 'linear' && Array.isArray(raw?.deducts)) {
    const n = m.pts.length - 1;
    const d = [...new Set(raw.deducts.filter((i) => Number.isInteger(i) && i >= 0 && i < n))].sort((a, b) => a - b);
    if (d.length && d.length < n) o.deducts = d;        // a run keeps at least one counted segment
  }
  return o;
}
export const emptyState = () => ({ name: 'Takeoff', files: [], sheets: {}, items: [], marks: [], areas: [], seq: 0 });
const areaIds = (s) => new Set((s.areas || []).map((a) => a.id));
const extrasCtx = (s) => ({ areas: areaIds(s), groups: new Set((s.groups || []).map((g) => g.id)) });
const repeatOk = (n) => Number.isInteger(n) && n >= 1 && n <= LIMITS.repeat;
const clone = (v) => JSON.parse(JSON.stringify(v));

/**
 * What is also written outside an undo step: opening a plan lists it and can name the takeoff, Save as names it, stepping through the
 * marks to check ticks them as seen, and the shell keeps its calc sheets, design reasons and drawing details here. Undo and Redo leave
 * these as they are now, except where the step itself wrote them (Accept all; an assistant's calc row; Save in Design reasons or Drawing details).
 */
const OUTSIDE = ['files', 'name', 'reviewed', 'calcs', 'reasons', 'docinfo'];
/** The marks seen after a step back or forward: the ticks there are now, and a mark back at figures it was seen with before is seen. */
function seenAfter(marks, now = {}, kept = {}) {
  const out = {};
  for (const m of marks) {
    const tick = kept[m.id] && kept[m.id] !== now[m.id] && kept[m.id] === markSig(m) ? kept[m.id] : now[m.id];
    if (tick) out[m.id] = tick;
  }
  return Object.keys(out).length ? out : undefined;
}

export class Takeoff {
  constructor(state = emptyState()) {
    this.state = state;
    this.undoStack = [];
    this.redoStack = [];
    this.version = 0;
    this.savedVersion = 0;
    this.listeners = new Set();
  }

  get dirty() { return this.version !== this.savedVersion; }
  markSaved() { this.savedVersion = this.version; this.emit('saved'); }
  /** Not saved to a file (a recovered copy): dirty until the next save. */
  markUnsaved() { this.savedVersion = -1; this.emit('unsaved'); }
  on(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit(why) { for (const fn of this.listeners) fn(why); }

  /** One undoable edit. fn(state) mutates; returning false cancels it (nothing recorded). */
  change(label, fn) {
    if (this.state.handover) { this.emit('refused'); return false; }   // MW.446: a handed-over takeoff opens read only: every edit comes through here, and is refused with one message
    const before = clone(this.state), was = OUTSIDE.map((k) => this.state[k]);
    let r;
    try { r = fn(this.state); } catch (err) { this.state = before; throw err; }
    if (r === false) { this.state = before; return false; }
    // 0.10 BK.62: an edit that changes any figure of a signed-off estimate clears the sign-off (inside this undo step: undo brings both back)
    if (this.state.signoff && !signoffHolds(this.state)) { this.cleared = this.state.signoff; delete this.state.signoff; } else this.cleared = null;
    // own: what it wrote of OUTSIDE itself. By content: an edit called off inside this one puts a copy of the state in place
    this.undoStack.push({ label, before, own: OUTSIDE.filter((k, i) => this.state[k] !== was[i] && JSON.stringify(this.state[k]) !== JSON.stringify(before[k])) });
    if (this.undoStack.length > 300) this.undoStack.shift();
    this.redoStack = [];
    this.version++;
    this.emit('change');
    return r === undefined ? true : r;
  }
  undo() {
    const s = this.undoStack.pop();
    if (!s) return null;
    this.redoStack.push({ label: s.label, before: clone(this.state), own: s.own });
    this.goTo(s);
    return s.label;
  }
  redo() {
    const s = this.redoStack.pop();
    if (!s) return null;
    this.undoStack.push({ label: s.label, before: clone(this.state), own: s.own });
    this.goTo(s);
    return s.label;
  }
  /** The state kept for a step, with the values of OUTSIDE that the step did not write itself as they are now. */
  goTo(s) {
    const now = this.state, next = s.before;
    for (const k of OUTSIDE) {
      if (s.own.includes(k)) continue;
      const v = k === 'reviewed' ? seenAfter(next.marks, now.reviewed, next.reviewed) : now[k];
      if (v === undefined) delete next[k]; else next[k] = v;
    }
    this.state = next;
    this.version++;
    this.emit('change');
  }
  get canUndo() { return this.undoStack.length > 0; }
  get canRedo() { return this.redoStack.length > 0; }

  nextId(prefix) { this.state.seq = nextNumber((this.state.seq || 0) + 1, this); return prefix + this.state.seq; }   // 0.11 DC.27: past its tag's last number, a new tag
  /** 0.11 DC.27: a file was opened: this session hands out its new ids from a random tag of its own (history/ids.js), so two people
   *  adding to the same file do not make the same id. `seq` holds the last number handed out. */
  takeIdBlock() { this.state.seq = openBlock(this, this.state.seq || 0, idNumbers(this.state), { last: true }); return this.state.seq; }

  // ---- reads ----
  item(id) { return this.state.items.find((i) => i.id === id) || null; }
  mark(id) { return this.state.marks.find((m) => m.id === id) || null; }
  marksOn(sheet) { return this.state.marks.filter((m) => m.sheet === sheet); }
  scaleOf(sheet) { return this.state.sheets[sheet]?.scale || null; }

  // ---- edits (each one undo step) ----
  addFile(f) {
    const have = this.state.files.find((x) => x.hash === f.hash);
    if (have) {
      if (!have.size) Object.assign(have, { name: f.name, size: f.size, pages: f.pages });   // listed again by readProject, with a name that stands in: this is the plan itself
      return false;
    }
    // not an undo step: opening a PDF is not an edit of the takeoff
    this.state.files.push({ hash: f.hash, name: f.name, size: f.size, pages: f.pages });
    return true;
  }
  /** A new takeoff takes the name of the first plan opened in it, also when it has items already. For a plan addFile has just listed; no undo step either. */
  nameAfterPlan(name) {
    if (this.state.name === 'Takeoff' && this.state.files.length === 1 && !this.state.handover) this.state.name = name;   // i18n-ignore: the default name a new takeoff carries in its file
  }
  /** A sheet's floor elevation in feet for stacking in 3D (T4); null takes it out of the stack. */
  setLevel(sheet, elevFt) {
    return this.change(t('undo.level'), (s) => {
      const cur = s.sheets[sheet]?.level ?? null;
      const next = typeof elevFt === 'number' && Number.isFinite(elevFt) && Math.abs(elevFt) < 1e5 ? elevFt : null;
      if (cur === next) return false;
      s.sheets[sheet] = { ...(s.sheets[sheet] || { scale: null }) };
      if (next === null) delete s.sheets[sheet].level; else s.sheets[sheet].level = next;
    });
  }
  /** Several sheets' elevations at once ({ sheetKey: feet | null }) — one undo step. */
  setLevels(map) {
    return this.change(t('undo.level'), (s) => {
      let n = 0;
      for (const [sheet, v] of Object.entries(map)) {
        const next = typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e5 ? v : null;
        if ((s.sheets[sheet]?.level ?? null) === next) continue;
        s.sheets[sheet] = { ...(s.sheets[sheet] || { scale: null }) };
        if (next === null) delete s.sheets[sheet].level; else s.sheets[sheet].level = next;
        n++;
      }
      if (!n) return false;
    });
  }
  levelOf(sheet) { return this.state.sheets[sheet]?.level ?? null; }
  /** Scales for several sheets at once ({ key: scale }) — one undo step (T20: scales found in the sheets' text). */
  setScales(map, label = t('undo.scales', { n: Object.keys(map).length })) {
    if (!Object.keys(map).length) return false;
    return this.change(label, (s) => { for (const [k, sc] of Object.entries(map)) s.sheets[k] = { ...(s.sheets[k] || {}), scale: sc }; });
  }
  setScale(sheet, scale, label = t('undo.scale')) {
    return this.change(label, (s) => { s.sheets[sheet] = { ...(s.sheets[sheet] || {}), scale }; });
  }
  addItem(fields = {}) {
    let id = null;
    this.change(t('undo.item.new'), (s) => {
      if (s.items.length >= LIMITS.items) throw new Error(t('err.items.many'));
      const type = TYPES.includes(fields.type) ? fields.type : 'linear';
      id = this.nextId('i');
      s.items.push(normalItem({ ...fields, id, type, color: fields.color || PALETTE[s.items.length % PALETTE.length] }));
    });
    return id;
  }
  /** Several items (fields as addItem takes them, with components) in ONE undo step (the library, T9). Their ids. */
  addItems(list, label = t('undo.items.add', { n: list.length })) {
    const ids = [];
    if (!list.length) return ids;
    this.change(label, (s) => {
      if (s.items.length + list.length > LIMITS.items) throw new Error(t('err.items.many'));
      for (const f of list) {
        const id = this.nextId('i');
        ids.push(id);
        const components = (f.components || []).slice(0, LIMITS.components).map((c) => ({ ...c, id: this.nextId('c') }));
        s.items.push(normalItem({ ...f, id, components, color: f.color || PALETTE[s.items.length % PALETTE.length] }));
      }
    });
    return ids;
  }
  /** Patch several items in ONE undo step: [{ id, patch }] (the library's new prices, T9). */
  updateItems(patches, label = t('undo.items.reprice', { n: patches.length })) {
    if (!patches.length) return false;
    return this.change(label, (s) => {
      for (const { id, patch } of patches) {
        const it = s.items.find((i) => i.id === id);
        if (it) Object.assign(it, normalItem({ ...it, ...patch }));
      }
    });
  }
  updateItem(id, patch, label = t('undo.item.edit')) {
    return this.change(label, (s) => {
      const it = s.items.find((i) => i.id === id);
      if (!it) return false;
      const next = normalItem({ ...it, ...patch });
      const kinds = new Set(kindsOf(next));
      if (next.type !== it.type && s.marks.some((m) => m.item === id && m.kind === it.type)) throw new Error(t('err.item.type'));
      if (s.marks.some((m) => m.item === id && !kinds.has(m.kind))) throw new Error(t('err.item.cond'));
      if (next.type === 'fixed' && next.area && !(s.areas || []).some((a) => a.id === next.area)) delete next.area;
      for (const k of ['tempK', 'backout', 'backoutOf', 'pitch', 'slope', 'thickFt', 'baseFt', 'headFt', 'conds', 'crew', 'xd', 'csi', 'qty', 'area', 'origin', 'given', 'note']) if (!(k in next)) delete it[k];     // turned off: the fields go
      Object.assign(it, next);
    });
  }
  /** Turn a second condition (T8) on or off for an item; off fails while the item has marks of that kind. */
  setCond(id, kind, on) {
    const it = this.item(id);
    if (!it || kind === it.type) return false;
    const list = (it.conds || []).filter((c) => c.kind !== kind);
    if (on) list.push({ kind, unit: DEFAULT_UNIT[kind] });
    return this.updateItem(id, { conds: list }, t(on ? 'undo.cond.add' : 'undo.cond.remove'));
  }
  /** Change a second condition's unit, waste or rates. */
  updateCond(id, kind, patch, label = t('undo.cond.edit')) {
    const it = this.item(id);
    if (!it?.conds?.some((c) => c.kind === kind)) return false;
    return this.updateItem(id, { conds: it.conds.map((c) => (c.kind === kind ? { ...c, ...patch } : c)) }, label);
  }
  removeItem(id) {
    return this.change(t('undo.item.delete'), (s) => {
      const n = s.items.length;
      s.items = s.items.filter((i) => i.id !== id);
      if (s.items.length === n) return false;
      s.marks = s.marks.filter((m) => m.item !== id);
      for (const b of s.bids || []) b.excl = b.excl.filter((x) => x !== id);   // LC.13: a bid can't leave out an item that's gone
    });
  }
  moveItem(id, dir) {
    return this.change(t('undo.item.move'), (s) => {
      const i = s.items.findIndex((x) => x.id === id), j = i + dir;
      if (i < 0 || j < 0 || j >= s.items.length) return false;
      [s.items[i], s.items[j]] = [s.items[j], s.items[i]];
    });
  }
  addComponent(itemId, fields = {}) {
    let id = null;
    this.change(t('undo.comp.add'), (s) => {
      const it = s.items.find((i) => i.id === itemId);
      if (!it || it.components.length >= LIMITS.components) return false;
      id = this.nextId('c');
      it.components.push(normalComponent({ ...fields, id }));
    });
    return id;
  }
  updateComponent(itemId, compId, patch) {
    return this.change(t('undo.comp.edit'), (s) => {
      const c = s.items.find((i) => i.id === itemId)?.components.find((x) => x.id === compId);
      if (!c) return false;
      Object.assign(c, normalComponent({ ...c, ...patch }));
    });
  }
  removeComponent(itemId, compId) {
    return this.change(t('undo.comp.delete'), (s) => {
      const it = s.items.find((i) => i.id === itemId);
      if (!it) return false;
      const n = it.components.length;
      it.components = it.components.filter((c) => c.id !== compId);
      if (it.components.length === n) return false;
    });
  }
  /** Add a mark; its kind (the item's type unless given) must be one of the item's conditions. Returns the new mark's id. */
  addMark({ item, sheet, pts, holes = [], kind = null, ...extras }) {
    const it = this.item(item);
    if (!it) throw new Error(t('err.item.none'));
    const k = kind || it.type;
    if (!kindsOf(it).includes(k)) throw new Error(t('err.mark.kind'));
    let id = null;
    this.change(t('undo.mark.' + k), (s) => {
      if (s.marks.length >= LIMITS.marks) throw new Error(t('err.marks.many'));
      id = this.nextId('m');
      const m = { id, item, sheet, kind: k, pts: pts.map(pt), holes: k === 'area' ? holes.map((h) => h.map(pt)) : [] };
      s.marks.push(Object.assign(m, readExtras(extras, m, extrasCtx(s))));
    });
    return id;
  }
  /** Several marks of one item (of one kind: the item's type unless given) in ONE undo step (automatic counting). Their ids. */
  addMarks(item, list, label, kind = null) {
    const it = this.item(item);
    if (!it) throw new Error(t('err.item.none'));
    const k = kind || it.type;
    if (!kindsOf(it).includes(k)) throw new Error(t('err.mark.kind'));
    const ids = [];
    if (!list.length) return ids;
    this.change(label || t('undo.marks.' + k, { n: list.length }), (s) => {
      if (s.marks.length + list.length > LIMITS.marks) throw new Error(t('err.marks.many'));
      for (const m of list) {
        const id = this.nextId('m');
        ids.push(id);
        const nm = { id, item, sheet: m.sheet, kind: k, pts: m.pts.map(pt), holes: k === 'area' ? (m.holes || []).map((h) => h.map(pt)) : [] };
        s.marks.push(Object.assign(nm, readExtras(m, nm, extrasCtx(s))));
      }
    });
    return ids;
  }
  /**
   * Marks counted from a drawing (0.7 TD.3), on an existing count item (`item`) or on a new one made with them (`create` = its fields) —
   * ONE undo step either way. `list` = [{ sheet, pts: [[x, y]], …extras }]. → { item, ids }
   */
  addCounted({ item = null, create = null, list, label }) {
    let itemId = item;
    const ids = [];
    if (!list.length) return { item: itemId, ids };
    if (itemId && !kindsOf(this.item(itemId) || {}).includes('count')) throw new Error(t('err.mark.kind'));
    this.change(label, (s) => {
      if (!itemId) {
        if (s.items.length >= LIMITS.items) throw new Error(t('err.items.many'));
        itemId = this.nextId('i');
        s.items.push(normalItem({ ...(create || {}), id: itemId, type: 'count', color: create?.color || PALETTE[s.items.length % PALETTE.length] }));
      }
      if (s.marks.length + list.length > LIMITS.marks) throw new Error(t('err.marks.many'));
      for (const m of list) {
        const id = this.nextId('m');
        ids.push(id);
        const nm = { id, item: itemId, sheet: m.sheet, kind: 'count', pts: m.pts.map(pt), holes: [] };
        s.marks.push(Object.assign(nm, readExtras(m, nm, extrasCtx(s))));
      }
    });
    return { item: itemId, ids };
  }
  /**
   * Counted marks for several count items in ONE undo step (0.8 EG.67 Count everything). groups = [{ item (id) | create ({ name, … }), list: [{ sheet, pts }] }].
   * → [{ item, ids }] in the same order (an empty list still makes a `create` item: the person asked for it).
   */
  addCountedMany(groups, label) {
    const out = [];
    for (const g of groups) if (g.item && !kindsOf(this.item(g.item) || {}).includes('count')) throw new Error(t('err.mark.kind'));
    this.change(label, (s) => {
      for (const g of groups) {
        let itemId = g.item || null;
        if (!itemId) {
          if (s.items.length >= LIMITS.items) throw new Error(t('err.items.many'));
          itemId = this.nextId('i');
          s.items.push(normalItem({ ...(g.create || {}), id: itemId, type: 'count', color: g.create?.color || PALETTE[s.items.length % PALETTE.length] }));
        }
        if (s.marks.length + g.list.length > LIMITS.marks) throw new Error(t('err.marks.many'));
        const ids = [];
        for (const m of g.list) {
          const id = this.nextId('m');
          ids.push(id);
          const nm = { id, item: itemId, sheet: m.sheet, kind: 'count', pts: m.pts.map(pt), holes: [] };
          s.marks.push(Object.assign(nm, readExtras(m, nm, extrasCtx(s))));
        }
        out.push({ item: itemId, ids });
      }
    });
    return out;
  }
  updateMark(id, patch, label = t('undo.mark.edit')) {
    return this.change(label, (s) => {
      const m = s.marks.find((x) => x.id === id);
      if (!m) return false;
      if (patch.pts) {
        const n0 = m.pts.length;
        m.pts = patch.pts.map(pt);
        if (m.pts.length !== n0 && !('deducts' in patch)) delete m.deducts;     // other segments now: the deducts no longer fit
        if (m.pts.length !== n0 && !('slopes' in patch)) delete m.slopes;
      }
      if (patch.holes && m.kind === 'area') m.holes = patch.holes.map((h) => h.map(pt));
      for (const k of MARK_EXTRAS) {
        if (!(k in patch)) continue;
        delete m[k];
        Object.assign(m, readExtras({ [k]: patch[k] }, m, extrasCtx(s)));
      }
      if (patch.item) {
        const it = s.items.find((i) => i.id === patch.item);
        if (!kindsOf(it).includes(m.kind)) throw new Error(t('err.mark.move'));
        m.item = patch.item;
      }
    });
  }
  removeMarks(ids) {
    const set = new Set(ids);
    return this.change(t('undo.mark.delete', { n: set.size }), (s) => {
      const n = s.marks.length;
      s.marks = s.marks.filter((m) => !set.has(m.id));
      if (s.marks.length === n) return false;
    });
  }

  // ---- the estimate's sign-off (0.10 BK.62): who, when, what total; kept in the file; gone when a figure changes ----
  signoff() { return this.state.signoff || null; }
  /** A person signs the estimate as it stands. → { ok, signoff } | { ok: false, error: 'name' | 'when' | 'total' | 'empty' } */
  signOff({ by, role = '', at = new Date().toISOString() } = {}) {
    if (this.state.handover) { this.emit('refused'); return { ok: false, error: 'readonly' }; }   // MW.446
    const est = baseEstimate(this.state);
    if (!this.state.items.length) return { ok: false, error: 'empty' };
    const r = makeSignoff({ by, role, at, total: est.total, currency: currencySymbol(), lines: estimateLines(est), missing: missingRates(est).length });
    if (!r.ok) return r;
    this.change(t('undo.signoff'), (s) => { s.signoff = r.signoff; });
    return r;
  }
  clearSignoff() { return this.change(t('undo.signoff.clear'), (s) => { if (!s.signoff) return false; delete s.signoff; }); }

  // ---- hand over (MW.446): a signed-off takeoff saved as a sealed copy that opens read only ----
  get readOnly() { return !!this.state.handover; }
  /** A mark seen by a person while stepping through them; kept with the mark's figures, so a changed mark is unseen again. Not an edit (no undo step, the sign-off stays). */
  markSeen(id) {
    const m = this.mark(id);
    if (!m || this.state.handover) return false;
    const sig = markSig(m);
    if (this.state.reviewed?.[id] === sig) return false;
    (this.state.reviewed ||= {})[id] = sig;
    this.version++;
    this.emit('review');
    return true;
  }
  isSeen(m) { return this.state.reviewed?.[m.id] === markSig(m); }
  /** FX.1125: after a review, accept every mark still "to check": the flagged ones are unflagged and the ones nobody looked at are marked seen. One undo step
   *  (the seen list is part of what Undo brings back). → how many marks were accepted; false when there is nothing to accept (or a handed-over takeoff). */
  acceptAll() {
    let n = 0;
    const r = this.change(t('undo.accept.all'), (s) => {
      const seen = { ...(s.reviewed || {}) };
      for (const m of s.marks) {
        let was = false;
        if (m.flag) { delete m.flag; was = true; }
        if (seen[m.id] !== markSig(m)) { seen[m.id] = markSig(m); was = true; }
        if (was) n++;
      }
      if (!n) return false;
      s.reviewed = seen;
    });
    return r === false ? 0 : n;
  }
  /** What was reviewed: marks, seen ones, lines with no rate, pages with no marks. */
  reviewCounts() { return reviewCounts(this.state, this); }
  /** The takeoff file for a handover: the file as it stands plus the `handover` member. This takeoff stays as it is (editable). → { ok, json } | { ok: false, error: 'signoff' } */
  handoverJSON({ at = new Date().toISOString() } = {}) {
    if (this.state.handover) return { ok: false, error: 'already' };
    if (!signoffHolds(this.state)) return { ok: false, error: 'signoff' };
    const so = this.state.signoff;
    const json = this.toJSON(at);
    json.handover = { format: HANDOVER_FORMAT, version: 1, by: so.by, ...(so.role ? { role: so.role } : {}), at, signoff: { ...so }, review: reviewCounts(this.state, this), seal: so.print };
    return { ok: true, json };
  }
  /** A handed-over takeoff becomes a new, editable one: no handover, no sign-off, and a line "from the handover of …" kept in the file. */
  makeWorkingCopy() {
    const h = this.state.handover;
    if (!h) return false;
    delete this.state.handover; delete this.state.signoff;
    this.state.copyOf = { by: h.by, at: h.at };
    this.undoStack = []; this.redoStack = [];
    this.markUnsaved();
    this.emit('load');
    return true;
  }

  // ---- the bid summary and proposal (T19) ----
  bid() { return normalBid(this.state.bid); }
  setBid(patch, label = t('undo.bid')) {
    return this.change(label, (s) => {
      const next = patchBid(s.bid, patch);
      if (JSON.stringify(next) === JSON.stringify(normalBid(s.bid))) return false;
      s.bid = next;
    });
  }

  // ---- markups (T22): notes, clouds and highlights with a status ----
  note(id) { return (this.state.notes || []).find((n) => n.id === id) || null; }
  notesOn(sheet) { return (this.state.notes || []).filter((n) => n.sheet === sheet); }
  addNote(fields) {
    let id = null;
    this.change(t('undo.note.' + (NOTE_KINDS.includes(fields.kind) ? fields.kind : 'note')), (s) => {
      s.notes ??= [];
      if (s.notes.length >= LIMITS.notes) throw new Error(t('err.notes.many'));
      const n = normalNote({ ...fields, id: 'n' + (this.state.seq + 1) });
      if (!n) return false;
      id = this.nextId('n');
      s.notes.push({ ...n, id });
    });
    return id;
  }
  updateNote(id, patch, label = t('undo.note.edit')) {
    return this.change(label, (s) => {
      const i = (s.notes || []).findIndex((n) => n.id === id);
      if (i < 0) return false;
      const n = normalNote({ ...s.notes[i], ...patch, id, sheet: s.notes[i].sheet, kind: s.notes[i].kind });
      if (!n || JSON.stringify(n) === JSON.stringify(s.notes[i])) return false;
      s.notes[i] = n;
    });
  }
  removeNote(id) {
    return this.change(t('undo.note.delete'), (s) => {
      const n = (s.notes || []).length;
      s.notes = (s.notes || []).filter((x) => x.id !== id);
      if (s.notes.length === n) return false;
    });
  }

  // ---- typical groups (T16) ----
  group(id) { return (this.state.groups || []).find((g) => g.id === id) || null; }
  /** A new typical group; with `ids`, those marks go in it — one undo step. Returns its id. */
  addGroup(name, repeat = 1, ids = []) {
    let id = null;
    this.change(t('undo.group.new'), (s) => {
      s.groups ??= [];
      if (s.groups.length >= LIMITS.groups) throw new Error(t('err.group.many'));
      const n = str(name);
      if (!n) return false;
      if (!repeatOk(repeat)) throw new Error(t('err.group.repeat', { max: LIMITS.repeat }));
      id = this.nextId('g');
      s.groups.push({ id, name: n, repeat });
      const set = new Set(ids);
      for (const m of s.marks) if (set.has(m.id)) m.group = id;
    });
    return id;
  }
  /** Rename a group or change its repeat count. */
  updateGroup(id, { name, repeat } = {}) {
    return this.change(repeat !== undefined ? t('undo.group.repeat') : t('undo.group.rename'), (s) => {
      const g = (s.groups || []).find((x) => x.id === id);
      if (!g) return false;
      if (name !== undefined) { const n = str(name); if (!n) return false; g.name = n; }
      if (repeat !== undefined) { if (!repeatOk(repeat)) throw new Error(t('err.group.repeat', { max: LIMITS.repeat })); g.repeat = repeat; }
    });
  }
  /** Remove a group: its marks stay, counted once. */
  removeGroup(id) {
    return this.change(t('undo.group.delete'), (s) => {
      const n = (s.groups || []).length;
      s.groups = (s.groups || []).filter((g) => g.id !== id);
      if (s.groups.length === n) return false;
      for (const m of s.marks) if (m.group === id) delete m.group;
    });
  }
  /** Put marks in a typical group (null: in none) — one undo step. */
  setMarksGroup(ids, group, label = t('undo.group.set')) {
    const set = new Set(ids);
    return this.change(label, (s) => {
      if (group && !(s.groups || []).some((g) => g.id === group)) throw new Error(t('err.group.none'));
      let n = 0;
      for (const m of s.marks) {
        if (!set.has(m.id) || (m.group || null) === (group || null)) continue;
        if (group) m.group = group; else delete m.group;
        n++;
      }
      if (!n) return false;
    });
  }

  // ---- bid areas (T12) ----
  area(id) { return (this.state.areas || []).find((a) => a.id === id) || null; }
  addArea(name) {
    let id = null;
    this.change(t('undo.area.new'), (s) => {
      s.areas ??= [];
      if (s.areas.length >= LIMITS.areas) throw new Error(t('err.area.many'));
      const n = str(name);
      if (!n) return false;
      id = this.nextId('b');
      s.areas.push({ id, name: n });
    });
    return id;
  }
  renameArea(id, name) {
    return this.change(t('undo.area.rename'), (s) => {
      const a = (s.areas || []).find((x) => x.id === id), n = str(name);
      if (!a || !n || a.name === n) return false;
      a.name = n;
    });
  }
  /** Make a bid area an alternate (T17): 'add' (out of the base bid), 'deduct' (in it, offered off), null (base bid). */
  setAreaAlt(id, alt) {
    return this.change(t('undo.area.alt'), (s) => {
      const a = (s.areas || []).find((x) => x.id === id);
      const v = alt === 'add' || alt === 'deduct' ? alt : null;
      if (!a || (a.alt || null) === v) return false;
      if (v) a.alt = v; else delete a.alt;
    });
  }
  /** Remove a bid area: its marks (and typed quantities) stay, in no bid area. */
  removeArea(id) {
    return this.change(t('undo.area.delete'), (s) => {
      const n = (s.areas || []).length;
      s.areas = (s.areas || []).filter((a) => a.id !== id);
      if (s.areas.length === n) return false;
      for (const m of s.marks) if (m.area === id) delete m.area;
      for (const it of s.items) if (it.area === id) delete it.area;
    });
  }
  moveArea(id, dir) {
    return this.change(t('undo.area.move'), (s) => {
      const i = s.areas.findIndex((a) => a.id === id), j = i + dir;
      if (i < 0 || j < 0 || j >= s.areas.length) return false;
      [s.areas[i], s.areas[j]] = [s.areas[j], s.areas[i]];
    });
  }
  /** Put marks in a bid area (null: in none) — one undo step. */
  setMarksArea(ids, area, label = t('undo.area.set')) {
    const set = new Set(ids);
    return this.change(label, (s) => {
      if (area && !(s.areas || []).some((a) => a.id === area)) throw new Error(t('err.area.none'));
      let n = 0;
      for (const m of s.marks) {
        if (!set.has(m.id) || (m.area || null) === (area || null)) continue;
        if (area) m.area = area; else delete m.area;
        n++;
      }
      if (!n) return false;
    });
  }

  // ---- revisions (T13) ----
  /**
   * Move marks onto another sheet (a revised PDF's page) in ONE undo step: each mark's points through `move(pts)`
   * (old user space → new), the ones in `flagged` marked for review. `scale`, when given, becomes the new sheet's
   * scale if it has none. → number of marks moved
   */
  carryMarks(ids, to, move, { flagged = new Set(), scale = null, label = t('undo.rev.carry'), extra = null } = {}) {   // extra(state): more to write in the same undo step (MW.354: the quantities before)
    const set = new Set(ids);
    let n = 0;
    this.change(label, (s) => {
      for (const m of s.marks) {
        if (!set.has(m.id)) continue;
        m.sheet = to;
        m.pts = move(m.pts).map(pt);
        if (m.holes?.length) m.holes = m.holes.map((h) => move(h).map(pt));
        if (flagged.has(m.id)) m.flag = 'rev'; else delete m.flag;
        n++;
      }
      if (!n) return false;
      if (scale && !s.sheets[to]?.scale) s.sheets[to] = { ...(s.sheets[to] || {}), scale };
      if (extra) extra(s);
    });
    return n;
  }
  /** Clear the review flag of these marks (checked). */
  clearFlags(ids) {
    const set = new Set(ids);
    return this.change(t('undo.rev.checked'), (s) => {
      let n = 0;
      for (const m of s.marks) if (set.has(m.id) && m.flag) { delete m.flag; n++; }
      if (!n) return false;
    });
  }

  // ---- files ----
  toJSON(savedAt = new Date().toISOString()) {
    const s = this.state;
    return {
      format: FORMAT, version: FORMAT_VERSION, formatVersion: FILE_IDS, app: 'TakeoffCraft', savedAt,   // formatVersion (0.11 DC.27): ids from session blocks; older builds ignore it
      name: s.name, seq: savedCounter(this, s.seq),
      files: s.files.map((f) => ({ hash: f.hash, name: f.name, size: f.size, pages: f.pages })),
      sheets: s.sheets,
      ...(s.areas?.length ? { areas: s.areas.map((a) => ({ id: a.id, name: a.name, ...(a.alt ? { alt: a.alt } : {}) })) } : {}),
      ...(bidUsed(s.bid) ? { bid: normalBid(s.bid) } : {}),
      ...(s.notes?.length ? { notes: s.notes.map((n) => ({ id: n.id, sheet: n.sheet, kind: n.kind, pts: n.pts.map((p) => [p.x, p.y]), text: n.text, status: n.status })) } : {}),
      ...(s.groups?.length ? { groups: s.groups.map((g) => ({ id: g.id, name: g.name, repeat: g.repeat })) } : {}),
      ...(s.bids?.length ? { bids: s.bids.map((b) => ({ ...b, excl: b.excl.slice() })) } : {}),
      ...(s.awards?.length ? { awards: s.awards.map((a) => ({ pkg: a.pkg, bid: a.bid })) } : {}),
      ...(s.bidreqs?.length ? { bidreqs: s.bidreqs.map((r) => ({ ...r })) } : {}),
      ...(s.qchg ? { qchg: s.qchg } : {}),   // MW.354: the quantities before the last revision move (optional key, older builds ignore it)
      ...(s.signoff ? { signoff: { ...s.signoff } } : {}),   // 0.10 BK.62: the estimate's sign-off (optional key, older builds ignore it)
      ...(s.handover ? { handover: handoverOut(s.handover) } : {}),   // MW.446: sealed hand-over record; an older build ignores the key and opens an ordinary takeoff
      ...(s.copyOf ? { copyOf: { by: s.copyOf.by, at: s.copyOf.at } } : {}),   // MW.446: a working copy names the handover it came from
      ...(s.reviewed && Object.keys(s.reviewed).length ? { reviewed: s.reviewed } : {}),   // MW.446: marks seen while checking (id → print of the mark's figures)
      ...(s.method?.id ? { method: { id: s.method.id, name: s.method.name, ...(s.method.file ? { file: s.method.file } : {}) } } : {}),   // 0.10 BK.42: the measurement method (optional key)
      ...(s.carbon ? { carbon: writeCarbon(s.carbon) } : {}),                        // 0.8 EG.14: optional key, older builds ignore it
      ...(s.calcs ? { calcs: s.calcs } : {}),                                        // 0.8 EG.18 (shell calc sheets) and EG.34 (design reasons): the shell modules' own JSON, kept as they save it
      ...(s.reasons ? { reasons: s.reasons } : {}),
      ...(s.docinfo ? { docinfo: s.docinfo } : {}),                                  // 0.9 DI.1: the drawing details (docinfo.js), the module's own JSON
      ...(s.issuelog ? { issuelog: s.issuelog } : {}),                              // 0.10 BK.48: the shared issue history (issues-takeoff.js, issuelog/history.js cleans it); optional key
      ...(s.supply ? { supply: writeSupply(s.supply) } : {}),                       // 0.8 EG.51: optional key, older builds ignore it
      ...(s.problems?.accepted?.length ? { problems: { accepted: s.problems.accepted.map((a) => ({ ...a })) } } : {}),   // 0.8 EG.51: Problems the person accepted (shell's ⚠ panel)
      ...(s.learn ? { learn: writeLearn(s.learn, s) } : {}),                        // 0.8 SU.811: optional key, older builds ignore it
      items: s.items,
      marks: s.marks.map((m) => ({ id: m.id, item: m.item, sheet: m.sheet, kind: m.kind, pts: m.pts.map(arr), ...(m.holes?.length ? { holes: m.holes.map((h) => h.map(arr)) } : {}), ...markExtras(m) })),
    };
  }
  /** Replace the project with a parsed .takeoff.json (validated; it is an untrusted file). */
  load(json) {
    const r = readProject(json);
    if (!r.ok) return r;
    this.state = r.state;
    dropBlocks(this);   // 0.11 DC.27: the opener takes a new block (takeIdBlock)
    this.undoStack = []; this.redoStack = [];
    this.version++; this.savedVersion = this.version;
    this.emit('load');
    return r;
  }
}

/** A point in memory: {x, y} plus b (bulge: the segment starting here is an arc) only when it is one. */
const pt = (p) => { const q = Array.isArray(p) ? { x: p[0], y: p[1], b: p[2] } : { x: p.x, y: p.y, b: p.b }; if (!q.b) delete q.b; return q; };
/** …and in the file: [x, y] or [x, y, bulge]. */
const arr = (p) => (p.b ? [p.x, p.y, p.b] : [p.x, p.y]);
const str = (v, max = LIMITS.name) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const int = (v, lo, hi, d = 0) => (Number.isInteger(v) && v >= lo && v <= hi ? v : d);

/** A CSI MasterFormat number: "09", "09 21", "09 21 16" or "09 21 16.23" (0.5 TK.4). */
export const CSI_RE = /^\d{2}(?: \d{2}(?: \d{2}(?:\.\d{2})?)?)?$/;
export const csiOk = (v) => typeof v === 'string' && CSI_RE.test(v);

export function normalItem(f) {
  const type = TYPES.includes(f.type) ? f.type : 'linear';
  const unit = UNITS_FOR[type].includes(f.unit) ? f.unit : DEFAULT_UNIT[type];
  return {
    id: String(f.id),
    name: str(f.name) || t('item.untitled'),
    type,
    color: /^#[0-9a-f]{6}$/i.test(f.color || '') ? f.color.toUpperCase() : PALETTE[0],
    unit,
    heightFt: Number.isFinite(f.heightFt) && f.heightFt >= 0 && f.heightFt < 1e6 ? f.heightFt : 0,
    waste: int(f.waste, 0, 100000),
    mat: int(f.mat, 0, 1e13),
    lab: int(f.lab, 0, 1e13),
    components: Array.isArray(f.components) ? f.components.slice(0, LIMITS.components).map(normalComponent) : [],
    ...conds(f.conds, type),
    ...(crewOf(f.crew) ? { crew: crewOf(f.crew) } : {}),
    ...(kelvinOk(f.tempK) ? { tempK: f.tempK } : {}),
    ...(type !== 'count' && pitchOk(f.pitch) && f.pitch > 0 ? { pitch: f.pitch } : {}),
    ...(type === 'linear' && feetOk(f.thickFt) ? { thickFt: f.thickFt } : {}),
    ...(type !== 'count' && feetOk(f.baseFt) ? { baseFt: f.baseFt } : {}),
    ...(type === 'linear' && feetOk(f.headFt) ? { headFt: f.headFt } : {}),
    ...(type === 'linear' && (f.slope === 'rake' || f.slope === 'hip') ? { slope: f.slope } : {}),
    ...(cleanAddonData(f.xd) ? { xd: cleanAddonData(f.xd) } : {}),   // add-ons' own data on the item (0.5 AO.6); kept without the add-on
    ...(csiOk(f.csi) ? { csi: f.csi } : {}),                          // a CSI MasterFormat number (0.5 TK.4: the estimate by division)
    ...(type === 'area' && f.backout === true ? { backout: true, backoutOf: [...new Set((Array.isArray(f.backoutOf) ? f.backoutOf : []).filter((x) => typeof x === 'string' && x !== String(f.id)).slice(0, LIMITS.items))] } : {}),
    ...(type === 'fixed' ? fixedFields(f) : {}),
    ...(typeof f.note === 'string' && str(f.note, 400) ? { note: str(f.note, 400) } : {}),            // 0.12: a free note on the item (the designators of a parts list)
    ...(type === 'count' ? givenFields(f) : {}),
  };
}
/** A count item whose count came from a file with no marks (0.12 CL): `given` (whole number ≥ 0) and where it came from. Marks added later count on top. */
function givenFields(f) {
  if (!(Number.isInteger(f.given) && f.given >= 0 && f.given <= LIMITS.qty)) return {};
  const g = cleanOrigin(f.origin);
  return { given: f.given, ...(g ? { origin: g } : {}) };
}
/** A typed quantity's own fields (0.6 TK.5+): qty ≥ 0, a bid area id, where it came from. */
function fixedFields(f) {
  const o = { qty: typeof f.qty === 'number' && Number.isFinite(f.qty) && f.qty >= 0 && f.qty <= LIMITS.qty ? f.qty : 0 };
  if (typeof f.area === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(f.area)) o.area = f.area;
  const g = cleanOrigin(f.origin);
  if (g) o.origin = g;
  return o;
}
/** Where an imported quantity came from: { app, project, key, at } (key: what the other app calls it, e.g. "earthwork:cut"). */
export function cleanOrigin(g) {
  if (!g || typeof g !== 'object' || typeof g.key !== 'string' || !/^[a-z0-9][a-z0-9:._-]{0,79}$/i.test(g.key)) return null;
  const at = typeof g.at === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(g.at) && g.at.length <= 40 ? g.at : null;
  return { app: str(g.app, 40) || '?', project: str(g.project), key: g.key, ...(at ? { at } : {}) };
}
function conds(list, type) {
  const out = [];
  for (const c of Array.isArray(list) ? list : []) { const n = normalCond(c, type); if (n && !out.some((x) => x.kind === n.kind)) out.push(n); }
  out.sort((a, b) => TYPES.indexOf(a.kind) - TYPES.indexOf(b.kind));
  return out.length ? { conds: out } : {};
}
export function normalComponent(f) {
  return {
    id: String(f.id),
    name: str(f.name) || t('comp.default'),
    unit: str(f.unit, 20) || 'EA',
    formula: str(f.formula, LIMITS.formula),
    waste: int(f.waste, 0, 100000),
    mat: int(f.mat, 0, 1e13),
    lab: int(f.lab, 0, 1e13),
  };
}

/**
 * 0.11 DC.27: Save for an older version (0.10 and before): the project file (toJSON) with every id above 1e9 numbered again from
 * the lowest free number and every reference rewritten (history/ids.js narrowIds), seq the highest id (those builds clamp seq at
 * 1e9), no formatVersion. Throws when the ids do not fit. → a new object.
 */
export function olderCopy(file) {
  const { obj } = narrowIds(file, { limit: TAKEOFF_LIMIT });
  delete obj.formatVersion;
  obj.seq = Math.max(Number.isInteger(file.seq) && file.seq <= TAKEOFF_LIMIT ? file.seq : 0, maxOf(idNumbers(obj)));
  return obj;
}

/** A sheet's key: its plan's hash and its page index. */
const SHEET_RE = /^[0-9a-f]{64}:\d{1,6}$/;

/** The plans (hashes) a project file's sheets and marks are on and its list of plans does not name. */
function unlistedPlans(json) {
  const listed = new Set((Array.isArray(json?.files) ? json.files : []).map((f) => f?.hash));
  const keys = new Set([...Object.keys(json?.sheets && typeof json.sheets === 'object' ? json.sheets : {}), ...(Array.isArray(json?.marks) ? json.marks : []).map((m) => m?.sheet)]);
  return [...new Set([...keys].filter((k) => typeof k === 'string' && SHEET_RE.test(k)).map((k) => k.split(':')[0]))].filter((h) => !listed.has(h));
}

/**
 * Validate + normalise a project file. → { ok, state, warnings } | { ok: false, error }
 * Up to 0.17, Undo could take a plan off the list while work went on on its sheets, so a file can hold that work and not name the
 * plan. Such a plan is listed again when a scale, a floor level or a sound mark is on it: with a name that stands in, no size and
 * the pages known of, until its PDF is opened (Takeoff.addFile).
 */
export function readProject(json) {
  const lost = unlistedPlans(json);
  if (!lost.length) return readFile(json);
  const listing = (hashes) => readFile({ ...json, files: [...(Array.isArray(json.files) ? json.files : []), ...hashes.map((hash) => ({ hash }))] });
  let r = listing(lost);
  if (!r.ok) return r;
  const pages = new Map(), used = [...Object.keys(r.state.sheets).filter((k) => r.state.sheets[k].scale || r.state.sheets[k].level !== undefined), ...r.state.marks.map((m) => m.sheet)];
  for (const k of used) { const [h, i] = k.split(':'); pages.set(h, Math.max(pages.get(h) || 0, Number(i) + 1)); }
  const back = new Set(lost.filter((h) => pages.has(h)));
  if (back.size < lost.length) r = listing([...back]);   // nothing sound is on the others: they stay off the list
  if (!back.size) return r;
  r.state.files.forEach((f, i) => { if (back.has(f.hash)) { f.name = t('file.unlisted', { n: i + 1 }); f.pages = pages.get(f.hash); } });
  r.warnings.unshift(t('file.warn.unlisted', { n: back.size, marks: t('n.marks', { n: r.state.marks.filter((m) => back.has(m.sheet.split(':')[0])).length }) }));
  return r;
}
function readFile(json) {
  const fail = (e) => ({ ok: false, error: e });
  if (!json || typeof json !== 'object' || json.format !== FORMAT) return fail(t('file.err.format'));
  if (!(json.version >= 1)) return fail(t('file.err.version'));
  if (json.version > FORMAT_VERSION) return fail(t('file.err.newer'));
  const warnings = [];
  const state = emptyState();
  state.name = str(json.name) || 'Takeoff';
  state.seq = int(json.seq, 0, Number.MAX_SAFE_INTEGER);   // 0.11 DC.27: was 1e9; session tags go up to 2^53
  { const m = readMethod(json.method); if (m) state.method = m; }   // 0.10 BK.42: optional key, older builds ignore it
  const finite = (n) => typeof n === 'number' && Number.isFinite(n) && Math.abs(n) < 1e7;
  const ptsOk = (a, min) => Array.isArray(a) && a.length >= min && a.length <= LIMITS.points && a.every((p) => Array.isArray(p) && (p.length === 2 || (p.length === 3 && finite(p[2]) && Math.abs(p[2]) <= 1000)) && finite(p[0]) && finite(p[1]));

  for (const f of Array.isArray(json.files) ? json.files : []) {
    if (!f || !/^[0-9a-f]{64}$/.test(f.hash)) { warnings.push(t('file.warn.hash')); continue; }
    state.files.push({ hash: f.hash, name: str(f.name, 255) || 'drawing.pdf', size: int(f.size, 0, 1e13), pages: int(f.pages, 0, 1e6) });
  }
  const known = new Set(state.files.map((f) => f.hash));
  const sheetOk = (k) => typeof k === 'string' && SHEET_RE.test(k) && known.has(k.split(':')[0]);
  for (const [k, v] of Object.entries(json.sheets && typeof json.sheets === 'object' ? json.sheets : {})) {
    if (!sheetOk(k)) continue;
    const sc = v?.scale;
    let scale = null;
    if (sc && finite(sc.ftPerUnit) && sc.ftPerUnit > 0 && ['preset', 'calibrated', 'drawing'].includes(sc.method)) {
      scale = { method: sc.method, ftPerUnit: sc.ftPerUnit, preset: typeof sc.preset === 'string' ? sc.preset.slice(0, 20) : null, label: str(sc.label, 80), cal: null };
      if (sc.cal && ptsOk([sc.cal.a, sc.cal.b], 2) && finite(sc.cal.ft)) scale.cal = { a: sc.cal.a.slice(0, 2), b: sc.cal.b.slice(0, 2), ft: sc.cal.ft, text: str(sc.cal.text, 40) };
    }
    state.sheets[k] = { scale };
    if (typeof v?.level === 'number' && Number.isFinite(v.level) && Math.abs(v.level) < 1e5) state.sheets[k].level = v.level;
  }
  const ids = new Set();
  for (const raw of Array.isArray(json.items) ? json.items.slice(0, LIMITS.items) : []) {
    if (!raw || typeof raw.id !== 'string' || ids.has(raw.id)) continue;
    const it = normalItem({ ...raw, components: (Array.isArray(raw.components) ? raw.components : []).filter((c) => c && typeof c.id === 'string') });
    ids.add(it.id);
    state.items.push(it);
  }
  for (const a of Array.isArray(json.areas) ? json.areas.slice(0, LIMITS.areas) : []) {
    if (!a || typeof a.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(a.id) || state.areas.some((x) => x.id === a.id) || !str(a.name)) continue;
    state.areas.push({ id: a.id, name: str(a.name), ...(a.alt === 'add' || a.alt === 'deduct' ? { alt: a.alt } : {}) });
  }
  const aids = areaIds(state);
  for (const it of state.items) if (it.area && !aids.has(it.area)) delete it.area;      // a typed quantity's bid area must exist
  if (json.bid && typeof json.bid === 'object') state.bid = normalBid(json.bid);
  const nids = new Set();
  for (const raw of Array.isArray(json.notes) ? json.notes.slice(0, LIMITS.notes) : []) {
    if (!raw || typeof raw.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(raw.id) || nids.has(raw.id) || !sheetOk(raw.sheet)) continue;
    const n = normalNote(raw);
    if (n) { nids.add(n.id); (state.notes ??= []).push(n); }
  }
  for (const g of Array.isArray(json.groups) ? json.groups.slice(0, LIMITS.groups) : []) {
    if (!g || typeof g.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(g.id) || (state.groups ??= []).some((x) => x.id === g.id) || !str(g.name)) continue;
    state.groups.push({ id: g.id, name: str(g.name), repeat: repeatOk(g.repeat) ? g.repeat : 1 });
  }
  const bids = cleanBids(json.bids, new Map(state.items.map((i) => [i.id, i])));   // 0.6 LC.13
  if (bids.length) state.bids = bids;
  const bidreqs = cleanRequests(json.bidreqs);                                        // 0.7 LC.13 B4
  if (bidreqs.length) state.bidreqs = bidreqs;
  const awards = cleanAwards(json.awards, bids);                                      // 0.7 LC.13 B3
  if (awards.length) state.awards = awards;
  const ca = readCarbon(json.carbon);                                                // 0.8 EG.14 (carbon.js)
  if (ca) state.carbon = ca;
  for (const k of ['calcs', 'reasons', 'docinfo']) {                                          // 0.8 shell modules: a plain JSON object with its own format tag; the module cleans it on load
    const v = json[k];
    if (v && typeof v === 'object' && !Array.isArray(v) && v.format === 'cadcraft-' + k && JSON.stringify(v).length <= 2e6) state[k] = JSON.parse(JSON.stringify(v));
  }
  if (json.issuelog && typeof json.issuelog === 'object' && json.issuelog.format === 'cadcraft-issues' && JSON.stringify(json.issuelog).length <= 8e6) state.issuelog = JSON.parse(JSON.stringify(json.issuelog));   // 0.10 BK.48
  const su = readSupply(json.supply);                                                // 0.8 EG.51 (supply.js)
  if (su) state.supply = su;
  if (Array.isArray(json.problems?.accepted)) { const acc = json.problems.accepted.filter((a) => a && typeof a === 'object' && typeof a.id === 'string' && a.id.length <= 300).slice(0, 500).map((a) => ({ ...a })); if (acc.length) state.problems = { accepted: acc }; }
  const lr = readLearn(json.learn, normalItem);                                      // 0.8 SU.811 (learn.js)
  if (lr.learn) state.learn = lr.learn;
  warnings.push(...lr.warnings);
  const types = new Map(state.items.map((i) => [i.id, i.type]));
  const kinds = new Map(state.items.map((i) => [i.id, kindsOf(i)]));
  for (const it of state.items) if (it.backout) it.backoutOf = it.backoutOf.filter((id) => types.get(id) === 'area' && !state.items.find((x) => x.id === id)?.backout);
  let dropped = 0;
  const mids = new Set();
  for (const m of Array.isArray(json.marks) ? json.marks.slice(0, LIMITS.marks) : []) {
    if (!m || typeof m.id !== 'string' || mids.has(m.id) || !types.has(m.item) || !sheetOk(m.sheet) || !kinds.get(m.item).includes(m.kind)) { dropped++; continue; }
    const min = m.kind === 'area' ? 2 : 1 + (m.kind === 'linear');
    const ringOk = (r) => ptsOk(r, 2) && (r.length >= 3 || r.some((p) => p[2]));   // two points only as a circle
    if (!ptsOk(m.pts, min) || (m.kind === 'area' && !ringOk(m.pts)) || (m.kind === 'count' && m.pts.some((p) => p[2]))) { dropped++; continue; }
    const holes = m.kind === 'area' && Array.isArray(m.holes) ? m.holes.slice(0, LIMITS.holes).filter(ringOk) : [];
    mids.add(m.id);
    const nm = { id: m.id, item: m.item, sheet: m.sheet, kind: m.kind, pts: m.pts.map(pt), holes: holes.map((h) => h.map(pt)) };
    state.marks.push(Object.assign(nm, readExtras(m, nm, extrasCtx(state))));
  }
  if (dropped) warnings.push(t('file.warn.dropped', { n: dropped }));
  // keep ids unique going forward
  const maxN = Math.max(0, ...[...ids, ...mids, ...state.areas.map((a) => a.id), ...(state.groups || []).map((g) => g.id), ...(state.notes || []).map((n) => n.id), ...(state.bids || []).map((b) => b.id), ...state.items.flatMap((i) => i.components.map((c) => c.id))].map((id) => parseInt(String(id).slice(1), 10) || 0));
  state.seq = Math.max(state.seq, maxN);
  { const qc = cleanQchg(json.qchg); if (qc) state.qchg = qc; }   // MW.354 (untrusted)
  { // 0.10 BK.62: a sign-off is read only when the estimate in the file is the one that was signed
    const so = cleanSignoff(json.signoff);
    if (so) { state.signoff = so; if (!signoffHolds(state)) { delete state.signoff; warnings.push(t('file.warn.signoff', { by: so.by })); } }
  }
  { // MW.446: marks seen, the handover (read only; the seal says whether the figures are still the signed ones), the working copy's origin
    const seen = {};
    if (json.reviewed && typeof json.reviewed === 'object' && !Array.isArray(json.reviewed)) for (const [id, sig] of Object.entries(json.reviewed).slice(0, LIMITS.marks)) if (typeof sig === 'string' && sig.length <= 16 && state.marks.some((m) => m.id === id)) seen[id] = sig;
    if (Object.keys(seen).length) state.reviewed = seen;
    const h = cleanHandover(json.handover);
    if (h) {
      const est = baseEstimate(state);
      state.handover = { ...h, sealOk: h.seal === h.signoff.print && holds(h.signoff, estimateLines(est), est.total) };
    }
    const c = json.copyOf;
    if (!h && c && typeof c === 'object' && typeof c.by === 'string' && !Number.isNaN(Date.parse(c.at))) state.copyOf = { by: str(c.by, 120), at: new Date(Date.parse(c.at)).toISOString() };
  }
  return { ok: true, state, warnings };
}

// ---------------------------------------------------------------------------
// Quantities

/**
 * One mark measured with a scale (ftPerUnit) — feet / square feet. Null scale → null. `it` (its item) brings the pitch
 * (T15): runs measure their rake / hip segments along the slope, areas their sloped surface. Plan values are kept
 * (planFt, planSqft, segmentsFt in plan; slopedFt per segment) and the factor an area used.
 */
export function measureMark(m, ftPerUnit, it = null, rule = null) {
  if (m.kind === 'count') return { count: 1 };
  if (it && it.type !== m.kind) it = null;                 // a second condition's mark (T8): the item's pitch is not its own
  if (!(ftPerUnit > 0)) return null;
  const pitch = m.pitch ?? it?.pitch ?? 0;
  if (m.kind === 'linear') {
    const segs = segmentLengths(m.pts).map((d) => d * ftPerUnit);
    const kinds = segs.map((_, i) => segSlope(m, it, i));
    const sloped = segs.map((d, i) => d * (kinds[i].k === 'rake' ? slopeFactor(kinds[i].p) : kinds[i].k === 'hip' ? hipFactor(kinds[i].p) : 1));
    const ded = new Set(m.deducts || []);
    let len = 0, cut = 0, plan = 0;
    sloped.forEach((d, i) => { if (ded.has(i)) cut += d; else { len += d; plan += segs[i]; } });
    // 0.10 BK.11: the openings in this wall run (wallArea deducts them). BK.42: under a measurement method (`rule`, wallRule(state)) an
    // opening not above the method's smallest size stays in, and what the junctions take off the face is counted
    let openSqft = 0, openN = 0, openKeptSqft = 0;
    for (const o of m.opens || []) { const a = o[0] * o[1]; if (rule && !deducts(a, rule)) openKeptSqft += a; else { openSqft += a; openN++; } }
    const juncSqft = rule && m.junc ? (rule.junction === 'face' ? m.junc[0] : rule.junction === 'overlap' ? m.junc[1] : 0) : 0;
    // The opening head (T5, item.headFt): the wall left above a deducted segment (a doorway drawn in the run) is real wall, so its area
    // (the deducted length x (wall height - head)) belongs in the wall area, the same face the 3D view builds there.
    const headSqft = it?.type === 'linear' && it.headFt > 0 && it.headFt < it.heightFt ? cut * (it.heightFt - it.headFt) : 0;
    return { lengthFt: len, grossFt: len + cut, deductFt: cut, planFt: plan, segmentsFt: segs, slopedFt: sloped, slopes: kinds, deducts: [...ded], openSqft, openN, openKeptSqft, juncSqft, headSqft };
  }
  const a = areaWithHoles(m.pts, m.holes);
  const k2 = ftPerUnit * ftPerUnit, f = slopeFactor(pitch);
  return { areaSqft: a.net * k2 * f, planSqft: a.net * k2, factor: f, pitch, grossSqft: a.gross * k2 * f, cutSqft: a.cut * k2 * f, perimeterFt: a.perimeter * ftPerUnit, outerPerimeterFt: a.outerPerimeter * ftPerUnit };
}
/** A run segment's slope: its own, else the item's ('rake' | 'hip' with a pitch), else flat. → { k, p } */
export function segSlope(m, it, i) {
  const own = m.slopes?.[i];
  const k = own?.k ?? it?.slope ?? 'flat';
  const p = own?.p ?? m.pitch ?? it?.pitch ?? 0;
  return k === 'flat' || !(p > 0) ? { k: 'flat', p: 0 } : { k, p };
}

/**
 * Totals per item (feet / square feet) and per sheet. Marks on sheets with no scale are
 * counted in `unscaled` and left out of the totals — never measured as zero silently.
 */
export function quantities(state, { area, exclude } = {}) {
  const out = new Map();
  for (const it of state.items) {
    const q = { item: it, lengthFt: 0, areaSqft: 0, perimeterFt: 0, count: 0, marks: 0, unscaled: 0, backoutSqft: 0, openSqft: 0, juncSqft: 0, headSqft: 0, bySheet: new Map() };
    if (it.type === 'fixed') {                             // a typed quantity (TK.5+): in its bid area like a mark would be
      const a = it.area || null;
      q.fixed = (area !== undefined && a !== area) || (exclude && a && exclude.has(a)) ? 0 : it.qty || 0;
    }
    if (it.type === 'count' && it.given !== undefined) q.count = area !== undefined && area !== null ? 0 : it.given;   // 0.12: a count from a file (no bid area), marks add on top
    out.set(it.id, q);
  }
  const bo = backouts(state);
  const rule = wallRule(state);   // 0.10 BK.42: the takeoff's measurement method (null = the default)
  const rep = new Map((state.groups || []).map((g) => [g.id, g.repeat]));
  for (const m of state.marks) {
    if (area !== undefined && (m.area || null) !== area) continue;      // one bid area (null: the marks in none)
    if (exclude && m.area && exclude.has(m.area)) continue;              // add alternates, out of the base bid (T17)
    const q = out.get(m.item);
    if (!q) continue;
    q.marks++;
    const sc = state.sheets[m.sheet]?.scale;
    const r = measureMark(m, sc?.ftPerUnit, q.item, rule);
    if (!r) { q.unscaled++; continue; }
    let s = q.bySheet.get(m.sheet);
    if (!s) q.bySheet.set(m.sheet, (s = { lengthFt: 0, areaSqft: 0, perimeterFt: 0, count: 0, marks: 0, openSqft: 0, juncSqft: 0, headSqft: 0 }));
    s.marks++;
    const k = rep.get(m.group) || 1;                       // a typical group's mark (T16) counts `repeat` times
    if (m.kind !== q.item.type) {                          // a second condition (T8): its own totals, measured plainly
      const zero = () => ({ lengthFt: 0, areaSqft: 0, perimeterFt: 0, count: 0, marks: 0 });
      const qc = ((q.conds ??= {})[m.kind] ??= zero()), sc2 = ((s.conds ??= {})[m.kind] ??= zero());
      for (const o of [qc, sc2]) { o.marks++; o.count += k; o.lengthFt += (r.lengthFt || 0) * k; o.areaSqft += (r.areaSqft || 0) * k; o.perimeterFt += (r.perimeterFt || 0) * k; }
      continue;
    }
    if (m.kind === 'count') { q.count += k; s.count += k; }
    else if (m.kind === 'linear') { q.lengthFt += r.lengthFt * k; s.lengthFt += r.lengthFt * k; q.count += k; s.count += k; q.openSqft += (r.openSqft || 0) * k; s.openSqft += (r.openSqft || 0) * k; q.juncSqft += (r.juncSqft || 0) * k; s.juncSqft += (r.juncSqft || 0) * k; q.headSqft += (r.headSqft || 0) * k; s.headSqft += (r.headSqft || 0) * k; }
    else {
      const cut = bo.cut(m, sc.ftPerUnit) * r.factor;     // back-outs (T14) that cover part of it, on the slope (T15)
      const a = Math.max(0, r.areaSqft - cut);
      q.areaSqft += a * k; s.areaSqft += a * k; q.backoutSqft += (r.areaSqft - a) * k; q.perimeterFt += r.perimeterFt * k; s.perimeterFt += r.perimeterFt * k; q.count += k; s.count += k;
    }
  }
  return out;
}

/**
 * Back-outs (T14): the marks of back-out items, by sheet, and what they take out of an area mark.
 *   const bo = backouts(state); bo.cut(mark, ftPerUnit) → square feet (0 when none applies)
 * A back-out applies to the area marks, on its sheet, of the items its item deducts from (`backoutOf`). Its outline
 * must be convex (rectangles, circles, any shape without an inward corner): one that is not deducts nothing and is
 * listed in `bad` (the app says so). Back-outs are not deducted from each other; overlapping back-outs would both count.
 */
export function backouts(state) {
  const items = new Map(state.items.map((i) => [i.id, i]));
  const bySheet = new Map(), bad = [];
  for (const m of state.marks) {
    const it = items.get(m.item);
    if (!it?.backout || m.kind !== 'area' || !it.backoutOf?.length) continue;
    if (!isConvex(m.pts) || m.holes?.length) { bad.push(m.id); continue; }
    let l = bySheet.get(m.sheet);
    if (!l) bySheet.set(m.sheet, (l = []));
    l.push({ m, of: new Set(it.backoutOf), box: bounds(m.pts) });
  }
  return {
    bad,
    any: bySheet.size > 0,
    cut(m, ftPerUnit) {
      const list = bySheet.get(m.sheet);
      if (!list || m.kind !== 'area' || !(ftPerUnit > 0)) return 0;
      const ob = bounds(m.pts);
      let a = 0;
      for (const b of list) {
        if (!b.of.has(m.item) || b.m.id === m.id) continue;
        if (b.box.minX >= ob.maxX || b.box.maxX <= ob.minX || b.box.minY >= ob.maxY || b.box.maxY <= ob.minY) continue;
        a += overlapArea(m.pts, m.holes || [], b.m.pts);
      }
      return a * ftPerUnit * ftPerUnit;
    },
  };
}

/**
 * A linear item's wall area in square feet, by the one stated rule (0.10 BK.11; quantities/rules.js 'wall.side', the function BimCraft's
 * schedules and IFC quantities use): gross = the counted run × the item's height, deductions = the openings its marks carry (`opens`),
 * net = gross less deductions. → { gross, deductions, net }; all 0 without a height.
 */
export function wallArea(it, t) {
  const head = t?.headSqft > 0 ? t.headSqft : 0;   // the wall above the opening head of every deducted segment: part of the gross, so of the net
  const w = wallSide({ length: t?.lengthFt || 0, height: it?.type === 'linear' ? it.heightFt || 0 : 0, ...(head ? { gross: (t?.lengthFt || 0) * (it?.heightFt || 0) + head } : {}), openings: [{ area: t?.openSqft || 0 }], ...(t?.juncSqft > 0 ? { cut: t.juncSqft } : {}) });
  return head ? { ...w, head } : w;
}
/**
 * 0.10 BK.42 (bk-measure-10): the measurement method a takeoff carries. state.method = { id, name, file? } (file: an office's own
 * pack, validated). BimCraft's hand-over sets it from the project; a takeoff without one is measured by the CadCraft default.
 *   methodOf(state) → { method, missing }   the pack in force (never null); missing: the id is not known here, the default is used
 *   wallRule(state) → methods.js methodRule for a wall face in square feet, or null under the default
 *   methodNote(state, tr) → "Measurement method: … Unchecked by a quantity surveyor." or '' under the default
 *   readMethod(raw) → the clean { id, name, file? } of an untrusted file, or null
 */
const SQFT = Object.freeze({ m2: 1 / 0.09290304, mm: 1 / 304.8 });
export function readMethod(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !/^[a-z0-9][a-z0-9._-]{0,79}$/.test(raw.id)) return null;
  const out = { id: raw.id, name: String(raw.name ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 120) };
  if (raw.file) { const r = cleanMethod(raw.file); if (r.method && r.method.id === raw.id && !builtinMethods().some((m) => m.id === raw.id)) out.file = r.method; }
  return out;
}
export function methodOf(state) {
  const s = state?.method;
  if (!s || !s.id) return { method: defaultMethod(), missing: false };
  const m = findMethod(s.id, s.file ? [s.file] : []);
  return m ? { method: m, missing: false } : { method: defaultMethod(), missing: true };
}
export function wallRule(state) {
  const { method } = methodOf(state);
  return isDefault(method) ? null : methodRule(method, 'wall.side', SQFT);
}
export function methodNote(state, tr = undefined) {
  const { method, missing } = methodOf(state);
  if (missing) return t('qty.method.missing', { id: state.method.id });
  return isDefault(method) ? '' : methodLine(method, tr || ((key, params) => t('qty.m.' + key, params)));
}
/** Formula variables for an item's totals (or one sheet's), in the item's own units. */
export function itemVars(it, t) {
  const lu = lengthUnitOf(it.unit);
  if (it.type === 'linear') {
    return { L: ftTo(t.lengthFt, lu), H: ftTo(it.heightFt, lu), A: sqftTo(wallArea(it, t).net, areaUnitOf(it.unit)), N: t.count };   // A: the NET wall area
  }
  if (it.type === 'area') return { A: sqftTo(t.areaSqft, it.unit), P: ftTo(t.perimeterFt, lu), H: ftTo(it.heightFt, lu), N: t.count };
  if (it.type === 'fixed') return { Q: t.fixed ?? it.qty ?? 0 };
  return { N: t.count };
}
/** A second condition's quantity (T8) in its unit, from its totals ({ lengthFt, areaSqft, count } or none). */
export function condQty(c, t) {
  if (!t) return 0;
  return c.kind === 'linear' ? ftTo(t.lengthFt, lengthUnitOf(c.unit)) : c.kind === 'area' ? sqftTo(t.areaSqft, c.unit) : t.count;
}
/** The item's own quantity in its unit. */
export function itemQty(it, t) {
  const v = itemVars(it, t);
  return it.type === 'linear' ? v.L : it.type === 'area' ? v.A : it.type === 'fixed' ? v.Q : v.N;
}

/**
 * The priced estimate: a row per item and per component, extended in cents.
 *   qty → qty × (1 + waste) → × material rate, × labor rate (each rounded to the cent) → total
 * A component whose formula fails gets `error` and no amounts; the estimate is then `incomplete`.
 * `elsewhere` (itemsElsewhere): the items whose components come to 0 because `q` is a part of the job they are not in.
 */
export function estimate(state, q = quantities(state), elsewhere = null) {
  const rows = [];
  let mat = 0, lab = 0, errors = 0, unscaled = 0, hours = 0, workerHours = 0;
  for (const it of state.items) {
    const t = q.get(it.id);
    const vars = itemVars(it, t);
    const qty = itemQty(it, t);
    const row = priced({ kind: 'item', itemId: it.id, name: it.name, unit: UNITS[it.unit].label, qty, waste: it.waste, mat: it.mat, lab: it.lab, type: it.type, ...(it.crew ? { crew: it.crew } : {}) });
    if (row.work) { hours += row.work.hours; workerHours += row.work.workerHours; }
    row.unscaled = t.unscaled;
    row.marks = t.marks - Object.values(t.conds || {}).reduce((n, c) => n + c.marks, 0);
    if (it.heightFt > 0 && (it.type === 'linear' || it.type === 'area')) row.height = lengthText(it.heightFt, lengthUnitOf(it.unit) === 'm');   // for the Notes: the price library reads it back
    if (t.backoutSqft > 0) row.backout = { value: sqftTo(t.backoutSqft, it.unit), unit: UNITS[it.unit].label };
    if (it.type === 'linear' && it.heightFt > 0) {
      const wa = wallArea(it, t), au = areaUnitOf(it.unit);
      row.wallArea = { value: vars.A, unit: au, ...(wa.deductions > 0 ? { gross: sqftTo(wa.gross, au), deductions: sqftTo(wa.deductions, au) } : {}), ...(wa.junctions > 0 ? { junctions: sqftTo(wa.junctions, au) } : {}), ...(wa.head > 0 ? { head: sqftTo(wa.head, au) } : {}) };   // 0.10 BK.11: net, and what was taken out; BK.42: what the junctions took off the gross
    }
    if (it.type === 'area') row.perimeter = { value: vars.P, unit: lengthUnitOf(it.unit) === 'm' ? 'm' : 'LF' };
    if (it.type === 'fixed' && it.origin) row.origin = it.origin;
    if (it.type === 'count' && it.given !== undefined) { row.given = it.given; if (it.origin) row.origin = it.origin; }
    if (it.note) row.note = it.note;
    unscaled += t.unscaled;
    rows.push(row);
    mat += row.matExt; lab += row.labExt;
    for (const c of it.conds || []) {                      // T8: each second condition priced on its own row
      const cr = priced({ kind: 'condition', itemId: it.id, cond: c.kind, name: it.name, unit: UNITS[c.unit].label, qty: condQty(c, t.conds?.[c.kind]), waste: c.waste, mat: c.mat, lab: c.lab, type: c.kind });
      cr.marks = t.conds?.[c.kind]?.marks || 0;
      rows.push(cr);
      mat += cr.matExt; lab += cr.labExt;
    }
    for (const c of it.components) {
      const p = parse(c.formula, VARS[it.type]);
      let cr;
      if (!p.ok) cr = { kind: 'component', itemId: it.id, compId: c.id, name: c.name, unit: c.unit, error: p.error, waste: c.waste, mat: c.mat, lab: c.lab };
      else {
        try { const n = evaluate(p.ast, vars); cr = priced({ kind: 'component', itemId: it.id, compId: c.id, name: c.name, unit: c.unit, qty: elsewhere?.has(it.id) ? 0 : n, waste: c.waste, mat: c.mat, lab: c.lab }); }
        catch (err) { cr = { kind: 'component', itemId: it.id, compId: c.id, name: c.name, unit: c.unit, error: err.message, waste: c.waste, mat: c.mat, lab: c.lab }; }
      }
      cr.formula = c.formula;
      if (cr.error) errors++;
      else { mat += cr.matExt; lab += cr.labExt; }
      rows.push(cr);
    }
  }
  const noRate = flagNoRate(rows);   // 0.10 BK.62: lines with a quantity and no rate at all
  return { rows, matTotal: mat, labTotal: lab, total: mat + lab, errors, unscaled, incomplete: errors > 0 || unscaled > 0, hours, workerHours, days: hours / CREW_DAY, noRate };
}

/**
 * 0.10 BK.62: the lines that have a quantity and no rate. A line is priced when it has a material or a labor rate; an item with
 * none of its own is still priced when one of its components or second conditions is (an assembly is priced through its parts).
 * Sets `noRate` on those rows and returns how many. A formula error or a subcontract line is not a missing rate.
 */
export function flagNoRate(rows) {
  const has = (r) => (r.mat || 0) !== 0 || (r.lab || 0) !== 0 || !!r.crew;
  const pricedParts = new Set(rows.filter((r) => (r.kind === 'component' || r.kind === 'condition') && !r.error && has(r)).map((r) => r.itemId));
  let n = 0;
  for (const r of rows) {
    delete r.noRate;
    if (r.error || r.kind === 'subcontract' || r.awarded || !(r.qty > 0) || has(r)) continue;
    if (r.kind === 'item' && pricedParts.has(r.itemId)) continue;
    r.noRate = true; n++;
  }
  return n;
}
/** The rows with no rate, as the assistant tools and the sign-off dialog list them. */
export const missingRates = (est) => est.rows.filter((r) => r.noRate).map((r) => ({ kind: r.kind, itemId: r.itemId, ...(r.compId ? { compId: r.compId } : {}), ...(r.cond ? { cond: r.cond } : {}), name: r.name, unit: r.unit, qty: r.qty }));
/** The figures of an estimate that a sign-off covers (tables/signoff.js): one line per row, in order. */
export const estimateLines = (est) => est.rows.map((r) => ({ key: r.kind + ':' + (r.itemId || r.pkg || '') + ':' + (r.compId || r.cond || ''), name: r.name, qty: r.error ? 0 : r.qty, unit: r.unit, waste: r.waste, mat: r.mat, lab: r.lab, total: r.error ? 0 : r.total }));
// ---- MW.446: hand over ----
export const HANDOVER_FORMAT = 'cc-handover';
/** A print of one mark's figures (item, points, holes, cut-outs): a mark whose print changed is unseen again. */
export function markSig(m) {
  const text = JSON.stringify([m.item, m.kind, m.pts, m.holes || [], m.deducts || [], m.opens || [], m.pitch ?? null, m.slopes || null]);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
/** The marks, the ones seen, the lines with no rate, the pages (of the open plans) with no marks. `model` (optional) says which marks were seen. */
export function reviewCounts(state, model = null) {
  const seen = (m) => state.reviewed?.[m.id] === markSig(m);
  const est = baseEstimate(state);
  const withMarks = new Set(state.marks.map((m) => m.sheet));
  let pages = 0, empty = 0;
  for (const f of state.files) for (let i = 0; i < (f.pages || 0); i++) { pages++; if (!withMarks.has(sheetKey(f.hash, i))) empty++; }
  return { marks: state.marks.length, seen: state.marks.filter(seen).length, noRate: missingRates(est).length, pages, emptyPages: empty };
}
const handoverOut = (h) => ({ format: h.format, version: h.version, by: h.by, ...(h.role ? { role: h.role } : {}), at: h.at, signoff: { ...h.signoff }, review: { ...h.review }, seal: h.seal });
/** A handover member of an untrusted file → a clean record, or null. */
export function cleanHandover(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw) || raw.format !== HANDOVER_FORMAT || raw.version !== 1) return null;
  const so = cleanSignoff(raw.signoff);
  if (!so || typeof raw.seal !== 'string' || !/^[0-9a-f]{16}$/.test(raw.seal) || Number.isNaN(Date.parse(raw.at))) return null;
  const n = (v) => (Number.isInteger(v) && v >= 0 && v < 1e7 ? v : 0);
  const r = raw.review && typeof raw.review === 'object' ? raw.review : {};
  return { format: HANDOVER_FORMAT, version: 1, by: str(raw.by, 120) || so.by, ...(str(raw.role, 80) ? { role: str(raw.role, 80) } : {}), at: new Date(Date.parse(raw.at)).toISOString(), signoff: so, seal: raw.seal,
    review: { marks: n(r.marks), seen: n(r.seen), noRate: n(r.noRate), pages: n(r.pages), emptyPages: n(r.emptyPages) } };
}
/** Is the estimate still the one that was signed? */
export function signoffHolds(state) {
  if (!state.signoff) return false;
  const est = baseEstimate(state);
  return holds(state.signoff, estimateLines(est), est.total);
}


/**
 * The items that are not in a part of the job: one bid area (`area`; null: no bid area) or the base bid (`exclude`, the add
 * alternates), the same choices as quantities(). A formula can give a quantity with nothing measured (`1`, `max(1, ceil(N / 12))`),
 * so 0 marks alone do not make an item's components 0. An item is where its marks are; a typed quantity is in its bid area; a count
 * from a file, and an item nothing is measured for yet, are in no bid area.
 */
function itemsElsewhere(state, { area, exclude }) {
  const inPart = (a) => (area !== undefined ? a === area : !exclude.has(a));
  const marked = new Set(), here = new Set();
  for (const m of state.marks) { marked.add(m.item); if (inPart(m.area || null)) here.add(m.item); }
  const out = new Set();
  for (const it of state.items) {
    const noMarks = it.type === 'fixed' || it.given > 0 || !marked.has(it.id);   // it counts somewhere without a mark there
    const at = it.type === 'fixed' ? it.area || null : null;
    if (!here.has(it.id) && !(noMarks && inPart(at))) out.add(it.id);
  }
  return out;
}

/**
 * The estimate of each bid area (T12): [{ area: {id, name} | null (marks in no bid area), est }], in the
 * bid areas' order, then "no bid area" — only areas that hold marks or something to price, and "no bid area" only when the
 * takeoff has areas. Assembly formulas run on each area's own totals. The rows of all areas add up to the job when no
 * formula rounds and no item with a fixed or minimum quantity is in more than one (as on a real bid).
 */
export function areaEstimates(state) {
  const out = [];
  if (!state.areas?.length) return out;
  const used = new Set(state.marks.map((m) => m.area || null));
  for (const it of state.items) if ((it.type === 'fixed' && it.qty > 0) || it.given > 0) used.add(it.area || null);   // typed quantities (TK.5+) too
  for (const a of [...state.areas, null]) {
    const part = { area: a ? a.id : null }, est = estimate(state, quantities(state, part), itemsElsewhere(state, part));
    if (used.has(part.area) || est.rows.some((r) => r.kind === 'component' && r.qty)) out.push({ area: a, est });
  }
  return out;
}

/** The bid areas that are add alternates (T17): their marks are not in the base bid. */
export const addAlternates = (state) => new Set((state.areas || []).filter((a) => a.alt === 'add').map((a) => a.id));

/**
 * The base bid (T17): the estimate without the add alternates' marks. Without alternates, the whole estimate. The bids chosen
 * for packages (0.7 B3, `state.awards`) are the packages' prices in it; `{ awards: false }` is the estimate at our own prices
 * (what leveling compares the bids with).
 */
export function baseEstimate(state, { awards = true } = {}) {
  const ex = addAlternates(state);
  const est = ex.size ? estimate(state, quantities(state, { exclude: ex }), itemsElsewhere(state, { exclude: ex })) : estimate(state);
  const out = awards ? applyAwards(state, est) : est;
  if (awards) out.noRate = flagNoRate(out.rows);   // 0.10 BK.62: a package given to a subcontractor is not a missing rate
  return out;
}

/**
 * The alternates (T17), in bid area order: [{ area, alt, est, amount }]. `amount` (cents) is what taking the alternate does
 * to the base bid: + the add's cost, − the deduct's cost. Only items with marks in the area count (and their assemblies):
 * an item's assembly is not priced in an alternate it has no marks in.
 */
export function alternates(state) {
  const out = [];
  for (const a of state.areas || []) {
    if (!a.alt) continue;
    const part = { area: a.id }, elsewhere = itemsElsewhere(state, part);
    const est = estimate(state, quantities(state, part), elsewhere);
    const rows = est.rows.filter((r) => !elsewhere.has(r.itemId));
    const total = rows.reduce((n, r) => n + (r.error ? 0 : r.total), 0);
    out.push({ area: a, alt: a.alt, est: { ...est, rows, total, matTotal: rows.reduce((n, r) => n + (r.error ? 0 : r.matExt), 0), labTotal: rows.reduce((n, r) => n + (r.error ? 0 : r.labExt), 0) }, amount: a.alt === 'add' ? total : -total });
  }
  return out;
}

function priced(r) {
  const qtyW = withWaste(r.qty, r.waste);
  const matExt = extendCents(qtyW, r.mat);
  if (r.crew) {                                            // T18: labor from the crew's hours; `lab` shows the rate it comes to
    const work = crewWork(r.crew, qtyW);
    return { ...r, lab: work.rate, qtyW, matExt, labExt: work.labExt, total: matExt + work.labExt, work };
  }
  const labExt = extendCents(qtyW, r.lab);
  return { ...r, qtyW, matExt, labExt, total: matExt + labExt };
}

/** Per-sheet breakdown rows: [{ sheet, itemId, qty, unit }] in the item's unit. */
export function sheetBreakdown(state, q = quantities(state)) {
  const rows = [];
  for (const it of state.items) {
    for (const [sheet, t] of q.get(it.id).bySheet) {
      const own = t.marks - Object.values(t.conds || {}).reduce((n, c) => n + c.marks, 0);
      if (own || !t.conds) rows.push({ sheet, itemId: it.id, name: it.name, unit: UNITS[it.unit].label, qty: itemQty(it, t), marks: own });
      for (const c of it.conds || []) if (t.conds?.[c.kind]) rows.push({ sheet, itemId: it.id, cond: c.kind, name: it.name, unit: UNITS[c.unit].label, qty: condQty(c, t.conds[c.kind]), marks: t.conds[c.kind].marks });
    }
  }
  return rows;
}
