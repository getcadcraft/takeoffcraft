#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A rate per one unit never lands on a quantity in another. Library > Update prices leaves an item, or a part of an assembly,
 * that the library has per another unit as it was, and the message names it. And a CSV that a spreadsheet program saved in the
 * older Windows encoding keeps its ² and its accented letters, in every place that reads one.
 * The app's own dialogs run here without a browser, on stand-in page elements.
 * Run: node bin/test-takeoffcraft-library-other-unit.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
(await load('i18n.js')).init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { readStored, readLibraryCsv, mergeEntries, entryFromItem, repricePatches } = await load('library.js');
const { readPack, installPack } = await load('packs.js');
const { Takeoff, estimate, baseEstimate } = await load('model.js');
let pass = 0, fail = 0;
const eq = (got, want, m) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) pass++; else { fail++; console.log('FAIL ' + m + ': got ' + g + ', want ' + w); } };

// ---- stand-ins for the page: just what the dialogs touch ----
class Node {
  constructor(tag) { Object.assign(this, { tagName: String(tag).toUpperCase(), className: '', dataset: {}, style: {}, kids: [], on: {}, hidden: false, checked: false, value: '' }); this.classList = { add() {}, remove() {} }; }
  addEventListener(k, f) { (this.on[k] ??= []).push(f); }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector(sel) { return sel === '[data-lib-packs]' ? find(this, 'libPacks') : null; }
  closest() { return this; }
  focus() {}
  remove() {}
  showModal() { this.open = true; }
  close() { this.open = false; this.fire('close'); }
  async fire(k, target = this) { for (const f of this.on[k] || []) await f({ target, preventDefault() {} }); }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(''); }
  set textContent(v) { this.kids = [String(v)]; }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
const find = (n, key, v) => all(n).find((x) => key in x.dataset && (v === undefined || x.dataset[key] === v)) || null;
globalThis.document = { createElement: (tag) => new Node(tag), getElementById: () => null, addEventListener() {} };
globalThis.window = globalThis;
const shelf = new Map();
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: (k) => shelf.get(k) ?? null, setItem: (k, v) => shelf.set(k, v) } });

const PLAN = 'a'.repeat(64), SHEET = PLAN + ':0';
/** A takeoff priced by hand: a floor of 10 x 20 ft and a wall of 100 ft with studs, one drawing unit to the foot. */
function job() {
  const t = new Takeoff();
  t.addFile({ hash: PLAN, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });
  const [floor, wall] = t.addItems([
    { name: 'Floor tile', type: 'area', unit: 'SF', waste: 1000, mat: 27900, lab: 11100 },
    { name: 'Partition', type: 'linear', unit: 'LF', waste: 500, mat: 21000, lab: 33300, components: [{ id: 'c1', name: 'Studs', unit: 'EA', formula: 'L / 4', waste: 800, mat: 42500, lab: 15000 }] }]);
  t.addMark({ item: floor, sheet: SHEET, pts: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 20 }, { x: 0, y: 20 }], kind: 'area' });
  t.addMark({ item: wall, sheet: SHEET, pts: [{ x: 0, y: 30 }, { x: 100, y: 30 }], kind: 'linear' });
  return t;
}
/** Every line as "name waste material labor", then the job total in cents. */
const lines = (t) => { const e = estimate(t.state); return [...e.rows.map((r) => [r.name, r.waste, r.mat, r.lab].join(' ')), e.total]; };
/** The library as the app keeps it: written to the browser and read back. */
const kept = (lib) => readStored(JSON.parse(JSON.stringify(lib)));
const imported = (csv, lib = []) => kept(mergeEntries(lib, readLibraryCsv(csv).entries).lib);
/** Update prices: the takeoff after it, and what it left as "name was>is". */
const update = (lib, t = job()) => { const p = repricePatches(t.state.items, lib); t.updateItems(p); return { lines: lines(t), left: (p.left || []).map((x) => x.name + ' ' + x.was + '>' + x.is) }; };

// By hand. Floor: 200 SF + 10 % = 220: 220 x 2.79 = 613.80 and 220 x 1.11 = 244.20, together 858.00.
// Wall: 100 LF + 5 % = 105: 105 x 2.10 = 220.50 and 105 x 3.33 = 349.65, together 570.15.
// Studs: 100 / 4 = 25, + 8 % = 27: 27 x 4.25 = 114.75 and 27 x 1.50 = 40.50, together 155.25. All: 1,583.40.
const FLOOR = 'Floor tile 1000 27900 11100', WALL = 'Partition 500 21000 33300', STUDS = 'Studs 800 42500 15000';
const TYPED = [FLOOR, WALL, STUDS, 158340];
eq(lines(job()), TYPED, 'the takeoff as priced by hand');

