#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Large amounts are exact to the cent. 10,000 at $500 came to $5,000,000.01 (and $5,000,000.02 in the CSV and the workbook), and a
 * rate typed as 60000 was kept as 60000.0001: the allowance for binary noise in roundTo grew with the number until it was half a
 * unit. Smaller amounts were a cent too high now and then for the same reason (1,234.07 at $81.07 is $100,046.0549 and came to $100,046.06).
 * Checked here: figures worked out by hand, many figures against whole-number arithmetic, half a cent (it still rounds away from
 * zero, noise or not), the estimate, its exports, and what becomes of a takeoff that was signed off before.
 * Run: node bin/test-takeoffcraft-large-money.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const U = await load('units.js'), M = await load('model.js'), X = await load('export.js'), S = await load('tables/signoff.js'), L = await load('library.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });
const $ = (dollars) => Math.round(dollars * 10000);           // a rate, as the model keeps it

// ---- quantity × rate, by hand ----
for (const [qty, rate, cents, note] of [
  [10000, 400, 400000000, '10,000 at $400 = $4,000,000.00'],
  [10000, 500, 500000000, '10,000 at $500 = $5,000,000.00'],
  [100000, 450, 4500000000, '100,000 at $450 = $45,000,000.00'],
  [1, 987654321, 98765432100, 'a lump sum of $987,654,321.00'],
  [12345.67, 812.35, 1002900502, '12,345.67 at $812.35 = $10,029,005.0245 → $10,029,005.02'],
  [12345.5, 812.35, 1002886693, '12,345.5 at $812.35 = $10,028,866.925, half a cent → $10,028,866.93'],
  [1000.01, 1234.44, 123445234, '1,000.01 at $1,234.44 = $1,234,452.3444 → $1,234,452.34'],
  [1234.07, 81.07, 10004605, '1,234.07 at $81.07 = $100,046.0549 → $100,046.05'],
  [2500.05, 40.02, 10005200, '2,500.05 at $40.02 = $100,052.001 → $100,052.00'],
  [0.5, 0.05, 3, '0.5 at $0.05 = $0.025, half a cent → $0.03'],
]) eq(U.extendCents(qty, $(rate)), cents, note);

// ---- many typed figures against whole numbers: quantity with up to three decimals × rate in cents, $1 to $100,000,000 ----
{
  let s = 20261231; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  let off = 0, halves = 0, first = null;
  for (let i = 0; i < 200000; i++) {
    const rateCents = 1 + Math.floor(10 ** (rnd() * 6)), d = Math.floor(rnd() * 4);
    const amount = 10 ** (rnd() * 8), q = Math.max(1, Math.round(amount * 100 / rateCents * 10 ** d));
    const num = BigInt(q) * BigInt(rateCents), den = 10n ** BigInt(d), want = Number((2n * num + den) / (2n * den));   // cents, half up
    if (den > 1n && num % den * 2n === den) halves++;
    const got = U.extendCents(Number(q + 'e-' + d), rateCents * 100);
    if (got !== want) { off++; first ??= { qty: q + 'e-' + d, rate: rateCents / 100, got, want }; }
  }
  eq([off, first], [0, null], '200,000 typed figures are the exact cents');
  ok(halves > 1000, 'with exact half cents among them', halves);
}

// ---- a rounded figure rounded again stays as it is ----
{
  let s = 7; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  let cents = 0, four = 0;
  for (let i = 0; i < 100000; i++) {
    const n = Math.floor(10 ** (rnd() * 13));                   // up to $100,000,000,000.00, or a quantity up to 1,000,000,000.0000
    if (U.roundTo(n / 100, 2) !== n / 100 || U.roundTo(-n / 100, 2) !== -n / 100) cents++;
    if (U.roundTo(n / 10000, 4) !== n / 10000) four++;
  }
  eq([cents, four], [0, 0], 'whole cents, and four decimals, are not changed at any size');
  for (const n of [2 ** 50 + 1, 2 ** 52 + 1, 2 ** 53 - 1, 1e21]) eq(U.roundTo(n, 0), n, 'nor a whole number as large as ' + n);
}

// ---- half a unit still rounds away from zero, with the binary noise that a sum or a product leaves ----
for (const [v, d, want] of [[1.005, 2, 1.01], [2.675, 2, 2.68], [1.255, 2, 1.26], [-2.5, 0, -3], [-1.005, 2, -1.01], [0.285, 2, 0.29], [1000.105, 2, 1000.11], [50000.045, 2, 50000.05],
  [4999999.995, 2, 5000000], [5000000.005, 2, 5000000.01], [1234567.12345, 4, 1234567.1235], [0, 2, 0], [0.004, 2, 0], [0.0049999, 2, 0], [5000000.0049, 2, 5000000], [59999.99994, 4, 59999.9999]]) eq(U.roundTo(v, d), want, v + ' to ' + d + ' decimals');
{
  let sum = 0; for (let i = 0; i < 100005; i++) sum += 0.1;    // 10,000.5 with the noise of 100,005 additions
  ok(sum !== 10000.5 && Math.abs(sum - 10000.5) < 1e-6, 'the sum has noise', sum);
  let few = 0; for (let i = 0; i < 25; i++) few += 0.1;        // 2.5 with noise
  ok(few !== 2.5, 'so has a short one', few);
  eq([U.extendCents(few, $(0.01)), U.extendCents(few, $(3.01))], [3, 753], '2.5 at $0.01 = $0.025 → $0.03, at $3.01 = $7.525 → $7.53');
}

// ---- and with the noise that measuring leaves: rooms of whole half feet anywhere on a 36 x 24 in sheet, one to three of them, with waste ----
{
  const HASH = 'b'.repeat(64), SHEET = HASH + ':0';
  let s = 777; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }, int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  let halves = 0, noisy = 0, off = 0, first = null;
  for (let i = 0; i < 12000; i++) {
    const scale = ['a1/8', 'a1/4', 'a1/16', 'e10', 'e20', 'e40'][int(0, 5)], ft = U.presetFtPerUnit(scale), cents = int(1, 5000), waste = [0, 500, 1000][int(0, 2)];
    const rooms = Array.from({ length: int(1, 3) }, () => ({ w: int(2, 80), h: int(2, 60), x: rnd() * 2592, y: rnd() * 1728 }));
    // half feet x half feet = quarters of a SF: exact amount in cents = quarters x cents x (10000 + waste) / 40000
    const num = BigInt(rooms.reduce((n, r) => n + r.w * r.h, 0)) * BigInt(cents) * BigInt(10000 + waste);
    if (num % 40000n !== 20000n) continue;
    halves++;
    const m = new M.Takeoff();
    m.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 1 });
    m.setScale(SHEET, { method: 'preset', ftPerUnit: ft, preset: scale, label: '', cal: null });
    const item = m.addItem({ name: 'Floor', type: 'area', waste, mat: cents * 100 });
    for (const { w, h, x, y } of rooms) { const X1 = x + w / 2 / ft, Y1 = y + h / 2 / ft; m.addMark({ item, sheet: SHEET, pts: [{ x, y }, { x: X1, y }, { x: X1, y: Y1 }, { x, y: Y1 }] }); }
    const row = M.baseEstimate(m.state).rows[0], want = Number(num / 40000n) + 1, raw = row.qtyW * cents;
    if (want - 0.5 - raw > 1e-14 * raw && want - 0.5 - raw > 1e-9) noisy++;
    if (row.matExt !== want) { off++; first ??= { scale, rooms, rate: cents / 100, waste, got: row.matExt, want }; }
  }
  eq([off, first], [0, null], 'a measured half cent rounds up, with the noise of measuring');
  ok(halves > 500 && noisy > 50, 'with enough of them, and enough noise', [halves, noisy]);
}

