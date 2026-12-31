#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Quantities > By area: the rows listed under a bid area add up to the subtotal shown for it. The parts of an assembly, typed
 * quantities and counts that came from a file were priced in the subtotal and not listed, so a wall priced through its parts read
 * $0.00 above a subtotal of $409.50. The table's own code runs here without a browser, on stand-in page elements, and is read as a
 * person reads it. Every figure below is worked out by hand.
 * Run: node bin/test-takeoffcraft-by-area-rows.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const M = await load('model.js');
const { mountAreas } = await load('areas-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

// ---- stand-ins for the page: just what the table's code touches ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.className = ''; this.dataset = {}; this.style = {}; this.kids = []; this.on = {}; }
  addEventListener(k, fn) { this.on[k] = fn; }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(''); }
}
globalThis.document = { createElement: (tag) => new Node(tag) };

/** The By area table of a takeoff, drawn: its body's rows. */
function draw(model) {
  const ui = { qtyTable: new Node('table') }, app = { curArea: null, hl: null }, picked = [];
  const nothing = () => {};
  const { buildAreaTable } = mountAreas({
    ui, model, app, setSelection: nothing, view: { overlayOnly: nothing }, status: nothing, showSheet: nothing, setTool: nothing, setActive: (id) => picked.push(id),
    keepFocus: (n, fn) => fn(), textInput: nothing, renderMarkProps: nothing, root: { querySelector: () => new Node('select') }, cur: null, est: M.baseEstimate(model.state),
  });
  buildAreaTable();
  return { rows: ui.qtyTable.kids[1].kids, app, picked };
}
const words = (tr) => tr.kids.map((td) => td.textContent);
const table = (model) => draw(model).rows.map(words);
const cents = (text) => (text === '' ? 0 : Math.round(Number(text.replace(/[$,]/g, '')) * 100));
/** Each bid area's rows added up, next to the subtotal the table shows for it: [[subtotal row's name, sum of the rows, subtotal]]. */
const sums = (model) => {
  const out = [];
  let n = 0;
  for (const tr of draw(model).rows) {
    const amount = cents(words(tr).at(-1));
    if ('qtyAreaTotal' in tr.dataset) { out.push([words(tr)[0], n, amount]); n = 0; } else if ('qtyArea' in tr.dataset) n += amount;
  }
  return out;
};
const addsUp = (model, m) => { const s = sums(model); ok(s.length > 0 && s.every(([, rows, sub]) => rows === sub), m, s); };

const SHEET = 'a'.repeat(64) + ':0', NOSCALE = 'a'.repeat(64) + ':1';
const $ = (dollars) => Math.round(dollars * 10000);           // a rate, as the model keeps it
/** A takeoff where 10 units of the first sheet are a foot; the second sheet has no scale. */
const takeoff = () => {
  const t = new M.Takeoff();
  t.addFile({ hash: 'a'.repeat(64), name: 'plan.pdf', size: 1, pages: 2 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null });
  return t;
};
const run = (t, item, feet, area, sheet = SHEET) => t.addMark({ item, sheet, pts: [{ x: 0, y: 0 }, { x: feet * 10, y: 0 }], ...(area ? { area } : {}) });
const spot = (t, item, area) => t.addMark({ item, sheet: SHEET, pts: [{ x: 5, y: 5 }], kind: 'count', ...(area ? { area } : {}) });

