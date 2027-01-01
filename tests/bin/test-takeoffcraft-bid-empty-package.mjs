#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A bid chosen for a package stays in the job total when the package's items get another CSI number or are deleted. The package was
 * then gone from "Bid packages and leveling", so nobody could see where the price came from or take it back. Now the package stays
 * listed while it has bids, the Quantities table and the exports say it holds no items, and choosing the bid again takes it back.
 * No figure changes by itself: the bid leaves the total when the person takes it back. When only some of the items move, the choice
 * keeps which items it was made for, so the same places name the ones that are now priced in another package as well. The dialog and
 * the table run here without a browser, on stand-in page elements.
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

// ---- one of the package's items moves to another division: the bid keeps its price, and the item is priced there as well ----
/** Paint $170.00 (09), Doors 2 EA × $340 = $680.00 and Windows 1 EA × $500 = $500.00 (both 08). GlassCo's $1,000.00 is chosen for 08: 170 + 1,000 = $1,170.00. */
const glass = () => {
  const { t, doors, paint } = job();
  const windows = t.addItem({ name: 'Windows', type: 'fixed', unit: 'EA', qty: 1, mat: 5000000, csi: '08 50 00' });
  const bid = Lv.addBid(t, { pkg: '08', bidder: 'GlassCo', amount: 100000 });
  Lv.setAward(t, '08', bid);
  eq([total(t.state), moved(t.state)], [117000, undefined], 'GlassCo chosen for doors and windows: $170.00 + $1,000.00 = $1,170.00, nothing to check');
  return { t, doors, paint, windows, bid };
};
const moved = (s) => bidRow(s).moved?.map((m) => m.name + '>' + m.pkg);
const note = (t) => E.estimateCsv(t.state).split('\r\n').find((l) => l.startsWith('GlassCo'));
{
  const { t, windows, doors, bid } = glass();
  const signed = JSON.stringify(t.state.awards);
  t.updateItem(windows, { csi: '10 28 00' });
  eq([total(t.state), moved(t.state), bidRow(t.state).noItems], [167000, ['Windows>10'], undefined], 'Windows now 10: $170.00 + $1,000.00 + our $500.00 = $1,670.00, and the bid\'s row names the windows');
  eq(JSON.stringify(t.state.awards), signed, 'the move changes nothing about the choice');
  let q = quantitiesPanel(t);
  ok(q.total === 'Job total $1,670.00' && ['GlassCo', '08 Openings', '$1,000.00', 'Windows (now in 10 Specialties)', 'twice'].every((w) => q.warn.includes(w)) && !q.warn.includes('no items') && q.title === q.warn, 'beside the job total: whose bid, for which package, how much, and what has moved where', q.warn);
  ok(find(q.table, 'qtySubMoved', '08')?.attrs.title.includes('Windows (now in 10 Specialties)') && !find(q.table, 'qtySubEmpty'), 'and a flag on the bid\'s own row', find(q.table, 'qtySub', '08').textContent);
  ok(note(t).includes(',1000,') && note(t).includes('replaces the package\'s own pricing') && note(t).includes('Windows (now in 10 Specialties)'), 'the notes column of the CSV says it', note(t));
  const s = reopened(t);
  eq([total(s), moved(s), s.awards], [167000, ['Windows>10'], t.state.awards], 'saved and opened again: the same total, and it still says so');
  t.updateItem(windows, { csi: '08 50 00' });
  eq([total(t.state), moved(t.state)], [117000, undefined], 'moved back: $1,170.00 and nothing to check');
  t.undo();
  eq([total(t.state), moved(t.state)], [167000, ['Windows>10']], 'Undo of that says it again');

  // the dialog says it and how to settle it
  const d = openDialog(t);
  let p = find(d, 'lvlPkg', '08');
  ok(find(p, 'lvlMoved', '08')?.textContent.includes('Windows (now in 10 Specialties)') && find(p, 'lvlMoved', '08').textContent.includes('In estimate') && !find(p, 'lvlEmpty'), 'the dialog says it under the package', p.textContent);
  ok(!find(find(d, 'lvlPkg', '10'), 'lvlMoved'), 'and not under the others');
  const n = t.undoStack.length;
  find(p, 'lvlAward', bid).click();
  eq([total(t.state), t.state.bids.length], [135000, 2], 'In estimate takes the bid back: $170.00 + $680.00 + $500.00 = $1,350.00');
  p = find(d, 'lvlPkg', '08');
  ok(!find(p, 'lvlMoved'), 'a bid that is not in the total has nothing to check');
  find(p, 'lvlAward', bid).click();
  eq([total(t.state), moved(t.state), quantitiesPanel(t).warn, !!find(find(d, 'lvlPkg', '08'), 'lvlMoved'), t.undoStack.length - n], [167000, undefined, '', false, 2], 'used again it counts for the doors alone: $1,670.00, with no warning');
  t.undo(); t.undo();
  eq([total(t.state), moved(t.state)], [167000, ['Windows>10']], 'two Undos bring the warning back');

  // the last item goes too: one warning about the bid, the one for an empty package; a new item in the package brings the other back
  t.updateItem(doors, { csi: '10 28 00' });
  q = quantitiesPanel(t);
  ok(q.total === 'Job total $2,350.00' && q.warn.includes('no items') && !q.warn.includes('twice'), 'no items left: $170.00 + $680.00 + $500.00 + $1,000.00, said once', q);
  t.addItem({ name: 'Hardware', type: 'fixed', unit: 'LS', qty: 1, mat: 1000000, csi: '08 71 00' });
  eq([total(t.state), moved(t.state)], [235000, ['Doors>10', 'Windows>10']], 'a new item in 08 is priced by the bid, which was chosen for the doors and windows');
}

