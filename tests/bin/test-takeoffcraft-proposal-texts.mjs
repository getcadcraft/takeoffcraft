#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The proposal says all that was typed and lists what the price covers. Terms, Inclusions and Exclusions over 4,000 characters
 * (To and From over 400, Project over 200) were cut when they were stored, without a word: the proposal and the saved file held
 * terms that stopped in the middle of a sentence. And Scope left out typed quantities and counts from a file, whose cost is in the
 * price. Checked here: the dialog's own code on stand-in page elements, the saved file, and the words of the proposal, set in pdf-lib's own fonts.
 * Run: node bin/test-takeoffcraft-proposal-texts.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, readProject, baseEstimate, alternates, sheetKey } = await load('model.js');
const { bidSummary, normalBid, proposalPdf } = await load('bid.js');
const { mountDialogs } = await load('dialogs-ui.js');
const { addBid, setAward } = await load('level.js');
const PDFLib = await import(pathToFileURL(path.join(REPO, 'public_html/assets/vendor/pdf-lib/current/pdf-lib.esm.js')).href);
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x).slice(0, 400) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

// ---- stand-ins for the page: just what the dialog's code touches ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.dataset = {}; this.style = {}; this.kids = []; this.on = {}; this.set = new Set(); this.value = ''; this.hidden = false; }
  get classList() { return { add: (c) => this.set.add(c), remove: (c) => this.set.delete(c), contains: (c) => this.set.has(c) }; }
  addEventListener(k, fn) { (this.on[k] ??= []).push(fn); }
  dispatchEvent(e) { for (const fn of this.on[e.type] || []) fn({ target: this, preventDefault() {}, ...e }); }
  setAttribute(k, v) { this[k] = v; }
  removeAttribute(k) { delete this[k]; }
  append(...kids) { for (const k of kids) { if (k instanceof Node) k.parent = this; this.kids.push(k); } }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector(s) { return all(this).find((n) => (s === 'dialog.tc-dialog[open]' ? n.tagName === 'DIALOG' : s === '[role="alert"]' && n.role === 'alert')) || null; }
  querySelectorAll() { return []; }
  showModal() {}
  focus() { Node.active = this; }
  close() { this.dispatchEvent({ type: 'close' }); }
  remove() { this.parent.kids = this.parent.kids.filter((k) => k !== this); }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  set textContent(v) { this.kids = [String(v)]; }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
/** The words a person can read: nothing under a hidden element. */
const seen = (n) => (n instanceof Node ? (n.hidden === true || n.hidden === '' ? '' : n.kids.map(seen).join(' ')) : String(n));
globalThis.document = { createElement: (tag) => new Node(tag) };

/** Export › Bid summary & proposal…: `type(box, text)` is typing or pasting and then leaving the box; `press('ok')` is Proposal PDF. */
function openDialog(model) {
  const root = new Node('div'), said = [];
  const { bidDialog } = mountDialogs({ model, files: [], status: (s) => said.push(s), settings: {}, root, host: { download() {} }, est: baseEstimate(model.state) });
  const done = bidDialog();
  const dlg = () => all(root).find((n) => n.tagName === 'DIALOG'), box = (k) => all(root).find((n) => n.dataset.bid === k);
  return {
    box, said, done,
    open: () => !!dlg(),
    words: () => (dlg() ? seen(dlg()) : ''),
    put(k, text) { const n = box(k); if (!n) return; n.value = text; n.dispatchEvent({ type: 'input' }); dlg().dispatchEvent({ type: 'input' }); },   // typing bubbles to the dialog
    type(k, text) { this.put(k, text); box(k)?.dispatchEvent({ type: 'change' }); },
    press(key) { if (key === 'ok') dlg()?.dispatchEvent({ type: 'submit' }); else dlg()?.close(); },
  };
}
const saved = (model) => JSON.parse(JSON.stringify(model.toJSON()));
/** The proposal's words as they are drawn: [{ s, x, y, page }] in order, measured with pdf-lib's own fonts. */
async function drawn(model) {
  const out = [], real = await PDFLib.PDFDocument.create();
  let pages = 0;
  const doc = {
    setTitle() {}, setCreator() {}, setProducer() {}, save: async () => null, embedFont: (name) => real.embedFont(name),
    addPage() { const page = pages++; return { drawText: (words, o) => out.push({ s: words, x: o.x, y: o.y, page }), drawLine() {} }; },
  };
  await proposalPdf({ PDFDocument: { create: async () => doc }, StandardFonts: PDFLib.StandardFonts, rgb: PDFLib.rgb }, { state: model.state, est: baseEstimate(model.state), alts: alternates(model.state) });
  return out.filter((w) => !w.s.startsWith('Page '));
}
/** The lines of one section: from its heading to the next one. */
const section = (d, from, to) => d.slice(d.findIndex((w) => w.s === from) + 1, d.findIndex((w) => w.s === to));

