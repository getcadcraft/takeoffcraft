#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * "Also measure" in the item editor offers the other kinds of marks an item can take, and nothing else. It had a third box, Typed
 * quantity, which takes no marks: ticking it changed nothing but left an undo step, so the next Undo seemed to do nothing. Goes
 * through the editor's own code (the page is a stand-in here) and the takeoff itself; the figures are worked out by hand.
 * Run: node bin/test-takeoffcraft-also-measure.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, readProject, estimate } = await load('model.js');
const { mountItemFields } = await load('item-fields-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);

// ---- a stand-in for the page: just what the editor's code touches
class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; this.checked = false; }
  addEventListener(type, fn) { this.on[type] = fn; }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join('').trim(); }
}
globalThis.document = { createElement: (tag) => new Node(tag) };
const all = (n) => n.kids.filter((k) => k instanceof Node).flatMap((k) => [k, ...all(k)]);

/** The Also measure boxes of an item, as its editor draws them now: [{ label, on, unit, click() }]. */
function boxes(t, id) {
  const { condFields } = mountItemFields({ ST: {}, model: t, status() {}, renderItemProps() {} });
  return condFields(t.item(id)).kids.map((row) => {
    const parts = all(row), box = parts.find((n) => n.type === 'checkbox'), unit = parts.find((n) => n.tag === 'select');
    return { label: parts.find((n) => n.tag === 'label').textContent, on: box.checked, unit: !!unit, click() { box.checked = !box.checked; box.on.change(); } };
  });
}
const steps = (t) => t.undoStack.map((s) => s.label);
const SHEET = 'a'.repeat(64) + ':0';
const SCALE = { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null };
const ROOM = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];   // 10 × 10 ft
/** A room: its floor, 100 SF at $2.00 = $200.00. */
function room() {
  const t = new Takeoff();
  t.addFile({ hash: 'a'.repeat(64), name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, SCALE);
  const id = t.addItem({ name: 'Room 101', type: 'area', mat: 20000 });
  t.addMark({ item: id, sheet: SHEET, pts: ROOM });
  return { t, id };
}

// ---- the boxes: the other kinds of marks, each of which does something
for (const [type, want] of [['area', ['Linear', 'Count']], ['linear', ['Area', 'Count']], ['count', ['Linear', 'Area']]]) {
  const t = new Takeoff(), id = t.addItem({ name: 'Item', type });
  same(boxes(t, id).map((b) => b.label), want, type + ' item: the other kinds of marks are offered');
  for (let i = 0; i < boxes(t, id).length; i++) {
    const before = steps(t).length, { label } = boxes(t, id)[i];
    boxes(t, id)[i].click();
    ok(boxes(t, id)[i].on && boxes(t, id)[i].unit, type + ' item, ' + label + ' ticked: it stays ticked and has a unit');
    ok(steps(t).length === before + 1 && steps(t).at(-1) === 'Also measure', type + ' item, ' + label + ' ticked: one undo step', steps(t));
  }
  while (boxes(t, id).some((b) => b.on)) boxes(t, id).find((b) => b.on).click();
  ok(!t.item(id).conds && steps(t).length === 1 + 2 * want.length, type + ' item: unticked again, one undo step each', steps(t));
}

// ---- what changes nothing is not an undo step
{
  const { t, id } = room(), before = steps(t), { version } = t;
  ok(t.setCond(id, 'fixed', true) === false, 'an item cannot also measure a typed quantity');
  ok(t.setCond(id, 'fixed', false) === false && t.setCond(id, 'count', false) === false, 'nor stop measuring what it does not measure');
  ok(t.setCond(id, 'area', true) === false && t.setCond(id, 'volume', true) === false && t.setCond('gone', 'count', true) === false, 'its own kind, an unknown kind, an item that is gone');
  same(steps(t), before, 'none of it is an undo step');
  ok(t.version === version, 'nor an unsaved change');
  t.undo();
  ok(t.state.marks.length === 0, 'Undo takes back the last real change, the area');
}
{
  const t = new Takeoff(), id = t.addItem({ name: 'Permit', type: 'fixed', qty: 1, mat: 5000000 });
  ok(t.setCond(id, 'count', true) === false && steps(t).length === 1, 'a typed quantity takes no marks, so it has no other kinds either', steps(t));
}
{
  // a kind that is on already keeps its unit, waste and rates
  const { t, id } = room();
  t.setCond(id, 'linear', true);
  t.updateCond(id, 'linear', { waste: 1000, mat: 15000 });
  t.addMark({ item: id, sheet: SHEET, pts: ROOM.slice(0, 3), kind: 'linear' });
  const before = steps(t);
  ok(estimate(t.state).total === 20000 + 3300, 'floor 100 SF at $2.00 + base 20 LF + 10 % = 22 at $1.50: $200.00 + $33.00', estimate(t.state).total);
  ok(t.setCond(id, 'linear', true) === false, 'turned on a second time');
  same(t.item(id).conds, [{ kind: 'linear', unit: 'LF', waste: 1000, mat: 15000, lab: 0 }], 'it is as it was');
  ok(estimate(t.state).total === 23300 && steps(t).length === before.length, 'the same money, and no undo step', steps(t));
}

// ---- a takeoff file that holds such a condition still reads
{
  const { t, id } = room();
  t.setCond(id, 'count', true);
  t.updateCond(id, 'count', { lab: 800000 });
  t.addMark({ item: id, sheet: SHEET, pts: [{ x: 50, y: 50 }], kind: 'count' });
  const file = JSON.parse(JSON.stringify(t.toJSON()));
  file.items[0].conds.unshift({ kind: 'fixed', unit: 'LS', waste: 0, mat: 990000, lab: 0 });
  const r = readProject(file);
  ok(r.ok && r.warnings.length === 0 && r.state.marks.length === 2, 'it reads, with its marks', r.warnings);
  same(r.state.items[0].conds.map((c) => c.kind), ['count'], 'with the kind of marks it has');
  ok(estimate(r.state).total === 20000 + 8000, 'floor $200.00 + 1 door at $80.00 labor = $280.00', estimate(r.state).total);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