// ---- an item whose CSI number is taken off, and more items than fit beside the total ----
{
  const { t, windows } = glass();
  t.updateItem(windows, { csi: '' });
  eq([total(t.state), moved(t.state)], [167000, ['Windows>']], 'no CSI number now: priced in the package of items without one');
  ok(quantitiesPanel(t).warn.includes('Windows (no CSI number now)') && note(t).includes('Windows (no CSI number now)'), 'said in words', quantitiesPanel(t).warn);
  const more = ['A', 'B', 'C', 'D'].map((name) => t.addItem({ name, type: 'fixed', unit: 'EA', qty: 1, mat: 1000000, csi: '08 80 00' }));
  const bid = t.state.awards[0].bid;
  Lv.setAward(t, '08', null);
  Lv.setAward(t, '08', bid);
  for (const id of more) t.updateItem(id, { csi: '10 28 00' });
  eq(total(t.state), 207000, 'four more, chosen again and then moved: $170.00 + $1,000.00 + $500.00 + 4 × $100.00 = $2,070.00');
  const q = quantitiesPanel(t);
  ok(q.warn.includes('C (now in 10 Specialties) and 1 more') && !q.warn.includes('D (now') && note(t).includes('D (now in 10 Specialties)'), 'beside the total the first three, in the notes column all four', q.warn);
  const book = JSON.stringify(E.estimateSheets(t.state, () => 'A-101'));
  ok(book.includes('D (now in 10 Specialties)'), 'the workbook too');
}

// ---- only what the bid was the price of, and only what is priced again ----
{
  const { t, windows, doors, bid } = glass();
  Lv.updateBid(t, bid, { excl: [windows] });
  eq(total(t.state), 167000, 'the bid leaves the windows out: they are at our $500.00');
  t.updateItem(windows, { csi: '10 28 00' });
  eq([total(t.state), moved(t.state)], [167000, undefined], 'left out, then moved: priced once before and after');
  Lv.updateBid(t, bid, { amount: 90000 });
  eq([total(t.state), moved(t.state), moved(reopened(t))], [157000, undefined, undefined], 'also after the bid is corrected, and after saving');
  t.undo(); t.undo();
  Lv.updateBid(t, bid, { excl: [] });
  t.updateItem(windows, { csi: '10 28 00' });
  eq(moved(t.state), ['Windows>10'], 'no longer left out, then moved: to check');
  t.updateItem(windows, { mat: 0 });
  eq([total(t.state), moved(t.state)], [117000, undefined], 'with no rate the windows are not in the total twice');
  t.updateItem(windows, { mat: 5000000 });
  t.removeItem(windows);
  eq([total(t.state), moved(t.state), moved(reopened(t))], [117000, undefined, undefined], 'deleted: the windows are priced nowhere else');

  const later = t.addItem({ name: 'Glazing', type: 'fixed', unit: 'EA', qty: 1, mat: 2000000, csi: '08 80 00' });
  eq(total(t.state), 117000, 'an item added to the package after the choice is priced by the bid');
  t.updateItem(later, { csi: '10 28 00' });
  eq([total(t.state), moved(t.state)], [137000, undefined], 'moved out again it is back at our $200.00: the bid was not chosen for it');
  eq(t.state.awards[0].items, [doors], 'the choice keeps which items it was made for');
}

// ---- the new package has a chosen bid as well ----
{
  const { t, windows } = glass();
  t.addItem({ name: 'Lockers', type: 'fixed', unit: 'EA', qty: 1, mat: 3000000, csi: '10 51 00' });
  const other = Lv.addBid(t, { pkg: '10', bidder: 'SpecCo', amount: 40000 });
  Lv.setAward(t, '10', other);
  t.updateItem(windows, { csi: '10 28 00' });
  const rows = () => M.baseEstimate(t.state).rows.filter((r) => r.kind === 'subcontract').map((r) => r.bidder + ':' + (r.moved || []).map((m) => m.name));
  eq([total(t.state), rows()], [157000, ['GlassCo:', 'SpecCo:']], 'SpecCo was chosen before the windows came: $170.00 + $1,000.00 + $400.00, the windows once');
  Lv.setAward(t, '10', null);
  Lv.setAward(t, '10', other);
  eq([total(t.state), rows()], [157000, ['GlassCo:Windows', 'SpecCo:']], 'chosen again with the windows in 10, both bids are for them');
}

