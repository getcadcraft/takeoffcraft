#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Measure drawing on a layout whose viewports have different scales. A sheet has one scale, so only the objects in the viewports at that
 * scale are offered; an object in another viewport is left out with a message, never measured at the wrong scale.
 * Run: node bin/test-takeoffcraft-viewport-scales.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
(await load('i18n.js')).init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const U = await load('units.js');
const G = await load('geom.js');
const Geo = await load('cadgeom.js');
const { openCad } = await load('cadset.js');
const { readDxfModel } = await load('dxf-model.js');
const { Takeoff } = await load('model.js');
const { drawingScales, cadMeasure } = await load('agents.js');
const { mountCadGeom } = await load('cad-geom-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const near = (a, b) => Math.abs(a - b) < 1e-6;

// ---- a small drawing, written here: model space in inches, one 24 × 18 in layout (unless said otherwise)
const g = (...pairs) => pairs.join('\n');
const line = (x1, y1, x2, y2, paper = 0) => g(0, 'LINE', 8, '0', 67, paper, 10, x1, 20, y1, 11, x2, 21, y2);
const square = (x, y, side) => g(0, 'LWPOLYLINE', 8, '0', 90, 4, 70, 1, 10, x, 20, y, 10, x + side, 20, y, 10, x + side, 20, y + side, 10, x, 20, y + side);
/** at = paper centre, size on paper, look = the model point in its middle, inches = model inches per paper inch (1/4" = 1'-0" is 48). */
const viewport = (id, [x, y], [w, h], [vx, vy], inches) => g(0, 'VIEWPORT', 8, '0', 67, 1, 10, x, 20, y, 40, w, 41, h, 69, id, 12, vx, 22, vy, 45, h * inches);
const PLAN = viewport(2, [8, 9], [14, 16], [300, 300], 48);            // 1/4" = 1'-0", shows x −36…636, y −84…684
const DETAIL = viewport(3, [20, 9], [7, 12], [2000, 300], 12);         // 1" = 1'-0", shows x 1958…2042, y 228…372
const drawing = ({ units = 1, page = [24, 18], views = [PLAN, DETAIL], model = [], paper = [] } = {}) => g(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1015', 9, '$INSUNITS', 70, units,
  9, '$PLIMMIN', 10, 0, 20, 0, 9, '$PLIMMAX', 10, page[0], 20, page[1], 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES',
  ...model, viewport(1, [12, 9], [24, 18], [12, 9], 1), ...views, ...paper, 0, 'ENDSEC', 0, 'EOF') + '\n';
const LINES = [line(0, 0, 120, 0), line(2000, 240, 2000, 360), square(1965, 300, 24)];   // 10 ft in the plan; 10 ft and 2 × 2 ft in the detail
const HASH = 'a'.repeat(64), KEY = HASH + ':1';
const open = (o) => openCad(new TextEncoder().encode(drawing(o)), 'two-scales.dxf', { hash: HASH, readers: { dxf: async (b) => readDxfModel(new TextDecoder().decode(b)) } });
const preset = (key) => U.scaleRecord({ method: 'preset', preset: key, ftPerUnit: U.presetFtPerUnit(key), label: key });
const QUARTER = preset('a1/4'), ONE = preset('a1');
/** What the sheet offers at a scale: the lengths in feet of what is measured, and how many objects are left out. */
const offered = (set, scale) => {
  const r = Geo.collectGeometry(set, 1, { scale });
  return { ft: r.items.map((i) => +((i.closed ? G.perimeter(i.pts) : G.polylineLength(i.pts)) * scale.ftPerUnit).toFixed(6)).sort((a, b) => a - b).join(), left: (r.other || []).length };
};
const is = (got, ft, left, name) => ok(got.ft === ft && got.left === left, name, got);

// ---- the sheet as it opens: the biggest viewport's scale
{
  const set = await open({ model: LINES }), sheet = set.cad.sheets[1];
  ok(set.cad.sheets.length === 2 && sheet.viewports.length === 2 && near(sheet.scale.ftPerUnit * 72, 4), 'the layout opens at 1/4" = 1\'-0"', sheet.scale);
  is(offered(set, QUARTER), '10', 2, 'at the plan\'s scale the 10 ft line in the plan is offered, and the detail\'s two objects are left out');
  is(offered(set, ONE), '8,10', 1, 'at the detail\'s scale its square (8 ft round) and 10 ft line are offered, and the plan\'s line is left out');
  ok(Geo.collectGeometry(set, 1).items.length === 1, 'with no scale given it is the drawing\'s own', Geo.collectGeometry(set, 1).items.length);
  const at = (ftPerUnit, a, b) => U.scaleRecord({ method: 'calibrated', ftPerUnit, cal: { a, b, ft: 10, text: "10'" } });
  is(offered(set, at(10 / 180, [126, 198], [306, 198])), '10', 2, 'calibrated on the plan\'s line: the plan is measured');
  is(offered(set, at(10 / 720, [1440, 288], [1440, 1008])), '8,10', 1, 'calibrated on the detail\'s line: the detail is measured');
  is(offered(set, at(20 / 720, [1440, 288], [1440, 1008])), '16,20', 1, 'a length typed for the detail\'s line counts there, whatever the drawing\'s units say');
  is(offered(set, preset('a1/8')), '', 3, 'a scale that is no viewport\'s measures nothing in them');
}

// ---- an object both viewports show, the enlarged one first in the file
{
  const enlarged = viewport(3, [20, 9], [7, 12], [100, 300], 12);
  const set = await open({ model: [line(100, 240, 100, 360)], views: [enlarged, PLAN] });
  is(offered(set, QUARTER), '10', 1, 'it is offered once, in the viewport at the sheet\'s scale; in the enlarged one it is left out');
  const same = await open({ model: [line(100, 240, 100, 360)], views: [PLAN, viewport(3, [20, 9], [4, 4], [100, 300], 48)] });
  is(offered(same, QUARTER), '10', 0, 'viewports at one scale: offered once, nothing left out');
}

// ---- lines of the layout itself
{
  const set = await open({ model: LINES, paper: [line(1, 17.5, 2, 17.5, 1), line(18, 5, 19, 5, 1)] });
  is(offered(set, QUARTER), '4,10', 3, 'a line drawn on the sheet over the detail is left out with it; one beside the viewports stays');
  const inset = await open({ views: [PLAN, viewport(3, [12, 14], [4, 4], [2000, 300], 12)], model: [line(0, 0, 120, 0), line(2000, 280, 2000, 320)], paper: [line(3, 3, 4, 3, 1), line(11, 14, 12, 14, 1)] });
  is(offered(inset, QUARTER), '4,10', 2, 'a detail set into the plan: a line on the sheet over it is left out, one over the rest of the plan stays');
}

// ---- viewports nearly at one scale
{
  const set = await open({ model: LINES, views: [PLAN, viewport(3, [20, 9], [7, 12], [2000, 300], 48.72)] });   // 1.5 % off
  is(offered(set, QUARTER), '10', 2, '1.5 % off is another scale');
  is(offered(set, U.scaleRecord({ method: 'drawing', ftPerUnit: 4.024 / 72 })), '10.06', 2, 'a sheet\'s scale between the two is the nearest one\'s');
}

// ---- millimeters on a 420 × 297 mm layout: 1:50 and 1:5, a 6 m line (19.685039 ft) and an 800 mm one (2.624672 ft)
{
  const metric = { page: [420, 297], views: [viewport(2, [110, 150], [200, 280], [3000, 3000], 50), viewport(3, [320, 150], [160, 200], [50000, 3000], 5)], model: [line(0, 0, 6000, 0), line(50000, 2600, 50000, 3400)] };
  const set = await open({ units: 4, ...metric });
  is(offered(set, preset('m50')), '19.685039', 1, 'at 1:50, the 6 m line');
  is(offered(set, preset('m5')), '2.624672', 1, 'at 1:5, the 800 mm line');
  is(offered(await open({ units: 0, ...metric }), preset('m50')), '', 2, 'no units: millimeters at 1:50 or centimeters at 1:5, so neither is measured');
}

// ---- a drawing with no units, or with the wrong ones: the scale set by hand decides, when it fits one viewport only
for (const [units, what] of [[0, 'no units'], [6, 'meters by mistake']]) {
  const set = await open({ units, model: LINES });
  is(offered(set, QUARTER), '10', 2, what + ', 1/4" = 1\'-0" set by hand: the plan is measured');
  is(offered(set, ONE), '8,10', 1, what + ', 1" = 1\'-0" set by hand: the detail is measured');
}
{
  const views = [PLAN, viewport(3, [20, 9], [7, 12], [2000, 300], 4)];   // 1/4" and 3" = 1'-0": inches in one are feet in the other
  is(offered(await open({ units: 0, model: LINES, views }), QUARTER), '', 1, 'no units, and the scale would fit both viewports: neither is measured');
  is(offered(await open({ model: LINES, views }), QUARTER), '10', 0, 'the same drawing in inches: the plan is measured');
}

// ---- the tool: clicks, windows, the bar and the marks
/** A takeoff with the drawing in it, an item to measure for, and the Measure drawing tool on the layout: bar() is its total, said() the last message (then forgotten). */
const tool = (set) => {
  const model = new Takeoff();
  model.addFile({ hash: HASH, name: set.name, size: set.size, pages: 2 });
  model.setScales(drawingScales(set, model));
  const item = model.addItem({ name: 'Edge', type: 'linear' }), parts = {}, part = (q) => (parts[q] ??= { textContent: '', disabled: false, hidden: false, addEventListener() {}, querySelector: part });
  let msg = '';
  const app = { active: item, tool: 'cadgeom', geom: { sel: new Set() } };
  const ui = mountCadGeom({ ST: { cur: { file: set, info: set.pages[1], key: KEY }, geomMod: Geo }, model, isCad: () => true, app, view: { z: 1, overlayOnly() {} }, status: (s) => { msg = s; }, busy() {},
    ftIn: (ft) => ft.toFixed(3) + ' ft', areaShow: (a) => a.toFixed(3) + ' sf', hitPx: () => 6, setActive() {}, modKey: 'Ctrl', inArea: () => ({}), root: { querySelector: part } });
  return { model, ui, bar: () => parts['[data-geom-summary]'].textContent, said: () => { const m = msg; msg = ''; return m; } };
};
{
  const { model, ui, bar, said } = tool(await open({ model: LINES }));
  ui.geomClick({ x: 200, y: 199 });
  ok(bar() === '1 run: 10.000 ft.' && said() === '', 'a click on the plan\'s line: 10 ft', bar());
  ui.geomClick({ x: 1441, y: 600 });
  ok(bar() === '1 run: 10.000 ft.', 'a click on the detail\'s line adds nothing to the total', bar());
  const why = said();
  ok(why === "1 object is left out: its viewport is not at this sheet's scale. Measure it on the Model sheet.", '…and says why', why);
  ui.geomWindow({ x: 0, y: 0 }, { x: 1728, y: 1296 });
  const left = said();
  ok(bar() === '1 run: 10.000 ft.' && left === "2 objects are left out: their viewport is not at this sheet's scale. Measure them on the Model sheet.", 'a window round the sheet takes the plan\'s line and says what it left out', [bar(), left]);
  ui.addGeometry();
  ok(model.state.marks.length === 1 && near(G.polylineLength(model.state.marks[0].pts) * model.scaleOf(KEY).ftPerUnit, 10), 'Add takes that one line', model.state.marks.length);
  said();
  model.setScale(KEY, ONE);
  ui.geomClick({ x: 1441, y: 600 });
  const quiet = said();
  ok(bar() === '1 run: 10.000 ft.' && quiet === '', 'the sheet at the detail\'s scale: its line is 10 ft', [bar(), quiet]);
}

// ---- a detail that enlarges a part of the plan: what the plan's viewport gives is not left out, and an object in two details is one object
{
  const model = [line(100, 282, 100, 318), line(300, 0, 540, 0), line(2000, 282, 2000, 318)];   // 3 ft in the plan and a detail; 20 ft in the plan; 3 ft in two details
  const detail = (id, y, look) => viewport(id, [20, y], [7, 5], look, 12);
  const set = await open({ model, views: [PLAN, detail(3, 15, [100, 300]), detail(4, 9, [2000, 300]), detail(5, 3, [2000, 300])] }), t = tool(set);
  t.ui.geomWindow({ x: 0, y: 0 }, { x: 1728, y: 1296 });
  const all = t.said();
  ok(t.bar() === '2 runs: 23.000 ft in all.' && all.startsWith('1 object is left out:'), 'a window round the sheet: 3 ft and 20 ft from the plan, one object left out', [t.bar(), all]);
  t.ui.geomClear();
  t.ui.geomWindow({ x: 1180, y: 900 }, { x: 1728, y: 1296 });
  const one = t.said();
  ok(one.startsWith('1 object is left out:'), 'a window round the first detail alone says that its line is left out', one);
  const r = await cadMeasure(t.model, set, 1, { item: 'Edge' });
  ok(r.added === 2 && r.quantity === 23 && r.notAtSheetScale === 1, 'cad_measure the same: 23 ft, one object left out', r);
}

// ---- the assistants' cad_measure
{
  const set = await open({ model: LINES }), model = new Takeoff();
  model.addFile({ hash: HASH, name: set.name, size: set.size, pages: 2 });
  model.setScales(drawingScales(set, model));
  model.addItem({ name: 'Edge', type: 'linear' });
  model.addItem({ name: 'Slab', type: 'area' });
  const r = await cadMeasure(model, set, 1, { item: 'Edge' });
  ok(r.added === 1 && r.quantity === 10 && r.notAtSheetScale === 2, 'cad_measure takes the plan\'s 10 ft and counts what it left out', r);
  const e = await cadMeasure(model, set, 1, { item: 'Slab', types: ['LWPOLYLINE'] }).then((x) => x, (err) => err.message);
  ok(typeof e === 'string' && e.includes('Model sheet') && model.state.marks.length === 1, 'cad_measure of the detail\'s square on the layout says to use the Model sheet', e);
  const m = await cadMeasure(model, set, 0, { item: 'Slab', types: ['LWPOLYLINE'] });
  ok(m.added === 1 && m.quantity === 4 && m.notAtSheetScale === undefined, 'on the Model sheet the square is 4 sf', m);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
