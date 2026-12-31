#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The columns a tag schedule's dialog starts with (Tags on the toolbar). A cell that is not a number is left out and counted: it never turns
 * the other quantities into a count of the rows, or into another column's numbers. When the rows are counted although a column reads like a
 * quantity, the dialog says so. A schedule that comes in again starts with the columns, unit and multiplier it came in with before.
 * Goes through the dialog's own code (the page is a stand-in here). Every figure below is worked out by hand.
 * Run: node bin/test-takeoffcraft-tag-schedule-columns.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff, estimate } = await load('model.js');
const { readQuantities, importQuantities } = await load('fixedqty.js');
const { mountProject } = await load('project-ui.js');
const { mountTagQty } = await load('tagqty-ui.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);

class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; }
  addEventListener(type, fn) { this.on[type] = fn; }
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
/** Every node under `n` that passes. */
const all = (n, is) => n.kids.filter((k) => k instanceof Node).flatMap((k) => [...(is(k) ? [k] : []), ...all(k, is)]);

/** The app's Tags button with takeoff `t` open: pick(csv, file name) picks a file; the rest is what a person sees and does then. */
function app(t) {
  const root = new Node('main');
  let said = '';
  const status = (s) => { said = s; }, itemList = (names) => names.map((n) => '"' + n + '"').join(', ');
  const P = mountProject({ ST: {}, ui: {}, model: t, files: [], app: {}, view: {}, host: {}, root, status, busy() {}, setActive() {}, itemList });
  const T = mountTagQty({ root, model: t, status, importFile: P.importQuantityFile, itemList });
  const dlg = () => root.kids[root.kids.length - 1];
  /** The dialog's lists, in order: the name's column, the quantity's column, the unit, and "This schedule is" when it asks. */
  const lists = () => all(dlg(), (n) => n.tag === 'select');
  const chosen = (s) => s.kids.find((o) => String(o.value) === s.value)?.textContent;
  const mult = () => all(dlg(), (n) => 'tagqtyMult' in n.dataset)[0];
  return {
    async pick(csv, name = 'doors.csv') { said = ''; T.open(); await T.drive.load({ name, text: async () => csv }); },
    /** What the dialog stands on: name column, quantity column, unit, multiplier. */
    starts: () => [...lists().slice(0, 3).map(chosen), Number(mult().value)],
    asks: () => lists().length > 3,
    choose(i, text) { const s = lists()[i]; s.value = String((s.kids.find((o) => o.textContent === text) || s.kids.find((o) => o.textContent.includes(text))).value); s.on.change({ target: s }); },
    times(v) { const m = mult(); m.value = String(v); m.on.change({ target: m }); },
    shown: () => dlg().textContent,
    add() { T.drive.add(); return said; },
  };
}
const list = (t) => t.state.items.map((i) => i.name + ' ' + i.qty + ' ' + i.unit);
const start = async (csv) => { const a = app(new Takeoff()); await a.pick(csv); return a.starts(); };
const DOORS = 'Tag,Count\nD1,4\nD2,6\nD3,8\nD4,2\nD5,3\n', UNREAD = DOORS.replace('D2,6', 'D2,tbd');

// ---- one unreadable number in a small schedule
{
  const t = new Takeoff(), a = app(t);
  await a.pick(UNREAD);
  same(a.starts(), ['Tag', 'Count', 'EA', 1], 'the Count column is still where the quantities come from');
  ok(a.shown().includes('4 quantities will be added or updated; 1 cells were not numbers'), 'the unreadable cell is counted in the summary', a.shown());
  a.add();
  same(list(t), ['D3 8 EA', 'D1 4 EA', 'D5 3 EA', 'D4 2 EA'], 'the other four keep their numbers: 8 + 4 + 3 + 2 = 17');
}
{
  // the schedule was in the takeoff, and the next version of it has the unreadable cell
  const t = new Takeoff(), a = app(t);
  await a.pick(DOORS);
  a.add();
  for (const i of [...t.state.items]) t.updateItem(i.id, { mat: 1000000 });
  same(estimate(t.state).total, 230000, '4 + 6 + 8 + 2 + 3 = 23 doors at $100.00');
  await a.pick(UNREAD);
  const said = a.add();
  same(list(t), ['D3 8 EA', 'D2 6 EA', 'D1 4 EA', 'D5 3 EA', 'D4 2 EA'], 'no quantity turns into 1');
  ok(said.includes('0 added, 0 updated, 4 unchanged') && said.includes('No new number for "D2"'), 'and the tag without a number is named', said);
  same(estimate(t.state).total, 230000, 'the total stays');
}

