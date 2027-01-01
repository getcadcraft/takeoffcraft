#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Supplier files: what prices a Library entry, which rows a second file keeps, a SKU with marks in it, typed quantities, numbers that are no SKU,
 * and rows in another unit.
 * The files go in and the Library is priced through the Supply dialog's own functions, so what the status line says is checked too.
 * Run: node bin/test-takeoffcraft-supply-stock.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
(await load('i18n.js')).init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, baseEstimate, readProject } = await load('model.js');
const { check, readSupply } = await load('supply.js');
const { mountSupply } = await load('supply-ui.js');
globalThis.document ??= { getElementById: () => null, addEventListener() {} };
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

/** A takeoff of typed-in items with the Supply dialog on it. items: { name: count } or { name: { type, unit, qty, waste } } */
function desk(items, lib = []) {
  const model = new Takeoff(), said = [], shelf = { lib, saves: 0 };
  for (const [name, x] of Object.entries(items)) model.addItem(typeof x === 'number' ? { name, type: 'count', given: x } : { name, ...x });
  const ui = mountSupply({ root: { querySelector: () => null }, model, status: (s) => said.push(s), estimate: () => baseEstimate(model.state), setActive() {}, host: {},
    library: { load: () => shelf.lib, save: (l) => { shelf.lib = l; shelf.saves++; return true; } } });
  const add = async (name, lines) => { await ui.addFile({ name, text: async () => lines.join('\n') }); return said.at(-1); };
  const files = () => Object.fromEntries((model.state.supply?.sources || []).map((s) => [s.name, s.rows.length]));
  const res = () => check(baseEstimate(model.state), model.state.supply);
  return { model, ui, add, files, res, shelf, price: () => { ui.toLibrary(); return said.at(-1); }, row: (name) => res().rows.find((r) => r.name === name) };
}
const entry = (name, unit, mat) => ({ name, type: unit === 'EA' ? 'count' : 'linear', unit, heightFt: 0, waste: 0, mat, lab: 0, components: [] });
const other = (n, what = 'Other part') => Array.from({ length: n }, (_, i) => what + ' no' + i + ',50');

// ---- 1. Prices into the Library: the same name, never a similar one ----
{
  const PRICED = ['Item,SKU,In stock,Unit,Price', 'Duplex outlet cover plate,CP1,500,EA,0.89', 'Duplex outlet 15A tamper resistant,TR15,90,EA,4.10'];
  const d = desk({}, [entry('Duplex outlet', 'EA', 35000)]);
  await d.add('stock.csv', PRICED);
  const s = d.price();
  eq([d.shelf.lib[0].mat, d.shelf.lib[0].note, d.shelf.saves], [35000, undefined, 0], 'an entry the file has only similar names for keeps its price and its note');
  ok(s.includes('1 entry was left alone because the files price only a similar name.'), 'and the status line says so', s);

  const e = desk({}, [entry('Duplex outlet', 'EA', 35000), entry('Gypsum board', 'EA', 120000), entry('Breaker QO-120', 'EA', 0), entry('Stud', 'LF', 9000), entry('Wire nut', 'EA', 500)]);
  await e.add('stock.csv', [...PRICED, 'DUPLEX OUTLET,DO1,40,EA,3.72', 'Gypsum board screws,GS,900,EA,8.99', 'One pole 20A,QO-120,12,EA,11.35', 'Stud,ST,60,EA,2.15']);
  const s2 = e.price();
  eq(e.shelf.lib.map((x) => x.mat), [37200, 120000, 113500, 9000, 500], 'the same name (3.72, not the cheaper cover plate) and a SKU in the name (11.35) are priced; similar name, other unit and no row are left alone');
  ok(s2.includes('went into 2 of 5 Library entries'), 'the status line counts the two that were priced', s2);
  ok(s2.includes('1 entries were left alone because the supplier') && s2.includes('1 entry was left alone because the files price only a similar name.'), 'and the one for the unit and the one for the name', s2);
}

