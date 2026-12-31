#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The Marks worksheet against the Estimate and By sheet worksheets when back-outs take area out: an area mark's row shows the
 * area left and says how much back-outs took out, so an item's rows add up to its quantity. Figures worked out by hand at
 * 1/4" = 1'-0" (18 PDF units to the foot).
 * Run: node bin/test-takeoffcraft-marks-backouts.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const M = await load('model.js'), E = await load('export.js'), I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
let pass = 0, fail = 0;
const eq = (a, b, m) => { if (Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b)) pass++; else { fail++; console.log('FAIL ' + m + ' — got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } };
const near = (a, b, m) => { if (Math.abs(a - b) < 1e-9) pass++; else { fail++; console.log('FAIL ' + m + ' — got ' + a + ', want ' + b); } };

const FT = 18, HASH = 'a'.repeat(64), S0 = HASH + ':0', S1 = HASH + ':1', S2 = HASH + ':2';
/** A rectangle in feet: lower left corner, width, height. */
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => ({ x: a * FT, y: b * FT }));
const takeoff = () => {
  const t = new M.Takeoff();
  t.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 3 });
  for (const s of [S0, S1]) t.setScale(s, { method: 'preset', ftPerUnit: 1 / FT, preset: 'a1/4', label: '1/4" = 1\'-0"', cal: null });   // the third sheet has none
  return t;
};
const area = (t, name, more = {}) => t.addItem({ name, type: 'area', ...more });
const draw = (t, item, pts, more = {}) => t.addMark({ item, sheet: S0, pts, ...more });
const sheets = (t) => Object.fromEntries(E.estimateSheets(t.state, (k) => 'Sheet ' + (Number(k.split(':')[1]) + 1)).map((s) => [s.name, s.rows]));
const val = (c) => (c && typeof c === 'object' ? c.v : c);
/** The Marks rows of an item: [quantity, unit, detail, …]. */
const rowsOf = (w, name) => w.Marks.slice(1).filter((r) => r[1] === name).map((r) => r.slice(3).map(val));
const estRow = (w, name) => w.Estimate.find((r) => val(r[0]) === name);
const estQty = (w, name) => val(estRow(w, name)[3]);
const sum = (rows) => rows.reduce((n, r) => n + r[0], 0);

// a 20' x 10' floor (200 SF) with two 2' x 2' columns: 200 - 2 x 4 = 192
{
  const t = takeoff();
  const floor = area(t, 'Floor'), paint = area(t, 'Paint');
  const cols = area(t, 'Columns', { backout: true, backoutOf: [floor] });
  draw(t, floor, box(0, 0, 20, 10));
  draw(t, paint, box(0, 0, 20, 10));
  draw(t, floor, box(0, 0, 20, 10), { sheet: S1 });
  draw(t, floor, box(0, 0, 20, 10), { sheet: S2 });
  let w = sheets(t);
  eq(rowsOf(w, 'Floor')[0], [200, 'SF', "perimeter 60'-0\""], 'no back-out drawn: the row as it was');
  draw(t, cols, box(4, 4, 2, 2));
  draw(t, cols, box(14, 4, 2, 2));
  w = sheets(t);
  const f = rowsOf(w, 'Floor');
  eq(f[0], [192, 'SF', "Back-outs took out 8 SF; perimeter 60'-0\""], 'the area left, and what back-outs took out');
  eq(f[1], [200, 'SF', "perimeter 60'-0\""], 'the same floor on a sheet with no columns');
  eq(f[2], [null, null, 'Sheet has no scale'], 'a sheet with no scale has no figure');
  eq(estQty(w, 'Floor'), 392, 'Estimate: 192 + 200');
  eq(sum(f), estQty(w, 'Floor'), 'the rows add up to the Estimate');
  eq(val(estRow(w, 'Floor')[11]).includes('Back-outs took out 8 SF'), true, 'the Estimate says the same 8 SF');
  eq(w['By sheet'].slice(1).filter((r) => r[1] === 'Floor' && r[0] === 'Sheet 1').map((r) => val(r[2])), [192], 'By sheet says 192 too');
  eq(rowsOf(w, 'Paint'), [[200, 'SF', "perimeter 60'-0\""]], 'an item the back-outs do not touch');
  eq(rowsOf(w, 'Columns'), [[4, 'SF', "perimeter 8'-0\""], [4, 'SF', "perimeter 8'-0\""]], 'the back-outs count their own area');
  eq(E.estimateCsv(t.state).split('\r\n').find((l) => l.startsWith('Floor,')).split(',')[3], '392', 'the CSV has the same figure');
  eq(E.sheetsCsv(t.state, (k) => k.slice(-1)).split('\r\n').find((l) => l.startsWith('0,Floor,')), '0,Floor,192,SF,1', 'and the quantities by sheet');
  // an L-shaped back-out takes nothing out
  draw(t, cols, [[8, 1], [12, 1], [12, 2], [9, 2], [9, 3], [8, 3]].map(([x, y]) => ({ x: x * FT, y: y * FT })));
  eq(rowsOf(sheets(t), 'Floor')[0], [192, 'SF', "Back-outs took out 8 SF; perimeter 60'-0\""], 'an outline with an inward corner changes nothing');
}

