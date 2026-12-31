#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Back-outs after a paste. A back-out item names the items it takes area out of by their ids, and ids are small running numbers in
 * every takeoff: pasted into another takeoff, the list named whatever item had that number there. Every figure is worked by hand:
 * 10 units to the foot, a 20' × 10' area is 200 SF, a 2' × 2' column is 4 SF.
 * Run: node bin/test-takeoffcraft-paste-backouts.mjs
 */
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: { 'clip.copy.word': 'copy', 'item.dup.done': 'Added {item}.', 'paste.items': 'Added {items}.', 'paste.backout': 'Nothing yet: {items}.' } });
const { Takeoff, readProject, quantities } = await load('model.js');
const C = await load('clipboard.js');
const { repeatOnSheets } = await load('learn-apply.js');
const { mountClipboard } = await load('clipboard-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

const HASH = 'a'.repeat(64), SHEET = HASH + ':0', PAGE2 = HASH + ':1', VIEW = [0, 0, 612, 792];
const box = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }];
const ROOM = box(100, 100, 200, 100), COLUMN = box(150, 130, 20, 20), COLUMN2 = box(220, 130, 20, 20);
const takeoff = () => {
  const t = new Takeoff();
  t.addFile({ hash: HASH, name: 'plan.pdf', size: 1, pages: 2 });
  for (const k of [SHEET, PAGE2]) t.setScale(k, { method: 'calibrated', ftPerUnit: 0.1, preset: null, label: 'Calibrated', cal: null });
  return t;
};
const area = (t, name, pts, sheet = SHEET) => { const id = t.addItem({ name, type: 'area' }); if (pts) t.addMark({ item: id, sheet, pts, kind: 'area' }); return id; };
const backout = (t, name, of, pts) => { const id = area(t, name, pts); t.updateItem(id, { backout: true, backoutOf: of }); return id; };
/** The first takeoff: Floor (i1) and Columns (i2), a back-out of Floor. */
const first = () => { const t = takeoff(); const floor = area(t, 'Floor', ROOM); return { t, floor, cols: backout(t, 'Columns', [floor], COLUMN) }; };
const wire = (t, ids) => JSON.parse(JSON.stringify(C.copyMarks(t.state, ids, { view: VIEW, userUnit: 1, now: 1 })));
const all = (t) => t.state.marks.map((m) => m.id);
const clipOf = (t, ids = all(t)) => C.readClip(wire(t, ids)).clip;
const byName = (t, name) => t.state.items.find((i) => i.name === name);
/** "Ceiling 200, Floor 196": every item's area. */
const areas = (t) => { const q = quantities(t.state); return t.state.items.map((i) => i.name + ' ' + Math.round(q.get(i.id).areaSqft * 1e6) / 1e6).join(', '); };
/** What a back-out takes area out of, by name ("?" an id no item has). */
const of = (t, name) => byName(t, name).backoutOf.map((id) => t.item(id)?.name || '?').join();
/** The same figures after saving and opening the file. */
const reopened = (t) => { const r = readProject(JSON.parse(JSON.stringify(t.toJSON()))); return areas({ state: r.state }); };

