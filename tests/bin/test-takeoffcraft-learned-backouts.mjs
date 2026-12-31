#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A back-out brought from another job (Learned > Same as last job, or a condition set) takes area out of the same items as before.
 * It came without its ticks, so it took nothing out: a 200 SF floor with a 2' x 2' column read 200 SF, not 196. The dialog's own
 * code runs here without a browser, on stand-in page elements; the figures are worked out by hand.
 * Run: node bin/test-takeoffcraft-learned-backouts.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, quantities, readProject } = await load('model.js');
const Lr = await load('learn.js');
const La = await load('learn-apply.js');
const { mountLearn } = await load('learn-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);

// ---- stand-ins for the page: what the Learned code touches. A question it asks is answered with its OK button. ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.dataset = {}; this.style = {}; this.kids = []; this.on = {}; this.checked = false; }
  addEventListener(type, fn) { (this.on[type] ||= []).push(fn); }
  send(type) { for (const fn of this.on[type] || []) fn({ preventDefault() {}, target: this }); }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector() { return null; }
  querySelectorAll() { return []; }
  remove() {}
  showModal() { this.send('submit'); }
  close() { this.send('close'); }
}
globalThis.document = { createElement: (tag) => new Node(tag) };
globalThis.window = globalThis;

// ---- jobs: 10 page units to the foot ----
const SHEET = 'a'.repeat(64) + ':0';
const sq = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
const job = (...names) => { const m = new Takeoff(); m.setScale(SHEET, { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null }); for (const n of names) m.addItem({ name: n, type: 'area' }); return m; };
const backout = (m, name, of) => { const id = m.addItem({ name, type: 'area' }); m.updateItem(id, { backout: true, backoutOf: of }); return id; };
const byName = (m, name, n = 0) => m.state.items.filter((i) => i.name === name)[n];
const ticks = (m, name) => byName(m, name).backoutOf.map((id) => m.item(id)?.name ?? 'no such item ' + id);
/** Draw a 20' x 10' area of each of these items and a 2' x 2' column in it. → { name: square feet } */
const draw = (m, items, column) => {
  for (const it of items) m.addMark({ item: it.id, sheet: SHEET, pts: sq(0, 0, 200, 100) });
  m.addMark({ item: column.id, sheet: SHEET, pts: sq(50, 50, 20, 20) });
  const q = quantities(m.state);
  return items.map((it) => Math.round(q.get(it.id).areaSqft * 1e6) / 1e6);
};
/** Learned > Same as last job… in takeoff `m` with the file of `last`. → what the status bar said */
const said = [];
const sameAsLast = async (m, last) => {
  said.length = 0;
  const file = { name: 'last.takeoffcraft', file: async () => ({ text: async () => JSON.stringify(last.toJSON()) }) };
  const learned = mountLearn({ root: new Node('div'), model: m, app: {}, status: (s) => said.push(s), sheets: () => [], cur: () => null, selIds: () => [], setActive() {}, projectTypes: [], host: { openFile: async () => [file], recent: { refused: async () => {} } } });
  await learned.api.sameAsLastJob();
  return said.join(' | ');
};
const NOTHING = /takes? area out of nothing yet/;

// ---- the last job: a floor, a ceiling, and columns that come out of the floor only ----
const last = job('Ceiling', 'Floor');
last.state.name = 'Office';
backout(last, 'Columns', [byName(last, 'Floor').id]);
eq(draw(last, [byName(last, 'Ceiling'), byName(last, 'Floor')], byName(last, 'Columns')), [200, 196], 'the last job: ceiling 20 x 10 = 200 SF, floor 200 − 2 x 2 = 196 SF');

