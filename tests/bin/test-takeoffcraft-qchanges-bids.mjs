#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Quantity changes counts the money of a chosen bid. A chosen bid is an estimate row with an amount and no rate, so its line had no
 * money: a bid raised from $1,000 to $1,200 showed as unchanged and the net change was $0, and choosing a bid took the package's own
 * items out of the money without putting the bid in. Here: a bid raised, chosen, taken back, replaced and chosen at $0, in a revision
 * and between two files; quantities kept by 0.17 and before; and the CSV, the workbook rows and the PDF page.
 * Run: node bin/test-takeoffcraft-qchanges-bids.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, baseEstimate, readProject } = await load('model.js');
const { addBid, updateBid, setAward } = await load('level.js');
const { snapshotOf, diff, changesCsv, changesRows, changesPdf } = await load('qchanges.js');
let pass = 0, fail = 0;
const same = (got, want, m) => { if (JSON.stringify(got) === JSON.stringify(want)) pass++; else { fail++; console.log('FAIL ' + m + '\n  got  ' + JSON.stringify(got) + '\n  want ' + JSON.stringify(want)); } };

// A takeoff drawn at 1 foot to the unit; rates in 1/10000 of a dollar, as the app keeps them; bids in cents.
const HASH = 'a'.repeat(64), SHEET = HASH + ':0';
const run = (t, name, csi, ft) => {
  const item = t.addItem({ name, type: 'linear', unit: 'LF', mat: 10000 });   // $1.00 per LF
  if (csi) t.updateItem(item, { csi });
  t.addMark({ item, sheet: SHEET, kind: 'linear', pts: [{ x: 0, y: 0 }, { x: ft, y: 0 }] });
};
/** 100 LF of footing (division 03) = $100.00, 300 LF of base (division 09) = $300.00. → the takeoff, and a $1,000.00 bid for 03, not chosen */
const start = () => {
  const t = new Takeoff();
  t.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });
  run(t, 'Footing', '03 30 00', 100);
  run(t, 'Base', '09 65 00', 300);
  return { t, bid: addBid(t, { pkg: '03', bidder: 'Concrete bidder', amount: 100000 }) };
};
const snap = (t) => snapshotOf(baseEstimate(t.state));
/** [name, before, now, money in cents, status] of every line, then the net, and the difference of the two estimates' totals. */
const read = (d) => [...d.lines.map((r) => [r.name, r.before, r.now, r.money, r.status]), d.totals.money, d.totals.moneyAfter - d.totals.moneyBefore];

// ---- a chosen bid goes from $1,000.00 to $1,200.00 ----
const { t, bid } = start();
setAward(t, '03', bid);
const kept = snap(t);                         // $1,000.00 + $300.00
updateBid(t, bid, { amount: 120000 });        // $1,200.00 + $300.00
const raised = [['Footing', 100, 100, 0, 'same'], ['Base', 300, 300, 0, 'same'], ['Concrete bidder', 1, 1, 20000, 'changed'], 20000, 20000];
same(read(diff(kept, snap(t))), raised, 'a raised bid is a change of $200.00');
same(read(diff(kept, snap(t), { byName: true })), raised, 'and against another file');
same(diff(kept, snap(t), { hideUnchanged: true }).shown.map((r) => r.name), ['Concrete bidder'], 'it stays in the table without the unchanged lines');
same(read(diff(kept, kept)), [['Footing', 100, 100, 0, 'same'], ['Base', 300, 300, 0, 'same'], ['Concrete bidder', 1, 1, 0, 'same'], 0, 0], 'the same bid is unchanged');

