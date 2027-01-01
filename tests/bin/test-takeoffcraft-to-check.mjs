#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * After Move takeoff here, the marks a revision flagged can be told from the marks nobody has looked at yet: the count on the sheet bar
 * names them, Next mark to check goes to them first, only they are called flagged, Checked takes a mark off the count also after it was
 * put right, and Accept all says that it takes their flags away. The app's own compare code runs here on a stand-in page.
 * Run: node bin/test-takeoffcraft-to-check.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, readProject } = await load('model.js');
const { mountCompare } = await load('compare-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ': ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(a === b, m, { got: a, want: b });

/** An element with what the compare code and the app's question dialog ask of it. */
class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.hidden = false; this.on = {}; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  setAttribute(k, v) { this[k] = v; }
  addEventListener(type, fn) { (this.on[type] ||= []).push(fn); }
  send(type, e = {}) { for (const fn of this.on[type] || []) fn({ preventDefault() {}, target: this, ...e }); }
  closest() { return this; }
  querySelector() { return null; }
  showModal() {}
  close() { this.send('close'); }
  remove() {}
  focus() {}
  get textContent() { return this.kids.map((k) => (typeof k === 'string' ? k : k.textContent)).join(''); }
  set textContent(s) { this.kids = [s]; }
}
globalThis.document = { createElement: (tag) => new Node(tag), activeElement: null };

const HASH = { old: 'a'.repeat(64), new: 'b'.repeat(64) }, OLD = HASH.old + ':0', NEW = HASH.new + ':0';
const run = (i) => [{ x: 10, y: 20 * i }, { x: 110, y: 20 * i }];
const SHIFT = [1, 0, 0, 1, 7, 3];   // the revision is plotted a little off, as Align by two points found

/** An open takeoff with `n` runs on the old sheet, in the order they were drawn, and the page parts the compare code works on. */
function desk(n, model = null) {
  if (!model) {
    model = new Takeoff();
    for (const k of ['old', 'new']) model.addFile({ hash: HASH[k], name: 'plan-' + k + '.pdf', size: 1, pages: 1 });
    model.setScale(OLD, { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null });
    const item = model.addItem({ name: 'Wall', type: 'linear' });
    for (let i = 1; i <= n; i++) model.addMark({ item, sheet: OLD, kind: 'linear', pts: run(i) });
  }
  const parts = {}, part = (q) => (parts[q] ||= new Node('div')), app = { tool: 'select', sel: null, cmp: null };
  const root = { querySelector: part, append: (dlg) => { o.dialog = dlg; } };
  const sheets = [OLD, NEW].map((key) => ({ key, title: key.slice(0, 1), info: { userUnit: 1 } }));
  const ST = { cur: sheets[1] }, none = () => {};
  const o = { model, app, said: '', dialog: null, shown: [] };
  const ctx = {
    $: part, model, app, root, sheets, d3: {}, qc: { record: async () => ({}), begin: () => ({}) },
    view: { overlayOnly: none, zoomTo: (b) => o.shown.push(b) }, status: (s) => { o.said = s; }, busy: none, scaleText: () => '',
    showSheet: async (key) => { ST.cur = sheets.find((s) => s.key === key); }, refresh: () => cmp.renderFlags(),
    get cur() { return ST.cur; },
  };
  for (const f of ['setTool', 'cancelDraft', 'setActive', 'renderMarkProps', 'endPaste', 'discardAutoCount', 'close3d']) ctx[f] = none;
  const cmp = mountCompare(ctx);
  const ids = model.state.marks.map((m) => m.id);
  return Object.assign(o, {
    id: (i) => ids[i - 1],
    /** With the revised sheet shown: Move takeoff here, after Align and Find changes came out with these runs (by the order they were drawn). */
    move: async (...flagged) => { ST.cur = sheets[1]; app.cmp = { old: sheets[0], A: SHIFT, chg: { flagged: new Set(flagged.map((i) => ids[i - 1])) } }; await cmp.moveTakeoff(); },
    count: () => { cmp.renderFlags(); return part('[data-act="next-flag"]').hidden ? null : part('[data-flag-count]').textContent; },
    /** Next mark to check: which run it shows, and what the status bar says. */
    next: async () => { await cmp.nextFlag(); return ids.indexOf(app.sel) + 1; },
    /** Accept all up to its question; `answer` gives the button. */
    ask: async () => { o.dialog = null; o.answered = cmp.acceptAll(); await 0; return o.dialog?.textContent; },
    answer: async (key) => { const b = new Node('button'); b.dataset.key = key; if (key === 'ok') o.dialog.send('submit'); else o.dialog.send('click', { target: b }); await o.answered; },
    flags: () => model.state.marks.filter((m) => m.flag).map((m) => ids.indexOf(m.id) + 1).join(),
  });
}