// ---- into another takeoff ----
{
  const { t: a, floor, cols } = first();
  ok(areas(a) === 'Floor 196, Columns 4', 'the first takeoff: Floor 200 − 4', areas(a));
  const b = takeoff();
  const ceiling = area(b, 'Ceiling', ROOM);
  ok(ceiling === floor, 'Ceiling has the number there that Floor has here', [ceiling, floor]);
  C.pasteClip(b, clipOf(a), { sheet: SHEET });
  ok(areas(b) === 'Ceiling 200, Floor 196, Columns 4', 'pasted: the column comes out of the pasted Floor, not out of Ceiling', areas(b));
  ok(of(b, 'Columns') === 'Floor', 'Columns names the pasted Floor', byName(b, 'Columns').backoutOf);
  ok(reopened(b) === areas(b), 'the same after saving and opening', reopened(b));
  b.undo();
  ok(areas(b) === 'Ceiling 200', 'one Undo takes all of it back', areas(b));
  b.redo();
  ok(areas(b) === 'Ceiling 200, Floor 196, Columns 4', 'and Redo brings it back', areas(b));
  ok(areas(a) === 'Floor 196, Columns 4' && a.item(cols).backoutOf.join() === floor, 'the takeoff it was copied from is as it was');
}
{ // the back-out is the first item of the copy
  const a = takeoff();
  const cols = backout(a, 'Columns', [], COLUMN), floor = area(a, 'Floor', ROOM);
  a.updateItem(cols, { backoutOf: [floor] });
  const b = takeoff();
  area(b, 'Paint'); area(b, 'Ceiling', ROOM);
  C.pasteClip(b, clipOf(a), { sheet: SHEET });
  ok(areas(b) === 'Paint 0, Ceiling 200, Columns 4, Floor 196', 'the order of the items makes no difference', areas(b));
}
{ // the other takeoff has a Floor of its own: it is used
  const { t: a } = first();
  const b = takeoff();
  area(b, 'Ceiling', ROOM); area(b, 'Floor');
  C.pasteClip(b, clipOf(a), { sheet: SHEET });
  ok(areas(b) === 'Ceiling 200, Floor 196, Columns 4' && of(b, 'Columns') === 'Floor', 'its own Floor is used and loses the column', areas(b));
}
{ // the other takeoff has a back-out Columns of its own: it is used, and learns the pasted Floor
  const { t: a } = first();
  const b = takeoff();
  const ceiling = area(b, 'Ceiling', ROOM, PAGE2);
  backout(b, 'Columns', [ceiling]);
  C.pasteClip(b, clipOf(a), { sheet: SHEET });
  ok(areas(b) === 'Ceiling 200, Columns 4, Floor 196' && of(b, 'Columns') === 'Ceiling,Floor', 'the pasted Floor loses the column', [areas(b), of(b, 'Columns')]);
}
{ // both are there and the person has unticked Floor: that choice stays
  const { t: a } = first();
  const b = takeoff();
  area(b, 'Floor'); backout(b, 'Columns', []);
  C.pasteClip(b, clipOf(a), { sheet: SHEET });
  ok(areas(b) === 'Floor 200, Columns 4' && of(b, 'Columns') === '', 'items that were both there keep their own settings', areas(b));
}
{ // a Floor that is a back-out itself there cannot lose area to another back-out (nor does it once the file is opened again)
  const { t: a } = first();
  const b = takeoff();
  backout(b, 'Floor', []);
  C.pasteClip(b, clipOf(a), { sheet: SHEET });
  ok(areas(b) === 'Floor 200, Columns 4' && reopened(b) === areas(b), 'the same figures before and after opening the file', [areas(b), reopened(b)]);
}
{ // two items a back-out comes out of, one of them copied
  const a = takeoff();
  const floor = area(a, 'Floor', ROOM), slab = area(a, 'Slab', ROOM);
  const cols = backout(a, 'Columns', [slab, floor], COLUMN);
  ok(areas(a) === 'Floor 196, Slab 196, Columns 4', 'one column out of two items', areas(a));
  const b = takeoff();
  area(b, 'Ceiling', ROOM); area(b, 'Paint', ROOM);
  C.pasteClip(b, clipOf(a, a.state.marks.filter((m) => m.item === floor || m.item === cols).map((m) => m.id)), { sheet: SHEET });
  ok(areas(b) === 'Ceiling 200, Paint 200, Floor 196, Columns 4' && of(b, 'Columns') === 'Floor', 'only the item that came with it', areas(b));
}
{ // the back-out alone: no item is picked for it
  const { t: a, cols } = first();
  const b = takeoff();
  area(b, 'Ceiling', ROOM); area(b, 'Floor', ROOM);
  C.pasteClip(b, clipOf(a, a.state.marks.filter((m) => m.item === cols).map((m) => m.id)), { sheet: SHEET });
  ok(areas(b) === 'Ceiling 200, Floor 200, Columns 4' && of(b, 'Columns') === '', 'a back-out pasted alone takes nothing out', areas(b));
}

// ---- in the same takeoff ----
{
  const { t: a, floor, cols } = first();
  C.pasteClip(a, clipOf(a), { sheet: SHEET, dx: 0, dy: 200 });
  ok(areas(a) === 'Floor 392, Columns 8' && a.item(cols).backoutOf.join() === floor, 'the same items, twice the figures', areas(a));
}
{ // Floor was deleted after the copy: the pasted one is a new item
  const { t: a, floor } = first();
  const clip = clipOf(a);
  a.removeItem(floor);
  C.pasteClip(a, clip, { sheet: PAGE2 });
  ok(areas(a) === 'Columns 8, Floor 196', 'the Columns still there come out of the pasted Floor', areas(a));
}

