#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * What an IFC file states with a unit of its own, and what it states that no item is made of. A quantity that names a unit is read in that unit,
 * in the IFC 4.3 import and in model takeoff; the project's unit counts only when it names none, and a unit that cannot be read is said, never
 * guessed. A cross-section is not added up as an area. Areas and volumes under other names, quantities of a part (IfcPhysicalComplexQuantity) and
 * a name stated twice with different amounts are listed after the file opens. The IFC texts are made here; every figure is worked out by hand.
 * Run: node bin/test-takeoffcraft-ifc43-own-units.mjs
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
const { groupRows, quantityItems } = await load('modeltakeoff/rows.js');
const { mountModelPanel } = await load('modeltakeoff/panel.js');
const { Takeoff } = await load('model.js');
const { readQuantities, importQuantities } = await load('fixedqty.js');
const { mountProject } = await load('project-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const near = (a, b) => typeof a === 'number' && Math.abs(a - b) <= 1e-9 * Math.abs(b);
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);

/** Units a quantity can name, as [line, line …]: a later line uses an earlier one as %1, %2 …; the last one is the unit. */
const SI = (type, name, prefix) => ['IFCSIUNIT(*,.' + type + '.,' + (prefix ? '.' + prefix + '.' : '$') + ',.' + name + '.)'];
const by = (type, name, value, base) => [...base, 'IFCMEASUREWITHUNIT(IFCRATIOMEASURE(' + value + '),%' + base.length + ')', 'IFCDIMENSIONALEXPONENTS(0,0,0,0,0,0,0)',
  'IFCCONVERSIONBASEDUNIT(%' + (base.length + 2) + ',.' + type + ".,'" + name + "',%" + (base.length + 1) + ')'];
const M = SI('LENGTHUNIT', 'METRE'), M2 = SI('AREAUNIT', 'SQUARE_METRE'), M3 = SI('VOLUMEUNIT', 'CUBIC_METRE');
const MM = SI('LENGTHUNIT', 'METRE', 'MILLI'), MM2 = SI('AREAUNIT', 'SQUARE_METRE', 'MILLI'), MM3 = SI('VOLUMEUNIT', 'CUBIC_METRE', 'MILLI');
const FT = by('LENGTHUNIT', 'FOOT', '0.3048', M), SF = by('AREAUNIT', 'SQUARE FOOT', '0.09290304', M2), CF = by('VOLUMEUNIT', 'CUBIC FOOT', '0.028316846592', M3), IN2 = by('AREAUNIT', 'SQUARE INCH', '645.16', MM2);
const UNREADABLE = {
  'a unit that only has a name': ['IFCDIMENSIONALEXPONENTS(2,0,0,0,0,0,0)', "IFCCONTEXTDEPENDENTUNIT(%1,.AREAUNIT.,'SQUARE INCH')"],
  'a unit of length on an area': MM,
  'a square foot worked out from a length': by('AREAUNIT', 'SQUARE FOOT', '0.09290304', M),
  'a square foot without its factor': ['IFCDIMENSIONALEXPONENTS(2,0,0,0,0,0,0)', "IFCCONVERSIONBASEDUNIT(%1,.AREAUNIT.,'SQUARE FOOT',$)"],
  'a square foot with the factor 0': by('AREAUNIT', 'SQUARE FOOT', '0.', M2),
  'a unit that is not in the file': ['#99999'],
  "the project's own unit of length on an area": ['#11'],   // the first line ifc() writes
};
const real = (v) => { const [m, e] = v.toExponential().split('e'); return (m.includes('.') ? m : m + '.') + 'E' + e.replace('+', ''); };
/** Makes an IFC4X3 file. `units` = the project's [length, area, volume]. elements = [[class, predefined type, set, set …]]; a set = { quantity: amount |
 *  [amount, unit] | { quantity … } (a part of the element by that name) }, …Area an area, …Volume a volume, …Weight a weight, anything else a length; "Name#2" is called
 *  Name too. `cube` = the side of a block every element gets as its shape, in the project's length unit. */
