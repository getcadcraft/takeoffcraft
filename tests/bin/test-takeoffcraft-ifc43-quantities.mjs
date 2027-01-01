#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The areas and volumes an IFC 4.3 file states, as typed quantities: a prefix on the file's area or volume unit is squared or
 * cubed with the meter (a square millimeter is 1e-6 m²), model takeoff reads the same units the same way, and a stated
 * volume that is not taken is listed in a dialog. The IFC texts are made here; every expected figure is worked out by hand.
 * Run: node bin/test-takeoffcraft-ifc43-quantities.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { IfcFile } = await load('ifc/model.js');
const I43 = await load('ifc/ifc43.js');
const WebIFC = await load('ifc/api.js');
const { readModel } = await load('modeltakeoff/read.js');
const { Takeoff } = await load('model.js');
const { readQuantities, importQuantities } = await load('fixedqty.js');
const { mountProject } = await load('project-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const near = (a, b) => typeof a === 'number' && Math.abs(a - b) <= 1e-9 * Math.abs(b);

const SI = (type, prefix, name) => 'IFCSIUNIT(*,.' + type + '.,' + (prefix ? '.' + prefix + '.' : '$') + ',.' + name + '.)';
const METERS = [SI('LENGTHUNIT', '', 'METRE'), SI('AREAUNIT', '', 'SQUARE_METRE'), SI('VOLUMEUNIT', '', 'CUBIC_METRE')];
const prefixed = (p) => [SI('LENGTHUNIT', p, 'METRE'), SI('AREAUNIT', p, 'SQUARE_METRE'), SI('VOLUMEUNIT', p, 'CUBIC_METRE')];
/** A number as an IFC file writes one: 5e-6 → 5.E-6. */
const real = (v) => { const [m, e] = v.toExponential().split('e'); return (m.includes('.') ? m : m + '.') + 'E' + e.replace('+', ''); };
/** Makes an IFC4X3 file. `units` are unit entities (a later line may use an earlier one as #11, #12 …; only `use` of them are the project's);
 *  elements = [[class, predefined type, { quantity name: value }]], …Area an area, …Volume a volume, anything else a length. `cube` = the
 *  side of a block every element gets as its shape (model takeoff leaves out what has none), in the file's length unit. */
function ifc(units, elements, { use = units.map((_, i) => i), cube = null } = {}) {
  const lines = [];
  let n = 10, g = 0;
  const add = (s) => { lines.push('#' + (++n) + '=' + s + ';'); return '#' + n; };
  const guid = () => "'" + String(++g).padStart(22, '0') + "'";
  const u = units.map(add);
  const ua = add('IFCUNITASSIGNMENT((' + use.map((i) => u[i]).join() + '))');
  add('IFCPROJECT(' + guid() + ",$,'P',$,$,$,$,$," + ua + ')');
  let place = '$', shape = '$';
  if (cube !== null) {
    const at = add('IFCAXIS2PLACEMENT3D(' + add('IFCCARTESIANPOINT((0.,0.,0.))') + ',$,$)');
    const block = add('IFCEXTRUDEDAREASOLID(' + add('IFCRECTANGLEPROFILEDEF(.AREA.,$,$,' + real(cube) + ',' + real(cube) + ')') + ',' + at + ',' + add('IFCDIRECTION((0.,0.,1.))') + ',' + real(cube) + ')');
    const body = add('IFCSHAPEREPRESENTATION(' + add("IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,$," + at + ',$)') + ",'Body','SweptSolid',(" + block + '))');
    place = add('IFCLOCALPLACEMENT($,' + at + ')');
    shape = add('IFCPRODUCTDEFINITIONSHAPE($,$,(' + body + '))');
  }
  for (const [cls, type, quantities] of elements) {
    const el = add(cls + '(' + guid() + ",$,'E',$,$," + place + ',' + shape + ',$,' + (type ? '.' + type + '.' : '$') + ')');
    const q = Object.entries(quantities).map(([k, v]) => add('IFCQUANTITY' + (k.endsWith('Area') ? 'AREA' : k.endsWith('Volume') ? 'VOLUME' : 'LENGTH') + "('" + k + "',$,$," + real(v) + ',$)'));
    const set = add('IFCELEMENTQUANTITY(' + guid() + ",$,'Qto_BaseQuantities',$,$,(" + q.join() + '))');
    add('IFCRELDEFINESBYPROPERTIES(' + guid() + ',$,$,$,(' + el + '),' + set + ')');
  }
  return new TextEncoder().encode("ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION((''),'2;1');\nFILE_NAME('a.ifc','',(''),(''),'','','');\nFILE_SCHEMA(('IFC4X3_ADD2'));\nENDSEC;\nDATA;\n" + lines.join('\n') + '\nENDSEC;\nEND-ISO-10303-21;\n');
}
const read = (bytes) => I43.read43(IfcFile.open(bytes));
/** The volumes left out, each with its label, name, count and total (what else leftOut() says is in test-takeoffcraft-ifc43-own-units.mjs). */
const otherVolumes = (r) => I43.leftOut?.(r).filter((x) => x.why === 'name' && x.unit === 'm³').map(({ label, name, count, of, value }) => ({ label, name, count, of, volume: value }));
/** The items a takeoff holds after the file is opened: { name: 'quantity unit' }. */
const opened = (t, bytes) => {
  importQuantities(t, readQuantities(I43.quantitiesFile(read(bytes), { project: 'road', app: 'IFC' })));
  return Object.fromEntries(t.state.items.map((i) => [i.name, i.qty + ' ' + i.unit]));
};

// a pavement of 10 m, 5 m² and 1 m³, stated in mm, mm² and mm³, then in cm, dm, km and plain meters: the same items each time
for (const [p, length, area, volume] of [['MILLI', 1e4, 5e6, 1e9], ['CENTI', 1e3, 5e4, 1e6], ['DECI', 100, 500, 1000], ['KILO', 0.01, 5e-6, 1e-9], ['', 10, 5, 1]]) {
  const items = opened(new Takeoff(), ifc(prefixed(p), [['IFCPAVEMENT', 'FLEXIBLE', { Length: length, GrossArea: area, GrossVolume: volume }]]));
  ok(items['Pavement (flexible): length'] === '10 m' && items['Pavement (flexible): area'] === '5 m²' && items['Pavement (flexible): volume'] === '1 m³', (p || 'no prefix') + ': 10 m, 5 m², 1 m³', items);
}

// every prefix IFC has, and model takeoff reads the same unit the same way
const POWER = { EXA: 18, PETA: 15, TERA: 12, GIGA: 9, MEGA: 6, KILO: 3, HECTO: 2, DECA: 1, DECI: -1, CENTI: -2, MILLI: -3, MICRO: -6, NANO: -9, PICO: -12, FEMTO: -15, ATTO: -18 };
for (const [p, n] of Object.entries(POWER)) {
  const bytes = ifc(prefixed(p), [['IFCWALL', '', { Length: 2, NetSideArea: 2, NetVolume: 2 }]], { cube: Number('1e' + Math.max(0, -n)) });   // a block of 1 m or more
  const { units } = read(bytes);
  ok(near(units.length, Number('1e' + n)) && near(units.area, Number('1e' + 2 * n)) && near(units.volume, Number('1e' + 3 * n)), p + ': the prefix, its square and its cube', units);
  const { q } = (await readModel(WebIFC, bytes)).elements[0];
  ok(near(q.length?.v, 2 * units.length) && near(q.side?.v, 2 * units.area) && near(q.volume?.v, 2 * units.volume), p + ': model takeoff agrees', { q, units });
}

// a unit defined through a prefixed one: a square inch is 645.16 mm², a cubic inch 16,387.064 mm³
{
  const inch = [...prefixed('MILLI'), 'IFCDIMENSIONALEXPONENTS(2,0,0,0,0,0,0)', 'IFCDIMENSIONALEXPONENTS(3,0,0,0,0,0,0)',
    'IFCMEASUREWITHUNIT(IFCAREAMEASURE(645.16),#12)', 'IFCMEASUREWITHUNIT(IFCVOLUMEMEASURE(16387.064),#13)',
    "IFCCONVERSIONBASEDUNIT(#14,.AREAUNIT.,'SQUARE INCH',#16)", "IFCCONVERSIONBASEDUNIT(#15,.VOLUMEUNIT.,'CUBIC INCH',#17)"];
  const items = opened(new Takeoff(), ifc(inch, [['IFCPAVEMENT', '', { GrossArea: 1000, GrossVolume: 1000 }]], { use: [0, 7, 8] }));
  ok(items['Pavement: area'] === '0.64516 m²' && items['Pavement: volume'] === '0.016387064 m³', '1,000 square inches and 1,000 cubic inches', items);
  const { q } = (await readModel(WebIFC, ifc(inch, [['IFCWALL', '', { NetSideArea: 1000, NetVolume: 1000 }]], { use: [0, 7, 8], cube: 1000 }))).elements[0];
  ok(near(q.side?.v, 0.64516) && near(q.volume?.v, 0.016387064), 'the same in model takeoff', q);
}

// the standard's own names: a curb states Volume; an earthworks cut two volumes, neither of them the volume to price for certain
{
  const bytes = ifc(METERS, [
    ['IFCKERB', '', { Length: 120, Volume: 4.5 }], ['IFCKERB', '', { Length: 80, Volume: 3 }],
    ['IFCCOURSE', '', { Volume: 9, GrossVolume: 10 }],
    ['IFCEARTHWORKSCUT', 'CUT', { UndisturbedVolume: 850, LooseVolume: 1020 }], ['IFCEARTHWORKSCUT', 'CUT', { UndisturbedVolume: 150 }], ['IFCEARTHWORKSCUT', 'CUT', { Length: 5 }],
    ['IFCEARTHWORKSFILL', '', { NetVolume: 40, CompactedVolume: 38 }],
  ]);
  const items = opened(new Takeoff(), bytes);
  ok(items['Kerb: volume'] === '7.5 m³' && items['Kerb: length'] === '200 m', 'a volume the file calls Volume is brought in', items);
  ok(items['Course: volume'] === '10 m³', 'GrossVolume still goes before Volume', items);
  ok(items['Earthworks Fill: volume'] === '40 m³' && !('Earthworks Cut (cut): volume' in items), 'no other name is taken for the volume', items);
  const left = otherVolumes(read(bytes));
  ok(JSON.stringify(left) === JSON.stringify([
    { label: 'Earthworks Cut (cut)', name: 'UndisturbedVolume', count: 2, of: 3, volume: 1000 },
    { label: 'Earthworks Cut (cut)', name: 'LooseVolume', count: 1, of: 3, volume: 1020 },
    { label: 'Earthworks Fill', name: 'CompactedVolume', count: 1, of: 1, volume: 38 },
  ]), 'the volumes left out, with their names and totals', left);
  const mm = otherVolumes(read(ifc(prefixed('MILLI'), [['IFCEARTHWORKSCUT', 'CUT', { UndisturbedVolume: 8.5e11 }]])));
  ok(mm?.length === 1 && mm[0].volume === 850, 'their totals are in m³ too', mm);
  const loose = { part: '', name: 'LooseVolume', kind: 'volume', value: 5 };
  const twice = otherVolumes({ elements: [{ cls: 'IfcEarthworksCut', predefined: null, quantities: {}, stated: [{ set: 1, ...loose }, { set: 2, ...loose }] }] });
  ok(twice?.length === 1 && twice[0].volume === 5 && twice[0].count === 1, 'a volume stated in two sets of one element counts once', twice);
  ok(otherVolumes(read(ifc(METERS, [['IFCPAVEMENT', '', { NetVolume: 1, GrossVolume: 2 }]])))?.length === 0, 'nothing to list when every volume has a name that is taken');
}

// a takeoff that already holds the wrong figures: opening the file again puts them right, and adds nothing
{
  const t = new Takeoff();
  importQuantities(t, readQuantities({ format: 'cadcraft-quantities', version: 1, app: 'IFC', project: 'road', items: [{ key: 'ifc43:pavement:volume', name: 'Pavement: volume', unit: 'm³', qty: 1000000 }] }));
  t.updateItem(t.state.items[0].id, { mat: 12500 });
  const items = opened(t, ifc(prefixed('MILLI'), [['IFCPAVEMENT', '', { GrossVolume: 1e9 }]]));
  ok(items['Pavement: volume'] === '1 m³' && t.state.items.length === 2 && t.state.items[0].mat === 12500, 'the item is corrected and keeps its rate', items);
}

// opening the file in the app: the items join the takeoff, then a dialog lists the volumes left out (the page is a stand-in here)
{
  class Node {
    constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; }
    addEventListener(type, f) { this.on[type] = f; }
    setAttribute(k, v) { this[k] = v; }
    append(...kids) { this.kids.push(...kids); }
    querySelector() { return null; }
    showModal() { this.open = true; }
    close() { this.open = false; this.on.close(); }
    remove() {}
    get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  }
  const find = (n, tag) => (n instanceof Node ? [...(n.tag === tag ? [n] : []), ...n.kids.flatMap((k) => find(k, tag))] : []);
  globalThis.document = { createElement: (tag) => new Node(tag) };
  globalThis.window = globalThis;
  const root = new Node('main'), model = new Takeoff(), said = [];
  let busy = null;
  const P = mountProject({ ST: {}, ui: {}, model, files: [], app: {}, view: {}, host: {}, root, status: (s) => said.push(s), busy: (s) => { busy = s; }, setActive() {} });
  const file = (name, units, elements) => ({ name, arrayBuffer: async () => ifc(units, elements).buffer });
  await P.importIfcFile(file('road.ifc', METERS, [['IFCPAVEMENT', '', { NetVolume: 1, GrossVolume: 2 }]]));
  ok(model.state.items.length === 2 && root.kids.length === 0, 'no dialog when nothing was left out', said);
  const opening = P.importIfcFile(file('cut.ifc', METERS, [['IFCEARTHWORKSCUT', 'CUT', { UndisturbedVolume: 850, LooseVolume: 1020 }], ['IFCEARTHWORKSCUT', 'CUT', { UndisturbedVolume: 150 }]]));
  for (let i = 0; i < 200 && !root.kids.length; i++) await new Promise((r) => setTimeout(r, 10));
  const dlg = root.kids[0];
  ok(dlg?.open && busy === null && model.state.items.some((i) => i.name === 'Earthworks Cut (cut): count' && i.qty === 2), 'the dialog opens once the items are in', said);
  ok(dlg?.textContent.includes('cut.ifc also states these quantities'), 'it names the file', dlg?.textContent);
  const lines = find(dlg, 'li').map((n) => n.textContent);
  ok(lines.join('; ') === 'Earthworks Cut (cut): UndisturbedVolume 1,000.00 m³ (elements: 2 of 2); Earthworks Cut (cut): LooseVolume 1,020.00 m³ (elements: 1 of 2)', 'it lists each volume with its total', lines);
  dlg?.close();
  await opening;
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
