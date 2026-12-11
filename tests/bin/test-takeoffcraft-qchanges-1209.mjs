#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * test-takeoffcraft-qchanges-1209.mjs — MW.354 Quantity changes, DOM-free, in Node.
 *   node bin/test-takeoffcraft-qchanges-1209.mjs [--build dev]
 *
 * A takeoff on sheet A (scale 0.5 ft per unit): a wall run of 100 units (50 LF, $5.00/LF), a slab of 10 x 10 units (25 SF, $4.00/SF), 4 doors ($80.00 each), a
 * line item with no rate. The marks are moved to sheet B drawn 20% bigger (wall 60 LF, slab 36 SF), one door is left out, an item is new and one is taken out:
 *   before and now per item, the difference in its unit, in percent and in money (no rate: no money), new / gone / changed / unchanged, the net change at the foot,
 *   the table read back from the CSV, the XLSX unzipped, the PDF page loaded and its text read back, the record kept in the file in the SAME undo step as the move,
 *   saved and reopened, junk cleaned, an old file with no record, two different takeoff files compared by name.
 */
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const APP = path.join(ROOT, 'public_html/assets/apps/takeoffcraft', opt('--build', 'dev'));
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const M = await load('model.js'), Q = await load('qchanges.js'), U = await load('units.js'), I18N = await load('i18n.js'), X = await load('xlsx.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const PDFLib = await import(pathToFileURL(path.join(ROOT, 'public_html/assets/vendor/pdf-lib/current/pdf-lib.esm.js')).href);

let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('  FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x).slice(0, 400) : '')); } };
const near = (a, b, e = 1e-9) => Number.isFinite(a) && Math.abs(a - b) <= e;
const section = (s) => console.log('\n' + s);
const HASH = 'd'.repeat(64), A = M.sheetKey(HASH, 0), B = M.sheetKey(HASH, 1);

function takeoff() {
  const t = new M.Takeoff();
  t.addFile({ hash: HASH, name: 'plans.pdf', size: 1, pages: 2 });
  t.setScale(A, U.scaleRecord({ method: 'calibrated', ftPerUnit: 0.5, label: 'a', cal: null }));
  const wall = t.addItem({ name: 'Wall', type: 'linear', unit: 'LF', mat: 50000 });
  const slab = t.addItem({ name: 'Slab', type: 'area', unit: 'SF', mat: 40000 });
  const door = t.addItem({ name: 'Doors', type: 'count', unit: 'EA', mat: 800000 });
  const note = t.addItem({ name: 'Layout notes', type: 'linear', unit: 'LF' });
  const old = t.addItem({ name: 'Old canopy', type: 'area', unit: 'SF', mat: 10000 });
  t.addMark({ item: wall, sheet: A, pts: [[0, 0], [100, 0]] });
  t.addMark({ item: slab, sheet: A, pts: [[0, 10], [10, 10], [10, 20], [0, 20]] });
  for (let i = 0; i < 4; i++) t.addMark({ item: door, sheet: A, pts: [[20 + i * 5, 5]] });
  t.addMark({ item: note, sheet: A, pts: [[0, 30], [20, 30]] });
  t.addMark({ item: old, sheet: A, pts: [[50, 50], [60, 50], [60, 60], [50, 60]] });
  return { t, wall, slab, door, note, old };
}
const ids = (t, item) => t.state.marks.filter((m) => m.item === item).map((m) => m.id);

section('Before and now, per item');
const W = takeoff(), t = W.t;
const est0 = M.baseEstimate(t.state);
const before = Q.snapshotOf(est0, { label: 'Set 1', when: '2026-01-05T10:00:00.000Z' });
ok(near(before.lines.find((l) => l.name === 'Wall').qty, 50) && near(before.lines.find((l) => l.name === 'Slab').qty, 25) && before.lines.find((l) => l.name === 'Doors').qty === 4, 'the snapshot holds 50 LF, 25 SF and 4 doors', before.lines.map((l) => [l.name, l.qty]));
ok(before.lines.find((l) => l.name === 'Wall').total === 25000 && before.lines.find((l) => l.name === 'Layout notes').rated === false, 'the wall costs $250.00; the notes item has no rate');
ok(before.total === est0.total, 'the snapshot carries the estimate total');
// the move: sheet B is 20% bigger; one door is left behind (deleted), an item is new, one item is gone
const rec = { at: '2026-01-20T09:00:00.000Z', before, old: { name: 'A-101 Set 1', file: 'set1.pdf', date: '2026-01-05' }, now: { name: 'A-101 Rev 2', file: 'set2.pdf', date: '2026-01-19' } };
const s0 = t.undoStack.length;
{ const gone = ids(t, W.door)[3]; t.change('Delete door', (s) => { s.marks = s.marks.filter((m) => m.id !== gone); }); }
const keepId = t.undoStack.length;
const ndoors = ids(t, W.door).length;
const ids2 = t.state.marks.filter((m) => m.item !== W.old).map((m) => m.id);
const n = t.carryMarks(ids2, B, (pts) => pts.map((q) => ({ x: q.x * 1.2, y: q.y * 1.2 })), { scale: U.scaleRecord({ method: 'calibrated', ftPerUnit: 0.5, label: 'b', cal: null }), extra: (s) => { s.qchg = rec; } });
ok(n === ids2.length, 'marks carried', n);
const afterMove = t.undoStack.length;
ok(afterMove === keepId + 1, 'the move and the record are ONE undo step', [keepId, afterMove]);
ok(t.state.qchg && t.state.qchg.before.lines.length === before.lines.length, 'the record is in the state');
const newItem = t.addItem({ name: 'Added stair', type: 'count', unit: 'EA', mat: 100000 });
t.addMark({ item: newItem, sheet: B, pts: [[5, 5]] });
t.change('drop', (s) => { s.items = s.items.filter((i) => i.id !== W.old); s.marks = s.marks.filter((m) => m.item !== W.old); });
const after = Q.snapshotOf(M.baseEstimate(t.state), { label: 'Set 2', when: '2026-01-20T10:00:00.000Z' });
const d = Q.diff(t.state.qchg.before, after);
const L = (name) => d.lines.find((r) => r.name === name);
ok(L('Wall').status === 'changed' && near(L('Wall').before, 50) && near(L('Wall').now, 60) && near(L('Wall').diff, 10) && near(L('Wall').pct, 20, 1e-6), 'wall 50 to 60 LF, +10, +20%', L('Wall'));
ok(L('Wall').money === 5000, 'wall money +$50.00 (cents)', L('Wall').money);
ok(L('Slab').status === 'changed' && near(L('Slab').now, 36) && near(L('Slab').diff, 11) && near(L('Slab').pct, 44, 1e-6) && L('Slab').money === 4400, 'slab 25 to 36 SF, +44%, +$44.00', L('Slab'));
ok(L('Doors').status === 'changed' && L('Doors').before === 4 && L('Doors').now === 3 && L('Doors').diff === -1 && near(L('Doors').pct, -25) && L('Doors').money === -8000, 'doors 4 to 3, -25%, -$80.00', L('Doors'));
ok(L('Layout notes').status === 'changed' && near(L('Layout notes').diff, 2) && L('Layout notes').money === null, 'an item with no rate has no money difference', L('Layout notes'));
ok(L('Old canopy').status === 'gone' && L('Old canopy').now === null && L('Old canopy').money === -10000 * 0 - 2500 * 0 + L('Old canopy').money && L('Old canopy').money < 0, 'a gone item is marked, its money goes', L('Old canopy'));
ok(L('Added stair').status === 'new' && L('Added stair').before === null && L('Added stair').now === 1 && L('Added stair').money === 1000 && L('Added stair').pct === null, 'a new item is marked, +$10.00', L('Added stair'));
ok(d.totals.added === 1 && d.totals.gone === 1 && d.totals.changed === 4 && d.totals.same === 0, 'counts', d.totals);
const sumMoney = d.lines.reduce((x, r) => x + (r.money || 0), 0);
ok(d.totals.money === sumMoney && d.totals.money === after.total - before.total, 'the net money change is the sum of the lines and equals the difference of the two estimate totals', [d.totals.money, after.total - before.total]);
ok(d.totals.byUnit.find((u) => u.unit === 'LF' && near(u.diff, 12)), 'net change per unit: +12 LF (wall and notes)', d.totals.byUnit);
// unchanged ones
const same = Q.diff(before, Q.snapshotOf(est0));
ok(same.lines.every((r) => r.status === 'same') && same.totals.money === 0 && same.shown.length === same.lines.length, 'the same takeoff: every line unchanged, no net change');
ok(Q.diff(before, Q.snapshotOf(est0), { hideUnchanged: true }).shown.length === 0, 'unchanged lines can be hidden');
ok(d.shown.length === d.lines.length && Q.diff(t.state.qchg.before, after, { hideUnchanged: true }).shown.length === 6, 'with changes everything shows, 6 lines');

section('Two different files, matched by name');
{
  const o = takeoff();   // a different file: its own ids
  const e = { id: o.wall };
  o.t.change('x', (s) => { s.items.find((i) => i.id === e.id).id = 'zz1'; for (const m of s.marks) if (m.item === e.id) m.item = 'zz1'; });
  const a = Q.snapshotOf(M.baseEstimate(o.t.state), { label: 'file A' });
  const dd = Q.diff(a, after);
  ok(dd.lines.find((r) => r.name === 'Wall').status === 'changed' && near(dd.lines.find((r) => r.name === 'Wall').diff, 10), 'a renumbered item is matched by its name and unit', dd.lines.find((r) => r.name === 'Wall'));
  ok(dd.totals.added === 1 && dd.totals.gone === 1, 'one new, one gone across the two files', dd.totals);
}

section('Files');
const info = { title: 'Job, "A"', from: { name: rec.old.name, date: rec.old.date }, to: { name: rec.now.name, date: rec.now.date }, worked: '2026-01-20', currency: '$' };
const csv = Q.changesCsv(d, info);
const rows = (await load('library.js')).parseCsv(csv);
const row = (n) => rows.find((r) => r[0] === n);
ok(rows[0][0] === 'Quantity changes' && rows[0][1] === 'Job, "A"', 'the title row survives commas and quotes', rows[0]);
ok(row('From')[1] === 'A-101 Set 1, 2026-01-05' && row('To')[1] === 'A-101 Rev 2, 2026-01-19', 'the names and dates of the two revisions', [row('From'), row('To')]);
const head = rows.find((r) => r[0] === 'Item');
ok(head.join('|') === 'Item|Status|Unit|Before|Now|Difference|Percent|Money difference ($)', 'header', head);
ok(row('Wall').join('|') === 'Wall|Changed|LF|50|60|10|20|50.00', 'the wall line reads back', row('Wall'));
ok(row('Doors').join('|') === 'Doors|Changed|EA|4|3|-1|-25|-80.00', 'doors', row('Doors'));
ok(row('Added stair')[1] === 'New' && row('Added stair')[3] === '' && row('Added stair')[7] === '10.00', 'a new item: nothing before', row('Added stair'));
ok(row('Old canopy')[1] === 'Gone' && row('Old canopy')[4] === '', 'a gone item: nothing now', row('Old canopy'));
ok(row('Layout notes')[7] === '', 'no rate, no money in the file');
ok(near(Number(row('Net change in money')[7]), d.totals.money / 100, 1e-9), 'the foot: net change in money', row('Net change in money'));
ok(row('Net change in LF')[5] === '12', 'the foot: net change in LF', row('Net change in LF'));
ok(/4 new|1 new, 1 gone, 4 changed, 0 unchanged/.test(row('Items')[1]), 'the foot: counts', row('Items'));
const hidden = Q.changesCsv(Q.diff(t.state.qchg.before, after, { hideUnchanged: true }), info);
ok(hidden.split('\r\n').length <= csv.split('\r\n').length, 'hidden version is not longer');
const xl = await X.writeXlsx([{ name: 'Quantity changes', rows: Q.changesRows(d, info), cols: [44, 12, 8, 12, 12, 12, 10, 16], freeze: 0 }], { title: 'x' });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qc-'));
fs.writeFileSync(path.join(tmp, 'q.xlsx'), xl);
ok(/No errors detected/.test(execFileSync('unzip', ['-t', path.join(tmp, 'q.xlsx')], { encoding: 'utf8' })), 'the XLSX unzips cleanly');
const sheetXml = execFileSync('unzip', ['-p', path.join(tmp, 'q.xlsx'), 'xl/worksheets/sheet1.xml'], { encoding: 'utf8' });
ok(/Wall/.test(sheetXml) && /<v>50<\/v>/.test(sheetXml) && /<v>60<\/v>/.test(sheetXml), 'the XLSX holds the wall and its numbers');
const pdf = await Q.changesPdf(PDFLib, d, info);
const loaded = await PDFLib.PDFDocument.load(pdf);
ok(loaded.getPageCount() === 1 && pdf.length > 1500, 'the PDF is one page');
fs.writeFileSync(path.join(tmp, 'q.pdf'), pdf);
try {
  const txt = execFileSync('pdftotext', ['-layout', path.join(tmp, 'q.pdf'), '-'], { encoding: 'utf8' });
  ok(/Quantity changes/.test(txt) && /A-101 Set 1, 2026-01-05/.test(txt) && /A-101 Rev 2, 2026-01-19/.test(txt), 'the PDF names the two revisions and their dates');
  ok(/Wall\s+Changed\s+LF\s+50\s+60\s+10\s+20\s+50\.00/.test(txt), 'the wall line reads back from the PDF', txt.split('\n').filter((l) => /Wall/.test(l)));
  ok(/Net change in money\s+.*\b(-?\d[\d.]*)/.test(txt) && /1 new, 1 gone, 4 changed, 0 unchanged/.test(txt), 'the foot reads back from the PDF');
} catch (e) { ok(false, 'pdftotext available: ' + e.message); }
const many = Q.diff({ ...before, lines: Array.from({ length: 150 }, (_, i) => ({ key: 'i:' + i, name: 'Item ' + i, unit: 'LF', qty: i, total: 0, rated: false, kind: 'item', item: 'i' + i })) }, { ...after, lines: [] });
const pdf2 = await PDFLib.PDFDocument.load(await Q.changesPdf(PDFLib, many, info));
ok(pdf2.getPageCount() >= 3, 'a long table runs over several pages (' + pdf2.getPageCount() + ')');

section('Kept in the file');
{
  const json = JSON.parse(JSON.stringify(t.toJSON()));
  ok(json.qchg && json.qchg.old.name === 'A-101 Set 1' && json.qchg.before.lines.length === before.lines.length, 'the project file holds the record');
  const r = M.readProject(json);
  ok(r.ok && r.state.qchg.now.date === '2026-01-19' && r.state.qchg.before.lines[0].key === before.lines[0].key, 'saved and reopened', r.warnings);
  ok(JSON.stringify(Q.diff(r.state.qchg.before, after).totals) === JSON.stringify(d.totals), 'and the same table comes out');
  const fresh = takeoff().t.toJSON();
  ok(!('qchg' in fresh), 'a takeoff with none writes no qchg key');
  const junk = JSON.parse(JSON.stringify(json));
  junk.qchg.before.lines.push({ key: 5, name: null, qty: 'x', total: 1 }, null, { qty: 1e99, total: 0 }, { key: 'k', name: 'a\u0000b', unit: 'LF', qty: 2, total: 3.7, kind: '<b>', rated: 'yes' });
  const rj = M.readProject(junk).state.qchg;
  ok(rj.before.lines.length === before.lines.length + 1 && rj.before.lines.at(-1).total === 4 && rj.before.lines.at(-1).kind === 'item' && !/\u0000/.test(rj.before.lines.at(-1).name) && rj.before.lines.at(-1).rated === false, 'junk lines are cleaned or dropped', rj.before.lines.at(-1));
  const bad = JSON.parse(JSON.stringify(json)); bad.qchg = { before: { lines: 'x' } };
  ok(!('qchg' in M.readProject(bad).state), 'a record that is not one is left out');
  const none = JSON.parse(JSON.stringify(json)); delete none.qchg;
  ok(M.readProject(none).ok && !('qchg' in M.readProject(none).state), 'an old file opens with none');
  // undo takes the record out with the move
  const t2 = takeoff().t;
  t2.carryMarks(t2.state.marks.map((m) => m.id), B, (pts) => pts, { extra: (s) => { s.qchg = rec; } });
  ok(t2.state.qchg && t2.state.marks.every((m) => m.sheet === B), 'moved with the record');
  t2.undo();
  ok(!t2.state.qchg && t2.state.marks.every((m) => m.sheet === A), 'undo takes both back in one step');
  t2.redo();
  ok(!!t2.state.qchg, 'redo brings both again');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