// ---- which columns the dialog starts with
{
  same(await start('Tag,Count,Width\nD1,4,900\nD2,tbd,900\nD3,8,1000\n'), ['Tag', 'Count', 'EA', 1], 'not the widths instead of the counts');
  same(await start('Tag,Area (m2)\nW1,12.5\nW2,n/a\nW3,30\nW4,?\n'), ['Tag', 'Area (m2)', 'm²', 1], 'an area column, half of its cells numbers');
  same(await start('Mark,Wall length\nW1,2500\nW2,varies\nW3,4000\n'), ['Mark', 'Wall length', 'm', 0.001], 'a length column');
  // tags that are numbers: with an unreadable count, the counts themselves named the lines ("4", "tbd", "8" with 1 each)
  same(await start('Tag,Count\n101,4\n102,tbd\n103,8\n'), ['Tag', 'Count', 'EA', 1], 'the count column does not become the name');
  same(await start('Tag,Count\n101,tbd\n102,tbd\n103,8\n'), ['Tag', 'Count the rows', 'EA', 1], 'nor when most of its cells are unreadable');
  same(await start('Description,Qty per type\nFlush,4\nGlazed,tbd\nFire door,8\n'), ['Description', 'Qty per type', 'EA', 1], 'nor when its own name has the word type in it');
  same(await start('Count,Mark\n4,101\n6,102\n'), ['Mark', 'Count', 'EA', 1], 'nor when it comes first and the marks are numbers too');
  same(await start('Area type,Area\n1A,20\n2B,30\nOffice,40\n'), ['Area type', 'Area', 'm²', 1], 'a type with a number in it is no quantity');
  // a column that says Area can hold places, and other words end in "count": neither goes before the count of a schedule that was right
  same(await start('Tag,Area,Count\nD1,101,4\nD2,102,6\nD3,Lobby,8\n'), ['Tag', 'Count', 'EA', 1], 'room numbers under Area are not square meters');
  same(await start('Area,Room,Count\n101,A,4\n102,B,6\nLobby,C,8\n'), ['Area', 'Count', 'EA', 1], 'and they still name the line');
  same(await start('Area,Level\n1,L1\nNorth,L2\nSouth,L3\n'), ['Area', 'Count the rows', 'EA', 1], 'also when most are words');
  same(await start('Tag,Net area,Count\nW1,12.5,1\nW2,n/a,1\nW3,30,1\n'), ['Tag', 'Net area', 'm²', 1], 'an area that is a size goes first, as with every cell filled in');
  same(await start('Length,Item,Count\n2400,1,10\n3000,2,6\n'), ['Length', 'Count', 'EA', 1], 'a list of sizes, every column numbers: the lengths name the lines');
  same(await start('Tag,Account,Qty\nD1,1001,4\nD2,none,6\nD3,1003,8\n'), ['Tag', 'Qty', 'EA', 1], 'an account number is no count');
  // as before
  same(await start(DOORS), ['Tag', 'Count', 'EA', 1], 'every cell a number');
  same(await start('Tag,Count\n101,4\n102,6\n'), ['Tag', 'Count', 'EA', 1], 'tags that are numbers');
  same(await start('Level,Mark,Count\n1,101,4\n2,102,6\n'), ['Level', 'Count', 'EA', 1], 'every column numbers: the first names the line');
  same(await start('Tag,Class\nD1,IfcDoor\nD2,IfcDoor\n'), ['Tag', 'Count the rows', 'EA', 1], 'no numbers at all: the rows');
  same(await start('Area,Room\nNorth,Office\nSouth,Lobby\n'), ['Area', 'Count the rows', 'EA', 1], 'an area that is a place can name the line');
  same(await start('Mark,Width,Height\nD1,3\',7\'-0"\nD2,3\'-6",7\'-0"\nD3,3\',7\'-0"\n'), ['Mark', 'Count the rows', 'EA', 1], 'one row a door with its sizes: a width that is only partly read is not the quantity');
}

