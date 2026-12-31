#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Library > Update prices: a rate the library does not have never replaces one typed in the takeoff. A trade pack brings items
 * without prices ("set your rate"); their zeros are blanks, not prices of $0, and their waste is the pack's, not the estimator's.
 * Run: node bin/test-takeoffcraft-library-reprice.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const { readStored, readLibraryCsv, libraryCsv, mergeEntries, entryFromItem, itemFromEntry, repricePatches } = await load('library.js');
const { readPack, installPack, rateUnset } = await load('packs.js');
const { libraryPrices } = await load('supply.js');
const { Takeoff, estimate } = await load('model.js');
let pass = 0, fail = 0;
const eq = (got, want, m) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) pass++; else { fail++; console.log('FAIL ' + m + ': got ' + g + ', want ' + w); } };

const PACK = {
  format: 'takeoffcraft-pack', version: 1, id: 'zz.walls', name: 'Walls', packVersion: '1.0.0',
  items: [{ key: 'wall', name: 'Partition A', type: 'linear', unit: 'LF', waste: 500, components: [
    { name: 'Studs', unit: 'EA', formula: 'L / 4', waste: 300 },
    { name: 'Track', unit: 'LF', formula: 'L * 2', waste: 0 }] }],
};
/** The library as the app keeps it: written to the browser and read back. */
const kept = (lib) => readStored(JSON.parse(JSON.stringify(lib)));
const install = (lib = [], extra = {}, opts = {}) => kept(installPack(lib, readPack({ ...PACK, ...extra }).pack, { system: 'imperial', ...opts }).lib);

