#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Model takeoff on a slope: the NetArea and GrossArea a file states for a roof, a slab or a ramp are measured along its slope, so they are its
 * surface, and its plan area is what it covers seen from above. The IFC texts are made here; every expected figure is worked out by hand.
 * Run: node bin/test-takeoffcraft-model-slopes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const WebIFC = await load('ifc/api.js');
const { readModel } = await load('modeltakeoff/read.js');
const { groupRows, quantityItems, quantitiesFile, compare, rowsCsv } = await load('modeltakeoff/rows.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const near = (a, b, tol = 1e-6) => typeof a === 'number' && Math.abs(a - b) <= tol * Math.abs(b);

const real = (v) => { const [m, e] = v.toExponential().split('e'); return (m.includes('.') ? m : m + '.') + 'E' + e.replace('+', ''); };
/** An IFC4 file in meters. elements = [{ cls, type, name, sections, q: { quantity name: value, or [value, its own area unit] }, layers: [[material, thickness]] }]: each section is
 *  the outline [[x, height] …] of one solid 10 m deep ({ arcs: … }: two arcs of three points, joined by lines); a name ending in Area is an area, in Volume a volume, else a length. */
function ifc(elements) {
  const lines = [];
  let n = 10, g = 0;
  const add = (s) => { lines.push('#' + (++n) + '=' + s + ';'); return '#' + n; };
  const guid = () => "'" + String(++g).padStart(22, '0') + "'";
  const si = (type, name) => add('IFCSIUNIT(*,.' + type + '.,$,.' + name + '.)');
  const units = add('IFCUNITASSIGNMENT((' + [si('LENGTHUNIT', 'METRE'), si('AREAUNIT', 'SQUARE_METRE'), si('VOLUMEUNIT', 'CUBIC_METRE')].join() + '))');
  add('IFCPROJECT(' + guid() + ",$,'P',$,$,$,$,$," + units + ')');
  const zero = add('IFCCARTESIANPOINT((0.,0.,0.))');
  const upright = add('IFCAXIS2PLACEMENT3D(' + zero + ',' + add('IFCDIRECTION((0.,-1.,0.))') + ',' + add('IFCDIRECTION((1.,0.,0.))') + ')');   // the outline stands up: its y is height
  const world = add('IFCAXIS2PLACEMENT3D(' + zero + ',$,$)');
  const along = add('IFCDIRECTION((0.,0.,1.))'), context = add("IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,$," + world + ',$)');
  const place = add('IFCLOCALPLACEMENT($,' + world + ')');
  const ownUnit = { cm2: () => add('IFCSIUNIT(*,.AREAUNIT.,.CENTI.,.SQUARE_METRE.)'), square: () => add('IFCCONTEXTDEPENDENTUNIT(' + add('IFCDIMENSIONALEXPONENTS(2,0,0,0,0,0,0)') + ",.AREAUNIT.,'SQUARE')") };
  for (const e of elements) {
    const solids = e.sections.map((s) => {
      const outline = s.arcs
        ? add('IFCINDEXEDPOLYCURVE(' + add('IFCCARTESIANPOINTLIST2D((' + s.arcs.map((p) => '(' + p.map(real).join() + ')').join() + '))') + ',(IFCARCINDEX((1,2,3)),IFCLINEINDEX((3,4)),IFCARCINDEX((4,5,6)),IFCLINEINDEX((6,1))),.F.)')
        : add('IFCPOLYLINE((' + [...s, s[0]].map(([x, y]) => add('IFCCARTESIANPOINT((' + real(x) + ',' + real(y) + '))')).join() + '))');
      return add('IFCEXTRUDEDAREASOLID(' + add('IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,' + outline + ')') + ',' + upright + ',' + along + ',10.)');
    });
    const shape = add('IFCPRODUCTDEFINITIONSHAPE($,$,(' + add('IFCSHAPEREPRESENTATION(' + context + ",'Body','SweptSolid',(" + solids.join() + '))') + '))');
    const el = add(e.cls + '(' + guid() + ",$,'E',$,'" + (e.name || 'A') + "'," + place + ',' + shape + ',$,' + (e.type ? '.' + e.type + '.' : '$') + ')');
    const q = Object.entries(e.q || {}).map(([k, x]) => [k, ...[x].flat()]).map(([k, v, own]) => add('IFCQUANTITY' + (k.endsWith('Area') ? 'AREA' : k.endsWith('Volume') ? 'VOLUME' : 'LENGTH') + "('" + k + "',$," + (own ? ownUnit[own]() : '$') + ',' + real(v) + ',$)'));
    if (q.length) add('IFCRELDEFINESBYPROPERTIES(' + guid() + ',$,$,$,(' + el + '),' + add('IFCELEMENTQUANTITY(' + guid() + ",$,'BaseQuantities',$,$,(" + q.join() + '))') + ')');
    if (e.layers) {
      const set = add('IFCMATERIALLAYERSET((' + e.layers.map(([m, t]) => add('IFCMATERIALLAYER(' + add("IFCMATERIAL('" + m + "',$,$)") + ',' + real(t) + ',$,$,$,$,$)')).join() + '),$,$)');
      add('IFCRELASSOCIATESMATERIAL(' + guid() + ',$,$,$,(' + el + '),' + set + ')');
    }
  }
  return new TextEncoder().encode("ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION((''),'2;1');\nFILE_NAME('a.ifc','',(''),(''),'','','');\nFILE_SCHEMA(('IFC4'));\nENDSEC;\nDATA;\n" + lines.join('\n') + '\nENDSEC;\nEND-ISO-10303-21;\n');
}
const model = (elements) => readModel(WebIFC, ifc(elements));
const items = (m, by) => Object.fromEntries(quantityItems(groupRows(m, { by }), { t: I18N.t, units: 'metric' }).map((i) => [i.name, i]));
/** The outline of a plate over x = from … to, rising `rise` a meter, cut plumb at both ends, `up` high measured plumb, on `base`. */
const plate = (rise, { from = 0, to = 10, up = 0.2, base = 0 } = {}) => [[from, base], [to, base + rise * (to - from)], [to, base + rise * (to - from) + up], [from, base + up]];
const TAN30 = 1 / Math.sqrt(3), SURFACE = 200 / Math.sqrt(3);          // 10 m by 10 m in plan at 30 degrees: 100 / cos 30 = 115.4701 m²
const FROM_FILE = 'Stated by the model.', FROM_SHAPE = 'Measured from the shape.';

// a pitched roof that states its surface and its projected area
{
  const i = items(await model([{ cls: 'IFCROOF', sections: [plate(TAN30)], q: { NetArea: SURFACE, GrossArea: SURFACE, ProjectedArea: 100 } }]));
  ok(i['Roofs: A: plan area'].qty === 100 && i['Roofs: A: plan area'].note.includes(FROM_FILE), 'the plan area is the stated ProjectedArea', i['Roofs: A: plan area']);
  ok(i['Roofs: A: roof surface'].qty === 115.47 && i['Roofs: A: roof surface'].note.includes(FROM_FILE), 'the roof surface is the stated NetArea', i['Roofs: A: roof surface']);
  const sf = Object.fromEntries(quantityItems(groupRows(await model([{ cls: 'IFCROOF', sections: [plate(TAN30)], q: { GrossArea: SURFACE, ProjectedArea: 100 } }])), { t: I18N.t, units: 'imperial' }).map((x) => [x.name, x.qty]));
  ok(sf['Roofs: A: plan area'] === 1076.39 && sf['Roofs: A: roof surface'] === 1242.91, 'in square feet, from GrossArea', sf);
}

// the same roof without a projected area: the stated surface laid flat by the pitch of the shape
{
  const m = await model([{ cls: 'IFCROOF', sections: [plate(TAN30)], q: { NetArea: SURFACE } }]);
  const i = items(m);
  ok(i['Roofs: A: plan area'].qty === 100 && !i['Roofs: A: plan area'].note.includes(FROM_FILE), 'the plan area comes from the pitch', i['Roofs: A: plan area']);
  ok(i['Roofs: A: roof surface'].qty === 115.47, 'and the surface from the file', i['Roofs: A: roof surface']);
  ok(m.elements[0].q.plan.from === 'shape' && m.elements[0].q.slope.from === 'file', 'each number says where it came from', m.elements[0].q);
  const zero = (await model([{ cls: 'IFCROOF', sections: [plate(TAN30)], q: { NetArea: SURFACE, ProjectedArea: 0 } }])).elements[0].q;
  ok(near(zero.plan.v, 100) && zero.plan.pitch, 'a ProjectedArea of 0 (not worked out by the program that wrote the file) is no plan area', zero.plan);
}

// areas that name a unit of their own: 1 m² is 10,000 cm²; a "square" that is only a name cannot be read and is never used
{
  const UNREAD = '1 state it in a unit that cannot be read', roof = async (q) => { const i = items(await model([{ cls: 'IFCROOF', sections: [plate(TAN30)], q }])); return [i['Roofs: A: plan area'], i['Roofs: A: roof surface']]; };
  const [p, s] = await roof({ NetArea: [SURFACE * 1e4, 'cm2'], ProjectedArea: [1e6, 'cm2'] });
  ok(p.qty === 100 && s.qty === 115.47 && p.note.includes(FROM_FILE) && s.note.includes(FROM_FILE), 'both in square centimeters', [p, s]);
  const [p1, s1] = await roof({ NetArea: [11, 'square'] });
  ok(p1.qty === 100 && s1.qty === 115.47 && [p1, s1].every((x) => x.note.includes(FROM_SHAPE) && x.note.includes(UNREAD)), 'a surface in an unknown unit: both from the shape, and both say so', [p1, s1]);
  const [p2, s2] = await roof({ NetArea: SURFACE, ProjectedArea: [10, 'square'] });
  ok(p2.qty === 100 && p2.note.includes(UNREAD) && s2.qty === 115.47 && s2.note.includes(FROM_FILE) && !s2.note.includes(UNREAD), 'a projected area in an unknown unit: worked out from the pitch, and only that one says so', [p2, s2]);
}

// what the shape alone does not get right: two layers drawn as two solids, a surface with a tenth out for skylights the shape does not show
{
  const two = (await model([{ cls: 'IFCROOF', sections: [plate(TAN30), plate(TAN30, { base: 0.2 })], q: { NetArea: SURFACE } }])).elements[0].q;
  ok(near(two.plan.v, 100) && near(two.slope.v, SURFACE), 'a roof drawn in two layers is counted once', two);
  const net = (await model([{ cls: 'IFCROOF', sections: [plate(TAN30)], q: { NetArea: SURFACE * 0.9 } }])).elements[0].q;
  ok(near(net.plan.v, 90) && near(net.slope.v, SURFACE * 0.9), 'openings stay out of both', net);
}

// steeper than 60 degrees: 10 m in plan rising 30 m has a face of √(100 + 900) = 31.6228 m; a mansard of 1 m rising 3 m and 9 m rising 3 m
{
  const steep = (await model([{ cls: 'IFCROOF', sections: [plate(3)], q: { NetArea: 316.227766 } }])).elements[0].q;
  ok(near(steep.plan.v, 100) && near(steep.slope.v, 316.227766), 'a steep roof', steep);
  const face = 10 * (Math.sqrt(10) + Math.sqrt(90));
  const mansard = (await model([{ cls: 'IFCROOF', sections: [plate(3, { to: 1 }), plate(1 / 3, { from: 1, base: 3 })], q: { NetArea: face } }])).elements[0].q;
  ok(near(mansard.plan.v, 100) && near(mansard.slope.v, face), 'a mansard roof', mansard);
}

// a barrel vault, half a circle of radius 5 m: 10 m by 10 m in plan, a surface of π · 5 · 10 = 157.08 m²
{
  const arcs = [[0, 0], [5, 5], [10, 0], [9.8, 0], [5, 4.8], [0.2, 0]];
  const vault = (await model([{ cls: 'IFCROOF', sections: [{ arcs }], q: { NetArea: Math.PI * 50 } }])).elements[0].q;
  ok(near(vault.plan.v, 100, 1e-5) && near(vault.slope.v, Math.PI * 50), 'a barrel vault', vault);
}

// a pitched slab (what most programs write under a roof): the plan area is the projection and the stated surface has its own line
{
  const slab = { cls: 'IFCSLAB', type: 'ROOF', sections: [plate(TAN30)], q: { NetArea: SURFACE } };
  const m = await model([slab, { cls: 'IFCSLAB', type: 'FLOOR', name: 'B', sections: [plate(0)], q: { NetArea: 100 } }]);
  const i = items(m);
  ok(i['Floors and coverings: A: plan area'].qty === 100, 'a pitched slab: plan area', i['Floors and coverings: A: plan area']);
  ok(i['Floors and coverings: A: surface along the slope']?.qty === 115.47 && i['Floors and coverings: A: surface along the slope'].note.includes(FROM_FILE), 'a pitched slab: surface along the slope', Object.keys(i));
  ok(i['Floors and coverings: B: plan area'].qty === 100 && i['Floors and coverings: B: plan area'].note.includes(FROM_FILE) && !('Floors and coverings: B: surface along the slope' in i), 'a flat slab gets no such line', Object.keys(i));
  ok(rowsCsv(groupRows(m), { t: I18N.t, units: 'metric' }).includes('A,,,1,,,100,115.47,20\r\n'), 'and the CSV has both', rowsCsv(groupRows(m), { t: I18N.t, units: 'metric' }));
  // one row of flat, pitched and upright elements: the surface is all of it, 100 + 115.47 + 20, what the row stated as plan area before; in plan 100 + 100 + 20
  const upright = { cls: 'IFCCOVERING', type: 'CLADDING', sections: [[[0, 0], [0.02, 0], [0.02, 2], [0, 2]]], q: { NetArea: 20 } };
  const mixed = items(await model([slab, { cls: 'IFCSLAB', type: 'ROOF', sections: [plate(0)], q: { NetArea: 100 } }, upright]));
  ok(mixed['Floors and coverings: A: surface along the slope']?.qty === 235.47 && mixed['Floors and coverings: A: plan area'].qty === 220, 'flat and upright elements count in the surface of their row', mixed);
  ok(mixed['Floors and coverings: A: surface along the slope']?.note.startsWith('From all 3 elements.'), 'and its note counts them', mixed['Floors and coverings: A: surface along the slope']);
  // a takeoff that already holds the sloped area as plan area: opening the file again corrects that item and adds the surface
  const again = compare([{ name: 'Roof deck', unit: 'm²', qty: 115.47, origin: { app: 'Model', project: 'P', key: 'mt:floor:a:07f1334ad48f:plan' } }], quantitiesFile(groupRows(m), { t: I18N.t, units: 'metric', project: 'P' }));
  ok(again.changes.length === 1 && again.changes[0].from === 115.47 && again.changes[0].to === 100 && again.gone.length === 0, 'the same quantity is updated', again);
  // a ramp of 1 in 12 is √145 / 12 = 1.003466 times its plan
  const ramp = (await model([{ cls: 'IFCRAMPFLIGHT', sections: [plate(1 / 12)], q: { NetArea: (100 * Math.sqrt(145)) / 12 } }])).elements[0].q;
  ok(near(ramp.plan.v, 100) && near(ramp.slope.v, 100.346621), 'a ramp of 1 in 12', ramp);
}

// layers: a layer's volume is the sloped face times its thickness, 115.47 · 0.2 = 23.094 m³ of concrete and 115.47 · 0.1 = 11.547 m³ of insulation
{
  const layers = [['Concrete', 0.2], ['Insulation', 0.1]];
  for (const [what, q] of [['stated', { NetArea: SURFACE }], ['measured', {}]]) {
    const i = items(await model([{ cls: 'IFCSLAB', type: 'ROOF', sections: [plate(TAN30)], q, layers }]), 'material');
    ok(i['Floors and coverings: Concrete: volume'].qty === 23.094 && i['Floors and coverings: Insulation: volume'].qty === 11.547, 'the layers of a pitched slab, ' + what, i['Floors and coverings: Concrete: volume']);
  }
  const flat = items(await model([{ cls: 'IFCSLAB', type: 'FLOOR', sections: [plate(0)], q: { NetArea: 90 }, layers }]), 'material');
  ok(flat['Floors and coverings: Concrete: volume'].qty === 18 && flat['Floors and coverings: Insulation: plan area'].qty === 90, 'the layers of a flat slab keep the stated area', flat['Floors and coverings: Concrete: volume']);
}

// what does not change
{
  const flat = items(await model([{ cls: 'IFCROOF', sections: [plate(0)], q: { NetArea: 90, GrossArea: 100, ProjectedArea: 100 } }]));
  ok(flat['Roofs: A: plan area'].qty === 90 && flat['Roofs: A: plan area'].note.includes(FROM_FILE), 'a flat roof: NetArea, openings out', flat['Roofs: A: plan area']);
  const falls = items(await model([{ cls: 'IFCSLAB', type: 'ROOF', sections: [plate(0.02)], q: { NetArea: 99 } }]));
  ok(falls['Floors and coverings: A: plan area'].qty === 99 && !('Floors and coverings: A: surface along the slope' in falls), 'a flat roof laid to falls of 2 in 100', falls);
  const silent = items(await model([{ cls: 'IFCROOF', sections: [plate(TAN30)] }, { cls: 'IFCSLAB', type: 'ROOF', sections: [plate(TAN30)] }]));
  ok(silent['Roofs: A: plan area'].qty === 100 && silent['Roofs: A: roof surface'].qty === 115.47 && silent['Roofs: A: plan area'].note.includes(FROM_SHAPE), 'a file that states nothing is measured', silent['Roofs: A: plan area']);
  ok(silent['Floors and coverings: A: plan area'].qty === 100 && !('Floors and coverings: A: surface along the slope' in silent), 'and its slabs keep their lines', Object.keys(silent));
  const plan = items(await model([{ cls: 'IFCROOF', sections: [plate(TAN30)], q: { NetArea: 100 } }]));
  ok(plan['Roofs: A: plan area'].qty === 100 && plan['Roofs: A: plan area'].note.includes(FROM_FILE) && plan['Roofs: A: roof surface'].qty === 115.47, 'a NetArea that is the plan area stays the plan area', plan);
  const tile = items(await model([{ cls: 'IFCCOVERING', type: 'CLADDING', sections: [[[0, 0], [0.02, 0], [0.02, 2], [0, 2]]], q: { NetArea: 20 } }]));
  ok(tile['Floors and coverings: A: plan area'].qty === 20 && !('Floors and coverings: A: surface along the slope' in tile), 'tiles on a wall keep the stated area', tile);
  const boards = items(await model([{ cls: 'IFCCOVERING', type: 'CLADDING', sections: [[[0, 0], [0.04, 0], [0.04, 1], [0.02, 1.02], [0.02, 2], [0, 2]]], q: { NetArea: 20 } }]));
  ok(boards['Floors and coverings: A: plan area'].qty === 20 && !('Floors and coverings: A: surface along the slope' in boards), 'and so does cladding with a sloping ledge', boards);
  const room = items(await model([{ cls: 'IFCSPACE', type: 'INTERNAL', sections: [[[0, 0], [10, 0], [10, 8], [0, 2.5]]], q: { NetArea: 105 } }]));
  ok(Object.entries(room).some(([k, v]) => k.startsWith('Rooms') && k.endsWith('plan area') && v.qty === 105), 'a room under a sloping ceiling keeps its stated floor area', room);
}

ok(I18N.missing().length === 0, 'every word asked for is in lang/en.json', I18N.missing());
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