// ---- rates and figures on the screen ----
eq(['49999.99', '50000', '60000', '$1,250,000.50', '987654.3211', '1000000000'].map((x) => U.parseRate(x).rate4), [499999900, 500000000, 600000000, 12500005000, 9876543211, 1e13], 'a typed rate is kept as it is typed');
eq([U.rateInput(U.parseRate('60000').rate4), U.formatRate(U.parseRate('75000').rate4)], ['60000.00', '$75,000.00'], 'and shown so');
eq(L.libraryCsv([{ name: 'Chiller', type: 'count', unit: 'EA', waste: 0, mat: $(60000), lab: $(125000.5) }]).split('\r\n')[1].split(',').slice(4, 6), ['60000', '125000.5'], 'and written so in the price library as CSV');
eq([U.fixed(5000000), U.fixed(5000000.01), U.fixed(-7500000.25), U.fixed(1234.5)], ['5,000,000.00', '5,000,000.01', '-7,500,000.25', '1,234.50'], 'large quantities in the table');

// ---- the estimate and what is exported ----
const HASH = 'a'.repeat(64), SHEET = HASH + ':0';
const cell = (c) => (c && typeof c === 'object' ? c.v : c);
/** Typed 10,000 at $500; 60,000 at $0; an area of 1,000 ft x 1,000 ft at $5.25; a crew: 100,000 at one an hour, $60 an hour. */
function job() {
  const m = new M.Takeoff();
  m.addFile({ hash: HASH, name: 'site.pdf', size: 1, pages: 1 });
  m.setScale(SHEET, { method: 'calibrated', ftPerUnit: 0.5, preset: null, label: 'Calibrated', cal: null });
  m.addItem({ name: 'Site work', type: 'fixed', unit: 'EA', qty: 10000, mat: $(500) });
  m.addItem({ name: 'Pavers', type: 'fixed', unit: 'EA', qty: 60000.1234, mat: $(0.01) });
  const paving = m.addItem({ name: 'Paving', type: 'area', mat: $(5.25) });
  m.addMark({ item: paving, sheet: SHEET, pts: [[0, 0], [2000, 0], [2000, 2000], [0, 2000]].map(([x, y]) => ({ x, y })) });
  m.addItem({ name: 'Rebar ties', type: 'fixed', unit: 'EA', qty: 100000, crew: { prod: 1, size: 1, wage: $(60) } });
  return m;
}
{
  const m = job(), est = M.baseEstimate(m.state);
  eq(est.rows.map((r) => [r.matExt, r.labExt]), [[500000000, 0], [60000, 0], [525000000, 0], [0, 600000000]], '$5,000,000.00, $600.00 (60,000.1234 at $0.01), $5,250,000.00, and $6,000,000.00 of labor by crew');
  eq(est.total, 1625060000, 'the job: $16,250,600.00');
  const csv = X.estimateCsv(m.state, est).split('\r\n');
  eq(csv.filter((l) => l.startsWith('Site work')).map((l) => l.split(',').slice(3, 11)), [['10000', '0', '10000', '500', '0', '5000000', '0', '5000000']], 'the CSV has the same amounts');
  eq(csv.filter((l) => l.startsWith('Pavers')).map((l) => l.split(',')[3]), ['60000.1234'], 'and the quantity as typed');
  ok(csv.some((l) => l.includes(',10250600,6000000,16250600')), 'and the same total', csv);
  const sheet = X.estimateSheets(m.state, (k) => k, est)[0].rows, rounded = sheet.flat().filter((c) => String(c?.f).startsWith('ROUND(') && c.v);
  eq(rounded.map((c) => c.v), [5000000, 600, 5250000, 6000000], 'the workbook stores what its own ROUND formulas give');
  ok(sheet.some((r) => cell(r[10]) === 16250600), 'and the total');
}
{
  const m = job(), spot = m.addItem({ name: 'Ground', type: 'count' });
  m.addMark({ item: spot, sheet: SHEET, pts: [{ x: 1200000.5, y: 400001 }], z: 1234.5678 });
  eq(X.spotElevationsCsv(m.state, SHEET).csv.split('\r\n')[1], '1,200000.5,600000.25,1234.5678,Ground', 'a spot at 200,000.5 north, 600,000.25 east is exported there');
}

