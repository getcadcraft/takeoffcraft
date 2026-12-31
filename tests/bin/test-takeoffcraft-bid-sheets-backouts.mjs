#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The sheets sent with a bid package, when a back-out item outside the package takes area out of an item in it: the legend has the area
 * left, as the package's list does, and the back-outs are drawn dashed without their item being listed. A PDF and a drawing (DXF).
 * Figures worked out by hand at 1/4" = 1'-0" (18 PDF units to the foot).
 * Run: node bin/test-takeoffcraft-bid-sheets-backouts.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
(await load('i18n.js')).init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const M = await load('model.js'), L = await load('level.js'), B = await load('bidsend.js'), P = await load('pdfmarks.js'), C = await load('cadpdf.js');
const { openCad } = await load('cadset.js');
const { readDxfModel } = await load('dxf-model.js');
const PDFLib = await import(pathToFileURL(path.join(REPO, 'public_html/assets/vendor/pdf-lib/current/pdf-lib.esm.js')).href);
let pass = 0, fail = 0;
const eq = (a, b, m) => { if (JSON.stringify(a) === JSON.stringify(b)) pass++; else { fail++; console.log('FAIL ' + m + ' — got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } };

const FT = 18, HASH = 'a'.repeat(64), DASHED = 'Dashed outline: back-outs, already taken out';
/** A rectangle in feet: lower left corner, width, height. */
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => ({ x: a * FT, y: b * FT }));
const takeoff = (name = 'plan.pdf') => {
  const t = new M.Takeoff();
  t.addFile({ hash: HASH, name, size: 1, pages: 3 });
  for (const n of [0, 1]) t.setScale(HASH + ':' + n, { method: 'preset', ftPerUnit: 1 / FT, preset: 'a1/4', label: '1/4" = 1\'-0"', cal: null });   // the third sheet has none
  return t;
};
const area = (t, name, more = {}) => t.addItem({ name, type: 'area', csi: '09 65 00', ...more });
const draw = (t, item, pts, sheet = 0) => t.addMark({ item, sheet: HASH + ':' + sheet, pts });
const doc = await PDFLib.PDFDocument.create();
for (let i = 0; i < 3; i++) doc.addPage([612, 792]);
const PLAN = { hash: HASH, name: 'plan.pdf', bytes: await doc.save() };

/** The package's sheets as sent, a page each: the legend's lines, and how many closed outlines are dashed (the legend's own sample not counted). */
async function sent(t, items, file = PLAN) {
  const made = await B.packageSheetsPdf(PDFLib, { files: [file], state: t.state, itemIds: items, pdfWithMarks: P.pdfWithMarks, cadSheetsPdf: C.cadSheetsPdf, remapState: C.remapState });
  const d = await PDFLib.PDFDocument.load(made.bytes);
  return d.getPages().map((p) => {
    const c = p.node.Contents();
    const text = (c.asArray ? c.asArray() : [c]).map((r) => Buffer.from(PDFLib.decodePDFRawStream(d.context.lookup(r)).decode()).toString('latin1')).join('\n');
    const lines = [...text.matchAll(/<([0-9A-F]+)> Tj/gi)].map((m) => Buffer.from(m[1], 'hex').toString('latin1'));
    const outlines = [...text.matchAll(/\[[\d.]+ [\d.]+\] 0 d\s([^Q]*)\bQ/g)].map((m) => (m[1].match(/\bh\b/g) || []).length);
    return { legend: lines.slice(lines.indexOf('Takeoff on this sheet') + 1), dashed: outlines.reduce((n, k) => n + k, 0) - (lines.includes(DASHED) ? 1 : 0) };
  });
}
/** The quantity in the package's list. */
const listed = (t, item) => L.bidPackages(t.state, M.baseEstimate(t.state)).flatMap((p) => p.items).find((x) => x.itemId === item).qty;

// a 20' x 10' floor (200 SF) with a 4' x 2' shaft in it (8 SF)
{
  const t = takeoff();
  const floor = area(t, 'Floor'), ceiling = area(t, 'Ceiling', { csi: '09 51 00' });
  const shaft = area(t, 'Shaft', { csi: '03 30 00', backout: true, backoutOf: [floor, ceiling] });
  draw(t, floor, box(4, 20, 20, 10));
  eq(await sent(t, [floor]), [{ legend: ['Floor  200.00 SF'], dashed: 0 }], 'no back-out drawn: the legend as it was');
  draw(t, shaft, box(8, 24, 4, 2));
  const before = JSON.stringify(t.state);
  eq(listed(t, floor), 192, 'the package lists 200 - 8 = 192');
  eq(await sent(t, [floor]), [{ legend: ['Floor  192.00 SF', DASHED], dashed: 1 }], 'the sheet says 192 too, shows the shaft dashed and does not list it');
  eq(await sent(t, [floor, shaft]), [{ legend: ['Floor  192.00 SF', 'Shaft  8.00 SF'], dashed: 0 }], 'a package with both lists both, as it did');
  eq(await sent(t, [shaft]), [{ legend: ['Shaft  8.00 SF'], dashed: 0 }], 'a package with the back-out only: its own marks');
  eq(JSON.stringify(t.state), before, 'the takeoff itself is not changed');

  // back-outs that take nothing out of this package's marks are not drawn
  draw(t, ceiling, box(4, 32, 10, 10));
  draw(t, shaft, box(6, 34, 2, 2));                    // in the ceiling only
  draw(t, shaft, box(24, 20, 2, 2));                   // beside the floor, against its edge
  draw(t, shaft, [[14, 21], [18, 21], [18, 22], [15, 22], [15, 23], [14, 23]].map(([x, y]) => ({ x: x * FT, y: y * FT })));   // an inward corner: takes nothing out
  eq(await sent(t, [floor]), [{ legend: ['Floor  192.00 SF', DASHED], dashed: 1 }], 'only the shaft that is in the floor');
  eq(await sent(t, [ceiling]), [{ legend: ['Ceiling  96.00 SF', DASHED], dashed: 1 }], 'the ceiling: 100 - 4 = 96');
  draw(t, shaft, box(23, 26, 2, 2));                   // half over the floor's edge: 1' x 2' of it
  eq(listed(t, floor), 190, 'the package lists 192 - 2 = 190');
  eq(await sent(t, [floor]), [{ legend: ['Floor  190.00 SF', DASHED], dashed: 2 }], 'a back-out across the edge takes out the part inside');

  // a floor drawn around a shaft in its corner, both turned by 31 degrees: they only touch (the overlap rounds to 7e-12 square PDF units, not 0)
  const u = takeoff(), room = area(u, 'Room'), riser = area(u, 'Riser', { csi: '03 30 00', backout: true, backoutOf: [room] });
  const turn = (pts, r = 31 * Math.PI / 180, cx = 12, cy = 25) => pts.map(([x, y]) => ({ x: (cx + (x - cx) * Math.cos(r) - (y - cy) * Math.sin(r)) * FT, y: (cy + (x - cx) * Math.sin(r) + (y - cy) * Math.cos(r)) * FT }));
  draw(u, room, turn([[4, 20], [24, 20], [24, 30], [10, 30], [10, 26], [4, 26]]));
  draw(u, riser, turn([[4, 26], [10, 26], [10, 30], [4, 30]]));
  eq(await sent(u, [room]), [{ legend: ['Room  176.00 SF'], dashed: 0 }], '200 - 24 = 176: a shaft beside the floor is not drawn, at any angle');

  // other sheets
  draw(t, floor, box(4, 20, 10, 10), 1);
  draw(t, floor, box(4, 20, 10, 10), 2);
  draw(t, shaft, box(5, 21, 2, 2), 2);
  eq(await sent(t, [floor]), [{ legend: ['Floor  190.00 SF', DASHED], dashed: 2 }, { legend: ['Floor  100.00 SF'], dashed: 0 }, { legend: ['Floor  no scale', DASHED], dashed: 1 }],
    'a sheet without back-outs has no note about them, and a sheet with no scale still has no figure');
  const only = await sent(t, [ceiling]);
  eq(only.length, 1, 'a sheet that holds nothing but a back-out is not sent');
}

// Marked PDF, the whole takeoff: the back-out item is one of its items, drawn and listed as before
{
  const t = takeoff();
  const floor = area(t, 'Floor'), shaft = area(t, 'Shaft', { backout: true, backoutOf: [floor] });
  draw(t, floor, box(4, 20, 20, 10));
  draw(t, shaft, box(8, 24, 4, 2));
  const out = await P.pdfWithMarks(PDFLib, PLAN.bytes, HASH, t.state);
  eq([out.pages, out.marks], [1, 2], 'both marks drawn');
}

// a drawing: its second sheet is page 1 of what is sent, so the marks and the back-outs move to another page together
{
  const g = (...pairs) => pairs.join('\n');
  const dxf = g(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1015', 9, '$INSUNITS', 70, 1, 9, '$PLIMMIN', 10, 0, 20, 0, 9, '$PLIMMAX', 10, 24, 20, 18, 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES',
    0, 'LINE', 8, '0', 67, 0, 10, 0, 20, 0, 11, 120, 21, 0, 0, 'VIEWPORT', 8, '0', 67, 1, 10, 12, 20, 9, 40, 24, 41, 18, 69, 1, 12, 12, 22, 9, 45, 18,
    0, 'VIEWPORT', 8, '0', 67, 1, 10, 8, 20, 9, 40, 14, 41, 16, 69, 2, 12, 300, 22, 300, 45, 768, 0, 'ENDSEC', 0, 'EOF') + '\n';
  const set = await openCad(new TextEncoder().encode(dxf), 'plan.dxf', { hash: HASH, readers: { dxf: async (b) => readDxfModel(new TextDecoder().decode(b)) } });
  eq(set.cad.sheets.length, 2, 'the drawing has a model and a layout sheet');
  const t = takeoff('plan.dxf');
  const floor = area(t, 'Floor'), shaft = area(t, 'Shaft', { csi: '03 30 00', backout: true, backoutOf: [floor] });
  draw(t, floor, box(4, 20, 20, 10), 1);
  draw(t, shaft, box(8, 24, 4, 2), 1);
  draw(t, shaft, box(10, 22, 1, 1), 0);
  eq(await sent(t, [floor], set), [{ legend: ['Floor  192.00 SF', DASHED], dashed: 1 }], 'a drawing: 192 too, with the shaft of that sheet only');
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