/** The pack's partition added to a takeoff, a run of 100 LF, then priced by hand: waste 12 %, 2.10 and 3.33; studs 4.25 with waste 8 %; track left without a rate. */
function job(lib) {
  const t = new Takeoff();
  const sheet = 'a'.repeat(64) + ':0';
  t.addFile({ hash: 'a'.repeat(64), name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(sheet, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });
  const [id] = t.addItems([itemFromEntry(lib.find((e) => e.name === 'Partition A'))]);
  t.addMark({ item: id, sheet, pts: [{ x: 0, y: 0 }, { x: 100, y: 0 }], kind: 'linear' });
  t.updateItem(id, { waste: 1200, mat: 21000, lab: 33300 });
  t.updateComponent(id, t.item(id).components[0].id, { mat: 42500, waste: 800 });
  return t;
}
/** Every line as "name waste material labor", then the job total in cents. */
const lines = (t) => { const e = estimate(t.state); return [...e.rows.map((r) => [r.name, r.waste, r.mat, r.lab].join(' ')), e.total]; };
const update = (t, lib) => { const p = repricePatches(t.state.items, lib); t.updateItems(p); return p.length; };

// By hand: 100 LF + 12 % = 112 LF: material 112 x 2.10 = 235.20, labor 112 x 3.33 = 372.96.
// Studs 100 / 4 = 25, + 8 % = 27 x 4.25 = 114.75. Track has no rate. Together 722.91.
const TYPED = ['Partition A 1200 21000 33300', 'Studs 800 42500 0', 'Track 0 0 0', 72291];

// a pack's item, priced in the takeoff: Update prices leaves every figure
{
  const lib = install(), t = job(lib);
  eq(lib.map(rateUnset), [true], 'the pack\'s item has no rate in the library');
  eq(lines(t), TYPED, 'the takeoff as priced by hand');
  eq(update(t, lib), 0, 'no item takes a price from a library without one');
  eq(lines(t), TYPED, 'every typed rate and waste is still there after Update prices');
}

// the same library saved as a CSV and read back: its items are the person's own now, and still have no rate
{
  const lib = install(), t = job(lib), r = readLibraryCsv(libraryCsv(lib));
  eq([r.entries[0].pack, rateUnset(r.entries[0])], [undefined, true], 'read back without the pack\'s tag, still without rates');
  eq(update(t, kept(mergeEntries(lib, r.entries).lib)), 0, 'nothing to take from it either');
  eq(lines(t), TYPED, 'every typed rate and waste is still there');
}

// a supplier's price goes into the library's material: that one arrives, and nothing else moves
{
  const lib = install(), t = job(lib);
  const row = { name: 'Partition A', sku: '', unit: 'LF', stock: 1, inStock: true, lead: null, backorder: false, price: 25000, supplier: 'Yard', eta: '' };
  const priced = kept(libraryPrices(lib, { sources: [{ name: 'yard.csv', rows: [row] }] }).lib);
  eq([priced[0].pack.id, priced[0].mat, priced[0].lab], ['zz.walls', 25000, 0], 'the pack\'s item with a supplier\'s material price');
  eq(update(t, priced), 1, 'one item takes a price');
  // 112 x 2.50 = 280.00 in place of 235.20: 722.91 + 44.80 = 767.71
  eq(lines(t), ['Partition A 1200 25000 33300', 'Studs 800 42500 0', 'Track 0 0 0', 76771], 'the material price is new; the typed labor, waste and stud price stay');
  t.undo();
  eq(lines(t), TYPED, 'one Undo puts the old price back');
}

// a pack with sample rates for some lines: those arrive, the lines it has none for stay
{
  const samples = { label: 'Samples', region: 'Austin, TX', date: '2026-10-01', currency: 'USD', rates: { wall: { lab: 40000, components: { Track: { mat: 5000 } } } } };
  const lib = install([], { samples }, { samples: true }), t = job(lib);
  t.updateComponent(t.state.items[0].id, t.state.items[0].components[1].id, { mat: 0 });   // the track's sample taken out by hand
  eq(lines(t), TYPED, 'the same prices typed');
  update(t, lib);
  // labor 112 x 4.00 = 448.00 in place of 372.96; track 200 LF x 0.50 = 100.00: 722.91 + 75.04 + 100.00 = 897.95
  eq(lines(t), ['Partition A 1200 21000 40000', 'Studs 800 42500 0', 'Track 0 5000 0', 89795], 'the samples arrive; the typed material, stud price and waste stay');
}

// a pack whose item has a crew: labor typed in the takeoff is not turned back into the pack's crew
{
  const crew = { prod: 20, size: 2, wage: 450000 };
  const lib = install([], { items: [{ ...PACK.items[0], crew }] }), t = job(lib);
  eq(t.state.items[0].crew, crew, 'the item came with the pack\'s crew');
  t.updateItem(t.state.items[0].id, { crew: undefined });
  eq(lines(t), TYPED, 'the crew turned off, labor typed as a rate');
  eq(update(t, lib), 0, 'the pack\'s crew does not come back');
  eq(lines(t), TYPED, 'every typed rate and waste is still there');
}

// your own library is used as before: waste, rates, and a $0 beside a rate (an assembly priced through its parts)
{
  const lib = install(), t = job(lib);
  const own = { ...entryFromItem(t.state.items[0]), waste: 1000, mat: 0, lab: 0 };
  own.components[0] = { ...own.components[0], waste: 0, mat: 50000 };
  own.components[1] = { ...own.components[1], mat: 6000, lab: 3000 };
  const mine = kept(mergeEntries(lib, [own]).lib);
  eq([mine.length, mine[0].pack, rateUnset(mine[0])], [1, undefined, false], 'my own item takes the place of the pack\'s');
  eq(update(t, mine), 1, 'one item takes its prices');
  // studs 25 x 5.00 = 125.00; track 200 LF x 0.60 = 120.00 and x 0.30 = 60.00: 305.00
  eq(lines(t), ['Partition A 1000 0 0', 'Studs 0 50000 0', 'Track 0 6000 3000', 30500], 'the whole assembly as it is in my library');
  eq(update(t, mine), 0, 'a second time there is nothing to change');
  const crew = { prod: 20, size: 2, wage: 450000 };
  eq(repricePatches(t.state.items, [{ ...mine[0], crew }]), [{ id: t.state.items[0].id, patch: { crew } }], 'a crew of my own still comes');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