// with a 5' x 2' cut-out; one 2' x 2' column half over it, one half outside the floor: 200 - 10 - 2 - 2 = 186
{
  const t = takeoff();
  const floor = area(t, 'Floor'), cols = area(t, 'Columns', { backout: true, backoutOf: [floor] });
  draw(t, floor, box(0, 0, 20, 10), { holes: [box(5, 4, 5, 2)] });
  draw(t, cols, box(9, 4, 2, 2));
  draw(t, cols, box(19, 1, 2, 2));
  const w = sheets(t), [f] = rowsOf(w, 'Floor');
  near(f[0], 186, 'cut-out and back-outs both come off, nothing twice');
  eq(f[2], "Gross 200, cut-outs 10; Back-outs took out 4 SF; perimeter 74'-0\"", 'gross, cut-outs and back-outs side by side');
  eq(f[0], estQty(w, 'Floor'), 'the same as the Estimate');
}

// a 12:12 roof (x √2): 20' x 10' in plan with a 2' x 2' skylight: 196 in plan, 277.1859 on the slope; 5.66 taken out
{
  const t = takeoff();
  const roof = area(t, 'Roofing', { pitch: 12 }), sky = area(t, 'Skylights', { backout: true, backoutOf: [roof] });
  draw(t, roof, box(0, 0, 20, 10));
  eq(rowsOf(sheets(t), 'Roofing')[0][2], "pitch 12:12 (plan 200); perimeter 60'-0\"", 'no skylight: the detail as it was');
  draw(t, sky, box(4, 4, 2, 2));
  const w = sheets(t), [r] = rowsOf(w, 'Roofing');
  near(r[0], 196 * Math.SQRT2, 'the back-out comes off at the same slope');
  eq(r[2], "pitch 12:12 (plan 196); Back-outs took out 5.66 SF; perimeter 60'-0\"", 'the plan area is the area left too, as in the Selected mark panel');
  eq(r[0], estQty(w, 'Roofing'), 'the same as the Estimate');
}

