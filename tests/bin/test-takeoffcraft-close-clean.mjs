#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * File › Close, and New: the takeoff that is left is closed and clean. Close asks about closing; the empty takeoff has nothing to save
 * (the shell's own details, the day and the signed-in name, are not a change somebody made), so no second question and no recovery copy of
 * nothing; the sheet, its scale in the Preset box and the bar of things learned go from the screen. What a person did still asks.
 * The page's own code runs here without a browser, on stand-in page elements.
 * Run: node bin/test-takeoffcraft-close-clean.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev'), SHELL = path.join(REPO, 'public_html/assets/js');
const load = (dir, f) => import(pathToFileURL(path.join(dir, f)).href);
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

// ---- stand-ins for the page: just what this code touches ----
class Node {
  constructor(tag) {
    this.tagName = String(tag).toUpperCase(); this.dataset = {}; this.style = { setProperty() {} }; this.kids = []; this.hidden = false; this.value = ''; this.on = {}; this.painted = false;
    this.classList = { add() {}, remove() {}, toggle() {} };
  }
  addEventListener(type, fn) { (this.on[type] ??= []).push(fn); }
  fire(type, e = {}) { for (const fn of this.on[type] || []) fn({ preventDefault() {}, ...e }); }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); for (const k of kids) if (k instanceof Node) k.parentElement = this; }
  replaceChildren(...kids) { this.kids = kids; }
  remove() { const p = this.parentElement; if (p) p.kids = p.kids.filter((k) => k !== this); }
  closest(sel) { return sel === 'button[data-key]' && this.dataset.key ? this : sel === '.tc-panel' ? this : null; }
  querySelector(sel) { return sel === '[data-stage]' ? (this.stage ??= new Node('section')) : null; }
  querySelectorAll(sel) { return sel === 'button' ? all(this).filter((n) => n.tagName === 'BUTTON') : []; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 800, height: 600, right: 800, bottom: 600 }; }
  focus() {}
  showModal() { this.open = true; }
  close() { this.open = false; this.fire('close'); }
  // a canvas: blank, or with something painted on it
  getContext() { const paint = () => { this.painted = true; }; return { setTransform() {}, clearRect: () => { this.painted = false; }, fillRect: paint, drawImage: paint }; }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  set textContent(v) { this.kids = [String(v)]; }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
const page = new EventTarget();
let frames = [];
Object.assign(globalThis, {
  window: globalThis, devicePixelRatio: 1,
  document: { createElement: (tag) => new Node(tag), addEventListener() {} },
  addEventListener: page.addEventListener.bind(page), dispatchEvent: page.dispatchEvent.bind(page),
  requestAnimationFrame: (fn) => frames.push(fn),
  ResizeObserver: class { observe() {} disconnect() {} }, IntersectionObserver: class { observe() {} unobserve() {} },
});
/** The browser's next frame, and the promises waiting before it. */
const frame = async () => { await new Promise((r) => setImmediate(r)); const now = frames; frames = []; for (const fn of now) fn(); };

