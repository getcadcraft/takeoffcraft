#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * "Compare with another takeoff…" matches items by their names and units. It matched them by their internal ids first, and two
 * takeoffs that were each started with New number their items the same way (i1, i3 …), so one item's Before was another item's
 * quantity. The panel's own code runs here without a browser, on stand-in page elements: a saved file is chosen and the table is
 * read. Then: items that share a name and unit are added together, parts stay with their item, a revision of one takeoff still
 * goes by id, a changed unit is never subtracted, and each package's chosen bid is its own line.
 * Run: node bin/test-takeoffcraft-qchanges-by-name.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, baseEstimate } = await load('model.js');
const { addBid, updateBid, setAward } = await load('level.js');
const { snapshotOf, diff } = await load('qchanges.js');
const { mountQchanges } = await load('qchanges-ui.js');
const { mountItemList } = await load('item-list-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const same = (got, want, m) => ok(JSON.stringify(got) === JSON.stringify(want), m, got);

// ---- stand-ins for the page: just what the panel's code touches ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.className = ''; this.dataset = {}; this.style = {}; this.kids = []; this.on = {}; this.hidden = false; }
  addEventListener(type, fn) { (this.on[type] ??= []).push(fn); }
  async emit(type, e = {}) { for (const fn of this.on[type] || []) await fn(e); }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector() { return null; }
  show() { this.open = true; }
  close() { this.open = false; this.emit('close'); }
  remove() {}
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(''); }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
globalThis.document = { createElement: (tag) => new Node(tag) };

// ---- takeoffs drawn at 1 foot to the unit; rates in 1/10000 of a dollar, as the app keeps them ----
const HASH = 'a'.repeat(64), SHEET = HASH + ':0';
const start = () => {
  const t = new Takeoff();
  t.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });
  return t;
};
const run = (t, item, ft) => t.addMark({ item, sheet: SHEET, kind: 'linear', pts: [{ x: 0, y: 0 }, { x: ft, y: 0 }] });
const room = (t, item, w, h) => t.addMark({ item, sheet: SHEET, kind: 'area', pts: [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }] });
const linear = (t, name, mat, ft) => { const id = t.addItem({ name, type: 'linear', unit: 'LF', mat }); run(t, id, ft); return id; };
const area = (t, name, mat, w, h) => { const id = t.addItem({ name, type: 'area', unit: 'SF', mat }); room(t, id, w, h); return id; };

/** Export > Quantity changes… > Compare with another takeoff…, with `earlier` as the file chosen: → what the table shows. */
async function compare(earlier, open) {
  const root = new Node('main'), picked = [], saved = {};
  const file = { name: 'earlier.takeoff.json', file: async () => ({ text: async () => JSON.stringify(earlier.toJSON()) }) };
  const host = { openFile: async () => [file], download: (data, name) => { saved[name.split('.').pop()] = String(data); } };
  const ui = mountQchanges({ root, model: open, app: {}, status() {}, host, busy() {}, selectMarks: async (id) => { picked.push(id); return 1; }, projectTypes: [], cur: () => null, PDFLib: null });
  ui.show();
  const dlg = root.kids[0];
  const press = (btn) => dlg.emit('click', { target: { closest: () => btn } });
  const button = (key) => all(dlg).find((n) => n.tagName === 'BUTTON' && n.dataset.key === key);
  await press(button('file'));
  const rows = all(dlg).filter((n) => n.dataset.qcRow !== undefined);
  await press(button('csv'));
  return {
    lines: rows.map((r) => r.kids.map((c) => c.textContent).join(' | ')),
    money: all(dlg).find((n) => n.dataset.qcNetMoney !== undefined).textContent,
    counts: all(dlg).find((n) => n.dataset.qcCounts !== undefined).textContent,
    csv: saved.csv.split('\r\n'),
    /** Click a line's name: → the items whose marks are asked for. */
    pick: async (i) => { picked.length = 0; await press(all(rows[i]).find((n) => n.tagName === 'BUTTON')); return picked.flat(); },
  };
}