// an area item in SF, and a list in another unit: 30.00 and 12.00 per SF would be 220 x 42 = 9,240.00 in place of 858.00
const HEAD = 'Item,Type,Unit,Waste %,Material per unit,Labor per unit\n';
for (const [typed, unit] of [['m²', 'm²'], ['m2', 'm²'], ['SY', 'SY'], ['ha', 'ha']]) eq(update(imported(HEAD + 'Floor tile,Area,' + typed + ',12,30,12\n')), { lines: TYPED, left: ['Floor tile ' + unit + '>SF'] }, 'a list per ' + typed + ' leaves an item in SF');
// the same unit: 200 SF + 12 % = 224: 224 x (3.10 + 1.20) = 963.20, all 1,688.60
eq(update(imported(HEAD + 'Floor tile,Area,SF,12,3.10,1.20\n')), { lines: ['Floor tile 1200 31000 12000', WALL, STUDS, 168860], left: [] }, 'a list per SF gives its prices as before');
{
  // measured in m²: 200 x 0.09290304 = 18.580608, + 12 % = 20.81028096: x 30 = 624.31 and x 12 = 249.72, all 1,599.43
  const t = job();
  t.updateItem(t.state.items[0].id, { unit: 'm²' });
  eq(update(imported(HEAD + 'Floor tile,Area,m²,12,30,12\n'), t), { lines: ['Floor tile 1200 300000 120000', WALL, STUDS, 159943], left: [] }, 'a list per m² prices an item in m²');
  eq(update(imported(HEAD + 'Floor tile,Area,SF,12,3.10,1.20\n'), t).left, ['Floor tile SF>m²'], 'and then one per SF leaves it');
}
// the library's rate can already be in the takeoff, from an earlier version: it is named, for someone to look at
{
  const t = job();
  t.updateItem(t.state.items[0].id, { mat: 300000, lab: 120000 });
  eq(update(imported(HEAD + 'Floor tile,Area,m²,10,30,12\n'), t).left, ['Floor tile m²>SF'], 'the same figures per another unit');
}

// an assembly in another unit: its parts stay too. A part made in the app says EA until someone changes it, whatever its formula gives
const ASM = 'Item,Type,Unit,Waste %,Material per unit,Labor per unit,Component,Formula\n';
const wall = (unit, part = 'EA') => imported(ASM + 'Partition,Linear,' + unit + ',5,2.20,3.40,,\n,Component,' + part + ',8,5,1.50,Studs,L / 4\n');
eq(update(wall('m')), { lines: TYPED, left: ['Partition m>LF'] }, 'a wall per m leaves a wall in LF and its studs, and is named once');
// in the same unit: 105 x (2.20 + 3.40) = 588.00 and 27 x (5.00 + 1.50) = 175.50, all 1,621.50
const BOTH = [FLOOR, 'Partition 500 22000 34000', 'Studs 800 50000 15000', 162150];
eq(update(wall('LF')), { lines: BOTH, left: [] }, 'a wall per LF gives all its prices');
// a part in another unit stays; the item it is in takes its own: 858.00 + 588.00 + 155.25 = 1,601.25
eq(update(wall('LF', 'LF')), { lines: [FLOOR, 'Partition 500 22000 34000', STUDS, 160125], left: ['Partition · Studs LF>EA'] }, 'studs per LF leave studs counted in EA');

