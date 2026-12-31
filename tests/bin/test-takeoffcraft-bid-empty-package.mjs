#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A bid chosen for a package stays in the job total when the package's items get another CSI number or are deleted. The package was
 * then gone from "Bid packages and leveling", so nobody could see where the price came from or take it back. Now the package stays
 * listed while it has bids, the Quantities table and the exports say it holds no items, and choosing the bid again takes it back.
 * No figure changes by itself: the bid leaves the total when the person takes it back. The dialog and the table run here without a
 * browser, on stand-in page elements.
 * Run: node bin/test-takeoffcraft-bid-empty-package.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

// ---- stand-ins for the page: just what the dialog and the table touch ----
class Node {
  constructor(tag) { Object.assign(this, { tagName: String(tag).toUpperCase(), className: '', dataset: {}, style: {}, kids: [], attrs: {}, on: {}, disabled: false, hidden: false, checked: false, value: '', colSpan: 1 }); }
  get classList() { const n = this; return { add: (c) => { n.className += ' ' + c; }, remove() {}, toggle: () => false }; }
  get parentElement() { return this.parent || null; }
  addEventListener(k, f) { (this.on[k] ??= []).push(f); }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'value') this.value = v; }
  append(...kids) { for (const k of kids) { if (k instanceof Node) k.parent = this; this.kids.push(k); } }
  replaceChildren(...kids) { this.kids = []; this.append(...kids); }
  remove() { if (this.parent) this.parent.kids = this.parent.kids.filter((k) => k !== this); }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  focus() {}
  showModal() {}
  close() { this.fire('close'); }
  fire(k) { for (const f of this.on[k] || []) f({ target: this, preventDefault() {}, stopPropagation() {} }); }
  click() { if (!this.disabled && this.attrs.disabled === undefined) this.fire('click'); }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' ').replace(/\s+/g, ' ').trim(); }
  set textContent(v) { this.kids = [String(v)]; }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
const find = (n, key, v) => all(n).find((x) => key in x.dataset && (v === undefined || x.dataset[key] === v)) || null;
globalThis.document = { createElement: (tag) => new Node(tag), activeElement: null };
globalThis.window = { innerHeight: 1000, addEventListener() {}, location: { origin: '' } };

const M = await load('model.js'), Lv = await load('level.js'), E = await load('export.js');
const { mountDialogs } = await load('dialogs-ui.js');
const { mountQty } = await load('qty-ui.js');

