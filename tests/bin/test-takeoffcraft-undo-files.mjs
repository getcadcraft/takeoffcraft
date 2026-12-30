#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Opening a plan is not an undo step, so Undo and Redo leave the takeoff's list of plans as it is. A plan dropped from that
 * list keeps its sheets on screen, but its scales and marks are left out when the takeoff is read back.
 * Run: node bin/test-takeoffcraft-undo-files.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const { Takeoff, readProject } = await import(pathToFileURL(path.join(APP, 'model.js')).href);
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

const A = 'a'.repeat(64), B = 'b'.repeat(64), C = 'c'.repeat(64);
const plan = (hash, name) => ({ hash, name, size: 1, pages: 1 });
const SCALE = { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null };
const ROOM = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];
const names = (t) => t.state.files.map((f) => f.name).join();
const measure = (t, item, hash) => { t.setScale(hash + ':0', SCALE); return t.addMark({ item, sheet: hash + ':0', pts: ROOM, kind: 'area' }); };
/** Saved and read back: → what survived. */
const readBack = (t) => {
  const r = readProject(JSON.parse(JSON.stringify(t.toJSON())));
  return r.ok ? { files: r.state.files.length, sheets: Object.keys(r.state.sheets).length, marks: r.state.marks.length, warnings: r.warnings } : r;
};

// plan A, measure, a last step, plan B, one Undo, measure on B
{
  const t = new Takeoff();
  t.addFile(plan(A, 'plan-A.pdf'));
  const item = t.addItem({ name: 'Floor', type: 'area' });
  measure(t, item, A);
  t.updateItem(item, { mat: 38500 });
  t.addFile(plan(B, 'plan-B.pdf'));
  t.undo();
  ok(t.item(item).mat === 0, 'Undo still takes back the last edit');
  ok(names(t) === 'plan-A.pdf,plan-B.pdf', 'Undo keeps the plan opened after that edit', names(t));
  measure(t, item, B);
  const r = readBack(t);
  ok(r.files === 2 && r.sheets === 2 && r.marks === 2 && r.warnings.length === 0, 'both plans, scales and areas are read back', r);
}

// every step back to the first, then forward again: the list never changes
{
  const t = new Takeoff();
  t.addFile(plan(A, 'plan-A.pdf'));
  const item = t.addItem({ name: 'Floor', type: 'area' });
  measure(t, item, A);
  t.addFile(plan(B, 'plan-B.pdf'));
  measure(t, item, B);
  while (t.undo()) ok(names(t) === 'plan-A.pdf,plan-B.pdf', 'the list after an Undo', names(t));
  while (t.redo()) ok(names(t) === 'plan-A.pdf,plan-B.pdf', 'the list after a Redo', names(t));
  const r = readBack(t);
  ok(r.marks === 2 && r.sheets === 2 && r.warnings.length === 0, 'all of it is back and reads back', r);
}

// Redo after a plan was opened in between
{
  const t = new Takeoff();
  t.addFile(plan(A, 'plan-A.pdf'));
  const item = t.addItem({ name: 'Floor', type: 'area' });
  measure(t, item, A);
  t.undo();
  t.addFile(plan(C, 'plan-C.pdf'));
  t.redo();
  ok(names(t) === 'plan-A.pdf,plan-C.pdf', 'Redo keeps the plan opened after the Undo', names(t));
  measure(t, item, C);
  const r = readBack(t);
  ok(r.marks === 2 && r.sheets === 2 && r.warnings.length === 0, 'the redone area and the one on the new plan are read back', r);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