const I18N = await load(APP, 'i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff } = await load(APP, 'model.js');
const { PageView } = await load(APP, 'viewer.js');
const { mountArcMode } = await load(APP, 'arc-mode-ui.js');
const { mountProject } = await load(APP, 'project-ui.js');
const { mountSheetList } = await load(APP, 'sheet-list-ui.js');
const { mountLearn } = await load(APP, 'learn-ui.js');
const { mountTakeoffShell } = await load(APP, 'shell-mount.js');
const { createDocInfo } = await load(SHELL, 'docinfo.js');

const HASH = 'a'.repeat(64), SHEET = HASH + ':0';
const PRESET = { method: 'preset', preset: 'a1/4', ftPerUnit: 4 / 72, label: '1/4" = 1\'-0"', cal: null };
const INFO = { index: 0, label: '1', width: 1296, height: 1728, rotate: 0, userUnit: 1, transform: [1, 0, 0, -1, 0, 1728] };

/** The page with an empty takeoff, its modules mounted as takeoffcraft.js mounts them. */
function openPage() {
  const root = new Node('div'), stage = new Node('div'), base = new Node('canvas'), over = new Node('canvas');
  stage.append(base, over);
  const ui = Object.fromEntries(['sheetbar', 'preset', 'sheetName', 'sheetScale', 'sheetSize', 'zoom', 'hint', 'sheets', 'sheetsEmpty', 'sheetCount', 'sheetQ', 'missing'].map((k) => [k, new Node(k)]));
  const model = new Takeoff(), view = new PageView(base, over), files = [], views = new Map(), thumbs = new Map(), snaps = new Map();
  const ST = { sheets: [], cur: null }, app = { tool: 'select' }, nothing = () => {}, said = [];
  const status = (s) => said.push(s);
  const ctx = { ST, ui, model, files, views, thumbs, snaps, app, view, status, root, thumbQueue: [], isCad: () => false, wsChanged: nothing, renderToolbar: nothing, showSheet: nothing, busy: nothing, host: {},
    setTool: nothing, renderLayers: nothing, renderGeomBar: nothing, liveMeasure: nothing, cancelAutoCount: nothing, endPaste: nothing, closeCompare: nothing, PROJECT_TYPES: [], PROJECT_SAVE_TYPES: [],
    discardAutoCount: () => view.overlayOnly(),   // as in autocount-ui.js: it asks for the marks to be drawn again
    sheets: () => ST.sheets, cur: () => ST.cur, rebuildSheets: () => ctx.renderSheets(), refresh: () => ctx.renderSheetBar() };
  Object.assign(ctx, mountSheetList(ctx));
  Object.assign(ctx, mountProject(ctx));
  const arc = mountArcMode(ctx);
  const learn = mountLearn(ctx);
  // the shell's details of the file (app-docinfo.js): a new takeoff starts with the day and the signed-in name, and a moment after each change they are written into the takeoff
  const info = createDocInfo({});
  let host = null, due = false;
  info.on((why) => { if (why === 'set' || why === 'signoff' || why === 'begin') due = true; });
  globalThis.ccDocInfo = { info, attach: (a) => { host = a; }, registerTools: nothing, load: (j) => info.load(j), save: () => { if (info.empty()) return null; info.stamp('A. Estimator'); return info.save(); } };
  const begin = () => info.begin({ by: 'A. Estimator', author: 'A. Estimator' });
  addEventListener('cc-doc-new', begin);
  mountTakeoffShell({ model, control: {}, estimate: () => ({ rows: [] }), carbon: () => null, selection: () => null, onSelection: () => nothing, select: nothing, name: () => model.state.name, path: () => '' });
  let copies = 0;                                   // takeoffcraft.js keeps a recovery copy after every event that finds the takeoff unsaved
  model.on(() => { if (model.dirty) copies++; });
  return {
    root, ui, model, files, view, ST, info, learn, said, base, begin,
    copies: () => copies, details: () => host, showBar: () => ctx.renderSheetBar(),
    /** A moment later: the shell has written the details. */
    moment: () => { if (due) { due = false; host.persist(info.save()); } },
    save: () => { model.toJSON(); model.markSaved(); },
    gone: () => page.removeEventListener('cc-doc-new', begin),
    async plan() {
      files.push({ hash: HASH, name: 'A-101.pdf', size: 1, doc: { destroy: nothing } });
      model.addFile({ hash: HASH, name: 'A-101.pdf', size: 1, pages: 1 });
      ST.sheets = [{ key: SHEET, file: files[0], info: INFO, title: 'A-101' }];
      ST.cur = ST.sheets[0];
      view.setPage({ getViewport: () => ({}), render: () => ({ promise: Promise.resolve(), cancel: nothing }) }, INFO);
      await frame(); await frame();
    },
    /** Close or New, answered with that button. → the question, '' when none was asked. */
    async press(what, answer = 'discard') {
      const work = arc.newTakeoff(what === 'close');
      const dlg = all(root).find((n) => n.tagName === 'DIALOG' && n.open), text = dlg ? all(dlg).find((n) => n.className === 'tc-ask-text').textContent : '';
      if (dlg) dlg.fire('click', { target: all(dlg).find((n) => n.dataset.key === answer) });
      await work;
      await frame(); await frame();
      return text;
    },
  };
}
const wall = (p) => p.model.addItem({ name: 'Wall', type: 'linear' });

for (const what of ['close', 'new']) {
  const say = (s) => (what === 'close' ? 'Close: ' : 'New: ') + s;
  const p = openPage();
  await p.plan();
  p.model.setScale(SHEET, PRESET);
  p.model.state.learn.symbols.push({ id: 's1', item: { name: 'Outlet', color: '#2563EB', unit: 'EA' }, tpl: { w: 8, h: 8, ink: 'AA==' }, px: 1, ft: 1, th: 0.75, found: 12, runs: 1, at: '2026-12-01', last: '2026-12-01' });
  p.learn.sheetShown(SHEET);
  p.showBar();
  ok(p.base.painted && p.ui.preset.value === PRESET.preset && p.learn.api.bar()?.length === 2, say('a plan on screen, with the bar of what was learned'), { painted: p.base.painted, preset: p.ui.preset.value, bar: p.learn.api.bar() });
  p.moment();

  // the question, and Cancel
  const q = await p.press(what, 'cancel');
  ok(q.includes(what === 'close' ? 'close the takeoff' : 'start a new takeoff') && !q.includes(what === 'close' ? 'start a new takeoff' : 'close the takeoff'), say('the question says what happens next'), q);
  ok(p.files.length === 1 && p.model.dirty && p.ui.preset.value === PRESET.preset, say('Cancel leaves everything as it was'));

  // discarded: closed and clean, and it stays clean
  await p.press(what);
  const before = p.copies();
  ok(p.files.length === 0 && p.model.state.files.length === 0 && !p.model.dirty, say('the takeoff is empty and clean'));
  ok(!p.base.painted, say('the sheet is gone from the drawing area'));
  ok(p.ui.preset.value === '' && p.ui.preset.disabled, say('the Preset box is back to "Choose one"'), p.ui.preset.value);
  ok(p.learn.api.bar() === null, say('no bar of what the closed takeoff learned'), p.learn.api.bar());
  p.moment();
  ok(!p.model.dirty, say('still clean when the shell has written the details'), { version: p.model.version, saved: p.model.savedVersion });
  p.begin(); p.moment();                            // New picked in a menu style: the shell starts the details a second time
  ok(!p.model.dirty && p.copies() === before, say('and after it started them again; nothing for a recovery copy'), { dirty: p.model.dirty, copies: p.copies() - before });
  ok(await p.press(what) === '', say('no second question'));
  p.moment();

  // the details are kept all the same, also through Undo, and go into the file
  const { created } = p.info.get();
  ok(created > 0 && p.model.state.docinfo?.created === created && p.model.state.docinfo.author === 'A. Estimator', say('the day and the name are in the takeoff'), p.model.state.docinfo);
  wall(p);
  ok(p.model.dirty && p.copies() === before + 1, say('the first item is a change, and is kept in a recovery copy'));
  p.model.undo();
  ok(p.info.get().created === created && p.model.toJSON().docinfo.created === created, say('Undo keeps the day'));
  p.gone();
}

// what a person writes into the empty takeoff is a change like any other
for (const [name, write] of Object.entries({
  'a title': (p) => p.details().step('Details', () => p.info.set({ title: 'Kitchen' }, { by: 'A. Estimator' })),
  'another author': (p) => p.details().step('Details', () => p.info.set({ author: 'B. Estimator' }, { by: 'A. Estimator' })),
  'the project stage': (p) => p.details().step('Details', () => p.info.set({ stage: 'tender' }, { by: 'A. Estimator' })),
  'a sign-off': (p) => p.details().step('Details', () => p.info.sign('estimate', { by: 'A. Estimator' })),
})) {
  const p = openPage();
  await p.press('new');
  p.moment();
  write(p);
  ok(p.model.dirty, name + ' makes the empty takeoff unsaved');
  p.moment();
  ok(p.model.dirty && (await p.press('close', 'cancel')).includes('not saved'), name + ': Close asks');
  p.gone();
}

// a sign-off taken back in a saved takeoff reaches the takeoff outside a step: still a change to save
{
  const p = openPage();
  await p.press('new');
  p.moment();
  p.details().step('Details', () => p.info.sign('estimate', { by: 'A. Estimator' }));
  p.moment(); p.save();
  ok(!p.model.dirty && p.model.state.docinfo.signoffs.length === 1, 'signed and saved');
  p.info.unsign('estimate'); p.moment();
  ok(p.model.dirty && !p.model.state.docinfo.signoffs, 'taking the sign-off back is a change to save');
  p.gone();
}

// the view: a full redraw asked for while one of the marks alone is waiting is not lost
{
  const p = openPage();
  await p.plan();
  p.view.overlayOnly();
  p.view.clear();
  await frame();
  ok(!p.base.painted, 'a cleared view is blank');
  await p.plan();
  p.base.painted = false;
  p.view.overlayOnly();
  await frame();
  ok(!p.base.painted, 'the marks alone are redrawn without the sheet');
  p.view.overlayOnly();
  p.view.panBy(5, 5);
  await frame();
  ok(p.base.painted, 'a pan redraws the sheet');
  let others = 0;
  p.view.panes = { draw: () => { others++; } };     // the sheet in four views (viewports-takeoffcraft.js): the other three are painted by it
  p.view.clear();
  await frame();
  ok(others === 1, 'the other views of a split sheet are cleared with it', others);
  p.gone();
}

console.log(`close and new leave a clean takeoff: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