function ifc(units, elements, { cube = null, sets = (i) => 'Set ' + (i + 1) } = {}) {
  const lines = [];
  let n = 10, g = 0;
  const add = (s) => { lines.push('#' + (++n) + '=' + s + ';'); return '#' + n; };
  const guid = () => "'" + String(++g).padStart(22, '0') + "'";
  const unit = (list) => { const at = []; for (const s of list) at.push(s.startsWith('#') ? s : add(s.replace(/%(\d)/g, (_, i) => at[i - 1]))); return at.at(-1); };
  const ua = add('IFCUNITASSIGNMENT((' + units.map(unit).join() + '))');
  add('IFCPROJECT(' + guid() + ",$,'P',$,$,$,$,$," + ua + ')');
  let place = '$', shape = '$';
  if (cube !== null) {
    const at = add('IFCAXIS2PLACEMENT3D(' + add('IFCCARTESIANPOINT((0.,0.,0.))') + ',$,$)');
    const block = add('IFCEXTRUDEDAREASOLID(' + add('IFCRECTANGLEPROFILEDEF(.AREA.,$,$,' + real(cube) + ',' + real(cube) + ')') + ',' + at + ',' + add('IFCDIRECTION((0.,0.,1.))') + ',' + real(cube) + ')');
    place = add('IFCLOCALPLACEMENT($,' + at + ')');
    shape = add('IFCPRODUCTDEFINITIONSHAPE($,$,(' + add('IFCSHAPEREPRESENTATION(' + add("IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,$," + at + ',$)') + ",'Body','SweptSolid',(" + block + '))') + '))');
  }
  const quantities = (set) => Object.entries(set).map(([key, v]) => {
    const name = key.split('#')[0];
    if (typeof v === 'object' && !Array.isArray(v)) return add("IFCPHYSICALCOMPLEXQUANTITY('" + name + "',$,(" + quantities(v).join() + "),'layer',$,$)");
    const [amount, own] = [v].flat(1).length === 2 ? v : [v, null];
    return add('IFCQUANTITY' + (name.endsWith('Area') ? 'AREA' : name.endsWith('Volume') ? 'VOLUME' : name.endsWith('Weight') ? 'WEIGHT' : 'LENGTH') + "('" + name + "',$," + (own ? unit(own) : '$') + ',' + real(amount) + ',$)');
  });
  for (const [cls, type, ...list] of elements) {
    const el = add(cls + '(' + guid() + ",$,'E',$,$," + place + ',' + shape + ',$,' + (type ? '.' + type + '.' : '$') + ')');
    list.forEach((s, i) => add('IFCRELDEFINESBYPROPERTIES(' + guid() + ',$,$,$,(' + el + '),' + add('IFCELEMENTQUANTITY(' + guid() + ",$,'" + sets(i) + "',$,$,(" + quantities(s).join() + '))') + ')'));
  }
  return new TextEncoder().encode("ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION((''),'2;1');\nFILE_NAME('a.ifc','',(''),(''),'','','');\nFILE_SCHEMA(('IFC4X3_ADD2'));\nENDSEC;\nDATA;\n" + lines.join('\n') + '\nENDSEC;\nEND-ISO-10303-21;\n');
}
const read = (bytes) => I43.read43(IfcFile.open(bytes));
/** The items a takeoff holds after the file is opened, without the counts: { name: 'quantity unit' }. */
const items = (bytes) => {
  const t = new Takeoff();
  importQuantities(t, readQuantities(I43.quantitiesFile(read(bytes), { project: 'road', app: 'IFC' })));
  return Object.fromEntries(t.state.items.filter((i) => i.unit !== 'EA').map((i) => [i.name, i.qty + ' ' + i.unit]));
};
/** What is listed as left out, short: 'why | element | part | name | amount unit | count of'. */
const left = (bytes) => (I43.leftOut?.(read(bytes)) || []).map((x) => [x.why, x.label, x.part, x.name, x.value === null ? '' : x.value + ('other' in x ? (x.why === 'twice' ? ' not ' : ' and ') + x.other : '') + ' ' + x.unit, x.count + ' of ' + x.of].join(' | '));
const METRIC = [M, M2, M3], MILLI = [MM, MM2, MM3];

// ---- a quantity's own unit, in the IFC 4.3 import
same(items(ifc(MILLI, [['IFCPAVEMENT', '', { Length: 10000, GrossArea: [5, M2], GrossVolume: [1, M3] }]])),
  { 'Pavement: length': '10 m', 'Pavement: area': '5 m²', 'Pavement: volume': '1 m³' }, '5 that says m² in a project in mm² is 5 m²');
same(items(ifc(METRIC, [['IFCPAVEMENT', '', { Length: [10000, MM], GrossArea: [5e6, MM2], GrossVolume: [1e9, MM3] }]])),
  { 'Pavement: length': '10 m', 'Pavement: area': '5 m²', 'Pavement: volume': '1 m³' }, 'mm, mm² and mm³ in a project in meters');