function job() {
  const model = new Takeoff();
  model.addItem({ name: 'Whole job', type: 'fixed', unit: 'LS', qty: 1, mat: 1000 * 10000 });
  return model;
}
/** `n` characters of numbered clauses, so that a missing end shows. */
const clauses = (n) => { let s = ''; for (let i = 1; s.length < n; i++) s += `Clause ${i}: the work is paid as agreed.\n`; return s.slice(0, n - 4) + ' end'; };
const LIMITS = { project: 200, to: 400, by: 400, incl: 4000, excl: 4000, terms: 4000 };
const NAMES = { project: 'Project', to: 'To', by: 'From', incl: 'Inclusions', excl: 'Exclusions', terms: 'Terms' };

// ---- a text at the limit is taken whole, one character more is refused and said ----
for (const [k, max] of Object.entries(LIMITS)) {
  const model = job(), d = openDialog(model), line = (n) => clauses(n).replace(/\n/g, ' ');
  const fits = k === 'project' ? line(max) : clauses(max), over = k === 'project' ? line(max + 1) : clauses(max + 1);
  d.type(k, fits);
  eq(model.bid()[k], fits, `${NAMES[k]}: ${max} characters are kept as typed`);
  eq(readProject(saved(model)).state.bid[k], fits, `${NAMES[k]}: and saved and read back`);
  const quiet = d.words(), steps = model.undoStack.length;
  d.put(k, over);
  const says = (s) => s.includes(NAMES[k]) && s.includes(max.toLocaleString('en-US')) && s.includes((max + 1).toLocaleString('en-US'));
  ok(says(d.words()) && !says(quiet), `${NAMES[k]}: ${max + 1} characters: a message names the box, the limit and the length as soon as they are in it`, d.words().slice(-300));
  d.box(k).dispatchEvent({ type: 'change' });
  eq([model.bid()[k] === fits, model.undoStack.length === steps], [true, true], `${NAMES[k]}: the text that is too long is not stored cut, and is no undo step`);
  eq(d.box(k)?.value, over, `${NAMES[k]}: it stays in the box, to be shortened`);
  d.press('ok');
  await new Promise((r) => setTimeout(r, 0));
  ok(d.open() && !d.said.length && says(d.words()) && Node.active === d.box(k), `${NAMES[k]}: Proposal PDF makes none, says why, and goes to the box in the open dialog`, d.said);
  d.type(k, 'Short');
  ok(model.bid()[k] === 'Short' && !says(d.words()) && !d.box(k)?.classList.contains('is-invalid'), `${NAMES[k]}: shortened, it is taken and the message goes`, d.words().slice(-300));
  d.press('ok');
  await d.done;
  ok(!d.open() && d.said.length === 1, `${NAMES[k]}: and Proposal PDF goes on, the dialog closes`, d.said);     // what the proposal holds is checked below: only the page can load 'pdf-lib' by its name
}

// ---- closing the dialog with a text that is too long: said, and what was there before stays ----
{
  const model = job(), d = openDialog(model);
  d.type('terms', 'Valid for 30 days.');
  d.type('terms', clauses(5000)); d.type('to', 'x'.repeat(401));
  d.press('cancel');
  await d.done;
  ok(d.said.length === 1 && ['Terms', '4,000', '5,000', 'To', '400', '401'].every((w) => d.said[0].includes(w)), 'closing says which texts were not kept', d.said);
  eq([model.bid().terms, model.bid().to], ['Valid for 30 days.', ''], 'the texts from before stay');
  const again = openDialog(model);
  again.press('cancel');
  await again.done;
  eq(again.said, [], 'closing with nothing too long says nothing');
}