// ---- signed off before: an estimate whose cents were right keeps its sign-off and its handover seal ----
const by = 'Estimator', at = '2026-12-01';
/** The file as the version before this one wrote it: `cents` (item name → amount in cents) as that version worked them out. */
function signedBefore(m, cents) {
  const est = M.baseEstimate(m.state), lines = M.estimateLines(est).map((l) => ({ ...l, total: cents[l.name] ?? l.total }));
  const r = S.makeSignoff({ by, at, total: lines.reduce((n, l) => n + l.total, 0), currency: '$', lines });
  const json = JSON.parse(JSON.stringify(m.toJSON()));
  return { ...json, signoff: r.signoff, handover: { format: M.HANDOVER_FORMAT, version: 1, by, at, signoff: r.signoff, review: {}, seal: r.signoff.print } };
}
{
  const m = new M.Takeoff();
  m.addItem({ name: 'Wall', type: 'fixed', unit: 'SF', qty: 1284.5, waste: 1000, mat: $(3.85), lab: $(4.5) });
  m.addItem({ name: 'Steel', type: 'fixed', unit: 'TON', qty: 212.25, mat: $(3150), lab: $(1875.5) });
  // 1,284.5 + 10 % = 1,412.95: × 3.85 = 5,439.8575 → 5,439.86, × 4.50 = 6,358.275 → 6,358.28; 212.25 × 3,150 = 668,587.50, × 1,875.50 = 398,074.875 → 398,074.88
  const file = signedBefore(m, { Wall: 1179814, Steel: 106666238 }), r = M.readProject(file);
  eq([r.state.signoff?.by, r.state.handover?.sealOk, r.warnings], [by, true, []], 'right to the cent before: still signed off, still sealed');
}
// ---- one whose cents were too high does not hold for the right ones: the file opens, and says that the sign-off was not kept ----
{
  const m = new M.Takeoff();
  m.addItem({ name: 'Site work', type: 'fixed', unit: 'EA', qty: 10000, mat: $(500) });
  const r = M.readProject(signedBefore(m, { 'Site work': 500000001 }));
  eq([r.ok, r.state.signoff ?? null, r.state.handover?.sealOk], [true, null, false], 'signed for $5,000,000.01: not signed for $5,000,000.00');
  ok(r.warnings.length === 1, 'and the person is told', r.warnings);
}

console.log(`${fail ? 'FAILED' : 'ok'}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