// ---- two takeoffs that were each started with New: the second has one more wall in front ----
{
  const a = start(), b = start();
  const wallA = linear(a, 'Interior wall A', 20500, 120);   // 120 LF × $2.05 = $246.00
  area(a, 'Carpet', 40000, 40, 20);                         // 800 SF × $4.00 = $3,200.00
  const ext = linear(b, 'Exterior wall', 30000, 90);        // 90 LF × $3.00 = $270.00
  linear(b, 'interior  wall a', 20500, 120);                // the same name, typed a little differently
  area(b, 'Carpet', 40000, 40, 20);
  ok(wallA === ext, 'the two files give different items the same id', [wallA, ext]);
  const T = await compare(a, b);
  same(T.lines, [
    'Exterior wall New | LF |  | 90 | +90 |  | +$270.00',
    'interior  wall a | LF | 120 | 120 | 0 | 0.0% | $0.00',
    'Carpet | SF | 800 | 800 | 0 | 0.0% | $0.00',
  ], 'only the exterior wall is new, the other two are unchanged');
  ok(T.money === '+$270.00', 'the net is the new wall, 90 × $3.00', T.money);
  ok(T.counts === 'Items: 1 new, 0 gone, 0 changed, 2 unchanged', 'the counts', T.counts);
  ok(T.csv.includes('Exterior wall,New,LF,,90,90,,270.00') && T.csv.includes('Carpet,Unchanged,SF,800,800,0,0,0.00'), 'the saved CSV has the same lines', T.csv);
  same(await T.pick(0), [ext], 'a line selects its own item');

  const U = await compare(b, a);   // the other way round
  same(U.lines, [
    'Interior wall A | LF | 120 | 120 | 0 | 0.0% | $0.00',
    'Carpet | SF | 800 | 800 | 0 | 0.0% | $0.00',
    'Exterior wall Gone | LF | 90 |  | −90 | −100.0% | −$270.00',
  ], 'the other way round the exterior wall is gone');
}

// ---- several items with one name and unit: nothing says which is which, so they are compared as one line ----
{
  const a = start(), b = start();
  area(a, 'Carpet', 40000, 10, 10);            // 100 SF × $4.00 = $400.00
  area(a, 'Carpet', 60000, 10, 6);             //  60 SF × $6.00 = $360.00
  const door = b.addItem({ name: 'Doors', type: 'count', unit: 'EA' });
  const c1 = area(b, 'Carpet', 60000, 10, 9);  //  90 SF × $6.00 = $540.00
  const c2 = area(b, 'Carpet', 40000, 10, 10); // 100 SF × $4.00 = $400.00
  const c3 = area(b, 'Carpet', 40000, 10, 1);  //  10 SF × $4.00 =  $40.00
  const T = await compare(a, b);
  same(T.lines, [
    'Doors New | EA |  | 0 | 0 |  | ',
    'Carpet | SF | 160 | 200 | +40 | +25.0% | +$220.00',
  ], 'the carpets: 160 SF for $760.00 before, 200 SF for $980.00 now');
  ok(T.money === '+$220.00', 'the net', T.money);
  same(await T.pick(1), [c1, c2, c3], 'the line stands for all three items');
  same(await T.pick(0), [door], 'and the line above for its one');

  // the same two rooms, only listed the other way round
  const d = start(), e = start();
  linear(d, 'Wall', 20000, 100); linear(d, 'Wall', 20000, 50);
  linear(e, 'Wall', 20000, 50); linear(e, 'Wall', 20000, 100);
  same((await compare(d, e)).lines, ['Wall | LF | 150 | 150 | 0 | 0.0% | $0.00'], 'the order of the items makes no difference');
}

// ---- the marks of such a line are selected together, also when only the second item is on the sheet shown ----
{
  const t = start();
  t.addFile({ hash: 'b'.repeat(64), name: 'upper.pdf', size: 1, pages: 1 });
  const w1 = t.addItem({ name: 'Wall', type: 'linear', unit: 'LF' }), w2 = linear(t, 'Wall', 0, 50), other = linear(t, 'Fence', 0, 30);
  t.addMark({ item: w1, sheet: 'b'.repeat(64) + ':0', kind: 'linear', pts: [{ x: 0, y: 0 }, { x: 9, y: 0 }] });
  const app = { active: w2, tool: 'select' }, shown = [];
  let sel = null;
  const button = () => new Node('button');
  const list = mountItemList({
    ST: { cur: { key: SHEET }, sheets: [{ key: SHEET }] }, ui: { itemNew: button(), library: button(), itemForm: new Node('form') }, model: t, app, status() {},
    showSheet: async (key) => shown.push(key), setSelection: (ids) => { sel = ids; }, renderMarkProps() {}, view: { overlayOnly() {} },
  });
  const marks = (item) => t.state.marks.filter((m) => m.item === item && m.sheet === SHEET).map((m) => m.id);
  ok(await list.selectMarks([w1, w2]) === 1, 'the marks on the sheet shown are selected');
  same([sel, app.active, shown], [marks(w2), w2, []], 'the sheet and the item in use stay');
  app.active = other;
  ok(await list.selectMarks(other) === 1, 'one item, as before');
  same(sel, marks(other), 'has its own mark selected');
}