// 100 ft = 30.48 m; 1,000 SF = 92.90304 m²; 27 cubic feet = 0.9144³ = 0.764554857984 m³; 1,000 square inches, each 645.16 mm², = 0.64516 m²
same(items(ifc(MILLI, [['IFCPAVEMENT', '', { Length: [100, FT], GrossArea: [1000, SF], GrossVolume: [27, CF] }], ['IFCCOURSE', '', { GrossArea: [1000, IN2] }]])),
  { 'Course: area': '0.64516 m²', 'Pavement: length': '30.48 m', 'Pavement: area': '92.90304 m²', 'Pavement: volume': '0.764554857984 m³' }, 'feet, square feet, cubic feet and square inches in a project in mm');
same(items(ifc(METRIC, [['IFCPAVEMENT', '', { GrossArea: [2e6, MM2] }], ['IFCPAVEMENT', '', { GrossArea: 3 }]])), { 'Pavement: area': '5 m²' }, 'an element with its own unit adds to one without');
same(left(ifc(MILLI, [['IFCPAVEMENT', '', { Length: [10, M], GrossArea: [5, M2] }]])), [], 'nothing is listed for a unit that can be read');
ok(near(read(ifc(METRIC, [['IFCPAVEMENT', '', { NetArea: [5e6, MM2] }]])).elements[0].quantities['Set 1.NetArea'].value, 5), 'the element itself holds m²');
{
  const KG = SI('MASSUNIT', 'GRAM', 'KILO'), { quantities: q } = read(ifc(METRIC, [['IFCPAVEMENT', '', { NetWeight: [2000, SI('MASSUNIT', 'GRAM')], GrossWeight: [10, by('MASSUNIT', 'POUND', '0.45359237', KG)], Weight: 3 }]])).elements[0];
  ok(near(q['Set 1.NetWeight']?.value, 2) && near(q['Set 1.GrossWeight']?.value, 4.5359237) && q['Set 1.Weight']?.value === 3, 'grams and pounds as kg', q);
}

// ---- a unit that cannot be read: no amount is made up, and it is said
for (const [what, unit] of Object.entries(UNREADABLE)) {
  const bytes = ifc(METRIC, [['IFCPAVEMENT', '', { Length: 10, NetArea: [5, unit] }]]);
  same(items(bytes), { 'Pavement: length': '10 m' }, what + ': no area is made up');
  same(left(bytes), ['unit | Pavement |  | NetArea |  | 1 of 1'], what + ': it is listed');
}
{
  const unit = UNREADABLE['a unit that only has a name'];
  const bytes = ifc(METRIC, [['IFCPAVEMENT', '', { NetArea: [5, unit], GrossArea: 6 }], ['IFCPAVEMENT', '', { NetArea: [7, unit] }], ['IFCPAVEMENT', '', { NetArea: 4 }], ['IFCPAVEMENT', '', { Length: 3 }]]);
  same(items(bytes), { 'Pavement: length': '3 m', 'Pavement: area': '10 m²' }, 'another area of the element that can be read still counts');
  same(left(bytes), ['unit | Pavement |  | NetArea |  | 2 of 4'], 'the elements with such a unit are counted');
  ok(!read(bytes).problems.some((p) => p.code === 'ifc43.noquantities'), 'and they are not elements without a quantity set', read(bytes).problems);
  const note = I43.quantitiesFile(read(bytes)).items.find((i) => i.key.endsWith(':area')).note;
  ok(note === '1 of 4 element(s) state no area and add nothing. 1 of 4 state it in a unit that cannot be read and add nothing.', 'the note does not call it an element without an area', note);
}

{
  // a project whose square foot is worked out from the meter (#15 in this file), and a quantity that names that same line: read as the project's unit is
  const odd = ifc([M, by('AREAUNIT', 'SQUARE FOOT', '0.09290304', M), M3], [['IFCPAVEMENT', '', { NetArea: [1000, ['#15']] }], ['IFCPAVEMENT', '', { NetArea: 1000 }]]);
  same(items(odd), { 'Pavement: area': '185.80608 m²' }, "a quantity that names the project's own unit is read like one that names none");
  same(left(odd), [], 'and nothing is said about it');
}

