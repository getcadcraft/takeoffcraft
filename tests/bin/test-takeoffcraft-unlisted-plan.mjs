#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Up to 0.17, Undo could take a plan off the takeoff's list while work went on on its sheets. Such a file holds that plan's
 * scale and marks but does not name the plan. Reading it lists the plan again and keeps them; opening its PDF names it.
 * Run: node bin/test-takeoffcraft-unlisted-plan.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const { Takeoff, readProject, quantities, estimate, reviewCounts } = await load('model.js');
const { t, init } = await load('i18n.js');
init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { matchFiles } = await load('pdfset.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const copy = (v) => JSON.parse(JSON.stringify(v));

const A = 'a'.repeat(64), B = 'b'.repeat(64), C = 'c'.repeat(64);
const planA = { hash: A, name: 'plan-A.pdf', size: 111, pages: 1 }, planB = { hash: B, name: 'plan-B.pdf', size: 222, pages: 3 };
const scale = (ftPerUnit) => ({ method: 'calibrated', ftPerUnit, preset: null, label: 'Calibrated', cal: null });
const box = (w, h) => [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];

/** 20 outlets and a 100 x 100 floor on plan A (0.1 ft a unit: 10 x 10 ft), a 100 x 50 floor on plan B's page 2 (0.2 ft a unit: 20 x 10 ft). */
function job() {
  const tk = new Takeoff();
  tk.addFile(planA); tk.addFile(planB);
  const floor = tk.addItem({ name: 'Floor', type: 'area', unit: 'SF', mat: 20000 });   // $2.00 a square foot
  const outlet = tk.addItem({ name: 'Outlet', type: 'count' });
  tk.setScale(A + ':0', scale(0.1)); tk.setScale(B + ':1', scale(0.2));
  tk.addMarks(outlet, Array.from({ length: 20 }, (_, i) => ({ sheet: A + ':0', pts: [{ x: i * 10, y: 5 }] })), 'Outlets');
  tk.addMark({ item: floor, sheet: A + ':0', pts: box(100, 100), kind: 'area' });
  tk.addMark({ item: floor, sheet: B + ':1', pts: box(100, 50), kind: 'area' });
  return { tk, floor, outlet, whole: copy(tk.toJSON('2026-12-24T00:00:00.000Z')) };
}
/** The same takeoff as a build with the fault saved it: plan B is not on the list, its sheet and its mark are in the file. */
const unlisted = (whole) => ({ ...copy(whole), files: whole.files.filter((f) => f.hash !== B) });

// the file from the report: 22 marks and 2 sheets in, all of them out
{
  const { floor, outlet, whole } = job(), file = unlisted(whole);
  ok(file.marks.length === 22 && Object.keys(file.sheets).length === 2 && file.files.length === 1, 'the file holds 22 marks on 2 sheets and names 1 plan');
  const r = readProject(copy(file));
  ok(r.ok && r.state.marks.length === 22 && Object.keys(r.state.sheets).length === 2, '22 marks and 2 sheets are read', { marks: r.state.marks.length, sheets: Object.keys(r.state.sheets).length });
  const listed = readProject(copy(whole));
  ok(same(r.state.marks, listed.state.marks) && same(r.state.sheets, listed.state.sheets) && same(r.state.items, listed.state.items), 'marks, scales and items are the ones of the file that names both plans');
  const f = r.state.files[1];
  ok(r.state.files.length === 2 && same(r.state.files[0], planA) && f?.hash === B, 'plan A as it was, plan B listed after it', r.state.files);
  ok(f?.name === t('file.unlisted', { n: 2 }) && f?.size === 0 && f?.pages === 2, 'plan B has a name that stands in, no size, and the pages known of (its marks are on page 2)', f);
  const marks = t('n.marks', { n: 1 });
  ok(same(r.warnings, [t('file.warn.unlisted', { n: 1, marks })]), 'the message says a plan was listed again, not that a mark was damaged', r.warnings);
  // 10 x 10 ft + 20 x 10 ft = 300 SF at $2.00 = $600.00; 20 outlets
  const q = quantities(r.state);
  ok(Math.abs(q.get(floor).areaSqft - 300) < 1e-9 && q.get(outlet).count === 20 && q.get(floor).unscaled === 0, 'Floor 300 SF, 20 outlets', [q.get(floor).areaSqft, q.get(outlet).count]);
  ok(estimate(r.state).total === 60000, 'the estimate is $600.00', estimate(r.state).total);
  ok(reviewCounts(r.state).pages === 3, 'the review counts 1 page of plan A and the 2 known of plan B', reviewCounts(r.state));
}

// the plan's own PDF names it, and saving then writes the list as it should have been
{
  const { floor, whole } = job();
  const tk = new Takeoff();
  tk.load(unlisted(whole));
  ok(matchFiles(tk.state.files, [planA]).missing.map((f) => f.hash).join() === B, 'plan B is on the list of PDFs that are not open');
  const again = readProject(copy(tk.toJSON()));
  ok(again.state.marks.length === 22 && again.warnings.length === 0 && again.state.files[1]?.hash === B, 'saved without opening plan B: nothing is lost and there is nothing left to say', again.warnings);
  const later = new Takeoff();
  later.load(copy(tk.toJSON()));
  later.addFile(planA);
  ok(!later.addFile(planB) && same(later.state.files, [planA, planB]), 'opening the PDF gives plan B its name, size and pages, also after a save', later.state.files);
  ok(!later.dirty && !later.canUndo, 'which is not an edit');
  ok(later.marksOn(B + ':1').length === 1 && later.scaleOf(B + ':1').ftPerUnit === 0.2, 'its mark and scale are on its sheet');
  ok(Math.abs(quantities(later.state).get(floor).areaSqft - 300) < 1e-9, 'Floor is still 300 SF');
  ok(same(copy(later.toJSON('2026-12-24T00:00:00.000Z')), whole), 'and Save writes the file that names both plans');
  later.addFile({ ...planA, name: 'other-name.pdf', size: 111 });
  ok(later.state.files[0].name === 'plan-A.pdf', 'a plan the file names keeps its name');
}

// the reader's checks stay: only sound work brings a plan back, and nothing is added
{
  const { whole } = job();
  const file = unlisted(whole);
  const last = file.marks.length - 1;
  const read = (fn) => { const j = copy(file); fn(j); return readProject(j); };
  const dropped = (n) => t('file.warn.dropped', { n });
  const bad = read((j) => { delete j.sheets[B + ':1']; j.marks[last].pts = [[1e308, 0], [1, 1]]; });
  ok(bad.state.files.length === 1 && bad.state.marks.length === 21 && same(bad.warnings, [dropped(1)]), 'a damaged mark is left out and does not list a plan', bad.warnings);
  const some = read((j) => { j.marks.push({ ...j.marks[last], id: 'm900', pts: [[0, 0]] }, { ...j.marks[last], id: 'm901', item: 'nope' }); });
  ok(some.state.marks.length === 22 && some.state.files.length === 2 && some.warnings.includes(dropped(2)) && some.warnings.length === 2, 'next to a sound mark, damaged ones are still left out and counted', some.warnings);
  for (const key of ['b'.repeat(63) + ':1', 'B'.repeat(64) + ':1', 'z'.repeat(64) + ':1', B, B + ':x', B + ':1234567', '__proto__']) {
    const r = read((j) => { delete j.sheets[B + ':1']; j.sheets[key] = { scale: scale(0.2) }; j.marks[last].sheet = key; });
    ok(r.state.files.length === 1 && r.state.marks.length === 21 && Object.keys(r.state.sheets).length === 1 && same(r.warnings, [dropped(1)]), 'not a sheet of a plan: ' + key.slice(-8), r.warnings);
  }
  const wild = read((j) => { j.sheets[B + ':1'].scale.ftPerUnit = -1; j.marks.pop(); });
  ok(wild.state.files.length === 1 && Object.keys(wild.state.sheets).length === 1 && wild.warnings.length === 0, 'a scale that is not one does not list a plan', wild.state.files);
  const only = read((j) => { j.marks.pop(); });
  ok(only.state.files.length === 2 && only.state.sheets[B + ':1'].scale.ftPerUnit === 0.2 && only.state.marks.length === 21, 'a scale with no marks yet is kept', only.state.files);
  const two = read((j) => { j.sheets[C + ':0'] = { scale: null, level: 12 }; });
  ok(two.state.files.map((f) => f.hash).join() === [A, B, C].join() && two.state.sheets[C + ':0'].level === 12 && same(two.warnings, [t('file.warn.unlisted', { n: 2, marks: t('n.marks', { n: 1 }) })]), 'two such plans, one with a floor level only', two.warnings);
  ok(new Set(two.state.files.map((f) => f.name)).size === 3, 'each has a name of its own', two.state.files);
  const none = read((j) => { delete j.files; });
  ok(none.state.files.length === 2 && none.state.marks.length === 22, 'a file with no list at all', none.state.files);
}

// markups: with the plan they come back, alone they do not bring it back
{
  const { tk, whole } = job();
  tk.addNote({ kind: 'note', sheet: B + ':1', pts: [{ x: 5, y: 5 }], text: 'Check this' });
  const file = unlisted(copy(tk.toJSON()));
  const r = readProject(copy(file));
  ok(r.state.notes?.length === 1 && r.state.notes[0].text === 'Check this', 'a markup on the plan is kept with it', r.state.notes);
  const alone = readProject({ ...unlisted(whole), sheets: { [A + ':0']: whole.sheets[A + ':0'] }, marks: whole.marks.slice(0, 21), notes: file.notes });
  ok(alone.state.files.length === 1 && !alone.state.notes && alone.warnings.length === 0, 'a markup alone lists no plan', alone.state.files);
}

// a sign-off made with the plan's marks counted still holds
{
  const { tk } = job();
  tk.signOff({ by: 'Estimator' });
  const r = readProject(unlisted(copy(tk.toJSON())));
  ok(r.state.signoff?.by === 'Estimator' && r.warnings.length === 1, 'the sign-off is kept', r.warnings);
}

// a file that names its plans reads as it always did
{
  const { whole } = job();
  const r = readProject(copy(whole));
  ok(same(r.state.files, [planA, planB]) && r.warnings.length === 0, 'both plans as they were, nothing to say', r.warnings);
  const tk = new Takeoff();
  tk.load(copy(whole));
  ok(same(copy(tk.toJSON('2026-12-24T00:00:00.000Z')), whole), 'and is written back the same');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