// ---- a pasted text is measured as it is kept ----
{
  const model = job(), d = openDialog(model);
  d.type('terms', clauses(3999).replace(/\n/g, '\r\n'));      // Windows line ends count as one character, as in the file
  eq(model.bid().terms, clauses(3999), 'line ends of another system do not count twice');
  d.press('cancel');
  await d.done;
}

// ---- a takeoff from an older version keeps its texts ----
{
  const old = { ...saved(job()), bid: { burden: 0, tax: 0, overhead: 0, profit: 0, bond: 0, to: clauses(400), project: 'x'.repeat(200), by: clauses(400), incl: clauses(4000), excl: clauses(4000), terms: clauses(4000), items: true } };
  const back = readProject(old);
  eq(normalBid(back.state.bid), old.bid, 'a takeoff saved by an older version opens with the same texts');
  const model = job();
  model.state = back.state;
  const d = openDialog(model), steps = model.undoStack.length;
  for (const k of Object.keys(LIMITS)) { d.box(k).dispatchEvent({ type: 'input' }); d.box(k).dispatchEvent({ type: 'change' }); }
  eq([model.undoStack.length, saved(model).bid], [steps, old.bid], 'its texts, at the limit, pass the dialog unchanged');
  d.press('cancel');
  await d.done;
  eq(d.said, [], 'and nothing is said about them');
}

// ---- all of it is on the paper ----
{
  const model = job();
  model.setBid({ terms: clauses(4000), incl: 'TAPING AND FINISHING WITH ALL WORK '.repeat(114).trim(), excl: 'Paint', to: Array.from({ length: 130 }, (_, i) => i + 1).join('\n') });
  const d = await drawn(model);
  eq(section(d, 'Terms', 'Acceptance').map((w) => w.s).join(' ').split(/\s+/), clauses(4000).split(/\s+/), 'the proposal has the terms to the last word');
  const incl = section(d, 'Inclusions', 'Exclusions').filter((w) => w.s !== '•');
  eq(incl.map((w) => w.s).join(' '), model.bid().incl, 'and a long inclusion in capitals, whole');
  const low = d.filter((w) => w.y < 54);
  eq(low.map((w) => w.s), [], 'nothing runs off the bottom of a page');
}