// ---- 2. a second file keeps the rows that match ----
{
  const d = desk({ 'Steel stud': 10, 'Hinge': 4 });
  const s1 = await d.add('A.csv', ['Item,In stock', ...other(2500), 'Hinge,30']);
  eq(d.files(), { 'A.csv': 2000 }, 'the first file fills the 2,000 rows');
  ok(s1.includes('Read 2501 rows from A.csv; 1 match the takeoff. 501 rows that match nothing were left out'), 'and the status line says what was left out', s1);
  const s2 = await d.add('B.csv', ['Item,In stock', 'Steel stud,3', 'Steel stud track,80', ...other(20, 'B part')]);
  eq(d.files(), { 'A.csv': 1998, 'B.csv': 2 }, 'the second file keeps its two matching rows, in the place of two of the first that match nothing');
  eq([d.row('Steel stud')?.short, d.row('Steel stud')?.supplier, d.row('Hinge')?.status], [7, 'B.csv', 'ok'], 'the need of 10 is checked against its 3 in stock, and the first file still answers for its own');
  ok(s2.includes('2 match the takeoff.') && s2.includes('20 rows that match nothing were left out') && s2.includes('2 rows of the files added earlier match nothing and were left out'), 'the status line says what was left out of each', s2);
  const back = readProject(JSON.parse(JSON.stringify(d.model.toJSON())));
  eq(back.state.supply.sources.map((s) => [s.name, s.rows.length]), [['A.csv', 1998], ['B.csv', 2]], 'saved and opened again, the rows are the same');
  d.model.undo();
  eq(d.files(), { 'A.csv': 2000 }, 'Undo gives the first file its rows back');
}
{ // the rows that stay keep their order, and a file that has room for all of its rows changes nothing in the others
  const d = desk({ 'Hinge': 4 });
  await d.add('A.csv', ['Item,In stock', 'Zinc,1', 'Hinge,30', 'Alum,2']);
  const before = JSON.stringify(d.model.state.supply.sources[0].rows);
  const s = await d.add('B.csv', ['Item,In stock', 'Copper,1']);
  eq(JSON.stringify(d.model.state.supply.sources[0].rows), before, 'the first file is as it was');
  eq(s, 'Read 1 row from B.csv; 0 match the takeoff.', 'nothing was left out, nothing more is said');
}
{ // more matching rows than there is room for: exact names first, and it is said that matching rows are missing
  const d = desk({ 'Bolt': 10, 'Steel stud': 10 });
  await d.add('A.csv', ['Item,In stock', ...other(2000, 'Bolt')]);
  const s = await d.add('B.csv', ['Item,In stock', 'Steel stud,3', ...other(5, 'Bolt')]);
  eq([d.files(), d.row('Steel stud')?.short], [{ 'A.csv': 1999, 'B.csv': 1 }, 7], 'the exact name takes the place of a similar one');
  ok(s.includes('6 matching rows were left out: a takeoff keeps up to 2,000 supplier rows.'), 'the matching rows that are missing are said', s);
}
{ // a file none of whose rows fit, one that loses its last row, and a sixth file
  const d = desk({ 'Bolt': 10, 'Steel stud': 10 });
  await d.add('small.csv', ['Item,In stock', 'Paint,1']);
  await d.add('A.csv', ['Item,In stock', ...other(1999)]);
  const s = await d.add('B.csv', ['Item,In stock', ...other(1999, 'Bolt'), 'Steel stud,3']);
  eq(d.files(), { 'B.csv': 2000 }, 'files with no row left are not listed as empty ones');
  ok(s.includes('small.csv is no longer kept') && s.includes('A.csv is no longer kept'), 'and the status line names them', s);
  const s2 = await d.add('C.csv', ['Item,In stock', 'Paint,1']);
  eq(d.files(), { 'B.csv': 2000 }, 'a file with nothing to keep is not listed');
  ok(s2.includes('0 match the takeoff.') && s2.includes('1 rows that match nothing were left out'), 'and that is said', s2);
  const e = desk({ 'Bolt': 10 });
  for (const n of [1, 2, 3, 4, 5]) await e.add(n + '.csv', ['Item,In stock', 'Bolt,' + n]);
  const s6 = await e.add('6.csv', ['Item,In stock', 'Bolt,6']);
  eq(Object.keys(e.files()), ['2.csv', '3.csv', '4.csv', '5.csv', '6.csv'], 'five files are kept');
  ok(s6.includes('1.csv is no longer kept: a takeoff keeps up to 5 supplier files and 2,000 rows.'), 'the one that went is named', s6);
  const again = await e.add('3.csv', ['Item,In stock', 'Bolt,33']);
  eq([Object.keys(e.files()), again], [['2.csv', '4.csv', '5.csv', '6.csv', '3.csv'], 'Read 1 row from 3.csv; 1 match the takeoff.'], 'adding a file again refreshes it, and no other goes');
}