{ // a new job with items of its own, so no id is the same
  const m = job('Paint', 'Base', 'Tile');
  const undo = m.undoStack.length, s = await sameAsLast(m, last);
  eq(m.state.items.map((i) => i.name), ['Paint', 'Base', 'Tile', 'Ceiling', 'Floor', 'Columns'], 'the three conditions came in');
  eq(ticks(m, 'Columns'), ['Floor'], 'the columns still come out of the floor, and only of it');
  ok(/conditions added: 3/.test(s) && !NOTHING.test(s), 'the message counts them and has nothing to warn of', s);
  ok(m.undoStack.length === undo + 1, 'one undo step', m.undoStack.length - undo);
  eq(draw(m, [byName(m, 'Tile'), byName(m, 'Ceiling'), byName(m, 'Floor')], byName(m, 'Columns')), [200, 200, 196], 'drawn the same: tile 200, ceiling 200, floor 196 SF');
  // its conditions are kept as a set, in the file too; the next job takes them from there
  const file = readProject(JSON.parse(JSON.stringify(m.toJSON()))).state, next = job('Roof', 'Wall', 'Deck', 'Curb');
  const set = file.learn.sets.find((x) => /Office/.test(x.name)), r = La.applySet(next, set);
  ok(r.ids.length === 3 && next.undoStack.at(-1).label === 'Add the set ' + set.name, 'the set of that job adds the three in one undo step', r);
  eq(ticks(next, 'Columns'), ['Floor'], 'and its columns come out of its floor');
  eq(draw(next, [byName(next, 'Roof'), byName(next, 'Floor')], byName(next, 'Columns')), [200, 196], 'roof 200, floor 196 SF');
  next.undo(); next.undo(); next.undo(); next.undo();
  eq(next.state.items.map((i) => i.name), ['Roof', 'Wall', 'Deck', 'Curb'], 'Undo takes the marks and then the set back');
}
{ // the new job has a floor already: that one is used
  const m = job('Tile', 'floor');
  await sameAsLast(m, last);
  eq(m.state.items.map((i) => i.name), ['Tile', 'floor', 'Ceiling', 'Columns'], 'the floor that is here stays, no second one');
  eq(ticks(m, 'Columns'), ['floor'], 'the columns come out of it');
  eq(draw(m, [byName(m, 'Tile'), byName(m, 'floor')], byName(m, 'Columns')), [200, 196], 'tile 200, floor 196 SF');
}
{ // a back-out that is here already is the person's own: left alone
  const m = job('Tile');
  backout(m, 'Columns', [byName(m, 'Tile').id]);
  await sameAsLast(m, last);
  eq(ticks(m, 'Columns'), ['Tile'], 'the columns that were here keep their own ticks');
}
{ // two floors of one name: the one that was ticked, not the other
  const two = job('Floor', 'Floor');
  backout(two, 'Columns', [byName(two, 'Floor', 1).id]);
  const m = job('Tile');
  await sameAsLast(m, two);
  eq(draw(m, [byName(m, 'Floor', 0), byName(m, 'Floor', 1)], byName(m, 'Columns')), [200, 196], 'the first floor 200, the second 196 SF');
}
{ // nothing to come out of: said, not silent
  const m = new Takeoff();
  backout(m, 'Floor', []);                                        // here "Floor" is itself a back-out
  let s = await sameAsLast(m, last);
  eq(ticks(m, 'Columns'), [], 'a back-out never comes out of another back-out');
  ok(NOTHING.test(s) && s.includes('"Columns"'), 'the message says that the columns take nothing out yet', s);
  // a set saved by an older version has no ticks
  const old = { name: 'Old', items: last.state.items.map(Lr.setItem) }, n = job('Tile', 'Base');
  La.applySet(n, old);
  eq(ticks(n, 'Columns'), [], 'a set from an older version: no ticks, and none made up');
}
{ // what a set keeps
  const set = Lr.setItems(last.state.items), plain = Lr.setItems(job('Floor', 'Wall').state.items);
  eq(set.map((i) => ['id' in i, 'outOf' in i]), [[false, false], [true, false], [false, true]], 'only the item a back-out comes out of keeps its id');
  ok(plain.every((i) => !('id' in i) && !('outOf' in i)), 'a set without back-outs is saved as before');
  const older = job('Tile', 'Base');                              // an older version in the same live session adds the items of the set as they are
  older.addItems(JSON.parse(JSON.stringify(set)));
  eq(ticks(older, 'Columns'), [], 'there the ids of the set are not taken for items of this takeoff ("Base" has the id the floor had)');
  // a file someone edited: ids that lead nowhere, or are no ids
  const raw = { ...Lr.emptyLearn(), sets: [{ id: 'k1', name: 'S', at: '', items: [{ ...set[1], id: { a: 1 } }, { ...set[2], outOf: ['i999', 7, 'x', null] }] }] };
  const read = Lr.readLearn(raw, (await load('model.js')).normalItem).learn.sets[0], m = job('Tile');
  La.applySet(m, read);
  eq(ticks(m, 'Columns'), [], 'ids that lead nowhere tick nothing');
}
{ // the floor of the last job was made a back-out after it was ticked: nothing came out of it, so nothing comes out of the floor here
  const was = job('Floor'), m = job('Floor');
  backout(was, 'Columns', [byName(was, 'Floor').id]);
  was.updateItem(byName(was, 'Floor').id, { backout: true });
  La.applySet(m, { name: 'S', items: Lr.setItems(was.state.items) });
  eq(ticks(m, 'Columns'), [], 'an item that was a back-out itself is not ticked');
}
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
