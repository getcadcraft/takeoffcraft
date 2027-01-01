#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The label drawn on a selected area shows the area the mark counts: what its back-outs leave, as the Selected mark panel and the
 * Quantities table have it. It showed the area before back-outs. The overlay's and the panel's own code run here without a browser:
 * the overlay draws on a stand-in canvas that keeps the texts, the panel on stand-in page elements. Every figure is worked out by
 * hand in the message beside it.
 * Run: node bin/test-takeoffcraft-area-label.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
const en = JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8'));
I18N.init({ strings: en });
const { Takeoff, quantities } = await load('model.js');
const U = await load('units.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

// ---- stand-ins for the page: just what the two files touch ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.dataset = {}; this.style = {}; this.kids = []; this.hidden = false; }
  addEventListener() {}
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector() { return (this.head ??= new Node('h2')); }
  querySelectorAll() { return []; }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  set textContent(v) { this.kids = [String(v)]; }
}
globalThis.document = { createElement: (tag) => new Node(tag) };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => null, setItem() {} }, configurable: true });
const { mountOverlay } = await load('overlay-ui.js');
const { mountMarkProps } = await load('mark-props-ui.js');

const SHEET = 'a'.repeat(64) + ':0', OTHER = 'a'.repeat(64) + ':1';
const sq = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
const scale = (ftPerUnit) => ({ method: 'calibrated', ftPerUnit, preset: null, label: 'Calibrated', cal: null });
const model = new Takeoff();
model.setScale(SHEET, scale(0.1));                                   // 10 units to the foot
model.setScale(OTHER, scale(0.1));

// ---- the overlay and the panel, mounted as takeoffcraft.js mounts them ----
const app = { sel: null, selNote: null, tool: 'select', draft: null, drag: null };
const ST = { cur: { key: SHEET }, colors: { sheet: '#ffffff', ink: '#111111', action: '#0055cc', layer: '#aa5500' }, coarse: false };
const selMore = new Set(), selIds = () => (app.sel ? [app.sel] : []), nothing = () => {};
const areaShow = (sf) => U.fixed(sf, 2) + ' SF', ftIn = (ft) => U.fixed(ft, 2) + ' ft';
const view = { matrix: [1, 0, 0, 1, 0, 0], w: 800, h: 600, dpr: 1, z: 1, over: null, invalidate: nothing, overlayOnly: nothing };
const { drawOverlay } = mountOverlay({
  ST, model, app, selMore, selIds, isSel: (id) => id === app.sel, renderTouchBar: nothing, drawPick: nothing, drawSnap: nothing, previewPts: () => [], arcHandles: () => [],
  view, settings: { marker: undefined }, ftIn, areaShow, closePx: () => 8, FLAG_COLOR: '#ff8800',
  drawCompare: nothing, drawNotesLayer: nothing, drawAutoCount: nothing, drawCadGeom: nothing, drawPaste: nothing,
});
const ui = { markSec: new Node('section'), markProps: new Node('div') };
const { renderMarkProps } = mountMarkProps({
  ui, model, app, selMore, selIds, d3: { on: false }, wsChanged: nothing, status: nothing, ftIn, areaShow, sheetLabel: () => 'Sheet 1', setTool: nothing, setActive: nothing,
  keepFocus: (host, fn) => fn(), fieldRow: (label, n) => [new Node('label'), n], textInput: () => new Node('input'), renderToolbar: nothing, announcePick: nothing,
  areaField: () => [], groupField: () => [],
});
/** One frame: the texts drawn on the sheet. */
const frame = () => {
  const texts = [];
  const ctx = new Proxy({ canvas: {}, measureText: (s) => ({ width: s.length * 7 }), fillText: (s) => { texts.push(s); } }, { get: (o, k) => (k in o ? o[k] : nothing), set: (o, k, v) => { o[k] = v; return true; } });
  drawOverlay(ctx);
  return texts;
};
/** Select a mark: the label on the sheet and the panel's Area row. */
const shown = (id) => {
  app.sel = id;
  renderMarkProps();
  return { label: frame().join(' | '), panel: /(?:^| )Area ([\d,.]+ SF)/.exec(ui.markProps.textContent)?.[1] };
};
const both = (id, want, m) => { const s = shown(id); ok(s.label === want && s.panel === want, m, s); };
const sf = (item) => Math.round(quantities(model.state).get(item).areaSqft * 1e6) / 1e6;

// ---- a 10' × 10' floor and its back-outs ----
const floor = model.addItem({ name: 'Floor', type: 'area' });
const paint = model.addItem({ name: 'Paint', type: 'area' });
const cols = model.addItem({ name: 'Columns', type: 'area' });
model.updateItem(cols, { backout: true, backoutOf: [floor] });
const room = model.addMark({ item: floor, sheet: SHEET, pts: sq(0, 0, 100, 100) });
both(room, '100.00 SF', 'a floor with no back-out: 10 × 10 = 100 SF');
const col = model.addMark({ item: cols, sheet: SHEET, pts: sq(20, 20, 10, 10) });
both(room, '99.00 SF', 'with a 1 × 1 column: 99 SF on the label and in the panel');
model.addMark({ item: cols, sheet: SHEET, pts: sq(90, 50, 20, 20) });
both(room, '97.00 SF', 'a 2 × 2 column half outside takes only its 2 SF inside: 97 SF');
ok(sf(floor) === 97, 'and the item counts the same 97 SF', sf(floor));
both(col, '1.00 SF', 'a selected back-out shows its own area: 1 SF');
const wall = model.addMark({ item: paint, sheet: SHEET, pts: sq(0, 0, 100, 50) });
both(wall, '50.00 SF', 'an item the back-outs do not touch keeps its area: 10 × 5 = 50 SF');
const holed = model.addMark({ item: floor, sheet: SHEET, pts: sq(0, 0, 100, 40), holes: [sq(15, 15, 20, 20)] });
both(holed, '36.00 SF', 'a column inside a cut-out is not taken out twice: 10 × 4 − 2 × 2 = 36 SF');
const upstairs = model.addMark({ item: floor, sheet: OTHER, pts: sq(0, 0, 100, 100) });
ST.cur = { key: OTHER };
both(upstairs, '100.00 SF', 'back-outs of another sheet take nothing out: 100 SF');
ST.cur = { key: SHEET };
const closet = model.addMark({ item: floor, sheet: SHEET, pts: sq(300, 0, 10, 10) });
model.addMark({ item: cols, sheet: SHEET, pts: sq(295, 0, 20, 10) });
model.addMark({ item: cols, sheet: SHEET, pts: sq(300, 0, 10, 20) });
both(closet, '0.00 SF', 'covered twice over, 1 − 1 − 1: never below zero');