// ---- the same in model takeoff: a block of 1 m, whose own faces and volume are 1 m² and 1 m³
const wall = async (units, set, cube) => {
  const model = await readModel(WebIFC, ifc(units, [['IFCWALL', '', set]], { cube }));
  const t = (k, v) => I18N.t(k, v);
  return { q: model.elements[0].q, note: (kind) => quantityItems(groupRows(model), { t, units: 'metric' }).find((i) => i.key.endsWith(':' + kind))?.note || '' };
};
{
  const { q, note } = await wall(MILLI, { Length: [2, M], Height: [3, M], NetSideArea: [5, M2], NetVolume: [0.5, M3] }, 1000);
  ok(near(q.length?.v, 2) && near(q.height?.v, 3) && near(q.side?.v, 5) && near(q.volume?.v, 0.5), 'model takeoff: meters in a project in mm', q);
  ok(note('side') === 'From all 1 elements. Stated by the model.', 'model takeoff: its note says no more than before', note('side'));
  const ft = await wall(METRIC, { Length: [100, FT], NetSideArea: [1000, SF], NetVolume: [27, CF] }, 1);
  ok(near(ft.q.length?.v, 30.48) && near(ft.q.side?.v, 92.90304) && near(ft.q.volume?.v, 0.764554857984), 'model takeoff: feet in a project in meters', ft.q);
}
for (const [what, unit] of Object.entries(UNREADABLE)) {
  const { q, note } = await wall(METRIC, { NetSideArea: [5, unit], NetVolume: 0.5 }, 1);
  ok(q.side?.from === 'shape' && near(q.side.v, 1) && near(q.volume?.v, 0.5), 'model takeoff, ' + what + ': the shape is measured', q);
  ok(note('side').includes('1 state it in a unit that cannot be read') && !note('volume').includes('cannot be read'), 'model takeoff, ' + what + ': the note says so', note('side'));
}
{
  const { q, note } = await wall(METRIC, { NetSideArea: [5, UNREADABLE['a unit that only has a name']], GrossSideArea: 6 }, 1);
  ok(q.side?.from === 'file' && near(q.side.v, 6) && note('side').includes('cannot be read'), 'model takeoff: another area that can be read counts, and the note says what was not used', { q, note: note('side') });
  const door = async (w, h) => (await readModel(WebIFC, ifc(MILLI, [['IFCDOOR', '', { Width: w, Height: h }]], { cube: 1000 }))).elements[0].size;
  const size = await door([0.9, M], [2.1, M]);
  ok(near(size?.w, 0.9) && near(size?.h, 2.1), "model takeoff: a door's width and height too", size);
  ok(await door([0.9, M2], [2.1, M]) === null, 'model takeoff: no size from a width in a unit that cannot be read');
}

// ---- a cross-section is not an area to add up. The standard's set for piles states CrossSectionArea and OuterSurfaceArea
{
  const bytes = ifc(METRIC, [...Array(6).fill(['IFCKERB', '', { Length: 2, CrossSectionArea: 0.05 }]), ['IFCPILE', '', { Length: 10, CrossSectionArea: 0.1, OuterSurfaceArea: 12 }], ['IFCPILE', '', { GrossSurfaceArea: 12.2, CrossSectionArea: 0.1 }]]);
  same(items(bytes), { 'Pile: length': '10 m', 'Pile: area': '12.2 m²', 'Kerb: length': '12 m' }, 'six curbs of 0.05 m² section have no area');
  same(left(bytes), ['section | Kerb |  | CrossSectionArea |  | 6 of 6', 'section | Pile |  | CrossSectionArea |  | 2 of 2', 'name | Pile |  | OuterSurfaceArea | 12 m² | 1 of 2'], 'the section is listed without a total, the surface with one');
}

// ---- areas under other names
same(left(ifc(MILLI, [['IFCREINFORCEDSOIL', '', { Area: 30e6, Volume: 9e9, Width: 3000 }], ['IFCREINFORCEDSOIL', '', { Area: [10, M2], NetArea: 5e6 }], ['IFCREINFORCEDSOIL', '', { Area: 0 }]])),
  ['name | Reinforced Soil |  | Area | 40 m² | 2 of 3'], 'an area under a name that is not taken is listed in m²');

{
  const bytes = ifc(METRIC, [['IFCPAVEMENT', '', { 'Base.NetVolume': 8 }]]);
  same([items(bytes), left(bytes)], [{}, ['name | Pavement |  | Base.NetVolume | 8 m³ | 1 of 1']], 'a name that only ends like one that is taken is listed, and is in no item');
}

