#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Going back from Multi-view to one view brings back the zoom and place the sheet had before (Help, "Four views at once"): with the
 * app's own PageView and the four panes, on a 1000 × 700 window. Another sheet opened in between is shown whole.
 * Run: node bin/test-takeoffcraft-multi-view-back.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

// the least of a page the two modules need: elements with an inline style and a box, canvases that take any drawing call
const W = 1000, H = 700;
const pen = () => new Proxy({}, { get: (o, k) => (k in o ? o[k] : () => {}) });
class Node {
  constructor(tag) {
    this.tag = tag; this.dataset = {}; this.parentElement = null; this.hidden = false; this.pen = pen();
    const s = this.style = { setProperty: (k, v) => { s[k] = v; }, removeProperty: (k) => { delete s[k]; } };
    this.classList = { add() {}, remove() {}, toggle() {} };
  }
  append(...n) { for (const x of n) x.parentElement = this; }
  remove() { this.parentElement = null; }
  setAttribute() {}
  addEventListener() {}
  closest() { return null; }
  getContext() { return this.pen; }
  getBoundingClientRect() {   // a canvas fills the stage until it is given a pane's size
    const px = (v, whole) => (v ? parseFloat(v) : whole), width = px(this.style.width, W), height = px(this.style.height, H), left = px(this.style.left, 0), top = px(this.style.top, 0);
    return { left, top, width, height, right: left + width, bottom: top + height };
  }
}
globalThis.document = { createElement: (tag) => new Node(tag) };
globalThis.window = { devicePixelRatio: 1 };
globalThis.getComputedStyle = () => ({ backgroundColor: '', position: 'static' });
globalThis.ResizeObserver = class { observe() {} disconnect() {} };
globalThis.requestAnimationFrame = (f) => setTimeout(f, 0);

const { PageView } = await import(pathToFileURL(path.join(APP, 'viewer.js')).href);
const { createViewports } = await import(pathToFileURL(path.join(APP, 'viewports-takeoffcraft.js')).href);

const sheet = (width, height) => ({ width, height, rotate: 0, transform: [1, 0, 0, -1, 0, height] });
const PAGE = { getViewport: () => ({}), render: () => ({ promise: Promise.resolve(), cancel() {} }) };
const PLAN = sheet(1728, 1296), DETAIL = sheet(612, 792);
const near = (a, b) => ['z', 'ox', 'oy'].every((k) => Math.abs(a[k] - b[k]) < 1e-9);
function open(info = PLAN) {
  const stage = new Node('div'), base = new Node('canvas'), over = new Node('canvas');
  new Node('div').append(stage); stage.append(base, over);
  const view = new PageView(base, over), panes = createViewports({ stage, base, over, view });
  if (info) view.setPage(PAGE, info);
  return { view, panes };
}
/** The whole sheet in the full window, 16 px clear of its edges. */
const whole = ({ width, height }) => { const z = Math.min((W - 32) / width, (H - 32) / height); return { z, ox: (W - width * z) / 2, oy: (H - height * z) / 2 }; };

// zoomed in on a detail, Multi-view on, work in another pane, back to one view
{
  const { view, panes } = open();
  ok(near(view.view, whole(PLAN)), 'a sheet opens whole', view.view);
  view.zoomAt(700, 200, 4); view.panBy(-35, 20);
  const before = view.view, middle = view.toUser({ x: W / 2, y: H / 2 });
  panes.set('four');
  ok(panes.count === 4 && view.w === 498 && view.h === 348, 'the sheet is split in four panes', [panes.count, view.w, view.h]);
  ok(!near(view.view, before), 'the first pane shows the whole sheet', view.view);
  panes.activate(2); view.zoomAt(100, 100, 3);
  panes.set('single');
  ok(panes.count === 1 && view.w === W && view.h === H, 'one view fills the window again', [panes.count, view.w, view.h]);
  ok(near(view.view, before), 'the zoom and place from before Multi-view are back', { before, after: view.view });
  const now = view.toUser({ x: W / 2, y: H / 2 });
  ok(Math.hypot(now.x - middle.x, now.y - middle.y) < 1e-6, 'the same spot of the plan is in the middle of the window', { middle, now });

  // a second time: the view from before that time, not the first one
  view.zoomAt(300, 500, 0.5); view.panBy(60, -10);
  const second = view.view;
  panes.set('four'); panes.set('single');
  ok(near(view.view, second), 'the second time brings back the second view', { second, after: view.view });
}

// another sheet opened while the sheet was split: that one is shown whole, and the first one still finds its view
{
  const { view, panes } = open();
  view.zoomAt(400, 300, 5);
  const before = view.view;
  panes.set('four'); view.setPage(PAGE, DETAIL); panes.set('single');
  ok(near(view.view, whole(DETAIL)), 'another sheet does not take over the first one\'s view', view.view);
  view.setPage(PAGE, PLAN, before);
  panes.set('four'); view.setPage(PAGE, DETAIL); view.setPage(PAGE, PLAN); panes.set('single');
  ok(near(view.view, before), 'there and back again in Multi-view: the first sheet\'s view is back', { before, after: view.view });
}

// Multi-view was on before a sheet was opened: there is no earlier view, so the sheet is shown whole
{
  const { view, panes } = open(null);
  panes.set('four'); view.setPage(PAGE, PLAN); panes.set('single');
  ok(near(view.view, whole(PLAN)), 'a sheet opened in Multi-view is shown whole', view.view);
  panes.set('four'); view.clear(); panes.set('single');
  ok(view.info === null, 'no sheet left: nothing to bring back');
}

console.log(`test-takeoffcraft-multi-view-back: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