// ---- a bid from the website: a new price that leaves the moved item out settles it ----
{
  const { t, windows, doors } = glass();
  const P = '11111111-2222-4333-8444-555555555555', R = '66666666-7777-4888-8999-aaaaaaaaaaaa';
  const review = (revision, amount_cents, excl) => ({ sealed: false, package: { uuid: P, pkg: '08' }, invitations: [], bids: [{ response: R, revision, bidder: 'WebCo', amount_cents, excl, note: '' }] });
  Lv.mergeReview(t, review(1, 110000, []));
  Lv.setAward(t, '08', t.state.bids.at(-1).id);
  t.updateItem(windows, { csi: '10 28 00' });
  eq([total(t.state), moved(t.state)], [177000, ['Windows>10']], 'WebCo chosen, then the windows moved: $170.00 + $1,100.00 + $500.00 = $1,770.00, to check');
  Lv.mergeReview(t, review(2, 105000, []));
  eq([total(t.state), moved(t.state)], [172000, ['Windows>10']], 'a new price for the same lines: still to check');
  Lv.mergeReview(t, review(3, 65000, [windows]));
  eq([total(t.state), moved(t.state), t.state.awards[0].items], [132000, undefined, [doors]], 'a new price without the windows: $170.00 + $650.00 + $500.00 = $1,320.00, nothing to check');
}

// ---- what is saved, one optional field ----
{
  const { t, windows, doors, bid } = glass();
  const json = JSON.parse(JSON.stringify(t.toJSON()));
  eq(json.awards, [{ pkg: '08', bid, items: [doors, windows] }], 'the file has the items the bid was chosen for');
  const old = M.readProject({ ...json, awards: [{ pkg: '08', bid }] });
  ok(old.ok && total(old.state) === 117000, 'a file without the field opens with the same total');
  eq(old.state.awards, json.awards, 'its bid counts for the items the package has when it is opened');
  const bad = M.readProject({ ...json, awards: [{ pkg: '08', bid, items: [doors, 'gone', doors, 7, null] }] });
  eq(bad.state.awards, [{ pkg: '08', bid, items: [doors] }], 'items that are not in the takeoff, repeats and junk are dropped');
}

// ---- the bid summary says what to check about the bids in it ----
{
  const { t, windows, doors } = glass();
  const lines = () => {
    const root = new Node('div');
    const { bidDialog } = mountDialogs({ model: t, est: M.baseEstimate(t.state), files: [], status() {}, settings: {}, sheetLabel: () => 'A-101', host: { download() {} }, setActive() {}, root, TYPE_ICONS: {} });
    bidDialog();
    const d = root.kids.at(-1);
    return [find(d, 'bidLine', 'sub').textContent, find(d, 'bidCheck')?.textContent || ''];
  };
  eq(lines(), ['Subcontract bids $1,000.00', ''], 'nothing to check');
  t.updateItem(windows, { csi: '10 28 00' });
  eq(lines(), ['Subcontract bids $1,000.00', quantitiesPanel(t).warn], 'a moved item: the words beside the job total');
  t.updateItem(doors, { csi: '10 28 00' });
  const [sub, check] = lines();
  ok(sub === 'Subcontract bids $1,000.00' && check.includes('GlassCo') && check.includes('no items'), 'a package with no items left', check);
}

// ---- sent for bids, no bid back yet, no items left ----
{
  const t = new M.Takeoff();
  const doors = t.addItem({ name: 'Doors', type: 'fixed', unit: 'EA', qty: 1, mat: 1000000, csi: '08 11 13' });
  Lv.addRequest(t, { uuid: '11111111-2222-4333-8444-555555555555', pkg: '08', title: 'Openings', at: '2026-11-01T12:00:00.000Z', due: '2026-11-02T22:00:00.000Z', opens: '', n: 2 });
  t.updateItem(doors, { csi: '10 28 00' });
  eq(packages(t.state), ['08:0', '10:1'], 'the package that was sent is still listed');
  let p = find(openDialog(t), 'lvlPkg', '08');
  ok(p && find(p, 'lvlEmpty').textContent.includes('sent for bids') && find(p, 'lvlReq') && find(p, 'lvlGet') && !find(p, 'lvlSend') && !find(p, 'lvlAdd'), 'with what was sent and Get prices', p?.textContent);
  eq(Lv.leveling(t.state, M.baseEstimate(t.state, { awards: false })).length, 0, 'there is nothing to level');
  t.removeItem(doors);
  p = find(openDialog(t) || new Node('div'), 'lvlPkg', '08');
  ok(p, 'also with no items at all');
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