// ---- quantities of a part of the element
{
  const bytes = ifc(METRIC, [
    ['IFCPAVEMENT', '', { GrossVolume: 10, Asphalt: { Length: 20, Width: 5, GrossArea: 100, NetVolume: 3 }, 'Asphalt#2': { NetVolume: 1 }, Gravel: { NetVolume: 6, Sand: { NetVolume: [2e9, MM3], CrossSectionArea: 0.3 } } }],
    ['IFCPAVEMENT', '', { Asphalt: { NetVolume: 5, NetArea: [1, UNREADABLE['a unit that only has a name']] } }],
  ]);
  same(items(bytes), { 'Pavement: volume': '10 m³' }, 'the quantities of a part do not become an item');
  same(left(bytes), ['name | Pavement | Asphalt | Length | 20 m | 1 of 2', 'name | Pavement | Asphalt | GrossArea | 100 m² | 1 of 2', 'name | Pavement | Asphalt | NetVolume | 9 m³ | 2 of 2',
    'name | Pavement | Gravel | NetVolume | 6 m³ | 1 of 2', 'name | Pavement | Gravel, Sand | NetVolume | 2 m³ | 1 of 2', 'section | Pavement | Gravel, Sand | CrossSectionArea |  | 1 of 2', 'unit | Pavement | Asphalt | NetArea |  | 1 of 2'], 'they are listed, two layers of one name added up');
  const loop = new TextDecoder().decode(ifc(METRIC, [['IFCPAVEMENT', '', { Asphalt: { NetVolume: 3 } }]])).replace(/#(\d+)=(IFCPHYSICALCOMPLEXQUANTITY\('Asphalt',\$,\(#\d+)/, '#$1=$2,#$1');
  same(left(new TextEncoder().encode(loop)), ['name | Pavement | Asphalt | NetVolume | 3 m³ | 1 of 1'], 'a part that contains itself does not hang the reader');
}

// ---- one name, two sets
{
  const two = (a, b, opts) => ifc(METRIC, [['IFCPAVEMENT', '', a, b], ['IFCPAVEMENT', '', { GrossArea: 1 }]], opts);
  for (const [what, opts] of [['two sets', {}], ['two sets of one name', { sets: () => 'Qto' }]]) {
    same(items(two({ GrossArea: 5 }, { GrossArea: 7 }, opts)), { 'Pavement: area': '6 m²' }, what + ': the first amount counts');
    same(left(two({ GrossArea: 5 }, { GrossArea: 7 }, opts)), ['twice | Pavement |  | GrossArea | 5 not 7 m² | 1 of 2'], what + ': the other amount is said');
  }
  same(left(two({ GrossArea: 0 }, { GrossArea: 7 })), ['twice | Pavement |  | GrossArea | 0 not 7 m² | 1 of 2'], 'a 0 that counts before a 7');
  same(left(two({ GrossArea: 5 }, { GrossArea: [5e6, MM2] })), [], 'the same area in two units is the same');
  same(left(two({ GrossArea: 5.23 }, { GrossArea: 5.2345 })), [], 'so is the same area, rounded');
  same(left(two({ NetArea: 4, GrossArea: 5 }, { GrossArea: 7 })), [], 'a name that is not used is not a question');
  same(left(two({ LooseVolume: 5 }, { LooseVolume: 7 })), ['differ | Pavement |  | LooseVolume | 5 and 7 m³ | 1 of 2', 'name | Pavement |  | LooseVolume | 5 m³ | 1 of 2'], 'a volume that is only listed: neither amount is called the one that is used');
  same(left(two({ Sand: { NetVolume: 2 } }, { Sand: { NetVolume: 2 } })), ['name | Pavement | Sand | NetVolume | 2 m³ | 1 of 2'], 'a part stated in two sets is listed once');
}

// ---- opening the file in the app: the dialog, and the model takeoff panel (the page is a stand-in here)
{
  class Node {
    constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; }
    addEventListener(type, f) { this.on[type] = f; }
    setAttribute(k, v) { this[k] = v; }
    append(...kids) { this.kids.push(...kids); }
    querySelector() { return null; }
    showModal() { this.open = true; }
    close() { this.open = false; this.on.close(); }
    remove() { root.kids = root.kids.filter((k) => k !== this); }
    replaceChildren(...kids) { this.kids = kids; }
    get nodeType() { return 1; }
    get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  }
  const find = (n, tag) => (n instanceof Node ? [...(n.tag === tag ? [n] : []), ...n.kids.flatMap((k) => find(k, tag))] : []);
  const root = new Node('main'), model = new Takeoff();
  globalThis.document = { createElement: (tag) => new Node(tag), createTextNode: String, getElementById: () => true };
  globalThis.window = globalThis;
  const P = mountProject({ ST: {}, ui: {}, model, files: [], app: {}, view: {}, host: {}, root, status() {}, busy() {}, setActive() {} });
  /** Opens a file; → { text, lines } of the dialog, closed again, or null when there was none. */
  const open = async (name, units, elements) => {
    let done = false;
    const opening = P.importIfcFile({ name, arrayBuffer: async () => ifc(units, elements).buffer }).then(() => { done = true; });
    while (!done && !root.kids.length) await new Promise((r) => setTimeout(r, 5));
    const dlg = root.kids[0], said = dlg ? { text: dlg.textContent, lines: find(dlg, 'li').map((n) => n.textContent) } : null;
    dlg?.close();
    await opening;
    return said;
  };
  const unit = UNREADABLE['a unit that only has a name'];
  const said = await open('road.ifc', METRIC, [
    ['IFCKERB', '', { CrossSectionArea: 0.05 }], ['IFCKERB', '', { CrossSectionArea: 0.05 }],
    ['IFCPAVEMENT', 'FLEXIBLE', { GrossArea: 1200, Area: 0.004, Asphalt: { NetVolume: 60 } }, { GrossArea: 1250 }], ['IFCPAVEMENT', 'FLEXIBLE', { NetVolume: [5, unit], LooseVolume: 5 }, { LooseVolume: 7 }],
  ]);
  same(said?.lines, ['Kerb: CrossSectionArea is the size of a section, so it is not added up (elements: 2 of 2)',
    'Pavement (flexible): GrossArea is stated more than once with different amounts: the first, 1,200.00 m², is used, not 1,250.00 m² (elements: 1 of 2)',
    'Pavement (flexible): Area 0.004 m² (elements: 1 of 2)', 'Pavement (flexible): NetVolume of Asphalt 60.00 m³ (elements: 1 of 2)',
    'Pavement (flexible): NetVolume has a unit that cannot be read, so its amount is not known (elements: 1 of 2)',
    'Pavement (flexible): LooseVolume is stated more than once with different amounts: 5.00 m³ and 7.00 m³ (elements: 1 of 2)',
    'Pavement (flexible): LooseVolume 5.00 m³ (elements: 1 of 2)'], 'the dialog says what was left out and why');
  ok(said?.text.includes('road.ifc') && said.text.includes('already be in the total'), 'it names the file, and warns that a part may already be counted', said?.text);
  ok(await open('plain.ifc', METRIC, [['IFCPAVEMENT', '', { NetArea: 1, NetVolume: 1 }]]) === null, 'no dialog when there is nothing to say');

  // a takeoff made before: an area that was only the sum of sections stays where it is, and is named
  importQuantities(model, readQuantities({ format: 'cadcraft-quantities', version: 1, app: 'IFC', project: 'curbs', items: [{ key: 'ifc43:kerb:area', name: 'Kerb: area', unit: 'm²', qty: 0.3 }] }));
  const before = model.state.items.find((i) => i.name === 'Kerb: area');
  const again = await open('curbs.ifc', METRIC, [['IFCKERB', '', { Length: 2, CrossSectionArea: 0.05 }]]);
  ok(before && model.state.items.find((i) => i.name === 'Kerb: area')?.qty === 0.3, 'an item that is priced is not taken away');
  ok(again?.lines.includes('Kerb: area') && again.text.includes('no quantity for them now'), 'the dialog names the item that the file no longer fills', again);
  ok((await open('curbs.ifc', METRIC, [['IFCKERB', '', { Length: 2 }]]))?.lines.join() === 'Kerb: area', 'also when nothing else was left out');

  const cells = async (...walls) => {
    const at = new Node('div');
    mountModelPanel(at, { t: (k, v) => I18N.t(k, v), model: await readModel(WebIFC, ifc(METRIC, walls.map((w) => ['IFCWALL', '', w]), { cube: 1 })), fileName: 'a.ifc', units: 'metric', view3d: false, existing: () => [] });
    return find(at, 'td').filter((td) => td['data-mt-kind'] === 'side').map((td) => [td.textContent, ...find(td, 'span').map((s) => s.title)].join(': '));
  };
  same(await cells({ NetSideArea: [5, unit] }, { NetSideArea: 2 }), ['3 m² *: 1 state it in a unit that cannot be read, so that amount was not used.'], 'the panel marks the number and says why');
  same(await cells({ NetSideArea: 5 }, { NetSideArea: 2 }), ['7 m²'], 'and marks nothing when every unit can be read');
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