// ---- the rows are counted although a column reads like a quantity
{
  const NOTE = 'Each row counts as 1 now.';
  const a = app(new Takeoff());
  await a.pick('Tag,Count\nD1,4\nD2,tbd\nD3,tbd\n');
  same(a.starts()[1], 'Count the rows', 'mostly unreadable: the rows are counted');
  ok(a.shown().includes(NOTE) && a.shown().includes('"Count" reads like a quantity'), 'the dialog says so and names the column', a.shown());
  a.choose(1, 'Count');
  ok(!a.shown().includes(NOTE) && a.shown().includes('1 quantities will be added or updated; 2 cells were not numbers'), 'with the column chosen, the two unreadable cells are counted instead', a.shown());
  const b = app(new Takeoff());
  await b.pick('Tag,Qty,Area\nD1,,\nD2,,\n');
  ok(b.shown().includes(NOTE) && b.shown().includes('"Qty", "Area" read like quantities'), 'columns that are not filled in yet are named too', b.shown());
  await b.pick(DOORS);
  ok(!b.shown().includes(NOTE), 'nothing is said when the quantities come from the column', b.shown());
  b.choose(1, 'Count the rows');
  ok(b.shown().includes(NOTE), 'it is when the person chooses the rows', b.shown());
  await b.pick('Tag,Class,Country,Area type\nD1,IfcDoor,NL,Office\nD2,IfcDoor,NL,Lobby\n');
  ok(!b.shown().includes(NOTE), 'nor when no column reads like one', b.shown());
}

