#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Quantities that come in again. A tag schedule under another file name (a browser saves a second download as "doors (1).csv") is never
 * added on top of the first without a question; what is no longer in a schedule is said; and the note that came with an imported quantity
 * stays with it. Goes through the Tags dialog's own code (the page is a stand-in here). Every figure below is worked out by hand.
 * Run: node bin/test-takeoffcraft-quantities-again.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, readProject, estimate } = await load('model.js');
const { readQuantities, importQuantities } = await load('fixedqty.js');
const { mountProject } = await load('project-ui.js');
const { mountTagQty } = await load('tagqty-ui.js');
const { mountItemFields } = await load('item-fields-ui.js');
const { quantitiesFile } = await load('ifc/ifc43.js');
const { estimateCsv } = await load('export.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);

class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; this.disabled = false; }
  addEventListener(type, fn) { this.on[type] = fn; }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector() { return null; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  remove() {}
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
}
globalThis.document = { createElement: (tag) => new Node(tag) };
globalThis.window = globalThis;
/** Every node under `n` that carries data-<key>. */
const all = (n, key) => n.kids.filter((k) => k instanceof Node).flatMap((k) => [...(key in k.dataset ? [k] : []), ...all(k, key)]);

/** The app's Tags button with takeoff `t` open. pick(csv, file name) picks a file; the rest is what a person sees and can do then. */
function app(t) {
  const root = new Node('main');
  let said = '';
  const status = (s) => { said = s; }, itemList = (names) => names.map((n) => '"' + n + '"').join(', ');
  const P = mountProject({ ST: {}, ui: {}, model: t, files: [], app: {}, view: {}, host: {}, root, status, busy() {}, setActive() {}, itemList });
  const T = mountTagQty({ root, model: t, status, importFile: P.importQuantityFile, itemList });
  const dlg = () => root.kids[root.kids.length - 1];
  const question = () => all(dlg(), 'tagqtyAs')[0];
  return {
    open() { T.open(); },
    async pick(csv, name) { said = ''; T.open(); await T.drive.load({ name, text: async () => csv }); },
    shown: () => dlg().textContent,
    said: () => said,
    isOpen: () => dlg().open,
    /** The question's answers, null when nothing is asked. */
    answers: () => question()?.kids.map((o) => o.textContent) ?? null,
    answer(text) { const s = question(), o = s?.kids.find((x) => x.textContent.includes(text)); if (!o) { ok(false, 'an answer with ' + text); return; } s.value = o.value; s.on.change({ target: s }); },
    canAdd: () => !all(dlg(), 'tagqtyAdd')[0].disabled,
    add() { T.drive.add(); return said; },
  };
}
const list = (t) => t.state.items.map((i) => i.name + ' ' + i.qty + ' ' + i.unit);
const bring = (t, json) => importQuantities(t, readQuantities(json));
const DOORS = 'Tag,Count\nD1,4\nD2,6\n';
/** A takeoff with doors.csv in it: D2 6 and D1 4, D1 named and priced by the estimator. */
async function doors() {
  const t = new Takeoff(), a = app(t);
  await a.pick(DOORS, 'doors.csv');
  a.add();
  t.updateItem(t.state.items[1].id, { name: 'Flush door', mat: 1000000, waste: 500 });
  return { t, a };
}