// ---- a pattern repeated on every page of another takeoff (What it learned) ----
{
  const { t: a } = first();
  const b = takeoff();
  area(b, 'Ceiling', ROOM);
  b.addMark({ item: byName(b, 'Ceiling').id, sheet: PAGE2, pts: ROOM, kind: 'area' });
  repeatOnSheets(b, clipOf(a), [SHEET, PAGE2], { label: 'Repeat' });
  ok(areas(b) === 'Ceiling 400, Floor 392, Columns 8' && of(b, 'Columns') === 'Floor', 'two pages: 2 × 196 of Floor, Ceiling whole', areas(b));
}

// ---- Copy item, Paste and Duplicate item as the app runs them; two tabs share the browser's storage ----
{
  const store = new Map();
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => { store.set(k, v); } } });
  globalThis.navigator ??= { platform: '' };
  const tab = (model) => {
    const said = [], cur = { key: SHEET, info: { view: VIEW, userUnit: 1 } }, none = () => {};
    const ctx = { model, cur, sheets: [cur], app: { tool: 'select', curArea: null }, ui: { over: { dataset: {} } }, d3: { on: false }, view: { overlayOnly: none }, settings: {}, selIds: () => all(model), scaleText: () => 'Calibrated', status: (s) => said.push(s) };
    for (const k of ['setSelection', 'setTool', 'setActive', 'renderMarkProps', 'discardAutoCount', 'close3d', 'refresh']) ctx[k] = none;
    return { ...mountClipboard(ctx), last: () => said.at(-1) };
  };
  const { t: a, floor, cols } = first(), tabA = tab(a);
  tabA.duplicateItem(cols);
  ok(of(a, 'Columns (copy)') === 'Floor' && tabA.last() === 'Added Columns (copy).', 'Duplicate item: the copy comes out of the same items', [of(a, 'Columns (copy)'), tabA.last()]);
  a.addMark({ item: byName(a, 'Columns (copy)').id, sheet: SHEET, pts: COLUMN2, kind: 'area' });
  ok(areas(a) === 'Floor 192, Columns 4, Columns (copy) 4', 'a column drawn with the copy: Floor 200 − 4 − 4', areas(a));
  tabA.copyItem(cols);
  tabA.startPaste(false);
  ok(of(a, 'Columns (copy 2)') === 'Floor' && !tabA.last().includes('Nothing yet'), 'Copy item and Paste in the same takeoff: the same', tabA.last());
  tabA.duplicateItem(floor);
  ok(!byName(a, 'Floor (copy)').backout && tabA.last() === 'Added Floor (copy).', 'an item that is not a back-out: nothing more is said', tabA.last());

  const b = takeoff(), tabB = tab(b);
  area(b, 'Ceiling', ROOM);
  tabB.startPaste(false);
  ok(of(b, 'Columns') === '' && tabB.last() === 'Added "Columns". Nothing yet: "Columns".', 'Paste in another tab: it comes out of nothing, and the status says so', [of(b, 'Columns'), tabB.last()]);

  const own = takeoff(), tabOwn = tab(own);
  area(own, 'Floor', ROOM); backout(own, 'Columns', [area(own, 'Ceiling', ROOM)]);
  tabOwn.startPaste(false);
  ok(of(own, 'Columns (copy)') === 'Ceiling' && areas(own) === 'Floor 200, Ceiling 200, Columns 0, Columns (copy) 0' && !tabOwn.last().includes('Nothing yet'), 'Paste where there is a back-out of that name: it goes by that one', [of(own, 'Columns (copy)'), areas(own)]);

  const { t: d } = first(), tabD = tab(d), e = takeoff(), tabE = tab(e);
  area(e, 'Ceiling', ROOM);
  tabD.copySelection();
  tabE.startPaste(true);
  ok(areas(e) === 'Ceiling 200, Floor 196, Columns 4' && !tabE.last().includes('Nothing yet'), 'Copy in one tab, Paste in place in the other', [areas(e), tabE.last()]);
  const { t: g, floor: gf } = first(), tabG = tab(g), h = takeoff(), tabH = tab(h);
  area(h, 'Ceiling', ROOM);
  g.removeItem(gf);
  tabG.copySelection();
  tabH.startPaste(true);
  ok(areas(h) === 'Ceiling 200, Columns 4' && tabH.last().includes('Nothing yet: "Columns".'), 'marks of a back-out alone: the status says it comes out of nothing yet', [areas(h), tabH.last()]);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