// a part's unit is free text: another way to write it is the same unit, and a number in it counts
const partOf = (lib, mine) => {
  const part = (unit, mat) => ({ id: 'c1', name: 'Fill', unit, formula: 'L', waste: 0, mat, lab: 0 }), item = (c) => ({ id: 'i1', name: 'Wall', type: 'linear', unit: 'LF', waste: 0, mat: 0, lab: 0, components: [c] });
  const p = repricePatches([item(part(mine, 10000))], [item(part(lib, 20000))]);
  return [p[0]?.patch.components[0].mat ?? 10000, (p.left || []).length];
};
for (const [a, b] of [['ea', 'EA'], ['pcs', 'EA'], ['Each', 'pc.'], ['sq. ft.', 'SF'], ['m2', 'm²'], ['lbs', 'LB'], ['sq m', 'm²'], ['bags', 'bag'], ['Boxes', 'box']]) eq([partOf(a, b), partOf(b, a)], [[20000, 0], [20000, 0]], a + ' is ' + b);
for (const [a, b] of [['m', 'm²'], ['SF', 'SY'], ['LF', 'EA'], ['bag', 'box'], ['L', 'LS'], ['1.5 gal', '15 gal'], ['1/2 bag', '12 bag']]) eq([partOf(a, b), partOf(b, a)], [[10000, 1], [10000, 1]], a + ' is not ' + b);
{
  // two parts of one name: each takes the price of the one in its unit
  const part = (unit, mat) => ({ id: unit, name: 'Tape', unit, formula: 'L', waste: 0, mat, lab: 0 }), item = (...components) => ({ id: 'i1', name: 'Wall', type: 'linear', unit: 'LF', waste: 0, mat: 0, lab: 0, components });
  const p = repricePatches([item(part('LF', 1), part('roll', 2))], [item(part('roll', 50000), part('LF', 300))]);
  eq([p[0].patch.components.map((c) => c.unit + ' ' + c.mat), p.left], [['LF 300', 'roll 50000'], []], 'two parts of one name');
  eq(repricePatches([item(part('LF', 0))], [{ ...item(part('roll', 0)), mat: 5 }]).left, [], 'a part without a price on either side is not named');
}

// labor by crew is per the item's unit too: 30 m in an hour is not 30 LF
{
  const crew = { prod: 30, size: 2, wage: 450000 }, t = job(), mine = entryFromItem(t.state.items[1]);
  eq(update(kept([{ ...mine, unit: 'm', crew }]), t), { lines: TYPED, left: ['Partition m>LF'] }, 'a crew per m');
  eq([update(kept([{ ...mine, crew }]), t).left, t.state.items[1].crew], [[], crew], 'a crew per LF still comes');
}
// typed quantities have units of their own
{
  const t = new Takeoff();
  t.addItems([{ name: 'Fill', type: 'fixed', unit: 'CY', qty: 10, mat: 200000 }]);
  eq(update(kept([{ ...entryFromItem(t.state.items[0]), unit: 'm³', mat: 300000 }]), t), { lines: ['Fill 0 200000 0', 20000], left: ['Fill m³>CY'] }, 'fill per m³ leaves 10 CY at 20.00');
}
// a trade pack's item that says "set your rate" has nothing to give, in any unit, so it is not named
{
  const pack = readPack({ format: 'takeoffcraft-pack', version: 1, id: 'zz.floors', name: 'Floors', packVersion: '1.0.0', items: [{ key: 'tile', name: 'Floor tile', type: 'area', unit: 'm²', waste: 500, components: [] }] }).pack;
  const lib = kept(installPack([], pack, { system: 'metric' }).lib);
  eq(update(lib), { lines: TYPED, left: [] }, 'without a rate');
  lib[0].mat = 300000;
  eq(update(lib), { lines: TYPED, left: ['Floor tile m²>SF'] }, 'with one');
}

// ---- the app's own Library dialog: Import CSV…, then Update prices ----
const { mountDialogs } = await load('dialogs-ui.js');
/** A file as the browser gives it. */
const file = (name, bytes) => new File([bytes], name);
const latin = (text) => Uint8Array.from(text, (c) => c.charCodeAt(0));        // ² and é are one byte each in the Windows encoding
async function library(t, csv) {
  shelf.clear();
  const root = new Node('main');
  let said = '';
  const { libraryDialog, loadLib } = mountDialogs({ model: t, files: [], status: (s) => { said = s; }, settings: {}, sheetLabel: () => '', host: {}, setActive() {}, root, TYPE_ICONS: {}, itemList: (names) => names.map((n) => '"' + n + '"').join(', ') });
  const closed = libraryDialog(), dlg = root.kids.at(-1), pick = find(dlg, 'libFile');
  pick.files = [csv];
  await pick.fire('change');
  const shown = find(dlg, 'libMsg').textContent;
  await dlg.fire('click', find(dlg, 'key', 'reprice'));
  await closed;
  return { shown, said, lib: loadLib() };
}
{
  const t = job(), r = await library(t, file('m2.csv', HEAD + 'Floor tile,Area,m²,10,30,12\n'));
  eq([r.said, lines(t)], ['"Floor tile" stays as it was: the library has it per m², this takeoff per SF.', TYPED], 'the only match is in another unit');
}
{
  const t = job(), steps = t.undoStack.length, r = await library(t, file('both.csv', ASM + 'Floor tile,Area,SY,10,30,12,,\nPartition,Linear,LF,5,2.20,3.40,,\n,Component,LF,8,5,1.50,Studs,L / 4\n'));
  eq(r.said, '2 stay as they were, because the library has them per another unit: "Floor tile", "Partition · Studs". 1 item took the library’s prices (Undo puts them back).', 'what was left is said first, by name');
  eq([lines(t), t.undoStack.length - steps], [[FLOOR, 'Partition 500 22000 34000', STUDS, 160125], 1], 'and the rest is updated, in one step');
}
{
  const t = job(), r = await library(t, file('other.csv', HEAD + 'Carpet,Area,m²,10,30,12\n'));
  eq(r.said, 'No item of this takeoff has new prices in the library (it matches items by name and type).', 'nothing of that name: as before');
}