// ---- ten runs moved to the revised sheet, the drawing changed under the fourth and the eighth ----------------------------------
{
  const o = desk(10);
  for (let i = 0; i < 10; i++) await o.next();
  eq(o.count(), null, 'all ten looked at on the old sheet: nothing to check');
  await o.move(4, 8);
  ok(o.model.marksOn(NEW).length === 10 && o.model.mark(o.id(1)).pts[0].x === 17 && o.flags() === '4,8', 'ten moved, two flagged', o.flags());
  ok(o.said.includes('Moved 10 marks') && o.said.includes('2 are flagged'), 'the status bar says so', o.said);
  eq(o.count(), '10 to check (2 flagged)', 'the count says how many of them are flagged');

  eq(await o.next(), 4, 'the first to check is the first flagged one, not the first drawn');
  eq(o.said, 'Flagged mark 1 of 2.', 'called a flagged one, of the two');
  eq(await o.next(), 8, 'then the other flagged one');
  eq(o.said, 'Flagged mark 2 of 2.', 'the second of the two');
  eq(o.count(), '10 to check (2 flagged)', 'looking at a flagged mark does not take it off the count: that is what Checked is for');

  const order = [], words = [];
  for (let i = 0; i < 8; i++) { order.push(await o.next()); words.push(o.said); }
  eq(order.join(), '1,2,3,5,6,7,9,10', 'then the ones not looked at yet, each once, without going back to a flagged one in between');
  ok(words.every((s) => !s.includes('Flagged')), 'none of them is called flagged', words);
  ok(words[0].includes('7 more') && words[6].includes('1 more') && !words[7].includes('more'), 'each says how many are left', words);
  eq(o.count(), '2 to check (2 flagged)', 'what is left are the flagged two');
  eq([await o.next(), await o.next(), await o.next()].join(), '4,8,4', 'and the steps go round them');

  // Checked: the flag goes, and the count drops, also when the mark was put right first
  o.model.clearFlags([o.id(4)]);
  eq(o.count(), '1 to check (1 flagged)', 'Checked: one fewer');
  eq(await o.next(), 8, 'the next one is the flagged one that is left');
  o.model.updateMark(o.id(8), { pts: [{ x: 10, y: 160 }, { x: 130, y: 160 }] });
  eq(o.count(), '1 to check (1 flagged)', 'a corner of it dragged: still to check');
  o.model.clearFlags([o.id(8)]);
  eq(o.count(), null, 'then Checked: nothing is left to check');
  o.model.undo();
  ok(o.flags() === '8' && o.count() === '1 to check (1 flagged)', 'Undo of Checked puts it back', { flags: o.flags(), count: o.count() });
  o.model.redo();
  eq(o.count(), null, 'and Redo takes it off again');
}

// ---- a flagged mark picked on the drawing and checked there, the rest not looked at ---------------------------------------------
{
  const o = desk(3);
  await o.move(2);
  eq(o.count(), '3 to check (1 flagged)', 'three moved, one flagged');
  o.app.sel = o.id(2);
  o.model.clearFlags([o.id(2)]);
  eq(o.count(), '2 to check', 'Checked without Next mark to check counts as checked too; no flagged one is left to name');
  eq([await o.next(), await o.next()].join(), '3,1', 'the other two follow');
  eq(o.count(), null, 'and nothing is left');
}

// ---- Accept all --------------------------------------------------------------------------------------------------------------------
{
  const o = desk(10);
  await o.move(4, 8);
  const text = await o.ask();
  ok(text.includes('10 marks are still to check'), 'Accept all says how many marks it takes', text);
  ok(text.includes('2 are flagged (orange)') && text.includes('Their flags go too'), 'and that two of them are flagged by the revision and lose that', text);
  await o.answer('cancel');
  ok(o.flags() === '4,8' && o.count() === '10 to check (2 flagged)', 'Cancel leaves all as it was', { flags: o.flags(), count: o.count() });
  await o.ask(); await o.answer('ok');
  ok(o.flags() === '' && o.count() === null, 'accepted: nothing to check', { flags: o.flags(), count: o.count() });
  o.model.undo();
  ok(o.flags() === '4,8' && o.count() === '10 to check (2 flagged)', 'one Undo brings the flags back, as the question says', { flags: o.flags(), count: o.count() });
  o.model.clearFlags([o.id(4)]);
  ok((await o.ask()).includes('1 is flagged (orange)'), 'one flagged: one');
  await o.answer('cancel');
}

// ---- no revision: as before -------------------------------------------------------------------------------------------------------
{
  const o = desk(4);
  eq(o.count(), '4 to check', 'marks nobody has looked at, none flagged: just the number');
  ok(!(await o.ask()).includes('flag'), 'Accept all does not speak of flags then');
  await o.answer('cancel');
  eq(await o.next(), 1, 'from the first drawn');
  ok(!o.said.includes('Flagged') && o.said.includes('3 more'), 'not called flagged', o.said);
  eq(o.count(), '3 to check', 'one fewer');
  o.app.sel = o.id(3);
  eq(await o.next(), 4, 'from a mark picked on the drawing it goes on to the one after it');
  eq([await o.next(), await o.next()].join(), '2,3', 'and round to the ones left out');
  eq(o.count(), null, 'nothing is left');
  await o.next();
  eq(o.said, 'No flagged marks left.', 'and the status bar says so');
}

// ---- a handed-over file: only looked at, so only its flagged marks are to check ---------------------------------------------------
{
  const o = desk(3);
  await o.move(2);
  o.model.signOff({ by: 'A. Estimator' });
  const h = desk(0, new Takeoff(readProject(o.model.handoverJSON().json).state));
  ok(h.model.readOnly && h.flags() === '2', 'the flag is kept in the file, which opens read only', h.flags());
  eq(h.count(), '1 to check (1 flagged)', 'read only: the flagged one');
  eq([await h.next(), await h.next()].join(), '2,2', 'and only that one');
  eq(h.said, 'Flagged mark 1 of 1.', 'called so');
}

ok(I18N.missing().length === 0, 'every word asked for is in lang/en.json', I18N.missing());
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
