#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Carbon and what is measured on a sheet. Every factor row that comes with the program is per kilogram and counts only volumes, so a
 * measured slab, stud wall or tile count is left out. The dialog said "No item has a factor and a quantity yet" and "measure something"
 * to a person who had measured, and "Pick a row" where there was no list to pick from. It now says why, for each item, and which row
 * it needs; the list is there; and the small factor file that Help shows counts the slab. The figures themselves stay as they were.
 * The dialog's own code runs here without a browser, on stand-in page elements.
 * Run: node bin/test-takeoffcraft-carbon-left-out.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, estimate } = await load('model.js');
const { UNITS_FOR } = await load('units.js');
const { calcCarbon, tableOf } = await load('carbon.js');
const { mountCarbon } = await load('carbon-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const near = (a, b) => Math.abs(a - b) < 1e-6;

// ---- stand-ins for the page: just what the dialog's code touches ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.dataset = {}; this.style = {}; this.kids = []; this.on = {}; this.open = false; this.isConnected = false; }
  addEventListener(k, fn) { this.on[k] = fn; }
  fire(k, e) { return this.on[k]?.(e); }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { for (const k of kids) { if (k instanceof Node) k.isConnected = true; this.kids.push(k); } }
  replaceChildren(...kids) { this.kids = kids; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' ').replace(/\s+/g, ' '); }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