// ---- a CSV in the older Windows encoding ----
{
  const t = job();
  t.updateItem(t.state.items[0].id, { name: 'Dalle béton', unit: 'm²' });
  const csv = HEAD + 'Dalle béton,Area,m²,10,30,12\n', r = await library(t, file('windows.csv', latin(csv)));
  eq(r.shown, 'windows.csv: 1 new, 0 updated.', 'the library reads it without a word about m²');
  eq(r.lib.map((e) => [e.name, e.unit, e.mat]), [['Dalle béton', 'm²', 300000]], 'name and unit are right');
  // 18.580608 m² + 10 % = 20.4386688: x 30 = 613.16 and x 12 = 245.26; 858.42 + 570.15 + 155.25 = 1,583.82
  eq([r.said, lines(t)], ['1 item took the library’s prices (Undo puts them back).', ['Dalle béton 1000 300000 120000', WALL, STUDS, 158382]], 'so its price arrives');
  const same = await library(job(), file('utf8.csv', '\uFEFF' + csv));
  eq(same.lib, r.lib, 'the same list in UTF-8 reads the same');
  eq((await library(job(), file('lost.csv', csv.replace('é', '\uFFFD')))).lib.map((e) => [e.name, e.unit]), [['Dalle b\uFFFDton', 'm²']], 'a UTF-8 file that lost a letter before is still read as UTF-8');
  // one broken byte in a UTF-8 list (here a lone B2) costs that one character, not the m² of every other row
  const utf8 = (s) => [...new TextEncoder().encode(s)], rows = HEAD + 'Dalle béton,Area,m²,10,30,12\nTapis,Area,m²,10,20,8\n';
  eq((await library(job(), file('broken.csv', new Uint8Array([...utf8(rows + 'Joint '), 0xB2, ...utf8(',Linear,m,0,1,1\n')])))).lib.map((e) => [e.name, e.unit]), [['Dalle béton', 'm²'], ['Tapis', 'm²'], ['Joint \uFFFD', 'm']], 'a UTF-8 list with a broken byte');
}
{
  const { mountSupply } = await load('supply-ui.js'), model = new Takeoff();
  const ui = mountSupply({ root: new Node('main'), model, status() {}, estimate: () => baseEstimate(model.state), setActive() {}, host: {}, library: { load: () => [], save: () => true } });
  await ui.addFile(file('stock.csv', latin('Item,In stock,Unit,Price\nDalle béton,5,m²,30\n')));
  eq(model.state.supply.sources[0].rows.map((r) => [r.name, r.unit]), [['Dalle béton', 'm²']], 'a supplier\'s stock list');
}
{
  const { mountTagQty } = await load('tagqty-ui.js');
  let added = null;
  const ui = mountTagQty({ root: new Node('main'), model: new Takeoff(), status() {}, importFile: (f) => { added = f.items.map((i) => i.name); }, itemList: String });
  ui.open();
  await ui.drive.load(file('doors.csv', latin('Tag,Width\nTür 1,90\n')));
  ui.drive.add();
  eq(added, ['Tür 1'], 'a tag schedule');
}
{
  const { mountCarbon } = await load('carbon-ui.js'), { CSV_HEADER } = await load('carbon-factors.js'), model = new Takeoff(), root = new Node('main');
  mountCarbon({ root, model, status() {}, estimate: () => baseEstimate(model.state), setActive() {}, host: {} }).open();
  const pick = find(root, 'carbonFile'), row = { id: 'mine', match: 'béton', basis: 'm3', a1a3: '300' };
  pick.files = [file('factors.csv', latin(CSV_HEADER.join(',') + '\n' + CSV_HEADER.map((k) => row[k] || '').join(',') + '\n'))];
  await pick.fire('change');
  eq(model.state.carbon?.rows.map((r) => r.match), [['beton']], 'a table of carbon factors, which keeps its words without accents');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