const SHEET = 'a'.repeat(64) + ':0';
const total = (s) => M.baseEstimate(s).total;
const bidRow = (s) => M.baseEstimate(s).rows.find((r) => r.kind === 'subcontract');
const packages = (s) => Lv.bidPackages(s, M.baseEstimate(s, { awards: false })).map((p) => p.key + ':' + p.items.length);
const reopened = (t) => M.readProject(JSON.parse(JSON.stringify(t.toJSON()))).state;
/** Paint, 09: 100 SF × ($0.50 + $1.20) = $170.00. Doors, 08: 2 EA × ($300 + $40) = $680.00. DoorCo's $600.00 is chosen for 08: 170 + 600 = $770.00. */
const job = () => {
  const t = new M.Takeoff();
  t.addFile({ hash: 'a'.repeat(64), name: 'A-101.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null });
  const paint = t.addItem({ name: 'Paint', type: 'fixed', unit: 'SF', qty: 100, mat: 5000, lab: 12000, csi: '09 91 23' });
  const doors = t.addItem({ name: 'Doors', type: 'count', unit: 'EA', mat: 3000000, lab: 400000, csi: '08 11 13' });
  for (const x of [10, 20]) t.addMark({ item: doors, sheet: SHEET, pts: [{ x, y: 10 }] });
  eq(total(t.state), 85000, 'our own prices: $170.00 + $680.00 = $850.00');
  const bid = Lv.addBid(t, { pkg: '08', bidder: 'DoorCo', amount: 60000 });
  Lv.setAward(t, '08', bid);
  eq([total(t.state), bidRow(t.state).noItems], [77000, undefined], 'DoorCo chosen for 08: $170.00 + $600.00 = $770.00, and its package has items');
  return { t, paint, doors, bid };
};
/** The app's own dialog: → the open dialog. */
const openDialog = (t, said = []) => {
  const root = new Node('div');
  const { levelDialog } = mountDialogs({ model: t, files: [], status: (s) => said.push(s), settings: {}, sheetLabel: () => 'A-101', host: { download() {} }, setActive() {}, root, TYPE_ICONS: {} });
  levelDialog();
  return root.kids.at(-1) || null;
};
/** The app's own Quantities panel: → { warn, total, table }. */
const quantitiesPanel = (t) => {
  const box = new Node('div'), ui = { qtyWarn: new Node('span'), jobTotal: new Node('span'), qtyTable: new Node('table'), qtyToggle: new Node('button') };
  box.append(ui.qtyTable);
  const { renderQty } = mountQty({ ST: { est: M.baseEstimate(t.state), qmap: M.quantities(t.state) }, ui, model: t, files: [], app: { qtyMode: 'item' }, status() {}, settings: {}, root: new Node('div'), keepFocus: (host, fn) => fn(), sheetLabel: () => 'A-101' });
  renderQty();
  return { warn: ui.qtyWarn.textContent, title: ui.qtyWarn.title || '', total: ui.jobTotal.textContent, table: ui.qtyTable };
};

// ---- the figures: the items move to another division ----
{
  const { t, doors, bid } = job();
  t.updateItem(doors, { csi: '10 28 00' });
  eq([total(t.state), bidRow(t.state).noItems], [145000, true], 'Doors now 10: $170.00 + our $680.00 + the bid\'s $600.00 = $1,450.00, and the bid\'s row says its package has no items');
  eq(packages(t.state), ['08:0', '09:1', '10:1'], 'the package is still listed, with no items');
  const lv = Lv.leveling(t.state, M.baseEstimate(t.state, { awards: false }));
  eq(lv.map((p) => [p.pkg.key, p.ours, p.bids.map((r) => [r.bid.id, r.plug, r.leveled])]), [['08', 0, [[bid, 0, 60000]]]], 'and so is its bid');
  const s = reopened(t);
  eq([total(s), packages(s), s.awards, s.bids], [145000, ['08:0', '09:1', '10:1'], t.state.awards, t.state.bids], 'saved and opened again: the same total, bid and choice');

  const n = t.undoStack.length;
  Lv.setAward(t, '08', null);
  eq([total(t.state), t.state.bids.length, packages(t.state)[0]], [85000, 1, '08:0'], 'taken back: $170.00 + $680.00 = $850.00; the bid itself is kept');
  eq(t.undoStack.length, n + 1, 'that is one undo step');
  t.undo();
  eq(total(t.state), 145000, 'Undo puts the bid back');
  t.updateItem(doors, { csi: '08 14 16' });
  eq([total(t.state), bidRow(t.state).noItems, packages(t.state)], [77000, undefined, ['08:1', '09:1']], 'an 08 number again: the bid is the price of the doors, $770.00');
  Lv.removeBid(t, bid);
  t.updateItem(doors, { csi: '10 28 00' });
  eq([total(t.state), packages(t.state)], [85000, ['09:1', '10:1']], 'a package with no items and no bids is not listed');
}

// ---- the item is deleted, and an item that had no number gets one ----
{
  const { t, doors } = job();
  t.removeItem(doors);
  eq([total(t.state), bidRow(t.state).noItems, packages(t.state)], [77000, true, ['08:0', '09:1']], 'Doors deleted: the $600.00 is still counted, now with its package listed');
  Lv.setAward(t, '08', null);
  eq(total(t.state), 17000, 'taken back: Paint\'s $170.00 is all there is');

  const u = new M.Takeoff();
  const mob = u.addItem({ name: 'Mobilization', type: 'fixed', unit: 'LS', qty: 1, mat: 20000000 });
  Lv.setAward(u, '', Lv.addBid(u, { pkg: '', bidder: 'HaulCo', amount: 150000 }));
  eq([total(u.state), bidRow(u.state).noItems], [150000, undefined], 'no CSI number is a package too: $1,500.00');
  u.updateItem(mob, { csi: '01 71 13' });
  eq([total(u.state), bidRow(u.state).noItems, packages(u.state)], [350000, true, ['01:1', ':0']], 'given a number: our $2,000.00 and the bid\'s $1,500.00, both listed');
}

// ---- a package that still has one of its items is as before ----
{
  const { t, doors } = job();
  t.addItem({ name: 'Windows', type: 'fixed', unit: 'EA', qty: 1, mat: 1000000, csi: '08 50 00' });
  t.updateItem(doors, { csi: '10 28 00' });
  eq([total(t.state), bidRow(t.state).noItems, packages(t.state)], [145000, undefined, ['08:1', '09:1', '10:1']], 'the windows are left in 08: $170.00 + $680.00 + $600.00, the bid prices them');
}

// ---- the exports ----
{
  const { t, doors } = job();
  const line = () => E.estimateCsv(t.state).split('\r\n').find((l) => l.startsWith('DoorCo'));
  ok(line().includes('replaces the package\'s own pricing'), 'the estimate CSV: the bid replaces our own pricing', line());
  t.updateItem(doors, { csi: '10 28 00' });
  ok(line().includes(',600,') && line().includes('08 Openings') && line().includes('no items in the package') && !line().includes('replaces'), 'with no items in the package the note says that instead', line());
  const sheets = E.estimateSheets(t.state, () => 'A-101');
  const lvl = sheets.find((s) => s.name === 'Bid leveling');
  ok(lvl && lvl.rows[0][0].v === '08 Openings' && lvl.rows[3][0] === 'DoorCo' && lvl.rows[3][1].v === 600, 'the workbook\'s Bid leveling sheet has the package and its bid', lvl?.rows);
}

// ---- the Quantities panel ----
{
  const { t, doors } = job();
  let q = quantitiesPanel(t);
  eq([q.warn, q.total, find(q.table, 'qtySubEmpty')], ['', 'Job total $770.00', null], 'while the package has items, nothing is flagged');
  t.updateItem(doors, { csi: '10 28 00' });
  q = quantitiesPanel(t);
  ok(q.total === 'Job total $1,450.00' && q.warn.includes('DoorCo') && q.warn.includes('08 Openings') && q.warn.includes('$600.00') && q.title === q.warn, 'beside the job total: whose bid it is, for which package and how much', q.warn);
  ok(find(q.table, 'qtySub', '08').textContent.includes('Chosen bid: DoorCo, for 08 Openings') && find(q.table, 'qtySubEmpty', '08'), 'and a flag on the bid\'s own row', find(q.table, 'qtySub', '08').textContent);
  t.addItem({ name: 'Trim', type: 'linear', csi: '06 22 00' });
  t.addMark({ item: t.state.items.at(-1).id, sheet: 'b'.repeat(64) + ':0', pts: [{ x: 0, y: 0 }, { x: 10, y: 0 }] });
  q = quantitiesPanel(t);
  ok(q.warn.startsWith('Incomplete: 1 mark on sheets with no scale (not in the totals)') && q.warn.includes('DoorCo'), 'both warnings when there are two', q.warn);
}

// ---- the dialog: see it, take it back ----
{
  const { t, doors, bid } = job();
  let d = openDialog(t);
  let p = find(d, 'lvlPkg', '08');
  ok(!find(p, 'lvlEmpty') && find(p, 'lvlCsv') && find(p, 'lvlSend') && find(p, 'lvlAdd') && find(p, 'lvlAward', bid).textContent === 'In estimate', 'a package with items: as before');
  const other = Lv.addBid(t, { pkg: '08', bidder: 'Openings Inc', amount: 65000 });
  t.updateItem(doors, { csi: '10 28 00' });
  d = openDialog(t);
  eq(all(d).filter((n) => 'lvlPkg' in n.dataset).map((n) => n.dataset.lvlPkg), ['08', '09', '10'], 'the dialog lists 08 as well');
  p = find(d, 'lvlPkg', '08');
  ok(p.textContent.includes('08 Openings') && find(p, 'lvlEmpty').textContent.includes('In estimate') && find(p, 'lvlRow', bid) && find(p, 'lvlRow', other), 'with its bids, and how to take the chosen one back', p.textContent);
  ok(!find(p, 'lvlCsv') && !find(p, 'lvlSend') && !find(p, 'lvlAdd'), 'there is no scope to send or to take new bids for');
  find(p, 'lvlAward', other).click();
  eq(total(t.state), 145000, 'another bid cannot be chosen for a package with no items');
  find(p, 'lvlAward', bid).click();
  eq([total(t.state), t.state.awards, t.state.bids.length], [85000, undefined, 2], 'In estimate takes the bid back: $850.00, both bids kept');
  p = find(d, 'lvlPkg', '08');
  ok(p && find(p, 'lvlAward', bid).textContent === 'Use' && !find(p, 'lvlEmpty').textContent.includes('In estimate'), 'the package stays listed with its bids', p?.textContent);
  find(p, 'lvlAward', bid).click();
  eq(total(t.state), 85000, 'and they cannot be put back into the total while it is empty');
  t.updateItem(doors, { csi: '08 11 13' });
  p = find(openDialog(t), 'lvlPkg', '08');
  find(p, 'lvlAward', bid).click();
  eq(total(t.state), 77000, 'with the doors in 08 again the bid can be used: $770.00');
}

// ---- every item deleted: the dialog still opens for the bid that is left ----
{
  const { t, doors, paint, bid } = job();
  t.removeItem(doors); t.removeItem(paint);
  const q = quantitiesPanel(t);
  ok(q.total === 'Job total $600.00' && q.warn.includes('DoorCo'), 'with no items at all the job total still shows what is counted', q);
  const d = openDialog(t);
  ok(d && find(d, 'lvlAward', bid), 'no items at all, a chosen bid: the dialog opens');
  if (d) find(d, 'lvlAward', bid).click();
  eq([total(t.state), quantitiesPanel(t).total], [0, ''], 'and takes it back');
  const said = [];
  ok(openDialog(new M.Takeoff(), said) === null && said.length === 1, 'an empty takeoff with no bids still says to make an item first', said);
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