// ---- a wall priced through its parts, a typed quantity, and a count from a file with a part of its own ----
{
  const t = takeoff();
  const wall = t.addItem({ name: 'Wall type A', type: 'linear', heightFt: 9 });
  t.addComponent(wall, { name: 'Studs', unit: 'EA', formula: 'ceil(L * 12 / 16) + N', mat: $(4.5) });
  t.addItem({ name: 'Not drawn yet', type: 'area', mat: $(3) });
  const l1 = t.addArea('Level 1'), l2 = t.addArea('Level 2');
  t.addItem({ name: 'Permit', type: 'fixed', unit: 'LS', qty: 1, mat: $(750), area: l2 });
  const doors = t.addItem({ name: 'Doors', type: 'count', given: 24, mat: $(10) });
  t.addComponent(doors, { name: 'Box of hinges', unit: 'EA', formula: 'max(1, ceil(N / 12))', mat: $(7) });
  run(t, wall, 120, l1);                                      // 120 x 12 / 16 = 90 studs, and 1 for the run: 91 x $4.50 = $409.50
  eq(table(t), [
    ['Level 1', 'Wall type A', '120.00', 'LF', '$0.00'],
    ['Level 1', 'Studs', '91.00', 'EA', '$409.50'],
    ['Level 1 subtotal', '$409.50'],
    ['Level 2', 'Permit', '1.00', 'LS', '$750.00'],
    ['Level 2 subtotal', '$750.00'],
    ['No bid area', 'Doors', '24', 'EA', '$240.00'],
    ['No bid area', 'Box of hinges', '2.00', 'EA', '$14.00'],
    ['No bid area subtotal', '$254.00'],
  ], 'every line that has a cost is listed, and an item that is nowhere yet is not');
  addsUp(t, 'the rows of each area add up to its subtotal');
  eq(M.estimate(t.state).total, 141350, 'and the subtotals to the job total: 409.50 + 750 + 254');

  spot(t, doors, l2);                                          // one door marked on top of the 24 from the file, in Level 2: 1 x 10 + 1 box x 7
  eq(table(t).slice(3, 7), [
    ['Level 2', 'Permit', '1.00', 'LS', '$750.00'],
    ['Level 2', 'Doors', '1', 'EA', '$10.00'],
    ['Level 2', 'Box of hinges', '1.00', 'EA', '$7.00'],
    ['Level 2 subtotal', '$767.00'],
  ], 'an item counted in a file and marked on the plan is in both areas, each with its own quantity');
  addsUp(t, 'and they still add up');
}

// ---- waste, labor, a second condition, a typical group and a part of a cent ----
{
  const t = takeoff();
  const part = t.addItem({ name: 'Partition', type: 'linear', waste: 750, mat: $(2.35), lab: $(1.17) });
  t.setCond(part, 'count', true);
  t.updateCond(part, 'count', { mat: $(45) });
  t.addComponent(part, { name: 'Plates', unit: 'EA', formula: '3 * L / 16', mat: $(9.99) });
  t.addComponent(part, { name: 'Delivery', unit: 'EA', formula: '1', lab: $(25) });
  const l1 = t.addArea('Level 1'), l2 = t.addArea('Level 2'), l3 = t.addArea('Level 3');
  run(t, part, 13, l1);                                       // 13 LF + 7.5 % = 13.975: material 32.84125, labor 16.35075: 32.84 + 16.35 = 49.19
  spot(t, part, l1); spot(t, part, l1);                       // 2 x 45 = 90; plates 39 / 16 = 2.4375 x 9.99 = 24.350625
  spot(t, part, l2);                                          // only the second condition: 45, and the delivery
  const typical = run(t, part, 10, l3);                       // 10 LF three times: 30 + 7.5 % = 32.25: 75.7875 and 37.7325: 75.79 + 37.73 = 113.52
  t.addGroup('Typical', 3, [typical]);                        // plates 90 / 16 = 5.625 x 9.99 = 56.19375
  eq(table(t), [
    ['Level 1', 'Partition', '13.00', 'LF', '$49.19'],
    ['Level 1', 'Partition (count)', '2', 'EA', '$90.00'],
    ['Level 1', 'Plates', '2.44', 'EA', '$24.35'],
    ['Level 1', 'Delivery', '1.00', 'EA', '$25.00'],
    ['Level 1 subtotal', '$188.54'],
    ['Level 2', 'Partition', '0.00', 'LF', '$0.00'],
    ['Level 2', 'Partition (count)', '1', 'EA', '$45.00'],
    ['Level 2', 'Plates', '0.00', 'EA', '$0.00'],
    ['Level 2', 'Delivery', '1.00', 'EA', '$25.00'],
    ['Level 2 subtotal', '$70.00'],
    ['Level 3', 'Partition', '30.00', 'LF', '$113.52'],
    ['Level 3', 'Plates', '5.63', 'EA', '$56.19'],
    ['Level 3', 'Delivery', '1.00', 'EA', '$25.00'],
    ['Level 3 subtotal', '$194.71'],
  ], 'an item, its second condition and its parts, in the order By item has them');
  addsUp(t, 'to the cent');
}