// ---- the same schedule under another file name
{
  const { t, a } = await doors();
  same(list(t), ['D2 6 EA', 'Flush door 4 EA'], 'first time: added, nothing is asked');
  same(estimate(t.state).total, 42000, '4 doors + 5 % = 4.2 at $100.00 = $420.00');
  await a.pick('Tag,Count\nD1,5\nD2,6\n', 'doors (1).csv');
  ok(a.answers()?.length === 3 && a.answers()[1].includes('doors') && a.answers()[1].includes('2 tags'), 'it asks: nothing chosen yet, doors again, another schedule', a.answers());
  ok(!a.canAdd() && a.shown().includes('added as another schedule, they count twice'), 'nothing can be added before the answer, and it says why', a.shown());
  a.add();
  ok(t.state.items.length === 2 && t.item(t.state.items[1].id).qty === 4 && a.isOpen(), 'adding without an answer changes nothing', list(t));
  a.answer('doors');
  ok(a.canAdd(), 'the answer is taken');
  const said = a.add();
  same(list(t), ['D2 6 EA', 'Flush door 5 EA'], 'the same schedule again: its quantities take the new numbers');
  ok(said.includes('0 added, 1 updated, 1 unchanged') && !a.isOpen(), 'and that is said', said);
  const d = t.state.items[1];
  ok(d.mat === 1000000 && d.waste === 500 && d.origin.project === 'doors', 'name, rate and waste stay, and it is still "doors"', d);
  same(estimate(t.state).total, 52500, '5 doors + 5 % = 5.25 at $100.00 = $525.00, not both schedules together');
  t.undo();
  same(list(t), ['D2 6 EA', 'Flush door 4 EA'], 'one Undo takes it back');
  await a.pick(DOORS, 'doors.csv');
  ok(a.answers() === null && a.canAdd(), 'under its own name nothing is asked');
  ok(a.add().includes('0 added, 0 updated, 2 unchanged'), 'nor changed', a.said());
}
{
  // a schedule of its own that shares tags: level 2 has 3 of D1 as well, and the job needs 4 + 3
  const { t, a } = await doors();
  await a.pick('Tag,Count\nD1,3\n', 'doors level 2.csv');
  a.answer('Another schedule');
  a.add();
  same(list(t), ['D2 6 EA', 'Flush door 4 EA', 'D1 3 EA'], 'another schedule is added as well');
  await a.pick('Tag,Count\nD1,2\n', 'doors level 2.csv');
  ok(a.answers() === null, 'from then on it is known by its own name', a.answers());
  a.add();
  same(list(t), ['D2 6 EA', 'Flush door 4 EA', 'D1 2 EA'], 'and updates its own quantities only');
  // both are offered now, the one with the most tags in common first
  await a.pick(DOORS, 'export.csv');
  ok(a.answers()?.length === 4 && a.answers()[1].includes('"doors"') && a.answers()[1].includes('2 tags') && a.answers()[2].includes('"doors level 2"') && a.answers()[2].includes('1 tag)'), 'every earlier schedule with one of these tags', a.answers());
  a.answer('"doors level 2"');
  a.add();
  same(list(t), ['D2 6 EA', 'Flush door 4 EA', 'D1 4 EA', 'D2 6 EA'], 'the one that was chosen is updated, and only that one');
}
{
  const { t, a } = await doors();
  await a.pick('Tag,Count\nW1,8\n', 'windows.csv');
  ok(a.answers() === null && a.canAdd(), 'a schedule with none of the tags: nothing is asked', a.answers());
  a.add();
  same(list(t), ['D2 6 EA', 'Flush door 4 EA', 'W1 8 EA'], 'and it is added');
  // the answer belongs to one file, so the next one is asked about again
  await a.pick(DOORS, 'doors (1).csv');
  a.answer('Another schedule');
  await a.pick(DOORS, 'doors (2).csv');
  ok(!a.canAdd() && a.answers()?.length === 3, 'another file picked: asked again');
  // the dialog closed without adding, then opened again: perhaps on another takeoff
  a.answer('Another schedule');
  a.open();
  ok(!a.canAdd() && a.answers()?.length === 3, 'the dialog opened again: asked again');
  // the file name of the windows, with the doors in it
  await a.pick(DOORS, 'windows.csv');
  ok(!a.canAdd() && a.answers()?.[1].includes('"doors"'), 'a known file name does not hide that its tags are another schedule\'s', a.answers());
  // a saved takeoff asks as well
  const b = new Takeoff();
  b.load(JSON.parse(JSON.stringify(t.toJSON())));
  const c = app(b);
  await c.pick(DOORS, 'doors (1).csv');
  ok(!c.canAdd() && c.answers()?.length === 3, 'also in a takeoff that was saved and opened', c.answers());
}
{
  // a takeoff saved by version 0.17, with the keys it gave the tags
  const t = new Takeoff(), a = app(t);
  bring(t, { format: 'cadcraft-quantities', version: 1, app: 'Tag schedule', project: 'doors', items: [['d-1', 4], ['d-2', 6], ['d-3', 2]].map(([k, qty]) => ({ key: 'tags:' + k, name: k.toUpperCase(), unit: 'EA', qty, note: '1 row' })) });
  await a.pick('Tag,Count\nD-1,5\nD-2,6\n', 'doors (1).csv');
  ok(!a.canAdd() && a.answers()?.[1].includes('"doors" again: update it (2 tags)'), 'its tags are known as well', a.answers());
  a.answer('"doors"');
  ok(a.add().endsWith(' No new number for "D-3".'), 'only the tag that is gone is named', a.said());
  same(list(t), ['D-1 5 EA', 'D-2 6 EA', 'D-3 2 EA'], 'and nothing is added twice');
}