// ---- a bid is chosen: the footing's own $100.00 goes, the bid's $1,000.00 comes ----
{
  const { t, bid } = start(), own = snap(t);
  setAward(t, '03', bid);
  const chosen = snap(t);
  same(read(diff(own, chosen)), [['Footing', 100, 100, -10000, 'changed'], ['Base', 300, 300, 0, 'same'], ['Concrete bidder', null, 1, 100000, 'new'], 90000, 90000], 'choosing a bid');
  same(read(diff(chosen, own)), [['Footing', 100, 100, 10000, 'changed'], ['Base', 300, 300, 0, 'same'], ['Concrete bidder', 1, null, -100000, 'gone'], -90000, -90000], 'taking it back');
  const other = addBid(t, { pkg: '03', bidder: 'Other bidder', amount: 150000 });
  setAward(t, '03', other);
  same(read(diff(chosen, snap(t))).slice(2), [['Other bidder', 1, 1, 50000, 'changed'], 50000, 50000], 'another bid for the package: one line, $500.00 more');
  same(read(diff(chosen, snap(t), { byName: true })).slice(2), [['Other bidder', null, 1, 150000, 'new'], ['Concrete bidder', 1, null, -100000, 'gone'], 50000, 50000], 'between two files a bidder goes by name');
  updateBid(t, other, { amount: 0 });
  same(read(diff(own, snap(t))).slice(2), [['Other bidder', null, 1, 0, 'new'], -10000, -10000], 'a bid of $0.00 has its money too');
}

// ---- quantities kept in the file by 0.17 and before: a bid has no rate there, and no package in its key ----
{
  const old = { ...kept, lines: kept.lines.map((l) => (l.kind === 'subcontract' ? { ...l, key: 'subcontract::', rated: false } : l)) };
  t.change('Move takeoff here', (s) => { s.qchg = { at: '', before: old, old: {}, now: {} }; });
  const r = readProject(JSON.parse(JSON.stringify(t.toJSON())));
  same(read(diff(r.state.qchg.before, snapshotOf(baseEstimate(r.state)))), raised, 'the raised bid, after saving and opening');
  // then an item in no division, and a bid chosen for it: that bid's key is the one every bid had
  run(t, 'Fence', '', 50);
  setAward(t, '', addBid(t, { pkg: '', bidder: 'Fence bidder', amount: 70000 }));
  same(read(diff(old, snap(t))), [['Footing', 100, 100, 0, 'same'], ['Base', 300, 300, 0, 'same'], ['Fence', null, 50, 0, 'new'], ['Concrete bidder', 1, 1, 20000, 'changed'], ['Fence bidder', null, 1, 70000, 'new'], 90000, 90000], 'a bid for the items with no number does not take the place of the concrete bid');
  const now = snap(t);
  setAward(t, '', addBid(t, { pkg: '', bidder: 'Gate bidder', amount: 90000 }));
  same(read(diff(now, snap(t))).slice(4), [['Gate bidder', 1, 1, 20000, 'changed'], 20000, 20000], 'kept from now on, that bid has its package: another one chosen is one line');
}

// ---- the files say the same ----
{
  const { t, bid } = start(), own = snap(t);
  setAward(t, '03', bid);
  const d = diff(own, snap(t)), info = { title: 'Job', from: { name: 'Set 1' }, to: { name: 'Set 2' } };
  const csv = changesCsv(d, info).split('\r\n');
  same(csv.filter((l) => ['Footing', 'Concrete', 'Net change in money', 'Estimate'].some((w) => l.startsWith(w))), ['Footing,Changed,LF,100,100,0,0,-100.00', 'Concrete bidder,New,LS,,1,1,,1000.00', 'Net change in money,,,,,,,900.00', 'Estimate total before,,,,,,,400.00', 'Estimate total now,,,,,,,1300.00'], 'CSV');
  const rows = changesRows(d, info), last = (name) => rows.find((r) => (r[0]?.v ?? r[0]) === name)[7]?.v;
  same([last('Footing'), last('Concrete bidder'), last('Net change in money')], [-100, 1000, 900], 'workbook');
  const drawn = [];                           // a stand-in for the PDF library: what is written on the page, in order
  const page = { drawText: (s) => drawn.push(s), drawLine() {} };
  const doc = { setTitle() {}, setCreator() {}, setProducer() {}, embedFont: async () => ({ widthOfTextAtSize: () => 0 }), addPage: () => page, save: async () => null };
  await changesPdf({ PDFDocument: { create: async () => doc }, StandardFonts: {}, rgb: () => null }, d, info);
  const at = drawn.indexOf('Concrete bidder'), net = drawn.indexOf('Net change in money');
  same([drawn.slice(at, at + 8), drawn[net + 1]], [['Concrete bidder', 'New', 'LS', '', '1', '1', '', '1000.00'], '900.00'], 'PDF page');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
