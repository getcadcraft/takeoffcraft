#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A markup percent in the bid summary keeps the decimals that were typed, up to four: a sales tax of 8.875 % was kept as 8.88 %,
 * $5 too much on $100,000 of material, while the box went on showing 8.875. Checked here: the dialog's own code on stand-in page
 * elements, the figures (worked out by hand), the exports, the saved file, and what a version that knows whole hundredths of a
 * percent reads in it.
 * Run: node bin/test-takeoffcraft-markup-percent.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, readProject, baseEstimate } = await load('model.js');
const { bidSummary, normalBid, bidUsed, proposalPdf } = await load('bid.js');
const { estimateCsv, estimateSheets } = await load('export.js');
const { mountDialogs } = await load('dialogs-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(a === b, m, { got: a, want: b });

// ---- stand-ins for the page: just what the dialog's code touches ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.dataset = {}; this.style = {}; this.kids = []; this.on = {}; this.set = new Set(); this.value = ''; }
  get classList() { return { add: (c) => this.set.add(c), remove: (c) => this.set.delete(c), contains: (c) => this.set.has(c) }; }
  addEventListener(k, fn) { (this.on[k] ??= []).push(fn); }
  dispatchEvent(e) { for (const fn of this.on[e.type] || []) fn(e); }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  showModal() {}
  close() { this.dispatchEvent({ type: 'close' }); }
  remove() {}
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  set textContent(v) { this.kids = [String(v)]; }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
globalThis.document = { createElement: (tag) => new Node(tag) };

/** A takeoff with $100,000.00 of material and $50,000.00 of labor. */
function job() {
  const model = new Takeoff();
  model.addItem({ name: 'Whole job', type: 'fixed', unit: 'EA', qty: 1, mat: 100000 * 10000, lab: 50000 * 10000 });
  return model;
}
/** Export › Bid summary & proposal…: → its percent boxes, message and lines, and `type(box, text)`: typed, then Enter. */
function openDialog(model) {
  const root = new Node('div');
  const { bidDialog } = mountDialogs({ model, files: [], status: () => {}, settings: {}, root, est: baseEstimate(model.state) });
  bidDialog();
  const nodes = () => all(root), box = (k) => nodes().find((n) => n.dataset.bid === k);
  return {
    box,
    type(k, text) { const n = box(k); n.value = text; n.dispatchEvent({ type: 'keydown', key: 'Enter', preventDefault() {} }); },
    message: () => nodes().find((n) => n.className === 'tc-lib-msg').textContent,
    line: (k) => nodes().find((n) => n.dataset.bidLine === k)?.textContent ?? null,
    close: () => nodes().find((n) => n.tagName === 'DIALOG').close(),
  };
}
const cents = (model) => bidSummary(baseEstimate(model.state), model.state.bid).lines.map((l) => l.key + ':' + l.cents).join(' ');
const saved = (model) => JSON.parse(JSON.stringify(model.toJSON()));

// ---- the sales tax of 8.875 %, typed in the dialog ----
const model = job();
{
  const d = openDialog(model);
  d.type('tax', '8.875');
  // $100,000.00 × 8.875 % = $8,875.00 (at 8.88 %: $8,880.00)
  eq(d.line('tax'), 'Sales tax on material (8.875 %) $8,875.00', 'the line under the box has the percent that was typed, and its amount');
  eq(d.box('tax').value, '8.875', 'the box keeps it');
  eq(d.message(), '', 'nothing was rounded, so nothing is said');
  d.close();
  const again = openDialog(model);
  eq(again.box('tax').value, '8.875', 'the dialog opened again still shows it');
  // the boxes are read once more when the proposal is made: that is not an edit
  const before = JSON.stringify(model.state.bid), steps = model.undoStack.length;
  for (const k of ['burden', 'tax', 'overhead', 'profit', 'bond']) again.box(k).dispatchEvent({ type: 'change' });
  ok(JSON.stringify(model.state.bid) === before && model.undoStack.length === steps, 'reading the boxes again changes nothing and adds no undo step', model.state.bid);
}

// ---- every markup, by hand ----
{
  const d = openDialog(model);
  for (const [k, v] of [['burden', '31.4159'], ['overhead', '10'], ['profit', '6.625 %'], ['bond', '0.125']]) d.type(k, v);
  // burden   31.4159 % × 50,000.00  =  15,707.95    cost 165,707.95
  // tax       8.875 %  × 100,000.00 =   8,875.00    174,582.95
  // overhead 10 %      × 174,582.95 =  17,458.295 → 17,458.30    192,041.25
  // profit    6.625 %  × 192,041.25 =  12,722.7328… → 12,722.73  204,763.98
  // bond      0.125 %  × 204,763.98 =     255.9549… → 255.95     205,019.93
  eq(cents(model), 'mat:10000000 lab:5000000 burden:1570795 cost:16570795 tax:887500 overhead:1745830 profit:1272273 bond:25595 total:20501993', 'the five markups, each on what is above it');
  eq(d.line('profit'), 'Profit (6.625 %) $12,722.73', 'the profit line');
  eq(d.line('total'), 'Bid $205,019.93', 'the bid');
}

// ---- more than four decimals: what is kept is shown and said ----
{
  const m = job(), d = openDialog(m);
  d.type('tax', '8.87512');
  eq(d.box('tax').value, '8.8751', 'the box shows the percent that was kept');
  ok(d.message().includes('8.8751 %') && d.message().includes('four decimals'), 'and a message says so', d.message());
  eq(d.line('tax'), 'Sales tax on material (8.8751 %) $8,875.10', '$100,000.00 × 8.8751 % = $8,875.10');
  d.box('tax').dispatchEvent({ type: 'change' });   // a browser sends this when the box is left after Enter
  ok(d.message().includes('8.8751 %'), 'the message stays when the box is left', d.message());
  d.type('overhead', '0');
  eq(d.message(), '', 'the message goes with the next percent that is taken as typed');
  d.type('tax', '8,875');
  ok(d.box('tax').classList.contains('is-invalid') && d.line('tax').includes('8.8751 %'), 'a percent that cannot be read is refused, and the last one stays', d.line('tax'));
  d.type('tax', '8.8751');
  ok(!d.box('tax').classList.contains('is-invalid') && d.message() === '', 'the last one typed again is taken, and the error goes', d.message());
  d.type('tax', '1001');
  ok(d.box('tax').classList.contains('is-invalid'), 'above 1000 % is still refused');
  // typed again with two decimals: the finer figure must not come back
  d.type('tax', '8.875'); d.type('tax', '8.88');
  eq(d.line('tax'), 'Sales tax on material (8.88 %) $8,880.00', '8.88 after 8.875 is 8.88');
  eq(d.box('tax').value, '8.88', 'and the box says so');
  ok(!('pct4' in saved(m).bid), 'and nothing finer is saved', saved(m).bid);
  d.type('tax', '');
  ok(d.line('tax') === null && !('bid' in saved(m)), 'an empty box is no tax');
  // somebody else in a live session changed the tax while the dialog is open: Enter in the box takes its percent again
  d.type('tax', '8.875'); m.setBid({ tax: 500 }); d.type('tax', '8.875');
  eq(cents(m), 'mat:10000000 lab:5000000 cost:15000000 tax:887500 total:15887500', 'Enter takes the percent in the box again after it was changed elsewhere');
  d.type('tax', '');
  // less than half a hundredth of a percent is still a markup
  d.type('bond', '0.004');
  eq(d.line('bond'), 'Bond (0.004 %) $6.00', '0.004 % × $150,000.00 = $6.00');
  eq(readProject(saved(m)).state.bid && bidUsed(readProject(saved(m)).state.bid), true, 'it is saved and read back');
}

// ---- undo, and an edit of something else ----
{
  const m = job(), d = openDialog(m);
  d.type('tax', '6'); d.type('tax', '8.875');
  m.undo();
  eq(bidSummary(baseEstimate(m.state), m.state.bid).lines.find((l) => l.key === 'tax').cents, 600000, 'Undo goes back to 6 %');
  m.redo();
  m.setBid({ terms: 'Valid for 30 days.' }); m.setBid({ overhead: 1000 });
  eq(bidSummary(baseEstimate(m.state), m.state.bid).lines.find((l) => l.key === 'tax').cents, 887500, 'Redo brings 8.875 % back, and other settings leave it alone');
  m.setBid({ tax: 888 });
  eq(bidSummary(baseEstimate(m.state), m.state.bid).lines.find((l) => l.key === 'tax').cents, 888000, 'a whole number of basis points set later replaces it');
}

// ---- the file ----
{
  const file = saved(model);
  const back = readProject(file);
  ok(back.ok && cents({ state: back.state }) === cents(model), 'saved and read back: the same figures to the cent');
  // A version up to 0.17 reads the five whole numbers (basis points; anything else counts as 0) and does not know the other key.
  eq(['burden', 'tax', 'overhead', 'profit', 'bond'].map((k) => file.bid[k]).join(), '3142,888,1000,663,13', 'an older version finds the percents it would have kept itself: rounded to two decimals, never 0');
  const old = { ...file, bid: { ...file.bid } };
  delete old.bid.pct4;
  // burden 15,710.00 → cost 165,710.00; tax 8,880.00; overhead 17,459.00; profit 6.63 % × 192,049.00 = 12,732.85; bond 0.13 % × 204,781.85 = 266.22
  eq(cents({ state: readProject(old).state }), 'mat:10000000 lab:5000000 burden:1571000 cost:16571000 tax:888000 overhead:1745900 profit:1273285 bond:26622 total:20504807', 'a takeoff saved before this change keeps its percents and its bid');
  eq(JSON.stringify(normalBid(old.bid)), JSON.stringify(old.bid), 'and is saved again as it was, without a new key');
  // the finer figure counts only beside the whole number it rounds to: when something else changed that number, the number wins
  const edited = (bid) => bidSummary({ matTotal: 10000000, labTotal: 5000000 }, bid).lines.find((l) => l.key === 'tax')?.cents ?? 0;
  eq(edited({ tax: 500, pct4: { tax: 88750 } }), 500000, 'a tax changed to 5 % elsewhere is 5 %');
  eq(edited({ tax: 0, pct4: { tax: 88750 } }), 0, 'a tax taken out elsewhere stays out');
  for (const bad of [{ tax: '88750' }, { tax: 887.5 }, { tax: -1 }, { tax: 1e300 }, { tax: null }, [], 'x', null]) eq(edited({ tax: 888, pct4: bad }), 888000, 'a damaged finer figure is left out: ' + JSON.stringify(bad));
  eq(edited({ tax: 0, pct4: { tax: -30 } }), 0, 'no negative tax');
  eq(edited({ tax: 100000, pct4: { tax: 10000049 } }), 100000000, 'no more than 1000 %');
}

// ---- whole basis points are worked out as they always were ----
{
  let same = true;
  for (let bp = 1; bp <= 100000; bp += 37) for (const mat of [1, 99, 12345, 9903600, 123456789, 99999999999]) {
    if (bidSummary({ matTotal: mat, labTotal: 0 }, { tax: bp }).lines.find((l) => l.key === 'tax').cents !== Math.round(mat * bp / 10000)) same = false;
  }
  ok(same, 'a percent with up to two decimals gives the amount it gave before');
}

// ---- the exports ----
{
  const csv = estimateCsv(model.state).split('\r\n');
  const row = (name) => csv.find((l) => l.startsWith(name + ','));
  eq(row('Sales tax on material'), 'Sales tax on material,8.875%,,,,,,,,,8875,', 'the CSV has the percent and the amount');
  eq(row('Labor burden'), 'Labor burden,31.4159%,,,,,,,,,15707.95,', 'and four decimals');
  const sheets = estimateSheets(model.state, () => 'Sheet 1');
  const tax = sheets.find((s) => s.name === 'Bid summary').rows.find((r) => String(r[0]?.v ?? r[0]).startsWith('Sales tax'));
  ok(tax[1].v === 0.08875 && tax[2].v === 8875, 'the Bid summary sheet has the exact percent', tax);
  eq(tax[0], 'Sales tax on material (8.875 %)', 'and names it, because the percent column shows two decimals');
  const rows = sheets[0].rows, n = rows.findIndex((r) => String(r[0]?.v ?? r[0]).startsWith('Sales tax'));
  ok(rows[n][0] === 'Sales tax on material (8.875 %)' && rows[n][4].v === 0.08875 && rows[n][10].f === `ROUND(I${n + 1}*E${n + 1},2)` && rows[n][10].v === 8875, 'so does the Estimate sheet, whose formula works with it', rows[n]);
  eq(Math.round(rows[n][8].v * rows[n][4].v * 100) / 100, 8875, 'the formula gives the amount');
  const plain = job(); plain.setBid({ tax: 825 });
  eq(estimateSheets(plain.state, () => 'Sheet 1').find((s) => s.name === 'Bid summary').rows.find((r) => String(r[0]).startsWith('Sales tax'))[0], 'Sales tax on material', 'a percent with two decimals is only in its column, as before');
}

// ---- the proposal PDF, on a stand-in for the PDF library that keeps the words ----
{
  const words = [];
  const page = { drawText: (s) => words.push(s), drawLine() {} };
  const doc = { setTitle() {}, setCreator() {}, setProducer() {}, embedFont: async () => ({ widthOfTextAtSize: (s, size) => s.length * size / 2 }), addPage: () => page, save: async () => words };
  await proposalPdf({ PDFDocument: { create: async () => doc }, StandardFonts: {}, rgb: () => null }, { state: model.state, est: baseEstimate(model.state) });
  ok(words[words.indexOf('Sales tax on material (8.875 %)') + 1] === '$8,875.00' && words.includes('Overhead (10 %)'), 'the proposal shows the percents that were typed', words);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
