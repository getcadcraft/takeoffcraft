#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Count everything leaves out a spot that already has a count mark of its item: marks made by hand, by an earlier run, or read
 * back from a saved takeoff. The takeoff's own marks are used throughout, and the page's panel is driven from the box round the
 * legend to Add, over a small plan drawn here (a plain stand-in for the page's elements, no browser).
 * Run: node bin/test-takeoffcraft-countall-again.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
let pass = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) pass++; else { fail++; console.log('FAIL ' + m + ' — got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } };

// ---- a stand-in for the page: elements that keep their children, text, data and listeners ----
class El {
  constructor(tag) { this.tagName = tag.toUpperCase(); this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; this.hidden = false; this.disabled = false; this.value = ''; }
  append(...c) { this.kids.push(...c); }
  replaceChildren(...c) { this.kids = c; }
  setAttribute(k, v) { this[k] = v; }
  addEventListener(k, f) { this.on[k] = f; }
  getContext() { return { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData() {} }; }
  get textContent() { return this.kids.map((k) => (k instanceof El ? k.textContent : String(k))).join(''); }
  set textContent(v) { this.kids = [String(v)]; }
  all() { return this.kids.flatMap((k) => (k instanceof El ? [k, ...k.all()] : [])); }
  querySelector(sel) { const key = sel.slice(6, -1).replace(/-(.)/g, (_, c) => c.toUpperCase()); return this.all().find((e) => key in e.dataset) || null; }   // '[data-ca-add]' only
}
globalThis.document = { createElement: (tag) => new El(tag) };
globalThis.getComputedStyle = () => ({ getPropertyValue: () => '' });

const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff } = await load('model.js');
const { planItems } = await load('countall.js');
const { mountCountAll } = await load('countall-ui.js');
const { searchSheet } = await load('legend.js');
globalThis.Worker = class {      // countall-worker.js on this thread
  postMessage({ id, img, jobs }) { queueMicrotask(() => this.onmessage({ data: { id, type: 'done', res: searchSheet(img, jobs) } })); }
  terminate() {}
};

const HASH = 'a'.repeat(64), S0 = HASH + ':0', S1 = HASH + ':1';
const find = (x, y, sheet = S0, entry = 's1') => ({ entry, sheet, x: x - 5, y: y - 5, w: 10, h: 10, center: [x, y], score: 0.9 });
const counts = (plan) => plan.map((p) => [p.marks.length, p.already]);

// ---- what Add would make (planItems), with the marks as the takeoff keeps them ----
{
  const m = new Takeoff();
  const duplex = m.addItem({ name: 'Duplex receptacle', type: 'count' }), other = m.addItem({ name: 'Quad', type: 'count' });
  const entries = [{ id: 's1', name: 'duplex RECEPTACLE' }];
  const plan = (finds, near = 1) => counts(planItems(entries, finds, m.state.items, m.state.marks, near));
  m.addMark({ item: duplex, sheet: S0, pts: [{ x: 105, y: 105 }] });
  eq(plan([find(105, 105)]), [[0, 1]], 'a mark in the middle of the find');
  eq(plan([find(101, 108)]), [[0, 1]], 'a mark off the middle, still on the symbol');
  eq(plan([find(105, 111)]), [[0, 1]], 'a mark within 1 unit of the symbol');
  eq(plan([find(105, 112)]), [[1, 0]], 'a mark 2 units from the symbol is another spot');
  eq(plan([find(105, 105, S1)]), [[1, 0]], 'the same place on another sheet is another spot');
  eq(plan([find(105, 105), find(205, 105), find(305, 105)]), [[2, 1]], 'one of three is marked');
  m.addMark({ item: other, sheet: S0, pts: [{ x: 205, y: 105 }] });
  eq(plan([find(205, 105)]), [[1, 0]], 'a mark of another item does not count as this one\'s');
  // one mark, two symbols that overlap a little and both reach it: it stands for the nearer one, and the other is still counted
  eq(planItems(entries, [find(98, 105), find(106, 105)], m.state.items, m.state.marks, 1).map((p) => [p.marks.map((x) => x.pts[0]), p.already]), [[[[98, 105]], 1]], 'one mark stands for one symbol');
  // two marks already on one spot: still one find, and the takeoff is not touched
  m.addMark({ item: duplex, sheet: S0, pts: [{ x: 105, y: 105 }] });
  eq(plan([find(98, 105), find(105, 105)]), [[1, 1]], 'a spot marked twice before is one symbol');
  eq(m.state.marks.length, 3, 'planning changes nothing');
  eq(counts(planItems(entries, [find(105, 105)], m.state.items, [{ item: duplex, sheet: S0, pts: [[105, 105]] }], 1)), [[0, 1]], 'points written [x, y] are read too');
}
{ // two rows of the legend with one name make two items of that name; counting again finds the marks of both
  const m = new Takeoff();
  const entries = [{ id: 's1', name: 'Light' }, { id: 's2', name: 'Light' }], finds = [find(50, 50), find(90, 50, S0, 's2'), find(130, 50, S0, 's2')];
  const first = planItems(entries, finds, m.state.items, m.state.marks, 1);
  eq(counts(first), [[1, 0], [2, 0]], 'first run: every find');
  m.addCountedMany(first.map((p) => ({ create: { name: p.name }, list: p.marks })), 'x');
  eq(counts(planItems(entries, finds, m.state.items, m.state.marks, 1)), [[0, 1], [0, 2]], 'second run: none');
}

// ---- the page: box the legend, count, add; then all of it again ----
const W = 400, H = 300;      // the sheet, in points; drawn y down, kept y up like a PDF page
const DUPLEX = [[200, 60], [260, 110], [330, 200]], QUAD = [[230, 220], [340, 90]];                // middles, y down
const LEGEND = { duplex: [30, 30], quad: [30, 60] };
const NAMES = { duplex: 'Duplex receptacle', quad: 'Quad receptacle' };
function drawing(w) {
  const c = { w: Math.ceil(W * w), h: Math.ceil(H * w), data: null };
  c.data = new Float32Array(c.w * c.h);
  const bar = (x0, y0, x1, y1) => { for (let y = Math.round(y0 * w); y < Math.round(y1 * w); y++) for (let x = Math.round(x0 * w); x < Math.round(x1 * w); x++) c.data[y * c.w + x] = 1; };
  const box = (x, y) => { bar(x - 8, y - 8, x + 8, y - 6); bar(x - 8, y + 6, x + 8, y + 8); bar(x - 8, y - 8, x - 6, y + 8); bar(x + 6, y - 8, x + 8, y + 8); };
  const duplex = ([x, y]) => { box(x, y); bar(x - 6, y - 1, x + 6, y + 1); };
  const quad = ([x, y]) => { box(x, y); bar(x - 8, y - 8, x, y + 8); };
  for (const p of [LEGEND.duplex, ...DUPLEX]) duplex(p);
  for (const p of [LEGEND.quad, ...QUAD]) quad(p);
  return c;
}
const sheet = { key: S0, title: 'E-101', info: { width: W, height: H, transform: [1, 0, 0, -1, 0, H] } };
const text = Object.keys(LEGEND).map((k) => ({ str: NAMES[k], transform: [8, 0, 0, 8, 50, H - LEGEND[k][1] - 3], width: 70 }));
function page(model) {
  const stage = new El('div'), said = [];
  let active = null;
  const tool = mountCountAll({
    root: { querySelector: () => stage }, model, app: {}, status: (s) => said.push(s), sheets: () => [sheet], cur: () => sheet,
    rasterize: async (s, w) => drawing(w), page: async () => ({ getTextContent: async () => ({ items: text }) }), viewport: (p, s, w) => ({ scale: w, transform: [w, 0, 0, -w, 0, H * w] }),
    unit: (s, w) => (x, y) => ({ x: x / w, y: H - y / w }), showSheet() {}, overlay() {}, inArea: () => ({}), setActive: (id) => { active = id; }, color: () => '#000000', ftOf: () => 0.1,
    learn() {}, threshold: () => 0.8, modKey: 'Ctrl',
  });
  const panel = stage.kids[0], part = (name) => panel.querySelector('[data-' + name + ']');
  return {
    tool, panel, part, said, active: () => active,
    async count() {
      await tool.boxed({ x: 10, y: H - 10 }, { x: 140, y: H - 80 });
      await part('ca-start').on.click();
      return tool.api.state().all;
    },
    add: () => part('ca-add').on.click(),
    button: () => [part('ca-add').textContent, part('ca-add').disabled],
    note: () => part('ca-already')?.textContent || '',
  };
}
const totals = (m) => Object.fromEntries(m.state.items.map((i) => [i.name, m.state.marks.filter((k) => k.item === i.id).length]));
const ALL = { 'Duplex receptacle': DUPLEX.length, 'Quad receptacle': QUAD.length };

{ // the same legend counted twice
  const m = new Takeoff(), p = page(m);
  eq(await p.count(), 5, 'five symbols on the plan, the legend\'s own left out');
  eq([p.button(), p.note()], [['Add 5 marks', false], ''], 'first run: five to add, nothing said about marks already there');
  p.add();
  eq([totals(m), m.state.items.length, m.undoStack.length], [ALL, 2, 1], 'first run: 3 duplex and 2 quad in one undo step');
  eq(p.said.at(-1), 'Added 5 marks to 2 items. Ctrl+Z takes them all back.', 'the message after the first run');

  eq(await p.count(), 5, 'second run: the same five are found');
  eq([p.button(), p.note()], [['Add 0 marks', true], '5 spots already have a count mark of their item. They are not added again.'], 'second run: nothing to add, and the panel says why');
  eq([p.tool.drive.plan().map((x) => [x.marks, x.alreadyMarked]), p.tool.drive.accept('x')], [[[0, 3], [0, 2]], null], 'an assistant is told the same and adds nothing');
  eq([totals(m), m.state.items.length, m.undoStack.length], [ALL, 2, 1], 'second run: the counts and the undo steps are as they were');
  eq(p.tool.active(), true, 'the panel stays open to be read');

  m.undo();       // Ctrl+Z with the panel open: the five spots are free again
  eq([p.button(), p.note()], [['Add 5 marks', false], ''], 'the panel follows an Undo');
  p.add();
  eq(totals(m), ALL, 'and adds each once');
}
{ // saved, read back, counted again
  const m = new Takeoff(), p = page(m);
  m.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 1 });
  await p.count(); p.add();
  const back = new Takeoff();
  eq(back.load(JSON.parse(JSON.stringify(m.toJSON()))).ok, true, 'the takeoff is read back');
  const q = page(back);
  await q.count();
  eq([totals(back), q.button()], [ALL, ['Add 0 marks', true]], 'a takeoff read back: nothing to add');
}
{ // one symbol clicked by hand, off its middle
  const m = new Takeoff(), p = page(m);
  const mine = m.addItem({ name: 'QUAD receptacle', type: 'count' });
  const hand = m.addMark({ item: mine, sheet: S0, pts: [{ x: QUAD[0][0] + 5, y: H - QUAD[0][1] - 4 }] });
  await p.count();
  eq([p.button(), p.note()], [['Add 4 marks', false], '1 spot already has a count mark of its item. It is not added again.'], 'by hand: four to add, one already there');
  p.add();
  eq([totals(m), m.state.items.length], [{ 'QUAD receptacle': 2, 'Duplex receptacle': 3 }, 2], 'by hand: every symbol counted once');
  eq(!!m.mark(hand), true, 'the mark made by hand is kept');
  eq(p.said.at(-1), 'Added 4 marks to 2 items. Ctrl+Z takes them all back. 1 spot already has a count mark of its item. It is not added again.', 'the message says how many were there');
}
{ // only one of the two items gets marks: the message and the active item are about that one
  const m = new Takeoff(), p = page(m);
  await p.count(); p.add();
  const quad = m.state.items.find((i) => i.name === 'Quad receptacle').id;
  m.removeMarks([m.state.marks.find((k) => k.item === quad).id]);
  await p.count(); p.add();
  eq([totals(m), p.active()], [ALL, quad], 'the one that was missing is added');
  eq(p.said.at(-1), 'Added 1 mark to 1 item. Ctrl+Z takes it back. 4 spots already have a count mark of their item. They are not added again.', 'one mark, one item, four already there');
}
{ // a takeoff that holds doubled marks already is left as it is
  const m = new Takeoff(), p = page(m);
  await p.count(); p.add();
  for (const i of m.state.items.slice()) m.addMarks(i.id, m.state.marks.filter((k) => k.item === i.id).map((k) => ({ sheet: k.sheet, pts: k.pts })));
  const before = JSON.stringify(m.state.marks);
  await p.count();
  eq([p.button(), p.note()], [['Add 0 marks', true], '5 spots already have a count mark of their item. They are not added again.'], 'doubled before: five spots, nothing to add');
  eq([JSON.stringify(m.state.marks) === before, m.state.marks.length], [true, 10], 'doubled before: no mark added or taken away');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