{ // a "Part" or "Code" column of names: a name is not a SKU, so it is a similar name to a longer one and prices nothing
  const d = desk({ 'Stud anchor bolt': 5 }, ['Duplex outlet cover plate', 'Duplex outlet', 'Stud anchor bolt', 'T-bar clip', 'Wedge bolt A1234'].map((n) => entry(n, 'EA', 100)));
  await d.add('parts.csv', ['Part,In stock,Unit,Price', 'Duplex outlet,100,EA,3.50', 'Stud,60,EA,2.15', 'T-bar,9,EA,7', 'A1234,5,EA,9']);
  const s = d.price();
  eq(d.shelf.lib.map((x) => x.mat), [100, 35000, 100, 100, 90000], 'only the same name (3.50) and the part number in the name (9.00) are priced');
  ok(s.includes('went into 2 of 5 Library entries') && s.includes('3 entries were left alone because the files price only a similar name for them.'), 'and the status line says so', s);
  eq(d.row('Stud anchor bolt').exact, false, 'in the check, a part name inside the item\'s name is a similar name');
}

{ // one row for one height: the 8 of "3-5/8 in" is not the 8 of "8 ft", so the other heights are no similar names, for the price and in the check
  const wall = (ft) => 'Gypsum partition, 1/2 in, one layer each side, steel studs 3-5/8 in at 16 in o.c., ' + ft + ' ft high', heights = [8, 9, 10, 12];
  const d = desk(Object.fromEntries(heights.map((ft) => [wall(ft), { type: 'fixed', unit: 'LF', qty: 100 }])), heights.map((ft) => entry(wall(ft), 'LF', 0)));
  const read = await d.add('walls.csv', ['Item,In stock,Unit,Price', '"' + wall(8) + '",60,LF,9.00']), s = d.price();
  eq(d.shelf.lib.map((x) => x.mat), [90000, 0, 0, 0], 'only the 8 ft partition takes the 9.00');
  ok(s.includes('went into 1 of 4 Library entries') && read.includes('1 match the takeoff'), 'and the status line says so', [read, s]);
  eq(d.res().rows.map((r) => [r.name, r.exact, r.short]), [[wall(8), true, 40]], 'the check: the 8 ft one is short by 100 − 60 = 40');
  eq(d.res().unmatched.map((n) => n.name), heights.slice(1).map(wall), 'the others have no supplier row: they are not compared with the stock of the 8 ft one');
}

// ---- 3. a SKU with a hyphen, dot or slash in it ----
{
  const found = async (name, ...skus) => { const d = desk({ [name]: 25 }); await d.add('s.csv', ['Item,SKU,In stock', ...skus.map((k, i) => 'Zz' + i + ',' + k + ',' + (i + 1) * 10)]); const r = d.row(name); return r ? [r.row.sku, r.exact, r.short] : null; };
  for (const [name, sku] of [['Drywall fastener DWS-114', 'DWS-114'], ['Valve 12.345.6', '12.345.6'], ['Hanger 405-12', '405-12'], ['Breaker (qo/120)', 'QO/120'], ['Fastener DWS\u2011114, coarse', 'DWS-114'], ['Wedge bolt A1234', 'A1234'], ['Bolt/A1234', 'A1234'], ['Tile #A1234', '#A1234']])
    eq(await found(name, sku), [sku, true, 15], name + ' is matched by the SKU ' + sku);
  for (const [name, sku] of [['Fastener DWS-114-B', 'DWS-114'], ['Fastener XDWS-114', 'DWS-114'], ['Fastener DWS-1145', 'DWS-114'], ['Partition type A 1-hour', 'A-1'], ['Drywall type X 5/8', 'X-5'], ['Drywall 5/8', '5/8'], ['Pipe 1.5 in', '1.5'], ['Elbow 1-1/2 copper', '1-1/2'], ['Outlet 15A white', 'Outlet 15A'], ['T-bar clip', 'T-bar']])
    eq(await found(name, sku), null, name + ' is not the SKU ' + sku);
  eq(await found('Fastener DWS-114', '114', 'DWS-114', 'DWS'), ['DWS-114', true, 5], 'the whole SKU goes before one that is a piece of it, whatever their stock');
  const d = desk({ 'Fastener DWS-114': 25 });
  await d.add('s.csv', ['Item,SKU,In stock', 'Fastener DWS-114,OTHER,1', 'Screw,DWS-114,900']);
  eq(d.row('Fastener DWS-114').stock, 1, 'the same name still goes before a SKU');
}