// ---- the same schedule again starts with what was used for it
const WALLS = 'Tag,Width,Net area\nW1,200,120\nW2,300,80\n';
/** A takeoff with walls.csv in it, from the area column in square feet and not from the widths the dialog offers first. */
async function walls() {
  const t = new Takeoff(), a = app(t);
  await a.pick(WALLS, 'walls.csv');
  same(a.starts(), ['Tag', 'Width', 'm', 0.001], 'the first time it is a guess');
  a.choose(1, 'Net area'); a.choose(2, 'SF'); a.times(1);
  a.add();
  same(list(t), ['W1 120 SF', 'W2 80 SF'], 'the person chose the areas, in SF');
  return { t, a };
}
{
  const { t, a } = await walls();
  await a.pick('Width,Tag,Note,Net area\n200,W1,,130\n300,W2,,80\n', 'walls.csv');
  same(a.starts(), ['Tag', 'Net area', 'SF', 1], 'the next time it starts there, also when the columns have moved');
  a.add();
  same(list(t), ['W1 130 SF', 'W2 80 SF'], 'and the new number comes from the same column');
  const b = new Takeoff();
  b.load(JSON.parse(JSON.stringify(t.toJSON())));
  const c = app(b);
  await c.pick(WALLS, 'walls.csv');
  same(c.starts(), ['Tag', 'Net area', 'SF', 1], 'also in a takeoff that was saved and opened');
  await c.pick(WALLS, 'walls (1).csv');
  ok(c.asks() && JSON.stringify(c.starts()) === '["Tag","Net area","SF",1]', 'and under the name of a second download', c.starts());
  await a.pick(WALLS, 'walls  level 1.csv');
  a.choose(3, 'Another schedule');
  a.add();
  await a.pick(WALLS, 'walls  level 1.csv');
  same([a.asks(), ...a.starts()], [false, 'Tag', 'Net area', 'SF', 1], 'also with two spaces in the file name');
  ok(a.add().includes('0 added, 0 updated, 2 unchanged'), 'and nothing changes', list(t));
  await c.pick('Tag,Width\nX1,200\nX2,300\n', 'other.csv');
  same([c.asks(), ...c.starts()], [false, 'Tag', 'Width', 'm', 0.001], 'a schedule with none of its tags is a guess again');
  await c.pick(WALLS.replaceAll('W1', 'X1').replaceAll('W2', 'X2'), 'other.csv');
  same(c.starts(), ['Tag', 'Width', 'm', 0.001], 'also with the same columns');
  await c.pick('Tag,Width\nW1,200\nW2,300\n', 'walls.csv');
  same(c.starts(), ['Tag', 'Width', 'm', 0.001], 'the column that was used is gone: a guess');
  await c.pick('Tag,Width,Net area,Net area\nW1,200,130,1\nW2,300,80,1\n', 'walls.csv');
  same(c.starts(), ['Tag', 'Width', 'm', 0.001], 'two columns with its name: a guess');
}
{
  // named by another column than the dialog offers, from a second download: without the choice made before nothing would match, and all would be added twice
  const t = new Takeoff(), a = app(t), csv = 'Type,Room,Count\nA,Lobby,4\nB,Office,6\n';
  await a.pick(csv, 'rooms.csv');
  a.choose(0, 'Room');
  a.add();
  await a.pick(csv, 'rooms (1).csv');
  same([a.asks(), ...a.starts()], [true, 'Room', 'Count', 'EA', 1], 'it is asked about, by the name column used before');
  a.choose(3, '"rooms" again');
  ok(a.add().includes('0 added, 0 updated, 2 unchanged') && t.state.items.length === 2, 'and nothing is added twice', list(t));
}
{
  // the rows were counted, and are again
  const t = new Takeoff(), a = app(t);
  await a.pick(DOORS);
  a.choose(1, 'Count the rows');
  a.add();
  same(list(t).join(', '), 'D1 1 EA, D2 1 EA, D3 1 EA, D4 1 EA, D5 1 EA', 'the person chose the rows');
  await a.pick(DOORS);
  ok(a.starts()[1] === 'Count the rows' && a.shown().includes('"Count" reads like a quantity'), 'it starts there again, and says that there is a Count column', a.shown());
}
{
  // the rows were counted because the counts were not in yet: nobody chose that, so the counts are taken once they are there
  const t = new Takeoff(), a = app(t);
  await a.pick('Type,Tag,Count\nA,D1,4\nB,D2,tbd\nC,D3,tbd\n');
  a.choose(0, 'Tag');
  a.add();
  same(list(t), ['D1 1 EA', 'D2 1 EA', 'D3 1 EA'], 'counted by the rows, by tag');
  await a.pick('Type,Tag,Width\nA,D1,900\nB,D2,900\nC,D3,1000\n');
  same(a.starts(), ['Tag', 'Count the rows', 'EA', 1], 'a width that is new in the schedule is no count');
  await a.pick('Type,Tag,Count\nA,D1,4\nB,D2,6\nC,D3,8\n');
  same(a.starts(), ['Tag', 'Count', 'EA', 1], 'the counts are');
  a.add();
  same(list(t), ['D1 4 EA', 'D2 6 EA', 'D3 8 EA'], 'and the same three quantities take them');
  await a.pick('Type,Tag,Count\nA,D1,5\nB,D2,tbd\nC,D3,tbd\n');
  same(a.starts()[1], 'Count', 'a column that was used stays in use, also with most of its cells unreadable');
  ok(a.add().includes('No new number for "D2", "D3"') && list(t).join() === 'D1 5 EA,D2 6 EA,D3 8 EA', 'its tags keep their numbers and are named', list(t));
}
{
  // a takeoff from a version that did not keep the choice: the same schedule goes on from the column its quantities came from
  const earlier = async (csv, ...choose) => {
    const t = new Takeoff(), a = app(t);
    await a.pick(csv);
    choose.forEach((c, i) => a.choose(i, c));
    if (choose.length) a.times(1);
    a.add();
    const j = JSON.parse(JSON.stringify(t.toJSON(), (k, v) => (k === 'cols' ? undefined : v))), was = new Takeoff();
    was.load(j);
    ok(was.state.items.length > 0 && was.state.items.every((i) => !('cols' in i.origin)), 'no choice is kept in it');
    return { t: was, a: app(was) };
  };
  const BEAMS = 'Mark,Length,Count\nB1,2500,4\nB2,varies,6\nB3,4000,8\n';
  same(await start(BEAMS), ['Mark', 'Length', 'm', 0.001], 'a new takeoff: the first column with an amount');
  const b = await earlier(BEAMS, 'Mark', 'Count', 'EA');
  await b.a.pick(BEAMS);
  same(b.a.starts(), ['Mark', 'Count', 'EA', 1], 'one with the counts in it: the counts, not 2.5 m where there were 4');
  ok(b.a.add().includes('0 added, 0 updated, 3 unchanged'), 'and nothing changes', list(b.t));
  const z = await earlier('Tag,Area\nD1,101\nD2,102\nD3,Lobby\n', 'Tag', 'Count the rows', 'EA');
  await z.a.pick('Tag,Area\nD1,101\nD2,102\nD3,Lobby\n');
  ok(z.a.starts()[1] === 'Count the rows' && z.a.shown().includes('"Area" reads like a quantity'), 'counted rows are not turned into square meters: the dialog names the column', z.a.shown());
  const d = await earlier(DOORS);
  await d.a.pick('Tag,Count\nD1,5\nD2,tbd\nD3,9\nD4,tbd\n');
  same(d.a.starts(), ['Tag', 'Count', 'EA', 1], 'a count that is half unreadable now stays where the quantities come from');
  d.a.add();
  same(list(d.t), ['D3 9 EA', 'D2 6 EA', 'D1 5 EA', 'D5 3 EA', 'D4 2 EA'], 'two new numbers, and the other three as they were');
  const r = await earlier(UNREAD, 'Tag', 'Count the rows', 'EA');
  same(list(r.t).join(), 'D1 1 EA,D2 1 EA,D3 1 EA,D4 1 EA,D5 1 EA', 'a takeoff with this fault in it');
  await r.a.pick(UNREAD);
  r.a.add();
  same(list(r.t), ['D1 4 EA', 'D2 1 EA', 'D3 8 EA', 'D4 2 EA', 'D5 3 EA'], 'gets its counts, and D2 keeps the 1 it had');
}
{
  // a takeoff from before the choice was kept, and a damaged file
  const file = (cols) => ({ format: 'cadcraft-quantities', version: 1, app: 'Tag schedule', project: 'walls', made: '2026-12-31T10:00:00Z', items: [{ key: 'tag:w1', name: 'W1', unit: 'SF', qty: 5 }], ...(cols === undefined ? {} : { cols }) });
  for (const [cols, what] of [[undefined, 'none kept'], [null, 'null'], ['Tag', 'text'], [{}, 'empty'], [{ name: 'Tag', qty: 'Net area', unit: 'furlong', mult: 1 }, 'a unit that is none'],
    [{ name: 'Tag', qty: 'Net area', unit: 'SF', mult: 0 }, 'times 0'], [{ name: 'Tag', qty: 'Net area', unit: 'SF', mult: '2' }, 'a multiplier in quotes'], [{ name: 'Tag', qty: 7, unit: 'SF', mult: 1 }, 'a column that is a number']]) {
    const t = new Takeoff(), a = app(t);
    importQuantities(t, readQuantities(file(cols)));
    await a.pick(WALLS, 'walls.csv');
    ok(list(t).join() === 'W1 5 SF' && !('cols' in t.state.items[0].origin) && a.starts()[1] === 'Width', 'a guess: ' + what, [t.state.items[0].origin, a.starts()]);
  }
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