// ---- one name in two units is two things, and so are their parts ----
{
  const a = start(), b = start();
  const slab = area(a, 'Concrete', 0, 40, 20);
  a.addComponent(slab, { name: 'Ready-mix', unit: 'CY', formula: 'A * 0.0125', mat: 1500000 });   // 800 × 0.0125 = 10 CY × $150.00 = $1,500.00
  const curb = linear(b, 'Concrete', 0, 40);
  b.addComponent(curb, { name: 'Ready-mix', unit: 'CY', formula: 'L * 0.05', mat: 1500000 });     // 40 × 0.05 = 2 CY × $150.00 = $300.00
  const T = await compare(a, b);
  same(T.lines, [
    'Concrete New | LF |  | 40 | +40 |  | ',
    'Concrete: Ready-mix New | CY |  | 2 | +2 |  | +$300.00',
    'Concrete Gone | SF | 800 |  | −800 | −100.0% | ',
    'Concrete: Ready-mix Gone | CY | 10 |  | −10 | −100.0% | −$1,500.00',
  ], 'a slab and a curb both called Concrete, each with its own concrete');
  ok(T.money === '−$1,200.00', 'the net', T.money);
}

// ---- a revision of one takeoff goes by id: what "Move takeoff here" keeps and compares ----
{
  const t = start();
  const w1 = linear(t, 'Wall', 20000, 100), w2 = linear(t, 'Wall', 20000, 50), pipe = linear(t, 'Pipe', 10000, 100);
  const before = snapshotOf(baseEstimate(t.state));
  t.updateItem(w1, { name: 'Wall, level 1' });
  run(t, w2, 10);
  t.updateItem(pipe, { unit: 'm', mat: 32808 });
  const d = diff(before, snapshotOf(baseEstimate(t.state)));
  const lines = d.lines.map((r) => [r.name, r.unit, r.before, r.now, r.diff, r.money, r.status]);
  same(lines, [
    ['Wall, level 1', 'LF', 100, 100, 0, 0, 'same'],
    ['Wall', 'LF', 50, 60, 10, 2000, 'changed'],
    ['Pipe', 'm', null, 30.48, 30.48, 10000, 'new'],       // 30.48 m × $3.2808 = $100.00
    ['Pipe', 'LF', 100, null, -100, -10000, 'gone'],       // 100 LF × $1.00 = $100.00
  ], 'a renamed item and two of one name keep their own lines; feet are not taken from meters');
  ok(d.totals.money === 2000 && d.totals.money === baseEstimate(t.state).total - before.total, 'the net is the ten feet of wall', d.totals.money);
}

// ---- the bids chosen for two packages: each is its own line, in a revision and against another file ----
{
  const t = start();
  t.updateItem(linear(t, 'Footing', 10000, 100), { csi: '03 30 00' });
  t.updateItem(linear(t, 'Paint', 10000, 100), { csi: '09 90 00' });
  setAward(t, '03', addBid(t, { pkg: '03', bidder: 'Concrete bidder', amount: 100000 }));
  setAward(t, '09', addBid(t, { pkg: '09', bidder: 'Paint bidder', amount: 200000 }));
  const snap = snapshotOf(baseEstimate(t.state));
  const bids = (d) => d.lines.filter((r) => r.kind === 'subcontract').map((r) => [r.name, r.before, r.now, r.status]);
  const want = [['Concrete bidder', 1, 1, 'same'], ['Paint bidder', 1, 1, 'same']];
  same(bids(diff(snap, snapshotOf(baseEstimate(t.state)))), want, 'nothing changed: no bid is new or gone');
  same(bids(diff(snap, snapshotOf(baseEstimate(t.state)), { byName: true })), want, 'nor against the same takeoff in a file');
  const older = { ...snap, lines: snap.lines.map((l) => (l.kind === 'subcontract' ? { ...l, key: 'subcontract::', rated: false } : l)) };   // kept in a file by 0.17 and before
  same(bids(diff(older, snapshotOf(baseEstimate(t.state)))), want, 'nor against the quantities an earlier version kept');
  const later = new Takeoff(JSON.parse(JSON.stringify(t.state)));
  updateBid(later, later.state.bids[0].id, { amount: 120000 });
  const T = await compare(t, later);
  ok(T.lines[2] === 'Concrete bidder | LS | 1 | 1 | 0 | 0.0% | +$200.00' && T.money === '+$200.00', 'a bid raised from $1,000.00 to $1,200.00 shows its $200.00 in the table', [T.lines, T.money]);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