// ---- 4. typed quantities ----
{
  const typed = (qty, unit, waste = 0) => ({ type: 'fixed', qty, unit, waste });
  const d = desk({ 'D1': typed(12, 'EA'), 'Concrete': typed(40, 'CY', 1000), 'Rebar': typed(3, 'TON'), 'Permit': typed(1, 'LS'), 'Nothing yet': typed(0, 'EA'), 'Sealant': typed(6, 'EA') });
  const s = await d.add('s.csv', ['Item,In stock,Unit', 'D1,5,', 'Concrete,50,CY', 'Rebar,8000,LB', 'Permit,5,']);
  eq(d.res().rows.map((r) => [r.name, r.need, r.unit, r.status, r.short]), [['D1', 12, 'EA', 'short', 7], ['Concrete', 44, 'CY', 'ok', 0], ['Rebar', 3, 'ton', 'unit', undefined]],
    'D1 is short by 7; 40 CY and 10% waste is 44 of the 50 in stock; tons are not compared with pounds; a lump sum is not looked for in stock');
  eq(d.res().unmatched.map((n) => n.name), ['Sealant'], 'one with no row is counted as unmatched, a lump sum and one of zero are not');
  ok(s.includes('Read 4 rows from s.csv; 3 match the takeoff.'), 'the status line counts the rows for them', s);
}

// ---- 5. an "Item #" column that numbers the lines, and a SKU that is a short number ----
{
  const HEADER = 'Item #,Description,In stock,Unit,Price', was = 100;
  const d = desk({ 'Rebar #4': 25, 'Concrete 4000 psi': 5, 'Hinge 10432': 8, 'Valve 100234567': 30 }, ['Rebar #4', 'Concrete 4000 psi', 'Hinge 10432', 'Valve 100234567', 'Hook 1104'].map((n) => entry(n, 'EA', was)));
  const read = await d.add('numbers.csv', [HEADER, '4,Paint roller,20,EA,6.75', '#4,Paint tray,15,EA,3.10', '4000,Caulk gun,3,EA,9.20', '1104,Drop cloth,9,EA,7', '10432,Brass butt,5,EA,11.25', '100234567,Ball valve,12,EA,18.40']);
  eq(d.res().rows.map((r) => [r.name, r.row.sku, r.exact, r.short]), [['Hinge 10432', '10432', true, 3], ['Valve 100234567', '100234567', true, 18]], 'the check: 8 hinges need 3 more than the 5 in stock, 30 valves 18 more than the 12; rebar #4 is not compared with the stock of line 4, nor 4000 psi with line 4000');
  eq(d.res().unmatched.map((n) => n.name), ['Rebar #4', 'Concrete 4000 psi'], 'they have no supplier row');
  ok(read.includes('Read 6 rows from numbers.csv; 2 match the takeoff.'), 'the status line counts the two that match', read);
  const s = d.price();
  eq(d.shelf.lib.map((e) => e.mat), [was, was, 112500, 184000, was], 'the prices: a number of five digits or more is a SKU (11.25 and 18.40), a shorter one is not: rebar #4 does not take the 6.75 of the paint roller');
  ok(s.includes('went into 2 of 5 Library entries'), 'and the status line says so', s);
}
{ // the number on its own in the "Item" column, or with nothing in the description: no similar name to what has that number in it
  const d = desk({ 'Rebar #4': 25, '4': 3, 'Duct 12 in': 5, 'Valve 100234567': 30 });
  await d.add('s.csv', ['Item,Description,In stock', '4,Paint roller,1', '12.,Paint tray,2', '100234567,Ball valve,12']);
  eq(d.res().rows.map((r) => [r.name, r.row.name, r.exact, r.short]), [['4', '4', true, 2], ['Valve 100234567', '100234567', false, 18]], 'an item that is itself named 4 has the same name; rebar #4 and a 12 in duct are not like lines 4 and 12');
  const e = desk({ 'Rebar #4': 25 });
  await e.add('s.csv', ['Item #,Description,In stock', '4,,1']);
  eq(e.res().rows, [], 'a line with a number and no description is no similar name either');
}
{ // a column that counts the lines past 9,999
  const list = (from) => ['Item #,Description,In stock,Unit,Price', ...Array.from({ length: 12050 }, (_, i) => (from + i) + ',Part no' + i + ' x,1,EA,5')], lib = () => [entry('Mini split 12000 BTU', 'EA', 100)];
  const d = desk({ 'Mini split 12000 BTU': 4 }, lib()), read = await d.add('long.csv', list(1));
  d.price();
  eq([d.res().rows, d.shelf.lib[0].mat], [[], 100], 'line 12000 is no SKU: a 12000 BTU unit does not take its stock or its price');
  ok(read.includes('0 match the takeoff.'), 'and the status line counts no match', read);
  const e = desk({ 'Mini split 12000 BTU': 4 }, lib());
  await e.add('codes.csv', list(10001));
  e.price();
  eq([e.row('Mini split 12000 BTU')?.short, e.shelf.lib[0].mat], [3, 50000], 'numbers that do not start from line 1 are SKUs, also when they follow each other');
}

