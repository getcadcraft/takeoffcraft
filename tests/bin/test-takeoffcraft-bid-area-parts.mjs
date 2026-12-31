#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * An assembly part whose formula gives a quantity with nothing measured (`1`, `max(1, ceil(N / 12))`, `ceil(L / 8) + 1`) is priced
 * where its item is taken off: not in the other bid areas, and not in the base bid when the item is only in an add alternate.
 * The bid areas then add up to the job total. Every figure below is worked out by hand.
 * Run: node bin/test-takeoffcraft-bid-area-parts.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const M = await load('model.js'), X = await load('export.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

const HASH = 'a'.repeat(64), SHEET = HASH + ':0';
const $ = (dollars) => dollars * 10000;                       // a rate, as the model keeps it
/** A takeoff on one sheet where 10 units are a foot. */
const takeoff = () => {
  const t = new M.Takeoff();
  t.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null });
  return t;
};
const run = (t, item, feet, area) => t.addMark({ item, sheet: SHEET, pts: [{ x: 0, y: 0 }, { x: feet * 10, y: 0 }], ...(area ? { area } : {}) });
const spot = (t, item, area) => t.addMark({ item, sheet: SHEET, pts: [{ x: 5, y: 5 }], ...(area ? { area } : {}) });
const square = (t, item, feet, area) => t.addMark({ item, sheet: SHEET, pts: [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y]) => ({ x: x * feet * 10, y: y * feet * 10 })), ...(area ? { area } : {}) });
/** [[area name or '-', total in cents]] of each bid area, and their sum. */
const byArea = (t) => M.areaEstimates(t.state).map((a) => [a.area?.name ?? '-', a.est.total]);
const sum = (t) => byArea(t).reduce((n, a) => n + a[1], 0);
const job = (t) => M.estimate(t.state).total;
const part = (est, compId) => est.rows.find((r) => r.compId === compId);
const cell = (c) => (c && typeof c === 'object' ? c.v : c);

// An item that is only in an add alternate: its box of lamps is not in the base bid.
{
  const t = takeoff();
  const tile = t.addItem({ name: 'Floor tile', type: 'area', mat: $(3) });
  const lights = t.addItem({ name: 'Canopy lights', type: 'count', mat: $(100) });
  const box = t.addComponent(lights, { name: 'Box of lamps', unit: 'EA', formula: 'max(1, ceil(N / 12))', mat: $(40) });
  const canopy = t.addArea('Canopy');
  square(t, tile, 10);                                        // 100 SF x $3 = $300
  spot(t, lights, canopy); spot(t, lights, canopy);           // 2 x $100 + 1 box x $40 = $240
  t.setAreaAlt(canopy, 'add');
  eq(job(t), 54000, 'everything taken off: 300 + 240');
  const base = M.baseEstimate(t.state);
  eq([base.total, base.matTotal, part(base, box).qty, part(base, box).total], [30000, 30000, 0, 0], 'the base bid is the tile alone');
  eq(M.alternates(t.state).map((a) => a.amount), [24000], 'the alternate is the lights and their box');
  eq(byArea(t), [['Canopy', 24000], ['-', 30000]], 'by area: the canopy, then the tile');
  eq(cell(X.alternateRows(t.state).at(-1)[4]), 540, 'Alternates sheet: the base bid with every add alternate is everything taken off');
  eq(X.materialList(t.state).map((g) => g.name), ['Floor tile'], 'the material list of the base bid has no box either');
  t.setAreaAlt(canopy, 'deduct');
  eq([M.baseEstimate(t.state).total, M.alternates(t.state)[0].amount], [54000, -24000], 'a deduct alternate stays in the base bid, part included');
}

// Two bid areas, one item in each: the fence's gate and end post are not in the lights' area.
{
  const t = takeoff();
  const fence = t.addItem({ name: 'Fence', type: 'linear', mat: $(10) });
  t.addComponent(fence, { name: 'Gate', unit: 'EA', formula: '1', mat: $(500) });
  t.addComponent(fence, { name: 'Posts', unit: 'EA', formula: 'ceil(L / 8) + 1', mat: $(20) });
  const lights = t.addItem({ name: 'Lights', type: 'count', mat: $(100) });
  const l1 = t.addArea('Level 1'), l2 = t.addArea('Level 2');
  run(t, fence, 80, l1);                                      // 80 LF x $10 + 1 gate x $500 + 11 posts x $20 = 800 + 500 + 220
  spot(t, lights, l2);
  eq(job(t), 162000, 'the job: 1,520 of fence and 100 of lights');
  eq(byArea(t), [['Level 1', 152000], ['Level 2', 10000]], 'each area has its own work only, and there is no third area');
  const rows = X.areaRows(t.state), subs = rows.filter((r) => String(r[7]?.f).startsWith('SUM('));
  eq(subs.map((r) => r[7].v), [1520, 100], 'By bid area sheet: the subtotals');
  eq(rows.at(-1)[7].v, 1620, 'All bid areas is the job total');
  const mats = rows.slice(1).filter((r) => r.length === 9 && !r[7]?.f).reduce((n, r) => n + r[7].v, 0);
  eq(mats, 1620, 'and so is the sum of the rows a spreadsheet adds up');

  // the same fence in both areas: each area is priced on its own totals, so each has a gate and an end post (Help, Bid areas)
  run(t, fence, 16, l2);                                      // 160 + 500 + (2 + 1) x 20 = 720, and the light's 100
  eq(byArea(t), [['Level 1', 152000], ['Level 2', 82000]], 'an item in two areas has its fixed part in both');
}