// other units: 192 SF = 21.3333 SY = 17.8374 m²; 8 SF = 0.89 SY = 0.74 m²
{
  const t = takeoff();
  const sy = area(t, 'Carpet', { unit: 'SY' }), m2 = area(t, 'Tile', { unit: 'm²' });
  const cols = area(t, 'Columns', { backout: true, backoutOf: [sy, m2] });
  for (const it of [sy, m2]) draw(t, it, box(0, 0, 20, 10));
  draw(t, cols, box(4, 4, 2, 2));
  draw(t, cols, box(14, 4, 2, 2));
  const w = sheets(t), [a] = rowsOf(w, 'Carpet'), [b] = rowsOf(w, 'Tile');
  near(a[0], 192 / 9, 'square yards');
  eq(a.slice(1), ['SY', "Back-outs took out 0.89 SY; perimeter 60'-0\""], 'and what was taken out, in square yards');
  near(b[0], 192 * 0.09290304, 'square meters');
  eq(b.slice(1), ['m²', "Back-outs took out 0.74 m²; perimeter 60'-0\""], 'and what was taken out, in square meters');
  eq([a[0], b[0]], [estQty(w, 'Carpet'), estQty(w, 'Tile')], 'the same as the Estimate');
}

// two back-outs over the same 2' x 2' pad take out no more than its 4 SF
{
  const t = takeoff();
  const pad = area(t, 'Pad'), cols = area(t, 'Columns', { backout: true, backoutOf: [pad] });
  draw(t, pad, box(4, 4, 2, 2));
  for (let i = 0; i < 2; i++) draw(t, cols, box(4, 4, 2, 2));
  const w = sheets(t);
  eq(rowsOf(w, 'Pad'), [[0, 'SF', "Back-outs took out 4 SF; perimeter 8'-0\""]], 'never below zero, and never more than there was');
  eq([estQty(w, 'Pad'), val(estRow(w, 'Pad')[11]).includes('Back-outs took out 4 SF')], [0, true], 'the same as the Estimate');
}

// a column that only just laps over the floor's edge, 0.01' x 0.2' = 0.002 SF: too little to print, so the detail does not say "took out 0 SF"
{
  const t = takeoff();
  const floor = area(t, 'Floor'), cols = area(t, 'Columns', { backout: true, backoutOf: [floor] });
  draw(t, floor, box(0, 0, 20, 10));
  draw(t, cols, box(19.99, 4, 0.2, 0.2));
  const w = sheets(t), [f] = rowsOf(w, 'Floor');
  near(f[0], 199.998, 'the sliver still comes off');
  eq(f[2], "perimeter 60'-0\"", 'and the detail stays plain');
  eq(f[0], estQty(w, 'Floor'), 'the same as the Estimate');
}

// a typical unit counted x3, with bid areas: the row is one unit, 200 - 4 = 196; 3 x 196 = 588 on the Estimate
{
  const t = takeoff();
  const floor = area(t, 'Floor'), cols = area(t, 'Columns', { backout: true, backoutOf: [floor] });
  const f = draw(t, floor, box(0, 0, 20, 10));
  draw(t, cols, box(4, 4, 2, 2));
  t.setMarksArea([f], t.addArea('Level 2'));
  t.addGroup('Unit A', 3, [f]);
  const w = sheets(t);
  eq(rowsOf(w, 'Floor'), [[196, 'SF', "Back-outs took out 4 SF; perimeter 60'-0\"; typical Unit A, counted ×3", 'Level 2']], 'one unit, how often it counts, and its bid area');
  eq(estQty(w, 'Floor'), 588, 'the Estimate counts it three times');
}

// an area drawn as a second condition is measured plainly, also when its item was once in a back-out's list
{
  const t = takeoff();
  const room = area(t, 'Rooms'), cols = area(t, 'Columns', { backout: true, backoutOf: [room] });
  t.updateItem(room, { type: 'count', unit: 'EA', conds: [{ kind: 'area', unit: 'SF' }] });
  draw(t, room, box(0, 0, 20, 10), { kind: 'area' });
  draw(t, cols, box(4, 4, 2, 2));
  const w = sheets(t);
  eq(rowsOf(w, 'Rooms'), [[200, 'SF', "perimeter 60'-0\""]], 'no back-out comes off it');
  eq(M.quantities(t.state).get(room).conds.area.areaSqft, 200, 'as the quantities have it');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