globalThis.document = { createElement: (tag) => new Node(tag) };
/** A takeoff with the dialog open on it, as takeoffcraft.js mounts it. */
function carbonOf(items) {
  const model = new Takeoff(), sheet = 'a'.repeat(64) + ':0', ids = {};
  model.setScale(sheet, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });   // 1 unit to the foot
  for (const { pts, ...fields } of items) {
    const id = ids[fields.name] = model.addItem(fields);
    if (pts) model.addMark({ item: id, sheet, pts });
  }
  const root = new Node('div'), button = new Node('button');
  root.querySelector = () => button;
  mountCarbon({ root, model, status: () => {}, host: {}, estimate: () => estimate(model.state), setActive: () => {} });
  button.fire('click');
  const find = (fn) => all(root).filter(fn);
  const text = (fn) => find(fn).map((n) => n.textContent).join(' ');
  return {
    model, ids,
    res: () => calcCarbon(estimate(model.state), model.state.items, model.state.carbon),
    summary: () => text((n) => 'carbonSummary' in n.dataset),
    counted: () => text((n) => n.dataset.carbonSec === 'lines'),
    leftOut: () => text((n) => n.dataset.carbonSec === 'left'),
    row: (name) => text((n) => n.dataset.carbonLeft === ids[name] || n.dataset.carbonRow === ids[name]),
    left: (name) => text((n) => n.dataset.carbonLeft === ids[name]),
    list: (name) => find((n) => n.dataset.carbonPick === ids[name])[0],
    pick(name, value) { const s = this.list(name); if (s) { s.value = value; s.fire('change', { target: s }); } return !!s; },
    async file(name, content) { const f = find((n) => 'carbonFile' in n.dataset)[0]; await f.fire('change', { target: { files: [{ name, text: async () => content }], value: '' } }); },
  };
}
const rect = (w, h) => [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
const SLAB = { name: 'Concrete slab', type: 'area', unit: 'SF', heightFt: 0.5, waste: 500, pts: rect(30, 20) };      // 600 SF + 5 % = 630 SF, 6" deep
const STUDS = { name: 'Steel studs', type: 'linear', unit: 'LF', pts: [{ x: 0, y: 0 }, { x: 100, y: 0 }] };      // 100 LF
const TILE = { name: 'Tile sample', type: 'count', unit: 'EA', pts: [{ x: 5, y: 5 }] };                         // 1 EA
const FOOTING = { name: 'Concrete footing', type: 'fixed', unit: 'CY', qty: 20, waste: 500 };                    // 21 CY

// ---- what the words in the dialog and in Help rest on ----
ok(tableOf(null).length > 0 && tableOf(null).every((r) => r.basis === 'kg'), 'every row that comes with the program is per kg', tableOf(null).filter((r) => r.basis !== 'kg').map((r) => r.id));
ok(['linear', 'area', 'count'].every((k) => !UNITS_FOR[k].includes('CY') && !UNITS_FOR[k].includes('m³')) && UNITS_FOR.fixed.includes('CY') && UNITS_FOR.fixed.includes('m³'), 'only a typed quantity can be in CY or m³', UNITS_FOR);

// ---- only measured items, only the rows that come with the program ----
let c = carbonOf([SLAB, STUDS, TILE]);
ok(c.res().lines.length === 0 && c.res().left.length === 3, 'a measured slab, studs and tiles are all left out', c.res().left.map((l) => l.name));
ok(c.summary().includes('No total yet: 3 items are left out'), 'the summary says that there is no total, and that 3 items are left out', c.summary());
ok(!c.summary().includes('No item has a factor and a quantity'), 'and not that no item has a quantity: all three have one', c.summary());
ok(!c.counted().includes('measure something') && c.counted().includes('Left out'), 'Counted points to the reasons instead of asking to measure something', c.counted());
for (const [name, row, unit, fits] of [['Concrete slab', 'concrete', 'SF', 'm2'], ['Steel studs', 'steel', 'LF', 'm'], ['Tile sample', 'tile', 'EA', 'item']]) {
  const why = c.left(name);
  ok(why.includes('The factor ' + row + ' is per kg') && why.includes('a volume (CY or m³)') && why.includes('measured in ' + unit + '.'), name + ': the reason names the row, what it needs and how the item is measured', why);
  ok(why.includes('a row per ' + fits + '.'), name + ': and the row that would count it, per ' + fits, why);
}
ok(c.leftOut().includes('The rows that come with the program are per kg'), 'Left out says what the rows that come with the program can count', c.leftOut());

// ---- one item left out; nothing measured at all ----
c = carbonOf([SLAB]);
ok(c.summary().includes('No total yet: 1 item is left out, for the reason below.'), 'one item left out, in the singular', c.summary());
c = carbonOf([]);
ok(c.summary() === 'No item has a factor and a quantity yet.' && c.counted().includes('measure something'), 'an empty takeoff is still asked to measure something', [c.summary(), c.counted()]);

// ---- the factor file as Help shows it counts the slab ----
c = carbonOf([SLAB, FOOTING]);
// by hand: 20 CY × 1.05 = 21 CY × 0.764554858 m³ × 2400 kg/m³ × 0.12 = 4,624.0278 kg
ok(near(c.res().total, 21 * 0.764554858 * 2400 * 0.12) && c.res().total.toFixed(2) === '4624.03', 'a typed volume is counted as before: 4,624.03 kg', c.res().total);
ok(c.summary() === '4624.03 kg CO2e over 1 items; 1 left out.', 'and the summary says that the slab is not in it', c.summary());
await c.file('factors.csv', 'id,match,basis,a1a3\nslab-150,concrete slab,m2,43.2\n');
// by hand: 600 SF × 1.05 = 630 SF × 0.09290304 = 58.5289152 m² × 43.2 = 2,528.4491 kg
const slab = c.res().lines.find((l) => l.name === 'Concrete slab');
ok(slab && near(slab.kg, 58.5289152 * 43.2) && slab.kg.toFixed(2) === '2528.45', 'with a row of its own per m2 the slab is counted: 2,528.45 kg', slab);
ok(near(c.res().total, 21 * 0.764554858 * 2400 * 0.12 + 58.5289152 * 43.2) && c.res().left.length === 0, 'the footing still uses the row per kg, and nothing is left out', c.res().total);

// ---- what Help says about a wall line and the column "checked" ----
c = carbonOf([{ name: 'Gypsum wall', type: 'linear', unit: 'LF', heightFt: 9, pts: [{ x: 0, y: 0 }, { x: 100, y: 0 }] }]);
ok(c.left('Gypsum wall').includes('a row per m.'), 'a wall line is left out with the starter row too', c.left('Gypsum wall'));
await c.file('factors.csv', 'id,match,basis,a1a3\nwall,gypsum wall,m2,10\n');
// by hand: 100 ft × 9 ft = 900 SF × 0.09290304 = 83.612736 m² × 10 = 836.12736 kg
ok(near(c.res().total, 836.12736) && c.row('Gypsum wall').includes('unchecked'), 'with a row per m2 its wall area is counted, and the line says that the figure is unchecked', [c.res().total, c.row('Gypsum wall')]);
await c.file('factors.csv', 'id,match,basis,a1a3,checked\nwall,gypsum wall,m2,10,yes\n');
ok(near(c.res().total, 836.12736) && !c.row('Gypsum wall').includes('unchecked'), 'until the file says that it is checked', c.row('Gypsum wall'));

// ---- the list is there for an item that is left out ----
c = carbonOf([{ ...FOOTING, name: 'Pier caps' }, SLAB]);
ok(c.left('Pier caps').includes('No factor row matches this name.'), 'a name that no row matches is left out', c.left('Pier caps'));
ok(c.pick('Pier caps', 'concrete') && c.model.state.carbon?.pick?.[c.ids['Pier caps']] === 'concrete', 'a row can be picked for it', c.model.state.carbon);
ok(near(c.res().total, 21 * 0.764554858 * 2400 * 0.12), 'and then it is counted: 4,624.03 kg', c.res().total);
await c.file('factors.csv', 'id,match,basis,a1a3\nslab-150,ground slab,m2,43.2\n');
ok(c.pick('Pier caps', 'slab-150') && c.left('Pier caps').includes('per m2, which this item does not measure'), 'a row that does not fit moves a counted item to Left out', c.row('Pier caps'));
ok(c.list('Pier caps')?.value === 'slab-150', 'where its list shows the row that was picked', c.list('Pier caps')?.value);
ok(c.pick('Pier caps', 'concrete') && near(c.res().total, 21 * 0.764554858 * 2400 * 0.12), 'and the choice can be changed back there', c.res().total);
ok(c.pick('Concrete slab', 'slab-150') && near(c.res().lines.find((l) => l.name === 'Concrete slab')?.kg, 58.5289152 * 43.2), 'the slab is counted with a row per m2 picked for it', c.res().lines);

// ---- saved and opened again ----
const before = c.res(), again = new Takeoff();
again.load(JSON.parse(JSON.stringify(c.model.toJSON())));
const after = calcCarbon(estimate(again.state), again.state.items, again.state.carbon);
ok(JSON.stringify(again.state.carbon) === JSON.stringify(c.model.state.carbon) && JSON.stringify(after) === JSON.stringify(before), 'the choices made under Left out are in the saved takeoff, with the same figures', again.state.carbon);

console.log(`carbon-left-out: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