// ---- a tag that is no longer in the schedule
{
  const { t, a } = await doors();
  await a.pick('Tag,Count\nD1,5\nD3,1\n', 'doors.csv');
  ok(a.shown().includes('No new number for "D2".') && a.shown().includes('it keeps its old number'), 'the dialog says so before', a.shown());
  const said = a.add();
  ok(said.includes('1 added, 1 updated, 0 unchanged') && said.endsWith(' No new number for "D2".'), 'and the status line after', said);
  same(list(t), ['D2 6 EA', 'Flush door 5 EA', 'D3 1 EA'], 'it is left to the estimator to delete');
  // a cell with no number is not a new number either
  await a.pick('Tag,Count\nD1,5\nD2,\nD3,1\n', 'doors.csv');
  ok(a.add().includes('0 added, 0 updated, 2 unchanged') && a.said().endsWith(' No new number for "D2".'), 'a tag whose number is blank is said too', a.said());
  // the estimator's own name, the schedule that was chosen, and nothing once it is deleted or 0
  await a.pick('Tag,Count\nD2,7\nD3,1\n', 'doors (3).csv');
  ok(!a.shown().includes('No new number'), 'nothing is said while it is not known which schedule it is', a.shown());
  a.answer('doors');
  ok(a.shown().includes('"Flush door"'), 'said for the schedule that was chosen, under the estimator\'s name', a.shown());
  a.add();
  t.updateItem(t.state.items[1].id, { qty: 0 });
  await a.pick('Tag,Count\nD2,7\nD3,1\n', 'doors.csv');
  ok(!a.shown().includes('No new number') && !a.add().includes('No new number'), 'a quantity set to 0 counts nothing: not said', a.said());
  t.removeItem(t.state.items[2].id);
  await a.pick('Tag,Count\nD2,7\n', 'doors.csv');
  ok(!a.shown().includes('No new number'), 'nor one that is deleted', a.shown());
}
{
  const t = new Takeoff(), a = app(t);
  await a.pick('Tag,Count\n' + Array.from({ length: 13 }, (_, i) => 'T' + (i + 1) + ',' + (100 - i)).join('\n') + '\n', 'many.csv');
  a.add();
  await a.pick('Tag,Count\nT1,100\n', 'many.csv');
  ok(a.shown().includes('"T9" and 4 more') && a.shown().includes('These 12 quantities'), 'twelve of them: eight by name and the number of the others', a.shown());
}