// ---- 6. rows that fit equally well: the one in the item's unit, then the lower price or the larger stock ----
{
  const HEADER = 'Item,SKU,In stock,Unit,Price', pipe = (...rows) => [HEADER, ...rows.map((r) => 'Copper pipe,' + r)];
  const go = async (lines, unit = 'LF', name = 'Copper pipe') => {
    const d = desk({ [name]: { type: 'fixed', unit, qty: 100 } }, [entry(name, unit, 100)]);
    for (const [i, l] of lines.entries()) await d.add(i + '.csv', l);
    const s = d.price(), r = d.row(name);
    return { got: [d.shelf.lib[0].mat, r?.status, r?.stock, r?.short], s };
  };
  for (const [lines, what] of [[[pipe(',500,EA,2.20', ',60,LF,2.90')], 'the EA row first'], [[pipe(',60,LF,2.90', ',500,EA,2.20')], 'the LF row first'], [[pipe(',500,EA,2.20'), pipe(',60,LF,2.90')], 'in two files']]) {
    const { got, s } = await go(lines);
    eq(got, [29000, 'short', 60, 40], 'a run in LF takes the LF row, 2.90 and 100 − 60 = 40 short, not "Unit differs" (' + what + ')');
    ok(s.includes('went into 1 of 1 Library entries') && !s.includes('left alone'), 'and the status line says it was priced (' + what + ')', s);
  }
  eq((await go([pipe(',500,EA,2.20', ',60,LF,2.90')], 'EA')).got, [22000, 'ok', 500, 0], 'the same file for pieces: the EA row');
  eq((await go([pipe(',500,EA,2.20', ',60,LF,2.90', ',70,FT,3.10', ',5,LF,2.75')])).got, [27500, 'short', 70, 30], 'of several rows in the unit (ft is LF): the lowest price, and in the check the largest stock');
  eq((await go([pipe(',500,EA,2.20', ',80,,2.90')])).got, [29000, 'short', 80, 20], 'a row with no unit goes before one in another unit');
  eq((await go([pipe(',500,EA,2.20', ',900,TON,1.10')])).got, [100, 'unit', 900, undefined], 'no row in the unit: left alone and "Unit differs", as before');
  eq((await go([[HEADER, 'Copper pipe,,500,EA,2.20', 'Copper pipe cutter,,60,LF,2.90']])).got, [100, 'unit', 500, undefined], 'a similar name in the unit does not go before the same name in another one');
  eq((await go([[HEADER, 'Type L,CP-75,500,EA,2.20', 'Type M,CP-75,60,LF,2.90']], 'LF', 'Copper pipe CP-75')).got, [29000, 'short', 60, 40], 'two rows with the SKU: the same');
  eq((await go([[HEADER, 'Copper pipe type L,,500,EA,2.20', 'Copper pipe type M,,60,LF,2.90']])).got, [100, 'short', 60, 40], 'two similar names: the check takes the one in LF, and the price is still left alone');
}
ok(readSupply({ v: 1, sources: [] }) === null, 'a takeoff with no supplier file has no supplier part');
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