// ---- Scope: what the price covers ----
const hash = 'a'.repeat(64), sheet = sheetKey(hash, 0), $ = (v) => v * 10000;
function plan() {
  const model = new Takeoff();
  model.addFile({ hash, name: 'plan.pdf', size: 1, pages: 1 });
  model.setScale(sheet, { method: 'preset', preset: 'a1/4', ftPerUnit: 1 / 18, label: '1/4"', cal: null });
  return model;
}
const scope = async (model, to = 'Acceptance') => {
  const d = await drawn(model);
  if (!d.some((w) => w.s === 'Scope')) return [];
  const by = new Map();
  for (const w of section(d, 'Scope', to)) { const k = w.page + ':' + w.y; by.set(k, w.x < 300 ? w.s + ' | ' + (by.get(k) || '') : (by.get(k) || '') + w.s); }
  return [...by.values()];
};
{
  const model = plan();
  const wall = model.addItem({ name: 'GWB', type: 'linear', mat: $(10) });
  model.addMark({ item: wall, sheet, pts: [{ x: 0, y: 0 }, { x: 1800, y: 0 }] });          // 1800 / 18 = 100 ft
  model.addItem({ name: 'Excavation', type: 'fixed', unit: 'CY', qty: 250, lab: $(12) });
  model.addItem({ name: 'Mobilization', type: 'fixed', unit: 'LS', qty: 1, lab: $(1500) });
  model.addItem({ name: 'Rebar', type: 'fixed', unit: 'TON', qty: 0.125, mat: $(2000) });
  model.addItem({ name: 'Fill', type: 'fixed', unit: 'CY', qty: 80.45678, origin: { app: 'CivilCraft', project: 'Site', key: 'earthwork:fill' }, lab: 0 });
  model.addItem({ name: 'Doors', type: 'count', given: 24, mat: $(300) });
  const tags = model.addItem({ name: 'Windows', type: 'count', given: 1200, mat: $(1) });
  model.addMark({ item: tags, sheet, pts: [{ x: 5, y: 5 }] });
  model.addItem({ name: 'Nothing typed', type: 'fixed', unit: 'LS', qty: 0, lab: $(900) });
  model.addItem({ name: 'Not taken off', type: 'area', mat: $(3) });
  model.addItem({ name: 'None in the file', type: 'count', given: 0, mat: $(5) });
  // GWB 100 × 10 = 1,000; Excavation 250 × 12 = 3,000; Mobilization 1,500; Rebar 0.125 × 2,000 = 250; Doors 24 × 300 = 7,200;
  // Windows (1,200 + 1 mark) × 1 = 1,201; Fill has no rate: together 14,151
  eq(bidSummary(baseEstimate(model.state), model.bid()).total, 1415100, 'the price holds the typed quantities and the counts from a file');
  eq(await scope(model), ['GWB | 100 LF', 'Excavation | 250 CY', 'Mobilization | 1 LS', 'Rebar | 0.125 ton', 'Fill | 80.46 CY', 'Doors | 24 EA', 'Windows | 1,201 EA'],
    'Scope lists them with their quantities, and leaves out what comes to nothing');
  ok(!(await scope(model)).some((s) => s.includes('$')), 'with no prices in it');
  model.setBid({ items: false });
  eq(await scope(model), [], 'unticked, there is no Scope');
}
{
  // a typed quantity in an add alternate is not in the base bid's price: not in its scope either
  const model = plan(), base = model.addArea('Base'), alt = model.addArea('Deck');
  model.setAreaAlt(alt, 'add');
  model.addItem({ name: 'Footings', type: 'fixed', unit: 'CY', qty: 8, area: base, mat: $(100) });
  model.addItem({ name: 'Deck boards', type: 'fixed', unit: 'SF', qty: 300, area: alt, mat: $(4) });
  model.addItem({ name: 'Posts', type: 'count', given: 6, mat: $(20) });
  eq(bidSummary(baseEstimate(model.state), model.bid()).total, 92000, 'base bid: 8 × 100 + 6 × 20 = $920.00');
  eq(await scope(model), ['Footings | 8 CY', 'Posts | 6 EA'], 'an add alternate\'s typed quantity stays out of the scope of the price');
}
{
  // a package given to a subcontractor: its typed quantities are in the price through the bid, and in the scope
  const model = plan();
  model.addItem({ name: 'Ceilings', type: 'fixed', unit: 'SF', qty: 900, csi: '09 51 13', mat: $(5) });
  model.addItem({ name: 'Cleaning', type: 'fixed', unit: 'LS', qty: 1, csi: '01 74 23', lab: $(400) });
  setAward(model, '09', addBid(model, { pkg: '09', bidder: 'Northside Ceilings', amount: 380000 }));
  eq(bidSummary(baseEstimate(model.state), model.bid()).total, 420000, 'the bid of $3,800.00 and our $400.00');
  eq(await scope(model), ['Ceilings | 900 SF', 'Cleaning | 1 LS'], 'a package given to a subcontractor is in the scope by its items, without the bidder');
}
{
  // measured on a sheet without a scale: still listed, as before (the note under the price says that it could not be measured)
  const model = new Takeoff();
  model.addFile({ hash, name: 'plan.pdf', size: 1, pages: 1 });
  const wall = model.addItem({ name: 'GWB', type: 'linear', mat: $(10) });
  model.addMark({ item: wall, sheet, pts: [{ x: 0, y: 0 }, { x: 1800, y: 0 }] });
  eq(await scope(model), ['GWB | 0 LF'], 'a mark on a sheet without a scale is listed as it was');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