// ---- parts of an item nothing is marked for yet, a part that takes money off, one that cannot be worked out, and marks with no scale ----
{
  const t = takeoff();
  const lights = t.addItem({ name: 'Lights', type: 'count', mat: $(100) });
  const canopy = t.addItem({ name: 'Canopy', type: 'count' });
  t.addComponent(canopy, { name: 'Permit', unit: 'EA', formula: '1', mat: $(50) });
  t.addComponent(canopy, { name: 'Credit', unit: 'EA', formula: 'N - 2', mat: $(30) });   // nothing marked: -2 x 30 = -60
  const fence = t.addItem({ name: 'Fence', type: 'linear', mat: $(10) });
  const posts = t.addComponent(fence, { name: 'Posts', unit: 'EA', formula: 'L / 8 +', mat: $(20) });
  const l1 = t.addArea('Level 1'), l2 = t.addArea('Level 2');
  spot(t, lights, l1);
  run(t, fence, 80, l2, NOSCALE);
  const rows = table(t), broken = rows.find((r) => r[1] === 'Posts');
  eq(rows.filter((r) => r !== broken), [
    ['Level 1', 'Lights', '1', 'EA', '$100.00'],
    ['Level 1 subtotal', '$100.00'],
    ['Level 2', 'Fence', '0.00', 'LF', '$0.00'],
    ['Level 2 subtotal', '$0.00'],
    ['No bid area', 'Canopy', '0', 'EA', '$0.00'],
    ['No bid area', 'Permit', '1.00', 'EA', '$50.00'],
    ['No bid area', 'Credit', '-2.00', 'EA', '-$60.00'],
    ['No bid area subtotal', '-$10.00'],
  ], 'the parts of an item that is not marked yet are listed where they are priced, under their item');
  ok(broken?.[0] === 'Level 2' && broken.length === 4 && broken[2].startsWith('Formula error: ') && broken[3] === '', 'a part that cannot be worked out says so, with no amount', broken);
  addsUp(t, 'and those add up too');
  t.updateComponent(fence, posts, { formula: 'L / 8 + 1' });   // on a sheet with no scale the length is not measured: 0 / 8 + 1 = 1 post
  eq(table(t).slice(2, 5), [['Level 2', 'Fence', '0.00', 'LF', '$0.00'], ['Level 2', 'Posts', '1.00', 'EA', '$20.00'], ['Level 2 subtotal', '$20.00']], 'the formula put right: the part is priced where its item is');
}

// ---- alternates: the rows at the end are what they were, and an alternate's rows add up to its amount ----
{
  const t = takeoff();
  const tile = t.addItem({ name: 'Tile', type: 'linear', mat: $(3) });
  const lights = t.addItem({ name: 'Canopy lights', type: 'count', mat: $(100) });
  t.addComponent(lights, { name: 'Box of lamps', unit: 'EA', formula: 'max(1, ceil(N / 12))', mat: $(40) });
  const alt = t.addArea('Canopy');
  t.setAreaAlt(alt, 'add');
  run(t, tile, 100); spot(t, lights, alt); spot(t, lights, alt);
  eq(table(t), [
    ['Canopy (add alternate)', 'Canopy lights', '2', 'EA', '$200.00'],
    ['Canopy (add alternate)', 'Box of lamps', '1.00', 'EA', '$40.00'],
    ['Canopy (add alternate) subtotal', '$240.00'],
    ['No bid area', 'Tile', '100.00', 'LF', '$300.00'],
    ['No bid area subtotal', '$300.00'],
    ['Base bid (without the add alternates)', '$300.00'],
    ['Canopy (add alternate)', '+$240.00'],
  ], 'the alternate, the base bid and what the alternate adds to it');

  // the rows as the page uses them: a click on an item's row picks it and its area; a part is marked as one, for its look and the "no rate" flag
  const { rows, app, picked } = draw(t), [item, part] = rows, { click } = item.on;
  eq([item.className, item.dataset.qtyRow, item.dataset.qtyArea], ['is-item', lights, alt], 'an item row is marked as before');
  click();
  eq([picked, app.curArea], [[lights], alt], 'and a click on it still picks the item and makes its area the current one');
  const c = t.item(lights).components[0].id;
  eq([part.className, part.dataset.qtyComp, part.dataset.qtyArea, 'qtyRow' in part.dataset, 'click' in part.on], ['is-comp', lights + ':' + c, alt, false, false], 'a part row is one of By item\'s parts, with its area');
}

// ---- nothing to list ----
{
  const t = takeoff();
  t.addItem({ name: 'Tile', type: 'linear', mat: $(3) });
  t.addItem({ name: 'Permit', type: 'fixed', unit: 'LS', qty: 0, mat: $(750) });
  t.addArea('Level 1');
  eq(table(t), [['No marks in a bid area yet.']], 'a bid area with nothing in it yet says so, as before');
}

console.log(`${fail ? 'FAILED' : 'ok'}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
