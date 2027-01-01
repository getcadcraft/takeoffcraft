#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The proposal's date, and the day of the sign-off in the CSV, the workbook and the proposal, are the day on this computer's
 * calendar, the one the bar above the Quantities table shows. They were the day in Greenwich: a proposal made at 8:30 PM on
 * December 30 in New York was dated December 31. Checked here: days worked out by hand from the zone's offset, on both sides of
 * Greenwich, next to what the bar itself says; a proposal made now; and the file, which keeps the exact time as it was.
 * Run: node bin/test-takeoffcraft-local-date.mjs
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
const { proposalPdf } = await load('bid.js');
const { estimateCsv, estimateSheets, signoffNote } = await load('export.js');
const { mountSignoff, estimateTsv } = await load('estimate-signoff-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(a === b, m, { got: a, want: b });

// ---- stand-ins for the page (just what the sign-off bar's code touches) and for the PDF library (it keeps the words) ----
class Node {
  constructor() { this.dataset = {}; this.kids = []; }
  addEventListener() {}
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  before(...kids) { this.above = kids; }
  replaceChildren(...kids) { this.kids = kids; }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
}
globalThis.document = { createElement: () => new Node() };
/** What the bar above the Quantities table says. */
function barText(model) {
  const table = new Node();
  mountSignoff({ root: { querySelector: () => table }, model, status() {}, estimate: () => baseEstimate(model.state) });
  return table.above[1].textContent;
}
/** The words of the proposal, in order, made as the dialog makes it; `date` left out = now. */
async function proposal(model, date) {
  const words = [], est = baseEstimate(model.state);
  const page = { drawText: (s) => words.push(s), drawLine() {} };
  const doc = { setTitle() {}, setCreator() {}, setProducer() {}, embedFont: async () => ({ widthOfTextAtSize: (s, size) => s.length * size / 2 }), addPage: () => page, save: async () => words };
  await proposalPdf({ PDFDocument: { create: async () => doc }, StandardFonts: {}, rgb: () => null }, { state: model.state, est, date, notes: [signoffNote(model.state, est)] });
  return words;
}
const dateOf = (words) => words[words.indexOf('Date') + 1];

/** 100 EA at $3.50: $350.00, signed at that moment. */
function signed(at) {
  const model = new Takeoff();
  model.addItem({ name: 'Outlet', type: 'fixed', unit: 'EA', qty: 100, mat: 35000 });
  ok(model.signOff({ by: 'Jane', at }).ok, 'signed at ' + at);
  return model;
}

// ---- zone, moment, the clock there (by hand from the offset), its day ----
const CASES = [
  ['America/New_York', '2026-12-31T01:30Z', '8:30 PM, 5 h behind', '2026-12-30'],
  ['America/Los_Angeles', '2026-07-01T00:15Z', '5:15 PM, 7 h behind in summer', '2026-06-30'],
  ['America/New_York', '2028-03-01T03:00Z', '10 PM on a leap day', '2028-02-29'],
  ['Australia/Sydney', '2026-12-30T22:00Z', '9 AM, 11 h ahead in summer', '2026-12-31'],
  ['Australia/Sydney', '2026-12-31T14:00Z', '1 AM in the new year', '2027-01-01'],
  ['Asia/Kolkata', '2026-02-28T19:00Z', '0:30 AM, 5.5 h ahead', '2026-03-01'],
  ['Europe/London', '2026-06-15T23:30Z', '0:30 AM, 1 h ahead in summer', '2026-06-16'],
  ['America/New_York', '2026-12-30T17:00Z', 'noon', '2026-12-30'],
  ['UTC', '2026-12-30T23:59Z', 'the last minute of the day', '2026-12-30'],
];
for (const [zone, at, clock, day] of CASES) {
  process.env.TZ = zone;
  const m = `${zone}, ${clock}: `, model = signed(at);
  const line = `Signed off by Jane on ${day}: $350.00`;
  const shown = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(day + 'T12:00Z'));
  ok(barText(model).includes('on ' + shown), m + 'the bar shows ' + shown, barText(model));
  eq(estimateCsv(model.state).trimEnd().split('\r\n').at(-1), line, m + 'the CSV');
  eq(estimateTsv(model.state).trimEnd().split('\n').at(-1), line, m + 'the copy for a spreadsheet');
  eq(estimateSheets(model.state, () => 'Sheet 1')[0].rows.at(-1)[0], line, m + 'the workbook');
  const words = await proposal(model, new Date(at));
  eq(dateOf(words), day, m + "the proposal's date");
  ok(words.includes(line), m + 'the sign-off under its price', words);
  const saved = JSON.parse(JSON.stringify(model.toJSON())), moment = new Date(at).toISOString();
  eq(saved.signoff.at, moment, m + 'the file keeps the exact time');
}

// ---- signed in one place, exported in another: each computer names the day its own bar shows ----
{
  process.env.TZ = 'America/New_York';
  const file = JSON.parse(JSON.stringify(signed('2026-12-31T01:30Z').toJSON()));
  process.env.TZ = 'Europe/London';
  const model = new Takeoff();
  model.load(file);
  eq(signoffNote(model.state), 'Signed off by Jane on 2026-12-31: $350.00', 'opened in London, where it was 1:30 AM on December 31');
  eq(Date.parse(model.signoff()?.at), Date.parse('2026-12-31T01:30Z'), 'the time in the file is the same moment');
}

// ---- a proposal made now: at any hour, the day in at least one of these two zones is not the day in Greenwich ----
for (const zone of ['Pacific/Kiritimati', 'Pacific/Pago_Pago']) {
  process.env.TZ = zone;
  const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: zone });   // 2026-12-31
  const before = today(), got = dateOf(await proposal(signed('2026-12-30T12:00Z')));
  ok(got === before || got === today(), 'a proposal made now in ' + zone, { got, want: before });
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