// ---- the note that came with a quantity
const road = (stated) => quantitiesFile({ elements: [10, 20, 30].map((v, i) => ({ group: 'Road', cls: 'IfcPavement', predefined: 'FLEXIBLE', quantities: i < stated ? { 'Qto.NetVolume': { kind: 'volume', value: v } } : {} })) }, { project: 'road', app: 'IFC' });
/** What the item's panel says about a typed quantity. */
const panel = (t, it) => {
  const row = (label, input) => [new Node('label'), input];
  const F = mountItemFields({ ST: {}, model: t, status() {}, tempMode() {}, fieldUnit() {}, lenField() {}, lenHint() {}, fieldRow: row, textInput: () => new Node('input'), renderItemProps() {} });
  return F.fixedFields(it, () => {}, () => {}).map((n) => n.textContent).join(' ');
};
{
  // 3 pavements, 2 of them state a volume: 10 + 20 = 30 m³, and the third is missing from it
  const PART = '1 of 3 element(s) state no volume and add nothing.', ALL = 'Stated by all 3 element(s).';
  const t = new Takeoff();
  bring(t, road(2));
  const volume = () => t.state.items.find((i) => i.name.endsWith(': volume'));
  ok(volume()?.qty === 30 && volume().unit === 'm³', '30 m³ comes in', t.state.items);
  same(volume().note ?? null, PART, 'with the note that one element stated none');
  ok(panel(t, volume()).includes('From IFC, road') && panel(t, volume()).includes(PART), 'the item\'s panel shows it under where it came from', panel(t, volume()));
  const line = () => estimateCsv(t.state).split('\r\n').find((l) => l.includes(': volume'));
  ok(line().includes('From IFC, road') && line().includes('; ' + PART), 'so does the estimate', line());
  const back = readProject(JSON.parse(JSON.stringify(t.toJSON())));
  same(back.state.items.find((i) => i.name.endsWith(': volume')).note ?? null, PART, 'and it is saved with the takeoff');
  const steps = t.undoStack.length;
  same([bring(t, road(2)).same, t.undoStack.length], [2, steps], 'the same file again: both unchanged, no undo step');
  t.updateItem(volume().id, { name: 'Asphalt', mat: 500000 });
  const v = t.state.items[1].id;
  bring(t, road(3));
  const { qty, note, name, mat } = t.item(v);
  same([qty, note, name, mat], [60, ALL, 'Asphalt', 500000], 'a newer file has 10 + 20 + 30 = 60 m³ and its own note; name and rate stay');
  t.undo();
  ok(t.item(v).qty === 30 && t.item(v).note === PART, 'one Undo takes both back', t.item(v));
}
{
  const file = (note) => ({ format: 'cadcraft-quantities', version: 1, app: 'IFC', project: 'road', items: [{ key: 'a', name: 'A', unit: 'm³', qty: 5, ...(note ? { note } : {}) }] });
  // a takeoff saved before notes were kept: the figure is the same, the note is new
  const t = new Takeoff();
  bring(t, file());
  ok(!('note' in t.state.items[0]) && panel(t, t.state.items[0]).trim().startsWith('From IFC, road (a)'), 'no note: only where it came from', panel(t, t.state.items[0]));
  const o = bring(t, file('One part is missing.'));
  ok(o.updated === 1 && t.state.items[0].note === 'One part is missing.' && t.state.items[0].qty === 5, 'the note comes in with the next file', o);
  ok(bring(t, file()).updated === 1 && !('note' in t.state.items[0]), 'and goes when the next file has none', t.state.items[0]);
  const long = 'x'.repeat(399) + ' y';
  bring(t, file(long));
  ok(bring(t, file(long)).same === 1, 'a note cut at its limit is not a change the next time');
  const typed = t.addItem({ name: 'Permit', type: 'fixed', unit: 'LS', qty: 1 });
  ok(panel(t, t.item(typed)).includes('Typed by hand') && estimateCsv(t.state).includes('Typed quantity (not measured)\r\n'), 'a quantity typed by hand is as before', estimateCsv(t.state));
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