// A run on a sheet with no scale is not measured, and its item is still in that area.
{
  const t = takeoff();
  t.setScale(SHEET, null);
  const fence = t.addItem({ name: 'Fence', type: 'linear', mat: $(10) });
  t.addComponent(fence, { name: 'Gate', unit: 'EA', formula: '1', mat: $(500) });
  const lights = t.addItem({ name: 'Lights', type: 'count', mat: $(100) });
  const l1 = t.addArea('Level 1'), l2 = t.addArea('Level 2');
  run(t, fence, 80, l1); spot(t, lights, l2);
  const ae = M.areaEstimates(t.state);
  eq([job(t), byArea(t), ae.map((a) => a.est.unscaled)], [60000, [['Level 1', 50000], ['Level 2', 10000]], [1, 0]], 'the gate is with its fence, not measured or not');
}

// An item nothing is measured for yet: the job has its fixed part once, so do the bid areas and the base bid.
{
  const t = takeoff();
  const lights = t.addItem({ name: 'Lights', type: 'count', mat: $(100) });
  const permit = t.addItem({ name: 'Canopy', type: 'count' });
  const fee = t.addComponent(permit, { name: 'Permit', unit: 'EA', formula: '1', mat: $(50) });
  const l1 = t.addArea('Level 1'), alt = t.addArea('More lights');
  spot(t, lights, l1); spot(t, lights, alt); spot(t, lights, alt);
  eq(job(t), 35000, 'the job: 3 lights and the permit');
  eq(byArea(t), [['Level 1', 10000], ['More lights', 20000], ['-', 5000]], 'the permit is in no bid area, once');
  t.setAreaAlt(alt, 'add');
  eq([M.baseEstimate(t.state).total, M.alternates(t.state)[0].amount], [15000, 20000], 'an alternate of another item leaves the permit in the base bid');
  t.removeComponent(permit, fee);
  eq(byArea(t), [['Level 1', 10000], ['More lights', 20000]], 'an item with nothing to price adds no empty area');
  t.addComponent(permit, { name: 'Credit', unit: 'EA', formula: 'N - 2', mat: $(30) });   // with nothing marked -2, so -2 x $30 = -$60
  eq([job(t), byArea(t)], [24000, [['Level 1', 10000], ['More lights', 20000], ['-', -6000]]], 'a part that takes money off is counted once too');
}

// Typed quantities sit in their own bid area; a count from a file is in none.
{
  const t = takeoff();
  const lights = t.addItem({ name: 'Lights', type: 'count', mat: $(100) });
  const cut = t.addItem({ name: 'Cut', type: 'fixed', unit: 'CY', qty: 10, mat: $(5) });
  t.addComponent(cut, { name: 'Haul-in', unit: 'EA', formula: '1', mat: $(300) });
  const doors = t.addItem({ name: 'Doors', type: 'count', given: 24, mat: $(10) });
  t.addComponent(doors, { name: 'Box of hinges', unit: 'EA', formula: 'max(1, ceil(N / 12))', mat: $(7) });
  const l1 = t.addArea('Level 1'), l2 = t.addArea('Level 2');
  spot(t, lights, l1);
  t.updateItem(cut, { area: l2 });
  const want = [['Level 1', 10000], ['Level 2', 35000], ['-', 25400]];   // 100; 10 x 5 + 300; 24 x 10 + 2 x 7
  eq([job(t), byArea(t)], [70400, want], 'the typed quantity and the count from a file each count once');
  t.setAreaAlt(l1, 'add');
  eq([M.baseEstimate(t.state).total, M.alternates(t.state)[0].amount], [60400, 10000], 'an alternate has no parts of the doors in it');
  t.setAreaAlt(l1, null); t.setAreaAlt(l2, 'add');
  eq([M.baseEstimate(t.state).total, M.alternates(t.state)[0].amount], [35400, 35000], 'a typed quantity in an add alternate takes its part along');
  t.updateItem(cut, { qty: 0 });
  eq([job(t), sum(t)], [65400, 65400], 'typed as 0, its fixed part is still counted once');
  eq(M.baseEstimate(t.state).total + M.alternates(t.state)[0].amount, 65400, 'in the alternate, not in the base bid');
}

// What does not change: a takeoff without bid areas, the lines of the base bid, and a formula that cannot be worked out.
{
  const t = takeoff();
  const fence = t.addItem({ name: 'Fence', type: 'linear', mat: $(10) });
  const gate = t.addComponent(fence, { name: 'Gate', unit: 'EA', formula: '1', mat: $(500) });
  eq([job(t), M.baseEstimate(t.state).total, byArea(t)], [50000, 50000, []], 'no bid areas: the gate of a fence not drawn yet is priced, as before');
  run(t, fence, 80);
  eq([job(t), M.baseEstimate(t.state).total], [130000, 130000], 'and with the fence drawn');
  const alt = t.addArea('East side');
  t.setAreaAlt(alt, 'add');
  eq([M.baseEstimate(t.state).total, byArea(t)], [130000, [['-', 130000]]], 'an empty add alternate changes nothing');
  t.setMarksArea(t.state.marks.map((m) => m.id), alt);
  const base = M.baseEstimate(t.state);
  eq(M.estimateLines(base).map((l) => [l.name, l.qty, l.total]), [['Fence', 0, 0], ['Gate', 0, 0]], 'the base bid keeps its lines, at 0');
  t.updateComponent(fence, gate, { formula: 'L / N +' });
  ok(M.baseEstimate(t.state).errors === 1 && M.baseEstimate(t.state).incomplete, 'a formula with a mistake in it is still said');
}

console.log(`${fail ? 'FAILED' : 'ok'}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
