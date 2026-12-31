#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Finishing a run whose every segment is a deduct: it is refused, and the run stays as it was drawn, so the person can add a
 * segment that counts, take points back or throw it away. The app's own drawing, key and pointer code runs here on a stand-in page.
 * Run: node bin/test-takeoffcraft-deduct-all.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, measureMark } = await load('model.js');
const { mountDraft } = await load('draft-ui.js');
const { mountTools } = await load('tools-ui.js');
const { mountArcMode } = await load('arc-mode-ui.js');
const { mountKeys } = await load('keys-ui.js');
const { mountPointer } = await load('pointer-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;

const SHEET = 'a'.repeat(64) + ':0', FT = 0.1;   // 10 sheet units are 1 ft
const none = () => {};

/** An element with what the drawing code asks of it. */
function fakeEl() {
  const on = {};
  return {
    hidden: true, value: '', textContent: '', dataset: {}, classList: { add: none, remove: none, toggle: none }, attr: {},
    addEventListener: (type, fn) => { (on[type] ||= []).push(fn); },
    setAttribute(k, v) { this.attr[k] = v; },
    getBoundingClientRect: () => ({ left: 0, top: 0 }),
    setPointerCapture: none, append: none, focus: none, blur: none, contains: () => false,
    send(type, e = {}) { for (const fn of on[type] || []) fn({ preventDefault: none, stopPropagation: none, target: null, ...e }); },
  };
}

/** The app's drawing parts on one sheet at 1 pixel to the unit, with a linear item picked and the Linear tool on. */
function desk() {
  const model = new Takeoff();
  model.addFile({ hash: 'a'.repeat(64), name: 'plan.pdf', size: 1, pages: 1 });
  model.setScale(SHEET, { method: 'calibrated', ftPerUnit: FT, preset: null, label: 'Calibrated', cal: null });
  const item = model.addItem({ name: 'Wall', type: 'linear' });
  const win = globalThis.window = fakeEl();
  globalThis.document = { querySelector: () => null, activeElement: null };
  const found = {}, root = { querySelectorAll: () => [], querySelector: (q) => (q === '[data-arc-method]' ? null : (found[q] ||= fakeEl())), classList: { toggle: none } };
  const ST = { cur: { key: SHEET } }, d3 = {};
  const ui = { over: fakeEl(), measure: fakeEl(), status: fakeEl() };
  const app = { active: item, tool: 'select', arcMethod: '3P' };
  const view = { z: 1, matrix: [1, 0, 0, 1, 0, 0], toUser: (p) => ({ x: p.x, y: p.y }), toScreen: (p) => ({ x: p.x, y: p.y }), overlayOnly: none, panBy: none };
  const part = {
    ST, ui, model, app, d3, root, view, NOTE_TOOLS: new Set(), CLOSE: 10, HIT: 6, SNAP: 8, settings: {},
    status: (s) => { ui.status.textContent = s; }, isCad: () => false, inArea: () => ({}), ftIn: (ft) => ft.toFixed(2),
  };
  for (const f of ['wsChanged', 'endPaste', 'renderNoteProps', 'renderAcBar', 'renderGeomBar', 'renderMarkProps', 'selectNone', 'selectAt', 'handleAt', 'snapHit', 'deleteSelected']) part[f] = none;
  // each part takes what it needs from this one object, also what a later part brings
  const ctx = new Proxy(part, { get: (o, k) => (k in o ? o[k] : (...a) => { if (!(k in o)) throw new Error('not on the stand-in page: ' + String(k)); return o[k](...a); }) });
  for (const mount of [mountTools, mountDraft, mountArcMode, mountPointer, mountKeys]) Object.assign(part, mount(ctx));
  const at = (x, y, more) => ({ clientX: x, clientY: y, button: 0, pointerId: 1, pointerType: 'mouse', shiftKey: false, ...more });
  const press = (x, y, more) => { for (const type of ['pointermove', 'pointerdown', 'pointerup']) ui.over.send(type, at(x, y, more)); };
  const o = {
    model, draft: () => app.draft, tool: () => app.tool, selected: () => app.sel, item: () => model.item(item),
    box: found['[data-typein-box]'], typeIn: found['[data-typein]'], deductBtn: found['[data-act="deduct"]'],
    down: (x, y, more) => ui.over.send('pointerdown', at(x, y, more)), up: (x, y, more) => ui.over.send('pointerup', at(x, y, more)),
    place: (...pts) => { for (const [x, y] of pts) press(x, y); },
    right: (x, y) => press(x, y, { button: 2 }),
    double: (x, y) => { press(x, y); press(x, y); ui.over.send('dblclick', at(x, y)); },
    key: (...keys) => { for (const key of keys) win.send('keydown', { key }); },
    marks: () => model.state.marks,
    said: () => ui.status.textContent,
    drawn: () => (app.draft ? app.draft.pts.map((p) => p.x + ',' + p.y).join(' ') : null),
    size: () => { const r = measureMark(model.state.marks.at(-1), FT, model.item(item)); return { counts: r.lengthFt, deducts: r.deductFt, drawn: r.grossFt }; },
  };
  o.key('l');
  return o;
}
const SAYS = I18N.t('deduct.all.draw');
/** 10' + 3' + 5', all of it with Deduct on. */
const RUN = [[100, 100], [200, 100], [230, 100], [230, 150]], RUN_AT = '100,100 200,100 230,100 230,150';
const allDeducts = (d) => { d.place(RUN[0]); d.key('e'); d.place(...RUN.slice(1)); };

// the case itself: refused, nothing taken off, nothing lost, and the words say what can be done now
{
  const d = desk();
  allDeducts(d);
  ok(d.drawn() === RUN_AT, 'four points are drawn', d.drawn());
  d.key('Enter');
  ok(d.marks().length === 0, 'a run with nothing to count is not taken off');
  ok(d.drawn() === RUN_AT, 'the run stays as it was drawn', d.drawn());
  ok(d.said() === SAYS && ['Deduct off (E)', 'Backspace', 'Esc'].every((w) => SAYS.includes(w)), 'the status bar says what to do now', d.said());
  // Deduct off, one more segment of 20': only that one counts
  d.key('e');
  ok(d.said() === I18N.t('deduct.off') && d.deductBtn.attr['aria-pressed'] === 'false', 'E turns Deduct off');
  d.place([230, 350]);
  d.key('Enter');
  const m = d.marks()[0], s = m && d.size();
  ok(d.marks().length === 1 && m.pts.length === 5 && JSON.stringify(m.deducts) === '[0,1,2]', 'the same run is finished with one more segment', m);
  ok(s && near(s.counts, 20) && near(s.deducts, 18) && near(s.drawn, 38), 'it counts 20\' of 38\' drawn: 10\' + 3\' + 5\' are deducts', s);
  ok(!d.draft() && d.selected() === m?.id, 'it is finished and selected');
  d.model.undo();
  ok(d.marks().length === 0 && d.item(), 'one Undo takes the run back: the refusal was no step of its own');
}

// the last segment made to count: take its point back and click the same spot with Deduct off
{
  const d = desk();
  allDeducts(d);
  d.key('Enter', 'Backspace', 'e');
  ok(d.drawn() === '100,100 200,100 230,100', 'Backspace takes the last point back', d.drawn());
  d.place(RUN[3]);
  ok(d.drawn() === RUN_AT, 'a click on the spot of the point taken back places it again', d.drawn());
  d.key('Enter');
  const s = d.marks().length === 1 && d.size();
  ok(s && near(s.counts, 5) && near(s.deducts, 13) && near(s.drawn, 18), 'the 5\' segment counts, 10\' + 3\' are deducts', s);
}

// every way of finishing keeps the run: a double-click (which adds no point), the right button, a long press, a double tap, the box
{
  const keeps = (d, how) => ok(d.marks().length === 0 && d.drawn() === RUN_AT && d.said() === SAYS, how + ' keeps the run', { drawn: d.drawn(), said: d.said() });
  let d = desk();
  d.place(RUN[0]); d.key('e'); d.place(RUN[1], RUN[2]); d.double(...RUN[3]);
  keeps(d, 'a double-click');
  d = desk(); allDeducts(d); d.right(400, 400);
  keeps(d, 'the right button');
  d = desk(); allDeducts(d);
  const finger = { pointerType: 'touch' };
  d.down(300, 300, finger);
  await new Promise((r) => setTimeout(r, 650));
  d.up(300, 300, finger);
  keeps(d, 'a long press');
  d = desk();
  d.place(RUN[0]); d.key('e'); d.place(RUN[1], RUN[2]);
  for (let i = 0; i < 2; i++) { d.down(...RUN[3], finger); d.up(...RUN[3], finger); }
  keeps(d, 'a double tap');
  d = desk(); allDeducts(d); d.key('5');
  ok(d.typeIn.hidden === false, 'a digit opens the Type box');
  d.box.value = '';
  d.box.send('keydown', { key: 'Enter' });
  keeps(d, 'Enter on the empty Type box');
  ok(d.typeIn.hidden === true, 'and closes the box');
}

// an arc in the run is kept with its bulge
{
  const d = desk();
  d.place([100, 100]); d.key('e', 'r'); d.place([150, 150], [200, 100]);   // half a circle, 5' radius
  const b = d.draft().pts[0].b;
  d.key('Enter');
  ok(Math.abs(Math.abs(b) - 1) < 1e-9 && d.draft()?.pts[0].b === b, 'the arc stays an arc', d.draft());
  d.key('r', 'e'); d.place([300, 100]); d.key('Enter');
  const s = d.marks().length === 1 && d.size();
  ok(s && near(s.counts, 10) && Math.abs(s.deducts - Math.PI * 5) < 1e-9, '10\' count, the half circle of π × 5\' is a deduct', s);
}

// throwing the run away stays the person's own choice, and leaves nothing behind for the next one
{
  const d = desk();
  allDeducts(d);
  d.key('Enter', 'Escape');
  ok(!d.draft() && d.marks().length === 0 && d.tool() === 'linear', 'Esc throws the run away and keeps the tool');
  d.key('e'); d.place([0, 0], [120, 0]); d.key('Enter');
  const s = d.marks().length === 1 && d.size();
  ok(s && near(s.counts, 12) && !d.marks()[0].deducts, 'the next run counts all of its 12\'', s);
}

// what is finished as before: a run with a deduct in the middle, and one that ends with a deduct
{
  const d = desk();
  d.place([0, 0], [100, 0]); d.key('e'); d.place([130, 0]); d.key('e'); d.double(230, 0);
  let s = d.marks().length === 1 && d.size();
  ok(s && near(s.counts, 20) && near(s.deducts, 3) && !d.draft(), 'a wall of 23\' with a 3\' door counts 20\'', s);
  d.place([0, 50], [100, 50]); d.key('e'); d.place([130, 50]); d.key('Enter');
  s = d.marks().length === 2 && d.size();
  ok(s && near(s.counts, 10) && near(s.deducts, 3) && !d.draft(), 'a run that ends with a deduct is finished', s);
}

// Backspace and a click on the same spot, without deducts; a double-click still adds no second point
{
  const d = desk();
  d.place([0, 0], [100, 0]); d.key('Backspace'); d.double(100, 0);
  const s = d.marks().length === 1 && d.size();
  ok(s && near(s.counts, 10) && d.marks()[0].pts.length === 2, 'the point is placed again, once', d.marks()[0]);
  d.place([0, 50]); d.key('r'); d.place([50, 100]); d.key('Backspace'); d.place([50, 100]);
  ok(d.draft().pts.length === 1 && d.draft().mid?.y === 100, 'and so is the point on a curve', d.draft());
}

ok(I18N.missing().length === 0, 'every word asked for is in lang/en.json', I18N.missing());
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
