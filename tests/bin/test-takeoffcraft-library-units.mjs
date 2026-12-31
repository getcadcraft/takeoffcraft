#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Units in a price library CSV: m² and m2 are square meters, m³ and m3 are cubic meters, and neither is read as meters.
 * A unit read wrong puts the rate on the wrong quantity, so every unit the library writes must read back as itself.
 * Run: node bin/test-takeoffcraft-library-units.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: { 'lib.warn.unit': '{unit}: {def} used', 'lib.warn.type': 'type {type}' } });
const { readLibraryCsv, libraryCsv, itemFromEntry } = await load('library.js');
const { Takeoff, estimate } = await load('model.js');
const { UNITS_FOR } = await load('units.js');
let pass = 0, fail = 0;
const eq = (got, want, m) => { if (got === want) pass++; else { fail++; console.log('FAIL ' + m + ': got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want)); } };

/** One row → "type unit", then what the import says about it. A second, plain row keeps the file readable when the first is skipped. */
const read = (type, unit, height = '') => {
  const r = readLibraryCsv(`Item,Type,Unit,Height\nTile,${type},${unit},${height}\nPlain,Linear,LF,\n`);
  const e = r.entries.find((x) => x.name === 'Tile');
  return { text: [e ? e.type + ' ' + e.unit : 'skipped', ...r.warnings].join(' / '), heightFt: e?.heightFt };
};
const row = (type, unit, want) => eq(read(type, unit).text, want, `Type "${type}", Unit "${unit}"`);

// square meters, however they are typed, with or without a Type
for (const unit of ['m²', 'm2', 'M2', 'm^2', '/m²', '㎡']) for (const type of ['', 'Area', 'm²', 'm2']) row(type, unit, 'area m²');
// the Type column may hold the unit (Help: "LF, SF and EA work too"): the rate is per that unit
for (const [type, want] of [['m²', 'area m²'], ['m2', 'area m²'], ['SY', 'area SY'], ['m', 'linear m'], ['LF', 'linear LF'], ['SF', 'area SF'], ['EA', 'count EA']]) row(type, '', want);

// cubic meters are not meters: without a Type the row is skipped, as one in CY is
for (const unit of ['m³', 'm3', '㎥', 'CY']) row('', unit, 'skipped / type —');
row('m³', '', 'skipped / type m³');
// a unit that does not fit the row's Type is said, and a metric row stays metric
for (const unit of ['m²', 'm2', 'm³', 'm3']) row('Linear', unit, `linear m / ${unit}: m used`);
for (const unit of ['m³', 'm3']) row('Area', unit, `area m² / ${unit}: m² used`);
row('Linear', 'SF', 'linear LF / SF: LF used');
row('Count', 'm²', 'count EA / m²: EA used');
for (const [unit, want] of [['m', 'm'], ['m²', 'm²'], ['m2', 'm²'], ['m³', 'm³'], ['m3', 'm³']]) row('fixed', unit, 'fixed ' + want);

// what read right before still does
for (const [unit, want] of [['LF', 'linear LF'], ['m', 'linear m'], ['m¹', 'linear m'], ['SF', 'area SF'], ['SY', 'area SY'], ['SQ', 'area SQ'], ['ac', 'area ac'], ['ha', 'area ha'], ['EA', 'count EA']]) row('', unit, want);
for (const [type, unit, want] of [['Linear', '', 'linear LF'], ['Area', '', 'area SF'], ['Count', '', 'count EA'], ['Linear', 'm', 'linear m'], ['Area', 'm', 'area m²'], ['Area', 'm²', 'area m²']]) row(type, unit, want);

// a plain height goes with the unit: 2.7 is meters in a metric row, feet in the others
for (const unit of ['m²', 'm2']) eq(Math.abs(read('', unit, '2.7').heightFt - 2.7 / 0.3048) < 1e-9, true, `a height of 2.7 beside ${unit} is in meters`);
eq(read('', 'SF', '2.7').heightFt, 2.7, 'a height of 2.7 beside SF is in feet');

// Export CSV, then Import CSV: every type in every unit it may have
for (const type of Object.keys(UNITS_FOR)) for (const unit of UNITS_FOR[type]) {
  const r = readLibraryCsv(libraryCsv([{ name: 'Tile', type, unit, heightFt: 0, waste: 0, mat: 300000, lab: 0, components: [] }]));
  eq([r.entries[0].type, r.entries[0].unit, ...r.warnings].join(' '), type + ' ' + unit, 'exported and read back');
}

// the money: a floor of 10 m x 5 m is 50 m², 52.5 m² with 5 % waste: material at 30 is 1,575.00, labor at 12 is 630.00
for (const unit of ['m²', 'm2']) {
  const { entries } = readLibraryCsv(`Item,Type,Unit,Waste %,Material per unit,Labor per unit\nFloor tile,,${unit},5,30,12\nPlain,,LF,,,\n`);
  const t = new Takeoff();
  const plan = 'a'.repeat(64);
  t.addFile({ hash: plan, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(plan + ':0', { method: 'calibrated', ftPerUnit: 1 / 0.3048, preset: null, label: 'Calibrated', cal: null });   // one drawing unit is one meter
  const [item] = t.addItems(entries.map(itemFromEntry));
  if (entries[0].type === 'area') t.addMark({ item, sheet: plan + ':0', pts: [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 5 }, { x: 0, y: 5 }], kind: 'area' });
  const line = estimate(t.state).rows[0];
  eq([line.qty.toFixed(6), line.unit, line.matExt, line.labExt].join(' '), '50.000000 m² 157500 63000', `the floor priced per ${unit}`);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
