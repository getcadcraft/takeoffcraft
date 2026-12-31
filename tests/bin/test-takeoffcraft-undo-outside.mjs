#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * What is written outside an undo step stays as it is when a step is undone or made again: the takeoff's name, the marks seen while
 * checking, and the shell's calc sheets, design reasons and drawing details. What a step wrote in them itself goes back with it.
 * Also: a new takeoff is named after the first plan opened in it, items made before that or not (Help, Save and reopen).
 * Run: node bin/test-takeoffcraft-undo-outside.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (dir, f) => import(pathToFileURL(path.join(dir, f)).href);
const { Takeoff, readProject } = await load(APP, 'model.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

const A = 'a'.repeat(64);
const SCALE = { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null };

// ---- the name -------------------------------------------------------------------------------------------------------
globalThis.requestAnimationFrame ??= (fn) => setTimeout(fn, 0);
const { mountFiles } = await load(APP, 'files-ui.js');
/** One line, as a DXF drawing. */
const DXF = ['0', 'SECTION', '2', 'ENTITIES', '0', 'LINE', '8', '0', '10', '0', '20', '0', '11', '10', '21', '5', '0', 'ENDSEC', '0', 'EOF', ''].join('\n');
/** openFiles as the app has it, on a takeoff of its own. A PDF is any bytes: only the PDF reader is a stand-in (one Letter page). */
function desk() {
  const model = new Takeoff(), files = [], said = [];
  const page = { view: [0, 0, 612, 792], rotate: 0, userUnit: 1, getViewport: () => ({ width: 612, height: 792, transform: [1, 0, 0, -1, 0, 792] }) };
  const doc = { numPages: 1, getPageLabels: async () => null, getPage: async () => page, getAttachments: async () => null, destroy() {} };
  const CAD_RE = /\.(dwg|dxf)$/i;
  const { openFiles } = mountFiles({ ST: { pdfjs: { getDocument: () => ({ promise: Promise.resolve(doc) }) }, sheets: [], cur: null }, ui: { hint: {} }, urls: {}, model, files,
    CAD_RE, isCad: (f) => !!f.cad, snaps: new Map(), status: (s) => said.push(s), busy() {}, ready: Promise.resolve(), refresh() {}, rebuildSheets() {}, showSheet: async () => {} });
  return { model, said, open: (...names) => openFiles(names.map((n) => new File([n.endsWith('.dxf') ? DXF : n], n))) };
}
{
  const { model: t, open, said } = desk();
  await open('kitchen-plan-sheet.pdf');
  ok(t.state.name === 'kitchen-plan-sheet' && t.state.files.length === 1, 'an empty takeoff is named after its first plan', { name: t.state.name, said });
  await open('roof.pdf');
  ok(t.state.name === 'kitchen-plan-sheet' && t.state.files.length === 2, 'the second plan does not name it', t.state.name);
}
{
  const { model: t, open } = desk();
  t.addItem({ name: 'Paint', type: 'area' });
  await open('kitchen-plan-sheet.pdf');
  ok(t.state.name === 'kitchen-plan-sheet', 'items made before the first plan: still named after it', t.state.name);
  t.undo();
  ok(t.state.name === 'kitchen-plan-sheet' && t.state.items.length === 0 && t.state.files.length === 1, 'Undo takes the item back and keeps the name', t.state.name);
  t.redo();
  ok(t.state.name === 'kitchen-plan-sheet' && t.state.items.length === 1 && t.state.files.length === 1, 'Redo makes the item again and keeps the name', t.state.name);
  await open('roof.pdf');
  ok(t.state.name === 'kitchen-plan-sheet', 'and the second plan does not name it', t.state.name);
}
{
  const { model: t, open } = desk();
  t.addItem({ name: 'Paint', type: 'area' });
  t.undo();
  await open('kitchen-plan-sheet.pdf');
  t.redo();
  ok(t.state.name === 'kitchen-plan-sheet' && t.state.items.length === 1, 'a plan opened between Undo and Redo: Redo keeps its name', t.state.name);
}
{
  const { model: t, open, said } = desk();
  t.addItem({ name: 'Paint', type: 'area' });
  await open('site.dxf');
  ok(t.state.name === 'site' && t.state.files.length === 1, 'a drawing opened as the first plan names it too', { name: t.state.name, said });
}
{
  const { model: t, open } = desk();
  await open('Takeoff.pdf', 'roof.pdf');
  ok(t.state.name === 'Takeoff', 'a first plan called Takeoff: the second one does not name it', t.state.name);
}
{
  // a takeoff saved under its default name, opened again: opening its own plan, or another one, does not rename it
  const { model: t, open } = desk();
  await open('kitchen-plan-sheet.pdf');
  const item = t.addItem({ name: 'Paint', type: 'area' }), saved = JSON.parse(JSON.stringify({ ...t.toJSON(), name: 'Takeoff' }));
  const again = desk();
  ok(again.model.load(saved).ok && again.model.item(item) !== null, 'the saved takeoff opens');
  await again.open('kitchen-plan-sheet.pdf');
  ok(again.model.state.name === 'Takeoff' && again.model.state.files.length === 1, 'its own plan does not rename it', again.model.state.name);
  await again.open('roof.pdf');
  ok(again.model.state.name === 'Takeoff' && again.model.state.files.length === 2, 'nor does another plan', again.model.state.name);
}
{
  // a handed-over takeoff opens read only (Help, Sign off the estimate): a plan opened on it leaves its name alone
  const t = new Takeoff();
  t.addItem({ name: 'Permit', type: 'fixed', qty: 1, mat: 5000000 });
  t.signOff({ by: 'A. Estimator' });
  const { model, open } = desk();
  ok(model.load(JSON.parse(JSON.stringify(t.handoverJSON().json))).ok && model.readOnly, 'a handed-over takeoff opens read only');
  await open('kitchen-plan-sheet.pdf');
  ok(model.state.name === 'Takeoff', 'and a plan opened on it does not rename it', model.state.name);
}
{
  // Save as names the takeoff without a step (project-ui.js)
  const t = new Takeoff();
  t.addFile({ hash: A, name: 'kitchen-plan-sheet.pdf', size: 1, pages: 1 });
  const item = t.addItem({ name: 'Paint', type: 'area' });
  t.updateItem(item, { mat: 38500 });
  t.state.name = 'School kitchen';
  t.undo();
  ok(t.state.name === 'School kitchen' && t.item(item).mat === 0, 'Undo keeps the name given in Save as', t.state.name);
  t.redo();
  ok(t.state.name === 'School kitchen' && t.item(item).mat === 38500, 'and Redo', t.state.name);
}
{
  // an edit made of others (an assistant's), one of them called off: the plan opened after it stays listed, and the name stays
  const t = new Takeoff();
  t.addFile({ hash: A, name: 'kitchen-plan-sheet.pdf', size: 1, pages: 1 });
  const item = t.addItem({ name: 'Paint', type: 'area' });
  t.change('Assistant', () => { t.updateItem(item, { mat: 38500 }); t.change('Nothing', () => false); });
  t.addFile({ hash: 'b'.repeat(64), name: 'roof.pdf', size: 1, pages: 1 });
  t.state.name = 'School kitchen';
  while (t.undoStack.length > 1) t.undo();
  ok(t.state.files.length === 2 && t.state.name === 'School kitchen' && t.item(item).mat === 0, 'an edit called off inside a step: Undo of the step keeps the plans and the name', { files: t.state.files.length, name: t.state.name, mat: t.item(item)?.mat });
}

// ---- the marks seen -------------------------------------------------------------------------------------------------
/** A takeoff with `n` counted outlets on one sheet, each its own step. → { t, ids } */
function counted(n) {
  const t = new Takeoff();
  t.addFile({ hash: A, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(A + ':0', SCALE);
  const item = t.addItem({ name: 'Outlet', type: 'count' });
  const ids = Array.from({ length: n }, (_, i) => t.addMark({ item, sheet: A + ':0', pts: [{ x: 10 * i, y: 5 }] }));
  return { t, item, ids };
}
const seen = (t) => t.state.marks.filter((m) => t.isSeen(m)).map((m) => m.id).join();
{
  const { t, ids: [m1, m2, m3] } = counted(3);
  t.markSeen(m1); t.markSeen(m2);
  t.undo();
  ok(t.state.marks.length === 2 && seen(t) === [m1, m2].join(), 'Undo of a count keeps the two marks seen', seen(t));
  ok(t.reviewCounts().seen === 2, 'the review for a hand-over counts both', t.reviewCounts());
  t.redo();
  ok(t.state.marks.length === 3 && seen(t) === [m1, m2].join() && !!t.mark(m3), 'Redo too, and the third is still to check', seen(t));
  t.undo();
  while (t.undo());
  while (t.redo());
  ok(t.state.marks.length === 3 && seen(t) === [m1, m2].join(), 'every step back and forward again', seen(t));
}
{
  const { t, ids: [m1, m2] } = counted(2);
  t.undo();
  t.markSeen(m1);
  t.redo();
  ok(seen(t) === m1 && !!t.mark(m2), 'a mark seen between Undo and Redo stays seen', seen(t));
  const back = readProject(JSON.parse(JSON.stringify(t.toJSON())));
  ok(back.ok && Object.keys(back.state.reviewed || {}).join() === m1, 'and is saved with the takeoff', back.state?.reviewed);
}
{
  // a mark goes back to figures it was seen with: seen; to figures nobody has seen: to check
  const { t, ids: [m1] } = counted(1);
  t.markSeen(m1);
  t.updateMark(m1, { pts: [{ x: 77, y: 5 }] });
  ok(seen(t) === '', 'a moved mark is to check again');
  t.undo();
  ok(seen(t) === m1, 'moved back by Undo it is seen, as before the move', seen(t));
  t.redo();
  ok(seen(t) === '', 'and moved again by Redo it is to check', seen(t));
  t.markSeen(m1);
  t.undo();
  ok(seen(t) === m1, 'seen in both places: seen after Undo', seen(t));
  t.redo();
  ok(seen(t) === m1, 'and after Redo', seen(t));
}
{
  const { t, item, ids: [m1] } = counted(1);
  t.updateMark(m1, { pts: [{ x: 77, y: 5 }] });
  t.markSeen(m1);
  t.undo();
  ok(seen(t) === '', 'seen only where it was moved to: to check after Undo', seen(t));
  t.undo();   // the mark itself
  const m = t.addMark({ item, sheet: A + ':0', pts: [{ x: 300, y: 5 }] });
  ok(m === m1 && t.state.marks.length === 1 && seen(t) === '', 'another mark that takes the same number is to check', { m, seen: seen(t) });
}
{
  // Accept all is a step of its own: what it accepted goes back with it, what was seen before stays
  const { t, ids: [m1, m2, m3] } = counted(3);
  t.markSeen(m2);
  ok(t.acceptAll() === 2 && seen(t) === [m1, m2, m3].join(), 'Accept all takes the two that are left');
  t.undo();
  ok(seen(t) === m2, 'Undo gives those two back to check', seen(t));
  t.redo();
  ok(seen(t) === [m1, m2, m3].join(), 'Redo accepts them again', seen(t));
  t.updateMark(m1, { pts: [{ x: 77, y: 5 }] });
  t.markSeen(m1);
  t.undo();
  ok(seen(t) === [m1, m2, m3].join(), 'a later step undone: all three as accepted', seen(t));
  t.undo();
  ok(seen(t) === m2, 'and Accept all undone after that', seen(t));
}
{
  // the sign-off is part of a step (Help, Sign off the estimate): it still comes back with the estimate that was signed
  const { t, item, ids: [m1] } = counted(2);
  t.updateItem(item, { mat: 100000 });
  t.signOff({ by: 'A. Estimator' });
  t.markSeen(m1);
  t.updateItem(item, { mat: 200000 });
  ok(!t.signoff(), 'a changed rate clears the sign-off');
  t.undo();
  ok(t.signoff()?.by === 'A. Estimator' && t.item(item).mat === 100000 && seen(t) === m1, 'Undo brings back the rate and the sign-off, and keeps the mark seen', { so: t.signoff(), seen: seen(t) });
}

// ---- the shell's calc sheets, design reasons and drawing details ------------------------------------------------------
const JS = path.join(REPO, 'public_html/assets/js');
const { createCalcs } = await load(JS, 'calc.js');
const { createReasons } = await load(JS, 'reasons.js');
const { createDocInfo } = await load(JS, 'docinfo.js');
/** A module as the shell's page side has it: the store, and a write to the app's file a moment after each change (here: when `write()` is called). */
function pageSide(name, store) {
  let adapter = {}, due = false;
  store.on((why) => { if (why !== 'load') due = true; });
  return { [name]: store, attach: (a) => { adapter = a; }, registerTools() {}, load: (json) => store.load(json), save: () => (store.empty() ? null : store.save()),
    write: () => { if (due) { due = false; adapter.persist(store.empty() ? null : store.save()); } }, step: (label, fn) => adapter.step(label, fn) };
}
globalThis.window = globalThis;
globalThis.document ??= { addEventListener() {}, removeEventListener() {}, documentElement: {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, title: '' };
globalThis.addEventListener ??= () => {};
const { mountTakeoffShell } = await load(APP, 'shell-mount.js');
function shelled() {
  window.ccCalc = pageSide('calcs', createCalcs({}));
  window.ccReasons = pageSide('reasons', createReasons({}));
  const details = createDocInfo({});
  window.ccDocInfo = pageSide('info', details);
  const { t } = counted(2);
  mountTakeoffShell({ model: t, control: {}, estimate: () => ({ rows: [] }), carbon: () => null, selection: () => null, onSelection: () => () => {}, select() {}, name: () => t.state.name, path: () => '' });
  const write = () => { window.ccCalc.write(); window.ccReasons.write(); window.ccDocInfo.write(); };
  return { t, details, write };
}
const typeRow = (name, expr) => { const c = window.ccCalc.calcs, s = c.sheets()[0] || c.addSheet({ title: 'Paint' }); c.setRow(s.id, null, { name, expr }); };
const rows = () => window.ccCalc.calcs.sheets().flatMap((s) => s.rows.map((r) => r.name + '=' + r.expr)).join();
{
  const { t, details, write } = shelled();
  typeRow('coats', '12*8');
  details.begin({ author: 'A. Estimator' });   // the shell writes the details of a new file itself, and so does each save
  write();
  t.undo();
  ok(t.state.marks.length === 1 && rows() === 'coats=12*8', 'Undo of a count keeps the calc sheet a person typed', { marks: t.state.marks.length, rows: rows() });
  ok(details.get().author === 'A. Estimator', 'and the drawing details the shell wrote', details.get().author);
  typeRow('doors', '3');
  write();
  t.redo();
  ok(t.state.marks.length === 2 && rows() === 'coats=12*8,doors=3', 'Redo keeps a row typed after the Undo', rows());
  const file = t.toJSON();
  ok(file.calcs?.sheets[0].rows.length === 2 && file.docinfo?.author === 'A. Estimator', 'and all of it is in the saved file');
}
{
  // an edit made as a step (an assistant's, or Save in the design reasons and drawing details panels) is still taken back by Undo
  const { t, details, write } = shelled();
  typeRow('coats', '2');
  window.ccDocInfo.step('Drawing details', () => details.sign('estimate', { by: 'A. Estimator' }));
  write();
  window.ccCalc.step('Calc row', () => { typeRow('doors', '3'); });
  write();
  ok(rows() === 'coats=2,doors=3' && t.undoStack.length === 6, 'a calc row added in a step', { rows: rows(), steps: t.undoStack.length });
  details.unsign('estimate');   // the panel takes a sign-off back without a step
  write();
  t.undo();
  ok(rows() === 'coats=2' && t.state.marks.length === 2, 'Undo takes that row back, and nothing else', rows());
  ok(!details.signoff('estimate').signed, 'a sign-off taken back since in the drawing details does not return', details.signoff('estimate'));
  t.redo();
  ok(rows() === 'coats=2,doors=3', 'Redo adds it again', rows());
  window.ccReasons.step('Design reasons', () => { window.ccReasons.reasons.set({ kind: 'item', id: 'i1' }, { decision: 'As drawn' }); });
  write();
  t.undo();
  ok(window.ccReasons.reasons.count() === 0 && rows() === 'coats=2,doors=3', 'a design reason written in a step goes back too', window.ccReasons.reasons.count());
  ok(window.ccCalc.step('Nothing', () => false) === false && t.undoStack.length === 6 && rows() === 'coats=2,doors=3', 'a step that is called off leaves the steps before it as they were', t.undoStack.length);
  window.ccDocInfo.step('Drawing details', () => details.set({ title: 'School kitchen' }));
  write();
  t.undo();
  ok(details.get().title === '', 'and so do drawing details that were saved', details.get().title);
  t.redo();
  ok(details.get().title === 'School kitchen', 'and Redo brings them back', details.get().title);
}
{
  // a design reason saved just before a count: the module writes it to the takeoff after the count was made
  const { t, write } = shelled();
  window.ccReasons.step('Design reasons', () => { window.ccReasons.reasons.set({ kind: 'item', id: 'i1' }, { decision: 'As drawn' }); });
  t.addMark({ item: t.state.items[0].id, sheet: A + ':0', pts: [{ x: 90, y: 5 }] });
  write();
  t.undo();
  ok(t.state.marks.length === 2 && window.ccReasons.reasons.count() === 1, 'Undo of the count keeps the reason', window.ccReasons.reasons.count());
  t.undo();
  ok(window.ccReasons.reasons.count() === 0, 'and the next Undo takes the reason back', window.ccReasons.reasons.count());
}

// ---- a live session: its Undo sends back only what the step changed ------------------------------------------------------
{
  const { createLive } = await load(APP, 'live.js');
  const { t, item, ids: [m1] } = counted(1);
  const live = createLive(t);
  const client = { c: 1, undoStack: [], redoStack: [], pending: [], on() {}, canUndo() { return this.undoStack.length > 0; }, canRedo: () => false,
    localChange(ch) { this.undoStack.push(ch); }, undo() { const ch = this.undoStack.pop(); if (!ch) return false; live.apply(ch.inverse); return true; } };
  live.bind(client);
  const m2 = t.addMark({ item, sheet: A + ':0', pts: [{ x: 50, y: 5 }] });
  t.state.name = 'School kitchen';
  t.markSeen(m1);
  t.undo();
  ok(!t.mark(m2) && !!t.mark(m1) && t.state.name === 'School kitchen' && seen(t) === m1 && t.state.files.length === 1, 'Undo in a live session: the mark goes, the name, the plan and the mark seen stay', { name: t.state.name, seen: seen(t) });
  live.unbind();
  t.addMark({ item, sheet: A + ':0', pts: [{ x: 60, y: 5 }] });
  t.state.name = 'School kitchen 2';
  t.undo();
  ok(t.state.marks.length === 1 && t.state.name === 'School kitchen 2' && seen(t) === m1, 'and after the session', { name: t.state.name, seen: seen(t) });
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
