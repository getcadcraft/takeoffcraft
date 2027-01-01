#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The 3D check view as USD: the quantity each object carries (cadcraft:quantity), read back from the file with the app's own USD
 * reader. Figures worked out by hand at 1/4" = 1'-0" (18 PDF units to the foot).
 * Run: node bin/test-takeoffcraft-usd-quantity.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const M = await load('model.js'), S3 = await load('scene3d.js'), { checkUsd } = await load('usd-takeoffcraft.js'), USD = await load('usd/index.js'), I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
let pass = 0, fail = 0;
const eq = (a, b, m) => { if (Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b)) pass++; else { fail++; console.log('FAIL ' + m + ' — got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } };

const FT = 18, HASH = 'a'.repeat(64), S0 = HASH + ':0', S1 = HASH + ':1';
const at = (...p) => p.map(([x, y]) => ({ x: x * FT, y: y * FT }));
/** A rectangle in feet: lower left corner, width, height. */
const box = (x, y, w, h) => at([x, y], [x + w, y], [x + w, y + h], [x, y + h]);
const takeoff = () => {
  const t = new M.Takeoff();
  t.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 2 });
  for (const s of [S0, S1]) t.setScale(s, { method: 'preset', ftPerUnit: 1 / FT, preset: 'a1/4', label: '1/4" = 1\'-0"', cal: null });
  return t;
};
const PAGE = { width: 1296, height: 1728 };
const scene = (t) => S3.buildScene(t.state, S0, PAGE);
/** Every object of the written file: [[item, kind, quantity], …], in the order of the marks. */
const written = (sc, format = 'usdz') => {
  const { data } = checkUsd(sc, { format, name: 'Test' });
  const bytes = typeof data === 'string' ? new TextEncoder().encode(data) : data;
  const out = [];
  const walk = (n) => { if (n.data['cadcraft:mark']) out.push([n.data['cadcraft:item'], n.data['cadcraft:kind'], n.data['cadcraft:quantity']]); n.children.forEach(walk); };
  walk(USD.sceneOf(USD.stageFromLayer(USD.readLayer(bytes))).root);
  return out;
};

// one of each kind of object, in each of the three forms of the file
{
  const t = takeoff();
  const wall = t.addItem({ name: 'Partition', type: 'linear', heightFt: 9 });
  const base = t.addItem({ name: 'Base', type: 'linear' });
  const slab = t.addItem({ name: 'Slab', type: 'area', heightFt: 4 / 12 });
  const tile = t.addItem({ name: 'Tile', type: 'area' });
  const door = t.addItem({ name: 'Doors', type: 'count' });
  t.addMark({ item: wall, sheet: S0, pts: at([0, 0], [12, 0], [12, 8]) });
  t.addMark({ item: base, sheet: S0, pts: at([0, 20], [10.5, 20]) });
  t.addMark({ item: slab, sheet: S0, pts: box(0, 30, 20, 10), holes: [box(4, 34, 2, 2)] });
  t.addMark({ item: tile, sheet: S0, pts: box(30, 30, 12.5, 10) });
  t.addMark({ item: door, sheet: S0, pts: at([5, 5]) });
  const want = [
    ['Partition', 'wall', '20 LF, 180 SF'],                    // 12' + 8' = 20', 9' high
    ['Base', 'run', '10.5 LF'],
    ['Slab', 'slab', '196 SF, 2.4198 CY'],                     // 20 x 10 - 2 x 2 = 196; 196 x 1/3 / 27 = 2.41975…
    ['Tile', 'plate', '125 SF'],
    ['Doors', 'marker', '1 EA'],
  ];
  for (const f of ['usdz', 'usda', 'usdc']) eq(written(scene(t), f), want, 'the quantity of every object, .' + f);
  const text = checkUsd(scene(t), { format: 'usda' }).data;
  eq(text.includes('[object'), false, 'no object is written as its type');
  eq(text.includes('custom uniform string cadcraft:quantity = "20 LF, 180 SF"'), true, 'as text, where it was');
}

// a long run keeps a plain number (no thousands comma, which would read as two figures), a third of a foot four decimals
{
  const t = takeoff();
  const base = t.addItem({ name: 'Fence', type: 'linear' });
  t.addMark({ item: base, sheet: S0, pts: at([0, 0], [1234.5, 0]) });
  t.addMark({ item: base, sheet: S0, pts: at([0, 0], [10 + 1 / 3, 0]) });
  eq(written(scene(t)).map((r) => r[2]), ['1234.5 LF', '10.3333 LF'], 'plain numbers');
}

// the same figures as the takeoff's own: a door left out of the run with the wall above its head, back-outs, a second condition
{
  const t = takeoff();
  const wall = t.addItem({ name: 'Wall', type: 'linear', heightFt: 9, headFt: 7, conds: [{ kind: 'area', unit: 'SF' }] });
  t.addMark({ item: wall, sheet: S0, pts: at([0, 0], [10, 0], [13, 0], [20, 0]), deducts: [1] });
  const floor = t.addItem({ name: 'Floor', type: 'area' });
  const cols = t.addItem({ name: 'Columns', type: 'area', backout: true, backoutOf: [floor] });
  t.addMark({ item: floor, sheet: S0, pts: box(0, 30, 20, 10) });
  t.addMark({ item: cols, sheet: S0, pts: box(4, 34, 2, 2) });
  t.addMark({ item: wall, sheet: S0, pts: box(30, 0, 5, 4), kind: 'area' });
  eq(written(scene(t)), [
    ['Wall', 'wall', '17 LF, 159 SF'],                         // 20 - 3 = 17; 17 x 9 + 3 x 2 above the door
    ['Floor', 'plate', '196 SF'],                              // 200 - 4
    ['Columns', 'plate', '4 SF'],
    ['Wall', 'plate', '20 SF'],
  ], 'deducts, back-outs and a second condition');
}

// a wall from a BimCraft takeoff carries its openings: its area is the net one the estimate prices, in the view and in the file
{
  const t = takeoff();
  const wall = t.addItem({ name: 'Wall', type: 'linear', heightFt: 9 });
  t.addMark({ item: wall, sheet: S0, pts: at([0, 0], [20, 0]), opens: [[3, 7], [2, 2]] });
  const area = () => M.itemVars(t.item(wall), M.quantities(t.state).get(wall)).A;
  eq([written(scene(t))[0][2], area(), scene(t).totals.wallSqft], ['20 LF, 155 SF', 155, 155], 'a door and a hatch: 180 - 21 - 4 = 155');
  t.state.method = { id: 'rics-nrm2-2021', name: 'RICS NRM 2 (United Kingdom)' };          // 0.5 m² (5.38 SF) and less is not taken out
  eq([written(scene(t))[0][2], area()], ['20 LF, 159 SF', 159], 'a measurement method that keeps the small one: 180 - 21 = 159');
}

// floors stacked: each object its own quantity, the outlines of the other sheets none
{
  const t = takeoff();
  const wall = t.addItem({ name: 'Wall', type: 'linear', heightFt: 9 });
  t.addMark({ item: wall, sheet: S0, pts: at([0, 0], [20, 0]) });
  t.addMark({ item: wall, sheet: S1, pts: at([0, 0], [6, 0]) });
  const st = S3.buildStack(t.state, [{ key: S0, elevFt: 0, ...PAGE }, { key: S1, elevFt: 12, ...PAGE }]);
  eq(written(st), [['Wall', 'wall', '20 LF, 180 SF'], ['Wall', 'wall', '6 LF, 54 SF']], 'two floors');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
