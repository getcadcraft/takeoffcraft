#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * An estimate CSV imported into the price library: every item keeps its height or depth and its own assembly, so the same
 * drawing taken off with the imported items comes to the same quantities and the same cents. The lines of the file that are no
 * items (headings, subtotals, bid summary, sign-off) are not reported as rows that could not be read; every other line is.
 * Expected values are worked out in the comments. One drawing unit is one foot.
 * Run: node bin/test-takeoffcraft-estimate-into-library.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
const words = (f) => JSON.parse(fs.readFileSync(path.join(APP, 'lang', f), 'utf8'));
const EN = words('en.json');
const speak = (locale, more = {}) => I18N.init({ locale, strings: { ...EN, ...more } });
speak('en');
const { Takeoff, baseEstimate } = await load('model.js');
const { estimateCsv } = await load('export.js');
const { parseCsv, readLibraryCsv, libraryCsv, itemFromEntry } = await load('library.js');
const { parseRate, parseLength } = await load('units.js');
let pass = 0, fail = 0;
const eq = (got, want, m) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) pass++; else { fail++; console.log('FAIL ' + m + ':\n   got ' + g + '\n  want ' + w); } };

const PLAN = 'a'.repeat(64), SHEET = PLAN + ':0';
const $ = (v) => parseRate(v).rate4;
const ft = (v) => parseLength(v).ft;
const box = (w, h) => [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
const run = (l) => [{ x: 0, y: 0 }, { x: l, y: 0 }];
const part = (name, unit, formula, mat, lab = '') => ({ id: name, name, unit, formula, mat: $(mat), lab: $(lab) });
/** Items and what is drawn for each ([kind, points]) → a takeoff. */
function takeoff(list) {
  const t = new Takeoff();
  t.addFile({ hash: PLAN, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });
  const ids = t.addItems(list.map((x) => x.item));
  list.forEach((x, i) => { for (const [kind, pts] of x.draw || []) t.addMark({ item: ids[i], sheet: SHEET, pts, kind }); });
  return t;
}
const rows = (t) => baseEstimate(t.state).rows.map((r) => `${r.name}: ${r.error || +r.qty.toFixed(4)} ${r.unit} $${(r.total / 100).toFixed(2)}`);
/** Exported, imported into the library, and the same drawing taken off with the imported items. */
function again(list, csv = estimateCsv(takeoff(list).state)) {
  const lib = readLibraryCsv(csv);
  const drawn = (e) => list.find((x) => x.item.name === e.name)?.draw.filter(([kind]) => kind === e.type);
  return { lib, rows: rows(takeoff(lib.entries.map((e) => ({ item: itemFromEntry(e), draw: drawn(e) })))) };
}

const WALL = { item: { name: 'Interior wall type A', type: 'linear', heightFt: 9, components: [part('Gypsum board', 'sheets', 'ceil(A * 2 / 32)', '14.98', '22')] }, draw: [['linear', run(120)]] };
const SLAB = { item: { name: 'Slab', type: 'area', heightFt: ft('4"'), components: [part('Concrete', 'CY', 'A * H / 27', '185')] }, draw: [['area', box(30, 20)]] };
const CURB = { item: { name: 'Curb', type: 'linear', heightFt: 0.5, mat: $('12') }, draw: [['linear', run(40)]] };
const ROOM = { item: { name: 'Room 101', type: 'area', mat: $('2'), conds: [{ kind: 'count', unit: 'EA', mat: $('80') }], components: [part('Tile cartons', 'EA', 'ceil(A * 1.1 / 15)', '40')] }, draw: [['area', box(20, 10)], ['count', [{ x: 5, y: 5 }]], ['count', [{ x: 9, y: 5 }]]] };
const JOB = [WALL, SLAB, CURB, ROOM];
// wall 120 LF × 9' = 1,080 SF; both faces 2,160 ÷ 32 = 67.5 → 68 sheets × $36.98 = $2,514.64
// slab 600 SF × 1/3' ÷ 27 = 7.4074 CY × $185 = $1,370.37;  curb 40 LF × $12 = $480
// room 200 SF × $2 = $400, 2 of it counted × $80 = $160, tile 200 × 1.1 ÷ 15 = 14.7 → 15 cartons × $40 = $600
const FIGURES = ['Interior wall type A: 120 LF $0.00', 'Gypsum board: 68 sheets $2514.64', 'Slab: 600 SF $0.00', 'Concrete: 7.4074 CY $1370.37', 'Curb: 40 LF $480.00',
  'Room 101: 200 SF $400.00', 'Room 101: 2 EA $160.00', 'Tile cartons: 15 EA $600.00'];

// every item, height and assembly comes over: the same drawing comes to the same figures
{
  eq(rows(takeoff(JOB)), FIGURES, 'the job as it was taken off');
  const file = parseCsv(estimateCsv(takeoff(JOB).state));
  eq([file[0].join(), file[1].at(-1), file[3].at(-1)], ['Item,Type,Unit,Quantity,Waste %,Qty with waste,Material per unit,Labor per unit,Material,Labor,Total,Notes', 'Height 9\'-0"; Wall area 1080 SF', 'Depth 0\'-4"; Perimeter 100 LF'], 'the file: the columns it always had, with the height or depth in Notes');
  const { lib, rows: got } = again(JOB);
  eq(lib.entries.map((e) => [e.name, e.type, e.heightFt, e.components.map((c) => c.name).join()]), [['Interior wall type A', 'linear', 9, 'Gypsum board'], ['Slab', 'area', 1 / 3, 'Concrete'], ['Curb', 'linear', 0.5, ''],
    ['Room 101', 'area', 0, 'Tile cartons'], ['Room 101', 'count', 0, '']], 'what the library holds: heights, a depth, and the assembly on the item it belongs to, not on its second kind');
  eq(lib.warnings, [], 'no row is reported as skipped');
  eq(lib.noHeight, [], 'and no height is missing');
  // the second kind is an item of its own in a library, so it comes after the room's tile
  eq(got.slice().sort(), FIGURES.slice().sort(), 'the same drawing with the imported items: the same quantities and cents');
}

// heights come back exactly: a formula that rounds up goes over on the smallest difference
for (const [name, unit, height, run1, formula, want] of [
  ['8.9 ft: 890 SF ÷ 10 = 89', 'LF', '8.9', 100, 'ceil(A / 10)', 89],                                        // 8'-10 13/16", the nearest 1/16", would make 90
  ['2.7 m: 108 m² × 2 ÷ 2.88 = 75', 'm', '2.7 m', 40 / 0.3048, 'ceil(A * 2 / 2.88)', 75],
  ['9\' on a wall in meters: 40 m × 2.7432 m = 109.728 m² ÷ 2.7432 = 40', 'm', '9\'', 40 / 0.3048, 'ceil(A / 2.7432)', 40],
  ['100 mm on a wall in feet: 100 LF × 0.3281 ft × 0.3048 = 10', 'LF', '100 mm', 100, 'ceil(A * 0.3048)', 10],
  ['2400 mm on a wall in feet: 7.874 ft × 304.8 = 2,400 ÷ 600 = 4', 'LF', '2400 mm', 100, 'ceil(H * 304.8 / 600)', 4],                  // 7.874016 ft would make 5
  ['8\'-10 13/16" on a wall in meters: 106.8125 in × 25.4 = 2,713.0375 mm', 'm', '8\'-10 13/16"', 40 / 0.3048, 'ceil(H * 1000 / 2713.0375)', 1],
]) {
  const list = [{ item: { name: 'Wall', type: 'linear', unit, heightFt: ft(height), components: [part('Board', 'EA', formula, '1')] }, draw: [['linear', run(run1)]] }];
  const board = (r) => r.find((x) => x.startsWith('Board'));
  eq([board(rows(takeoff(list))), board(again(list).rows)], [`Board: ${want} EA $${want}.00`, `Board: ${want} EA $${want}.00`], 'taken off, and with the imported item: ' + name);
  const kept = readLibraryCsv(libraryCsv(readLibraryCsv(estimateCsv(takeoff(list).state)).entries)).entries[0];
  eq(+kept.heightFt.toFixed(10), +ft(height).toFixed(10), 'and through the library\'s own Export CSV: ' + name);
}

// a file from before heights were in it reads as it did, and says whose height is not in it
const OLD = ['Item,Type,Unit,Quantity,Waste %,Qty with waste,Material per unit,Labor per unit,Material,Labor,Total,Notes',
  'Interior wall type A,Linear,LF,120,0,120,0,0,0,0,0,Wall area 1080 SF',
  '  Gypsum board,Component,sheets,68,0,68,14.98,22,1018.64,1496,2514.64,Formula: ceil(A * 2 / 32)',
  'Slab,Area,SF,600,0,600,0,0,0,0,0,Perimeter 100 LF',
  '  Concrete,Component,CY,7.4074,0,7.4074,185,0,1370.37,0,1370.37,Formula: A * H / 27',
  'Curb,Linear,LF,40,0,40,12,0,480,0,480,Wall area 20 SF',
  'Room 101,Area,SF,200,0,200,2,0,400,0,400,Perimeter 60 LF',
  'Room 101,Count,EA,2,0,2,80,0,160,0,160,"count marks of this item, priced on their own"',
  '  Tile cartons,Component,EA,15,0,15,40,0,600,0,600,Formula: ceil(A * 1.1 / 15)',
  'Job total,,,,,,,,4029.01,1496,5525.01,', '', 'Not signed off by a person.', ''].join('\r\n');
{
  const lib = readLibraryCsv(OLD);
  eq([lib.entries.length, lib.entries[3].components.length, lib.entries[4].components.length, lib.warnings], [5, 1, 0, []], 'an older file: five items, the tile on the room, no row reported');
  eq(lib.noHeight, ['Interior wall type A', 'Slab', 'Curb'], 'the items whose height or depth it does not give (a wall area or a formula shows they had one)');
}
// a list with a Height column says for itself which have none; one without the column is told
eq(readLibraryCsv('Item,Type,Height,Component,Formula\nWall,Linear,,,\n,,,Board,ceil(A / 32)\n').noHeight, [], 'an empty Height in a list that has the column is the person\'s own');
eq(readLibraryCsv('Item,Type,Component,Formula\nWall,Linear,,\n,,Board,ceil(A / 32)\nTrim,Linear,,\n,,Base,ceil(L / 8)\nFloor,Area,,\n,,Tile,A\n').noHeight, ['Wall'], 'no Height column: only the item whose assembly needs one');

// a person's own note that only looks like one of the estimate's is no height, and no reason to report the row
{
  const r = readLibraryCsv('Item,Type,Notes\nFence,Linear,Height varies\nDitch,Linear,Depth to match\n');
  eq([r.entries.map((e) => e.heightFt), r.warnings, r.noHeight], [[0, 0], [], []], 'notes like "Height varies"');
  const n = readLibraryCsv('Item,Type,Notes\nWall,Linear,Height 2400\nFence,Linear,Height 6 ft\n');
  eq(n.entries.map((e) => e.heightFt), [0, 6], 'a height with no unit is not taken for 2,400 feet; one with its unit is read');
  eq(readLibraryCsv('Item,Type,Notes\nCeiling tile,Area,Height 10 ft\nSlab,Area,Depth 4 in\n').entries.map((e) => +e.heightFt.toFixed(4)), [0, 0.3333], 'the height a ceiling hangs at is not its depth');
}

// the estimate's own lines that are no items, in every form the export has
{
  const names = (lib) => lib.entries.map((e) => e.name).join();
  const t = takeoff([...JOB, { item: { name: 'Paint', type: 'area' }, draw: [['area', box(10, 10)]] }]);      // no rate: the export counts those lines
  t.setBid({ tax: 825, overhead: 1000, profit: 1000, bond: 150 });
  const csv = estimateCsv(t.state);
  eq(['Bid summary', 'Overhead', 'Lines with a quantity and no rate: 1', 'Not signed off by a person.'].filter((x) => !parseCsv(csv).some((r) => r[0] === x)), [], 'the export has a bid summary, a no-rate line and a sign-off line');
  const lib = readLibraryCsv(csv);
  eq([names(lib), lib.warnings], ['Interior wall type A,Slab,Curb,Room 101,Room 101,Paint', []], 'and none of them is an item or a skipped row');

  const { setDefaults } = await load('defaults-hook.js');
  const office = { 'all.schedule.group': 'type', 'all.schedule.totals': 'groups', 'all.schedule.headings': 'upper' };
  setDefaults({ get: (id) => office[id] });
  const grouped = estimateCsv(t.state);
  setDefaults(null);
  eq(['TYPE: Linear', 'Subtotal (3)', 'TYPE: Area'].filter((x) => !parseCsv(grouped).some((r) => r[0] === x)), [], 'laid out by the office standard: headings and subtotals');
  const g = readLibraryCsv(grouped);
  eq([names(g), g.warnings, g.entries.map((e) => e.components.length).join()], ['Interior wall type A,Curb,Slab,Room 101,Room 101,Paint', [], '1,0,1,1,0,0'], 'they are not items or skipped rows either, and the assemblies stay with their items');
}
// what a person typed into the file is still reported when it cannot be read
{
  const head = OLD.split('\r\n')[0];
  const read = (...lines) => { const r = readLibraryCsv([head, 'Curb,Linear,LF,40,0,40,12,0,480,0,480,', ...lines].join('\r\n')); return [r.entries.length, r.warnings.map((w) => w.split(' is not')[0])]; };
  const total = 'Job total,,,,,,,,480,0,480,';
  eq(read('Dumpster,,,1,,1,500,,500,,500,', total), [1, ['row 3: type "—"']], 'a line with a rate and no type');
  eq(read('Dumpster,,,,,,,,,,500,', total), [1, ['row 3: type "—"']], 'a line with a total alone, among the items');
  eq(read(total, 'Dumpster,,,1,,1,500,,500,,500,'), [1, ['row 4: type "—"']], 'a line with a rate and no type under the job total');
  eq(read(total, 'Gravel,Volume,,,,,,,,,,'), [1, ['row 4: type "Volume"']], 'a type that is none');
  eq(read(total, 'Carpet,Area,,,,,,,,,,'), [2, []], 'an item added under the job total is read');
  eq(read('ACME Interiors,Subcontract,LS,1,0,1,0,0,0,0,3600,', total), [1, ['row 3: type "Subcontract"']], 'a subcontractor\'s bid is no price per unit');
  eq(readLibraryCsv('Item,Type,Unit\nFlooring,,\nCurb,Linear,LF\n').warnings.length, 1, 'a line with a name alone in a price list');
}
// an item that cannot be read takes its assembly with it: its parts do not land on the item above
{
  const r = readLibraryCsv('Item,Type,Unit,Material per unit,Component,Formula\nCurb,Linear,LF,12,,\nWall,Linear,LF,abc,,\n,,EA,4,Studs,ceil(L / 1.333)\nBase,Linear,LF,3,,\n,,EA,1,Clips,L\n');
  eq([r.entries.map((e) => e.name + ' ' + e.components.map((c) => c.name).join('+')), r.warnings.map((w) => w.slice(0, 6))], [['Curb ', 'Base Clips'], ['row 3:', 'row 4:']], 'an unreadable rate: the wall and its studs are reported, the curb gets no studs');
  const second = readLibraryCsv(OLD.replace('2,0,2,80,', '2,0,2,abc,'));
  eq([second.entries.at(-1).name, second.entries.at(-1).components.length, second.warnings.length], ['Room 101', 1, 1], 'an unreadable rate on the second kind: only that row is reported, the tile stays on the room');
}
// in another language the file reads back in that language, with the heights still in English there
{
  speak('de', words('de.json'));
  const csv = estimateCsv(takeoff(JOB).state);
  const lib = readLibraryCsv(csv);
  eq([csv.startsWith('Item,Type'), lib.entries.map((e) => [e.type, +e.heightFt.toFixed(4), e.components.length].join(' ')), lib.warnings, lib.noHeight], [false, ['linear 9 1', 'area 0.3333 1', 'linear 0.5 0', 'area 0 1', 'count 0 0'], [], []], 'the German file');
  speak('de', { ...words('de.json'), 'x.note.height': 'Höhe {value}', 'x.note.depth': 'Tiefe {value}' });
  eq(readLibraryCsv(csv).entries.map((e) => +e.heightFt.toFixed(4)), [9, 0.3333, 0.5, 0, 0], 'and it still reads once German has its own words for them');
  speak('en');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
