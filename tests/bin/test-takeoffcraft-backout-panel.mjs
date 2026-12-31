#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The Selected mark panel shows a back-out mark. It threw on every one ("G.isConvex is not a function": inside the panel G is
 * its list of rows, not the geometry module), and because the panel is drawn before the Quantities table, the table kept its old
 * figures while a back-out was selected. The panel's own code runs here without a browser, on stand-in page elements, with and
 * without the shared property grid. Then: one panel's error does not stop the table, the edit or autosave, and is still reported.
 * Run: node bin/test-takeoffcraft-backout-panel.mjs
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
const UI = await load('ui-util.js');
const { mountMarkProps } = await load('mark-props-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

// ---- stand-ins for the page: just what the panel's code touches ----
class Node {
  constructor(tag) { this.tagName = String(tag).toUpperCase(); this.className = ''; this.dataset = {}; this.style = {}; this.kids = []; this.hidden = false; }
  addEventListener() {}
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector() { return (this.head ??= new Node('h2')); }
  querySelectorAll() { return []; }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  set textContent(v) { this.kids = [String(v)]; }
}
const all = (n, out = []) => { if (n instanceof Node) { out.push(n); n.kids.forEach((k) => all(k, out)); } return out; };
globalThis.document = { createElement: (tag) => new Node(tag) };
globalThis.window = globalThis;
/** The shell's property grid, as far as the panel uses it: it shows each row's label and value. */
const GRID = { create(host, { rows }) { for (const r of rows) host.append(r.label, String(r.value)); } };

// ---- a takeoff: a 10' × 10' floor, two columns in it that are back-outs, and a back-out with an inward corner ----
const SHEET = 'a'.repeat(64) + ':0';
const sq = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
const model = new Takeoff();
model.setScale(SHEET, { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null });   // 10 units to the foot
const floor = model.addItem({ name: 'Floor', type: 'area' });
const cols = model.addItem({ name: 'Columns', type: 'area' });
model.updateItem(cols, { backout: true, backoutOf: [floor] });
const room = model.addMark({ item: floor, sheet: SHEET, pts: sq(0, 0, 100, 100) });       // 10' × 10' = 100 SF
const col1 = model.addMark({ item: cols, sheet: SHEET, pts: sq(20, 20, 10, 10) });        // 1' × 1' = 1 SF
const col2 = model.addMark({ item: cols, sheet: SHEET, pts: sq(50, 50, 20, 10) });        // 2' × 1' = 2 SF
// an L: 1.5' × 1.5' less a 0.8' × 0.7' bite = 2.25 − 0.56 = 1.69 SF, with one inward corner
const ell = model.addMark({ item: cols, sheet: SHEET, pts: [{ x: 80, y: 80 }, { x: 95, y: 80 }, { x: 95, y: 95 }, { x: 88, y: 95 }, { x: 88, y: 88 }, { x: 80, y: 88 }] });
const q = quantities(model.state);
ok(Math.abs(q.get(floor).areaSqft - 97) < 1e-9, 'the floor counts 100 − 1 − 2 = 97 SF: the L takes nothing out', q.get(floor).areaSqft);
ok(Math.abs(q.get(cols).areaSqft - 4.69) < 1e-9, 'the back-out item counts its own 1 + 2 + 1.69 = 4.69 SF', q.get(cols).areaSqft);

// ---- the panel, mounted as takeoffcraft.js mounts it ----
const app = { sel: null, selNote: null };
const ui = { markSec: new Node('section'), markProps: new Node('div') };
const nothing = () => {};
const { renderMarkProps } = mountMarkProps({
  ui, model, app, selMore: new Set(), selIds: () => (app.sel ? [app.sel] : []), d3: { on: false }, wsChanged: nothing, status: nothing,
  ftIn: (ft) => U.fixed(ft, 2) + ' ft', areaShow: (sf) => U.fixed(sf, 2) + ' SF', sheetLabel: () => 'Sheet 1', setTool: nothing, setActive: nothing,
  keepFocus: (host, fn) => fn(), fieldRow: (label, n) => [new Node('label'), n], textInput: () => new Node('input'), renderToolbar: nothing, announcePick: nothing,
  areaField: () => [], groupField: () => [],
});
/** Select a mark and draw its panel: → the panel's text and its warnings, or the error it threw. */
const panel = (id) => {
  app.sel = id;
  ui.markProps.replaceChildren();
  try { renderMarkProps(); } catch (err) { return { error: String(err) }; }
  return { text: ui.markProps.textContent, warnings: all(ui.markProps).filter((n) => n.className === 'tc-field-err').map((n) => n.textContent) };
};
for (const [how, grid] of [['in the property grid', GRID], ['in the plain panel', undefined]]) {
  globalThis.ccPropGrid = grid;
  let p = panel(col1);
  ok(!p.error && !ui.markSec.hidden, 'a selected back-out is shown ' + how, p);
  ok(/Area 1\.00 SF/.test(p.text) && /Perimeter 4\.00 ft/.test(p.text), 'with its own area and perimeter (1 SF, 4 ft) ' + how, p);
  ok(p.warnings?.length === 0, 'a convex back-out has no warning ' + how, p);
  p = panel(col2);
  ok(/Area 2\.00 SF/.test(p.text) && p.warnings?.length === 0, 'the second column: 2 SF, no warning ' + how, p);
  p = panel(ell);
  ok(/Area 1\.69 SF/.test(p.text), 'the L-shaped back-out is shown with its own area (1.69 SF) ' + how, p);
  ok(p.warnings?.length === 1 && p.warnings[0] === en['backout.mark.convex'], 'and says that it takes nothing out ' + how, p);
  p = panel(room);
  ok(/Area 97\.00 SF/.test(p.text) && /Back-outs −3\.00 SF/.test(p.text) && p.warnings?.length === 0, 'the floor still shows 97 SF and the 3 SF its back-outs take out ' + how, p);
}
ok(I18N.missing().length === 0, 'every word the panel asked for is in lang/en.json', I18N.missing());

// ---- one panel's error, wired as takeoffcraft.js wires it: the panels are drawn on every change, then autosave is told ----
{
  const boom = new Error('one panel fails'), reported = [], note = (err) => reported.push(err);
  process.on('uncaughtException', note);
  let table = null, saves = 0, mark = null, threw = null;
  model.on(() => UI.drawAll([() => { throw boom; }, () => { table = quantities(model.state).get(floor).areaSqft; }]));
  model.on(() => { saves++; });
  try { mark = model.addMark({ item: cols, sheet: SHEET, pts: sq(20, 60, 20, 20) }); } catch (err) { threw = err; }   // 2' × 2' = 4 SF
  ok(Math.abs(table - 93) < 1e-9, 'the panel after the one that fails shows the new figure: 97 − 4 = 93 SF', table);
  ok(saves === 1, 'autosave is told of the change', saves);
  ok(!threw && !!model.mark(mark), 'and the edit finishes: the new mark is handed back to be selected', String(threw));
  await new Promise((r) => setTimeout(r, 30));
  ok(reported.length === 1 && reported[0] === boom, 'the error is not hidden: it is thrown afterwards, the same one, once', reported.map(String));
  process.off('uncaughtException', note);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