// ---- on a slope: 3 in 4 makes 1.25 of the plan area ----
const roof = model.addItem({ name: 'Roof', type: 'area' });
model.updateItem(roof, { pitch: 9 });
const lights = model.addItem({ name: 'Skylights', type: 'area' });
model.updateItem(lights, { backout: true, backoutOf: [roof] });
const plane = model.addMark({ item: roof, sheet: SHEET, pts: sq(500, 0, 100, 100) });
both(plane, '125.00 SF', 'a 9:12 roof plane: 100 × 1.25 = 125 SF');
model.addMark({ item: lights, sheet: SHEET, pts: sq(520, 20, 20, 20) });
both(plane, '120.00 SF', 'less a 2 × 2 skylight on the same slope: 125 − 4 × 1.25 = 120 SF');
ok(sf(roof) === 120, 'and the item counts the same 120 SF', sf(roof));

// ---- an area measured beside a run (a second condition): back-outs come off an item's main marks only ----
const curb = model.addItem({ name: 'Curb', type: 'area' });
const cuts = model.addItem({ name: 'Cuts', type: 'area' });
model.updateItem(cuts, { backout: true, backoutOf: [curb] });
model.updateItem(curb, { type: 'linear' });                          // the list of the back-outs still names it
model.setCond(curb, 'area', true);
const pad = model.addMark({ item: curb, sheet: SHEET, pts: sq(0, 300, 100, 20), kind: 'area' });
model.addMark({ item: cuts, sheet: SHEET, pts: sq(0, 300, 10, 10) });
ok(Math.abs(quantities(model.state).get(curb).conds.area.areaSqft - 20) < 1e-9, 'a second condition counts its whole 10 × 2 = 20 SF', quantities(model.state).get(curb).conds);
both(pad, '20.00 SF', 'and its label and panel show those 20 SF');

// ---- the label follows every edit ----
model.updateMark(col, { pts: sq(20, 20, 30, 10) });
both(room, '95.00 SF', 'the column made 3 × 1: 100 − 3 − 2 = 95 SF');
model.undo();
both(room, '97.00 SF', 'undone: 97 SF again');
model.redo();
both(room, '95.00 SF', 'and redone: 95 SF');
model.undo();
model.setScale(SHEET, scale(0.2));
both(room, '388.00 SF', 'at twice the scale: 4 × 97 = 388 SF');
model.setScale(SHEET, scale(0.1));
model.updateItem(cols, { backoutOf: [] });
both(room, '100.00 SF', 'the floor no longer ticked for the columns: 100 SF');
model.updateItem(cols, { backoutOf: [floor] });
both(room, '97.00 SF', 'ticked again: 97 SF');

// ---- while a corner is dragged, by the shape under the pointer ----
app.sel = room;
app.drag = { id: room, moved: true, pts: sq(0, 0, 100, 50), holes: [] };
ok(frame().join() === '49.00 SF', 'dragged to 10 × 5, clear of the second column: 50 − 1 = 49 SF', frame());
app.drag = { id: room, moved: true, pts: sq(0, 0, 100, 60), holes: [] };
ok(frame().join() === '58.00 SF', 'on to 10 × 6, over half of it: 60 − 1 − 1 = 58 SF', frame());
app.drag = null;
ok(frame().join() === '97.00 SF', 'let go without a change: 97 SF', frame());

// ---- nothing is worked out again on a frame that only moves or zooms the sheet ----
{
  app.sel = null;
  const it = model.item(cols), of = it.backoutOf, c = model.mark(col), pts = c.pts;
  let lists = 0, shapes = 0;
  Object.defineProperty(it, 'backoutOf', { enumerable: true, configurable: true, get: () => { lists++; return of; } });
  Object.defineProperty(c, 'pts', { enumerable: true, configurable: true, get: () => { shapes++; return pts; } });
  frame();
  const plain = shapes;                                              // what painting the column alone reads
  app.sel = room;
  frame();
  lists = shapes = 0;
  for (let i = 1; i <= 5; i++) { view.matrix = [1, 0, 0, 1, 7 * i, 0]; ok(frame().join() === '97.00 SF', 'the label stays while the sheet moves'); }
  ok(lists === 0, 'five more frames do not go through the back-outs again', lists);
  ok(shapes === 5 * plain, 'and read a column no more often than painting it does', { shapes, plain });
}

// ---- no scale: no label ----
app.sel = model.addMark({ item: floor, sheet: 'b'.repeat(64) + ':0', pts: sq(0, 0, 10, 10) });
ST.cur = { key: 'b'.repeat(64) + ':0' };
ok(frame().length === 0, 'a sheet with no scale has no label on the area', frame());
ok(I18N.missing().length === 0, 'every word asked for is in lang/en.json', I18N.missing());

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
