#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A figure a price list does not give (an empty cell, or no column for it) is not a 0: Library > Update prices leaves the
 * takeoff's own waste or rate, the browser's storage and Export CSV keep the gap, and the import names it. A typed 0 is a 0.
 * Run: node bin/test-takeoffcraft-library-blank.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const { init, t: words } = await load('i18n.js');
init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { readStored, readLibraryCsv, libraryCsv, mergeEntries, entryFromItem, itemFromEntry, repricePatches, parseCsv, notGiven } = await load('library.js');
const { readPack, installPack } = await load('packs.js');
const { libraryPrices } = await load('supply.js');
const { estimateCsv } = await load('export.js');
const { Takeoff, estimate } = await load('model.js');
let pass = 0, fail = 0;
const eq = (got, want, m) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) pass++; else { fail++; console.log('FAIL ' + m + ': got ' + g + ', want ' + w); } };

const PLAN = 'a'.repeat(64), SHEET = PLAN + ':0';
/** A takeoff priced by hand: a floor of 10 x 20 ft and a wall of 100 ft with studs, one drawing unit to the foot. */
function job() {
  const t = new Takeoff();
  t.addFile({ hash: PLAN, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });
  const [floor, wall] = t.addItems([
    { name: 'Floor tile', type: 'area', unit: 'SF', waste: 1000, mat: 27900, lab: 33300 },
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
const updated = (lib, t = job()) => { t.updateItems(repricePatches(t.state.items, lib)); return lines(t); };

// By hand. Floor: 200 SF + 10 % = 220: 220 x 2.79 = 613.80 and 220 x 3.33 = 732.60, together 1,346.40.
// Wall: 100 LF + 5 % = 105: 105 x 2.10 = 220.50 and 105 x 3.33 = 349.65, together 570.15.
// Studs: 100 / 4 = 25, + 8 % = 27: 27 x 4.25 = 114.75 and 27 x 1.50 = 40.50, together 155.25. All: 2,071.80.
const WALL = ['Partition 500 21000 33300', 'Studs 800 42500 15000'];
eq(lines(job()), ['Floor tile 1000 27900 33300', ...WALL, 207180], 'the takeoff as priced by hand');

// a list with no Waste and no Labor column: 220 x 3.10 = 682.00 in place of 613.80 is 68.20 more, 2,140.00
const ONLY_MATERIAL = 'Item,Type,Unit,Material per unit\nFloor tile,Area,SF,3.10\n';
const PRICED = ['Floor tile 1000 31000 33300', ...WALL, 214000];
eq(updated(imported(ONLY_MATERIAL)), PRICED, 'a list with a material column only');
eq(updated(imported('Item,Type,Unit,Waste %,Material per unit,Labor per unit\nFloor tile,Area,SF,,3.10,\n')), PRICED, 'the same with empty cells');
eq(updated(imported('Item,Type,Unit,Waste %,Material per unit,Labor per unit\nFloor tile,Area,SF, % ,3.10, $ \n')), PRICED, 'a % or $ sign alone is no figure');
// each figure by itself: waste 0 is 200 x 6.12 = 1,224.00 for the floor; material 0 is 732.60; labor 0 is 613.80
const HEAD = 'Item,Type,Unit,Waste %,Material per unit,Labor per unit\nFloor tile,Area,SF,';
eq(updated(imported(HEAD + '5,,\n')).at(-1), 207180, 'waste alone: the entry has no rate and changes nothing, as before');
eq(updated(imported(HEAD + '0,2.79,3.33\n')), ['Floor tile 0 27900 33300', ...WALL, 122400 + 57015 + 15525], 'a typed waste of 0 is a waste of 0');
eq(updated(imported(HEAD + '10,0,3.33\n')), ['Floor tile 1000 0 33300', ...WALL, 73260 + 57015 + 15525], 'a typed material rate of 0 is a price of 0');
eq(updated(imported(HEAD + ',2.79,0\n')), ['Floor tile 1000 27900 0', ...WALL, 61380 + 57015 + 15525], 'a typed labor rate of 0 is a price of 0, beside an empty waste');
eq(updated(imported(HEAD + '0%,$0.00,3.33\n')).slice(0, 1), ['Floor tile 0 0 33300'], '0% and $0.00 are typed figures');

// the parts of an assembly: studs at 5.00 and nothing else given: 27 x 5.00 = 135.00 in place of 114.75, 20.25 more
const PARTS = 'Item,Type,Unit,Waste %,Material per unit,Labor per unit,Component,Formula\nPartition,Linear,LF,,,,,\n,Component,EA,,5,,Studs,L / 4\n';
eq(updated(imported(PARTS)), ['Floor tile 1000 27900 33300', 'Partition 500 21000 33300', 'Studs 800 50000 15000', 209205], 'an empty item row keeps the wall\'s figures, and a part keeps its own waste and labor');
eq(updated(imported(PARTS.replace('EA,,5,,', 'EA,0,5,0,'))).slice(1, 3), ['Partition 500 21000 33300', 'Studs 0 50000 0'], 'a 0 typed for a part is a 0');

// Export CSV, and the import of that file
{
  const lib = imported(PARTS, imported(ONLY_MATERIAL)), csv = libraryCsv(lib), rows = parseCsv(csv).map((r) => r.slice(0, 6));
  eq(rows.slice(1), [['Floor tile', 'Area', 'SF', '', '3.1', ''], ['Partition', 'Linear', 'LF', '', '', ''], ['', 'Component', 'EA', '', '5', '']], 'the cells are empty again in the file');
  eq(kept(readLibraryCsv(csv).entries), lib, 'and the file reads back as the same library');
  eq(updated(imported(csv)), ['Floor tile 1000 31000 33300', 'Partition 500 21000 33300', 'Studs 800 50000 15000', 216025], 'with the same prices: 2,071.80 + 68.20 + 20.25');
  const zeros = imported(HEAD + '0,3.10,0\n');
  eq(parseCsv(libraryCsv(zeros))[1].slice(3, 6), ['0', '3.1', '0'], 'a typed 0 is written as 0');
}

// a library an earlier version stored has no record of what was empty: its 0 stays a 0
{
  const old = [{ name: 'Floor tile', type: 'area', unit: 'SF', heightFt: 0, waste: 0, mat: 31000, lab: 0, components: [] }];
  eq(kept(old), old, 'it opens as it was');
  eq(updated(kept(old)).slice(0, 1), ['Floor tile 0 31000 0'], 'and its zeros are prices, as before');
  const odd = (blank, more) => kept([{ ...old[0], blank, ...more }])[0].blank;
  eq([odd('lab'), odd({ lab: 1 }), odd(null), odd(['name', 'mat', 7]), odd(['lab', 'waste', 'lab'])], [undefined, undefined, undefined, undefined, ['waste', 'lab']], 'only the names of empty figures are taken from storage');
  eq(odd(['lab'], { crew: { prod: 20, size: 2, wage: 450000 } }), undefined, 'labor that comes from a crew is not missing');
}

// a figure that arrives later is a figure: a supplier's material price on an entry that had none
{
  const lib = imported(HEAD + ',,4\n');
  eq(updated(lib).slice(0, 1), ['Floor tile 1000 27900 40000'], 'labor only: the material stays');
  const row = { name: 'Floor tile', sku: '', unit: 'SF', stock: 1, inStock: true, lead: null, backorder: false, price: 25000, supplier: 'Yard', eta: '' };
  const priced = libraryPrices(lib, { sources: [{ name: 'yard.csv', rows: [row] }] }).lib;
  eq(updated(priced).slice(0, 1), ['Floor tile 1000 25000 40000'], 'the supplier\'s price arrives, the waste stays');
  eq([kept(priced)[0].blank, parseCsv(libraryCsv(priced))[1].slice(3, 6)], [['waste'], ['', '2.5', '4']], 'and it is kept and exported as a price');
}

// a crew gives the labor, so an empty Labor per unit beside it is not missing: 2 x 45 / 20 = 4.50
{
  const r = readLibraryCsv('Item,Type,Unit,Waste %,Material per unit,Labor per unit,Crew production per hour,Crew size,Crew wage per hour each\nPartition,Linear,LF,5,2.10,,20,2,45\nBase,Linear,LF,5,2.10,,,,\n');
  eq(r.entries.map((e) => [e.lab, e.blank]), [[45000, undefined], [0, ['lab']]], 'with a crew, and without one');
}

// a trade pack's item: a rate nobody gave it is left empty in the CSV too, because the file does not say that it came from a pack
{
  const pack = readPack({ format: 'takeoffcraft-pack', version: 1, id: 'zz.floors', name: 'Floors', packVersion: '1.0.0', items: [{ key: 'tile', name: 'Floor tile', type: 'area', unit: 'SF', waste: 1000, components: [{ name: 'Grout', unit: 'bag', formula: 'A / 50', waste: 0 }] }] }).pack;
  const lib = kept(installPack([], pack, { system: 'imperial' }).lib);
  lib[0].mat = 31000;                                                 // a supplier's price
  const csv = libraryCsv(lib);
  eq(parseCsv(csv).slice(1).map((r) => r.slice(3, 6)), [['10', '3.1', ''], ['0', '', '']], 'the labor and the part\'s rates are empty');
  eq(updated(imported(csv)), updated(lib), 'so the moved library gives the same prices');
  eq(updated(lib), PRICED, 'which keep the typed labor');
}

// what the import says: how many items, the first one, and the columns
{
  const said = (csv) => { const m = readLibraryCsv(csv).missing; return m.length ? words('lib.missing', { n: m.length, ...m[0] }) : ''; };
  eq(said(ONLY_MATERIAL), 'The file has no Waste %, Labor per unit for Floor tile. Update prices leaves that as it is in the takeoff.', 'one item');
  eq(said(HEAD + '5,1,2\nVinyl,Area,SF,5,1,\nBase,Linear,LF,,1,\n'), 'The file does not give every figure for 2 items (first: Vinyl, no Labor per unit). Update prices leaves those as they are in the takeoff.', 'the complete one is not counted');
  eq(said('Item,Type,Unit,Waste %,Material per unit,Labor per unit,Component,Formula\nPartition,Linear,LF,5,2.10,3.33,,\n,Component,EA,8,5,,Studs,L / 4\n'), 'The file has no Labor per unit for Partition · Studs. Update prices leaves that as it is in the takeoff.', 'a part of an item');
  eq(said(HEAD + '0,1,0\n'), '', 'a list with every figure says nothing');
  eq(notGiven(imported(ONLY_MATERIAL)[0]), ['waste', 'lab'], 'and the library knows which');
}

// nothing of this reaches a takeoff, and the app's own estimate CSV gives every figure, a 0 too
{
  const t = new Takeoff(), lib = imported(PARTS);
  t.addItems(lib.map(itemFromEntry));
  eq(JSON.stringify(t.state.items).includes('blank'), false, 'an item added from the library has no mark of it');
  eq(entryFromItem(t.state.items[0]).blank, undefined, 'and a takeoff\'s item has all its figures, as before');
  const j = job();
  j.updateItem(j.state.items[0].id, { lab: 0, waste: 0 });
  const r = readLibraryCsv(estimateCsv(j.state));
  eq([r.missing, r.entries.some((e) => e.blank || e.components.some((c) => c.blank))], [[], false], 'last job\'s estimate has no gaps');
  eq(updated(r.entries).slice(0, 1), ['Floor tile 0 27900 0'], 'its zeros are prices, as before');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
