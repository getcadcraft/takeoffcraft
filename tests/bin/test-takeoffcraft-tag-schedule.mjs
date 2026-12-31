#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A tag schedule (Tags on the toolbar): each distinct tag is a typed quantity of its own, in any script and with any punctuation; the
 * same schedule again updates those quantities, also in a takeoff saved when different tags could share one; and what a limit leaves
 * out is said. Goes through the dialog's own code (the page is a stand-in here). Every figure below is worked out by hand.
 * Run: node bin/test-takeoffcraft-tag-schedule.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, readProject } = await load('model.js');
const { readQuantities, importQuantities } = await load('fixedqty.js');
const { mountProject } = await load('project-ui.js');
const { mountTagQty } = await load('tagqty-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);

class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; }
  addEventListener() {}
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  querySelector() { return null; }
  showModal() { this.open = true; }
  close() { this.open = false; }
  remove() {}
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
}
globalThis.document = { createElement: (tag) => new Node(tag) };
globalThis.window = globalThis;

/** The app's Tags button with takeoff `t` open: schedule(csv, file name) picks the file and adds the quantities. → what was shown and said. */
function app(t) {
  const root = new Node('main');
  let said = '';
  const status = (s) => { said = s; }, itemList = (names) => names.join(', ');
  const P = mountProject({ ST: {}, ui: {}, model: t, files: [], app: {}, view: {}, host: {}, root, status, busy() {}, setActive() {}, itemList });
  const T = mountTagQty({ root, model: t, status, importFile: P.importQuantityFile, itemList });
  return async (csv, name = 'doors.csv') => {
    said = '';
    T.open();
    await T.drive.load({ name, text: async () => csv });
    const shown = root.kids[root.kids.length - 1].textContent;
    const b = T.drive.add();
    return { shown, said, groups: b?.groups };
  };
}
const list = (t) => t.state.items.map((i) => i.name + ' ' + i.qty + ' ' + i.unit);
/** Rows of [tag, number] as a schedule with an area column (m²). */
const areas = (rows) => 'Tag,Area\n' + rows.map(([n, q]) => '"' + String(n).replace(/"/g, '""') + '",' + q).join('\n') + '\n';
const bring = async (rows) => { const t = new Takeoff(); const r = await app(t)(areas(rows)); return { t, ...r, items: list(t) }; };

// ---- different names stay apart
{
  const r = await bring([['W-1', 10], ['W.1', 20], ['W 1', 40], ['W1', 80], ['W/1', 160]]);
  same(r.items, ['W/1 160 m²', 'W1 80 m²', 'W 1 40 m²', 'W.1 20 m²', 'W-1 10 m²'], 'names that differ in punctuation');
  same((await bring([['+3.00', 1], ['-3.00', 2]])).items, ['-3.00 2 m²', '+3.00 1 m²'], 'levels that differ in sign');
  same((await bring([['EI30', 2], ['EI30+', 1]])).items, ['EI30 2 m²', 'EI30+ 1 m²'], 'a sign at the end');
  same((await bring([['דלת', 1], ['חלון', 2], ['קיר', 3], ['דלת', 4]])).items, ['דלת 5 m²', 'קיר 3 m²', 'חלון 2 m²'], 'Hebrew: 1 + 4 = 5, 3 and 2');
  same((await bring([['Дверь', 1], ['Окно', 2]])).items, ['Окно 2 m²', 'Дверь 1 m²'], 'Cyrillic');
  same((await bring([['门', 1], ['窗', 2], ['ドア', 3], ['باب', 4]])).items, ['باب 4 m²', 'ドア 3 m²', '窗 2 m²', '门 1 m²'], 'Chinese, Japanese and Arabic');
  same((await bring([['Tür', 1], ['Tur', 2]])).items, ['Tur 2 m²', 'Tür 1 m²'], 'letters that differ in an accent');
  const long = 'Basic Wall: Exterior, brick on concrete block, 90 mm insulation, ';
  same((await bring([[long + 'type A', 1], [long + 'type B', 2]])).items, [long + 'type B 2 m²', long + 'type A 1 m²'], 'long names that differ at the end');
  const longer = 'x'.repeat(130);
  same((await bring([[longer + 'A', 1], [longer + 'B', 2]])).t.state.items.map((i) => i.qty), [2, 1], 'names that differ past the part that is shown');
}

// ---- the same name is one line
{
  same((await bring([['Wall A', 1], ['WALL A', 2], ['  wall   a ', 4], ['wall\u00a0a', 8]])).items, ['Wall A 15 m²'], 'capitals and extra spaces: 1 + 2 + 4 + 8 = 15 under the first spelling');
  same((await bring([['ДВЕРЬ', 1], ['дверь', 2]])).items, ['ДВЕРЬ 3 m²'], 'capitals in another script');
  same((await bring([['Café', 1], ['Cafe\u0301', 2]])).items, ['Café 3 m²'], 'an accent written as a character of its own');
  same((await bring([['דלת', 1], ['דלת\u200f', 2], ['W1\u200e', 4], ['W1', 8]])).items.map((s) => s.replace(/[\u200e\u200f]/g, '')), ['W1 12 m²', 'דלת 3 m²'], 'invisible direction marks do not make another name');
  same((await bring([['', 1], ['—', 2], ['None', 4], ['דלת', 8], [' ', 16]])).items, ['— 19 m²', 'דלת 8 m²', 'None 4 m²'], 'rows with no tag share a line of their own: 1 + 2 + 16 = 19');
}

// ---- the same schedule again
{
  const rows = [['W-1', 10], ['W.1', 20], ['Door type A', 5], ['דלת', 7], ['', 3]];
  const t = new Takeoff(), schedule = app(t);
  await schedule(areas(rows));
  const back = readProject(JSON.parse(JSON.stringify(t.toJSON())));
  ok(back.ok && back.state.items.length === 5 && back.state.items.every((i) => i.origin), 'saved and read back, each still knows its tag', back.warnings);
  t.updateItem(t.state.items.find((i) => i.name === 'W.1').id, { name: 'Brick wall', mat: 125000, waste: 500 });
  const steps = t.undoStack.length;
  await schedule(areas(rows));
  ok(t.state.items.length === 5 && t.undoStack.length === steps, 'nothing changed: no new items and no undo step', list(t));
  const r = await schedule(areas([['', 4], ['W.1', 21], ['דלת', 8], ['Door type A', 6], ['W-1', 11]]));
  same(list(t).sort(), ['Brick wall 21 m²', 'Door type A 6 m²', 'W-1 11 m²', '— 4 m²', 'דלת 8 m²'].sort(), 'new numbers go to the same items, in any order of the rows');
  ok(r.said.includes('0 added, 5 updated, 0 unchanged') && t.state.items.some((i) => i.name === 'Brick wall' && i.mat === 125000 && i.waste === 500), 'name, rate and waste stay', r.said);
  // a saved takeoff finds its tags by these keys: they must not change
  same(['W-1', 'Brick wall', '—'].map((n) => t.state.items.find((i) => i.name === n)?.origin.key), ['tag:w-1', 'tag:w-1.' + key('w.1'), 'tag:none.' + key('—')], 'the keys kept in a takeoff');
  await schedule(areas([['W/1', 50]]));
  ok(t.state.items.length === 6 && t.state.items.find((i) => i.name === 'W-1').qty === 11, 'a new tag never takes the item of another', list(t));
}
/** FNV-1a (64 bit) of the name's UTF-8 bytes in base 36, as published. */
function key(s) { let h = 14695981039346656037n; for (const b of Buffer.from(s, 'utf8')) h = ((h ^ BigInt(b)) * 1099511628211n) % (1n << 64n); return h.toString(36); }

// ---- a takeoff saved when tags could share an item: its keys were the tag in lower case with everything but a to z and 0 to 9 as "-"
const saved = (items) => { const t = new Takeoff(); importQuantities(t, readQuantities({ format: 'cadcraft-quantities', version: 1, app: 'Tag schedule', project: 'doors', items: items.map(([key, name, qty]) => ({ key, name, qty, unit: 'm²' })) })); return t; };
{
  const t = saved([['tags:w1', 'W1', 10], ['tags:door-type-a', 'Door type A', 5], ['tags:none', '—', 3]]);
  for (const i of [...t.state.items]) t.updateItem(i.id, { mat: 50000, name: i.name === 'W1' ? 'Brick wall' : i.name });
  const r = await app(t)(areas([['W1', 12], ['Door type A', 6], ['', 4]]));
  same(list(t), ['Brick wall 12 m²', 'Door type A 6 m²', '— 4 m²'], 'its items are updated, not added again');
  ok(t.state.items.every((i) => i.mat === 50000) && !(r.shown + r.said).includes('added together'), 'rates stay, and nothing else is said', r.said);
  await app(t)(areas([['Door-type-A', 100], ['W1', 13], ['Door type A', 7], ['', 5]]));
  same(list(t), ['Brick wall 13 m²', 'Door type A 7 m²', '— 5 m²', 'Door-type-A 100 m²'], 'and the next time too, beside a new tag of a similar name');
}
{
  // W.1 (first in the file) and W-1 were one item of 20 + 10 = 30 under the name of the first
  const t = saved([['tags:w-1', 'W.1', 30], ['tags:d1', 'D1', 2]]);
  t.updateItem(t.state.items[0].id, { mat: 100000 });
  const r = await app(t)(areas([['W.1', 20], ['W-1', 10], ['D1', 2]]));
  same(list(t), ['W.1 20 m²', 'D1 2 m²', 'W-1 10 m²'], 'the item goes on as the tag it is named after, the other tag gets its own: 20 + 10 = 30');
  ok(t.state.items[0].mat === 100000 && r.said.includes('W.1: different tags may have been added together') && r.shown.includes('W.1: different tags may have been added together'), 'it says so, before and after', r.said);
  t.undo();
  same(list(t), ['W.1 30 m²', 'D1 2 m²'], 'one Undo takes it back');
}
{
  const t = saved([['tags:none', 'דלת', 6]]);
  await app(t)(areas([['חלון', 2], ['קיר', 3], ['דלת', 1]]));
  same(list(t).sort(), ['דלת 1 m²', 'חלון 2 m²', 'קיר 3 m²'].sort(), 'three Hebrew tags that were one item: 1 + 2 + 3 = 6');
}
{
  // renamed by the estimator: no tag has its name, so it goes on as the largest and the total still holds
  const t = saved([['tags:w-1', 'Exterior walls', 30]]);
  const r = await app(t)(areas([['W-1', 10], ['W.1', 20]]));
  same(list(t), ['Exterior walls 20 m²', 'W-1 10 m²'], 'a renamed one is not left behind with the old sum');
  ok(r.shown.includes('Exterior walls: different tags may have been added together'), 'it names the item to look at', r.said);
  ok([r.shown, r.said].every((s) => s.includes('Exterior walls goes on as the tag W.1: check its name and rates.')), 'and the tag whose quantity it now has', r.said);
}
{
  // the tag it is named after has left the schedule: the item goes on as the largest that is left, and that is said
  const t = saved([['tags:none', 'דלת', 6]]);
  const r = await app(t)(areas([['חלון', 2], ['קיר', 3]]));
  same(list(t), ['דלת 3 m²', 'חלון 2 m²'], 'the old sum of 6 does not stay: 2 + 3 = 5');
  ok([r.shown, r.said].every((s) => s.includes('דלת goes on as the tag קיר')), 'the item that now has another tag is named', r.said);
}
{
  // an invisible character between two letters or digits was a break in the earlier key: these two were items of their own, and stay so
  const t = saved([['tags:w-1', 'W\u200b1', 20], ['tags:w1', 'W1', 10]]);
  await app(t)(areas([['W1', 11], ['W\u200b1', 22]]));
  same(t.state.items.map((i) => i.qty), [22, 11], 'neither is left behind with its old quantity: 22 + 11 = 33');
}

// ---- what a limit leaves out is said, before and after
{
  // 600 tags of 2 rows and 20 of 1 row; 500 come in, so 100 of the first kind (200 rows) and all 20 of the other (20 rows) do not
  const rows = [];
  for (let i = 1; i <= 620; i++) for (let k = 0; k < (i <= 600 ? 2 : 1); k++) rows.push('D-' + i);
  const t = new Takeoff();
  const r = await app(t)('Tag\n' + rows.join('\n') + '\n');
  ok(t.state.items.length === 500 && t.state.items.reduce((n, i) => n + i.qty, 0) === 1000, '500 tags of 2 come in', list(t).length);
  ok(r.shown.includes('120 tags (rows: 220)') && r.said.includes('120 tags (rows: 220)') && r.said.includes('at most 500'), 'the dialog and the status line say 120 tags, 220 rows', r.said || r.shown.slice(0, 500));
  const all = await app(new Takeoff())('Tag\n' + rows.slice(0, 1000).join('\n') + '\n');
  ok(all.groups === 500 && !all.shown.includes('at most') && !all.said.includes('at most'), 'nothing is said when all 500 fit', all.said);
  const one = await app(new Takeoff())('Tag\n' + rows.slice(0, 1002).join('\n') + '\n');
  ok(one.said.includes('Left out: the tag with the smallest quantity (rows: 2).'), 'one tag of 2 rows too many', one.said);
}
{
  const t = new Takeoff();
  const r = await app(t)('Tag\n' + 'D-1\n'.repeat(100007));
  ok(t.state.items[0].qty === 100000 && r.shown.includes('Rows left out: 7') && r.said.includes('Rows left out: 7'), 'rows past the first 100,000: 7', r.said);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
