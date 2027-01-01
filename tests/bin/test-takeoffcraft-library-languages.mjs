#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * The price library reads the app's own two files back in every language the app has: the estimate CSV and the library's
 * Export CSV. A language may use one word for two of their columns, as Tajik does for the estimate's Item and the library's
 * Component. Every item, height, waste, rate, crew and assembly comes back, and no line is reported as unreadable.
 * Run: node bin/test-takeoffcraft-library-languages.mjs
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
const { Takeoff } = await load('model.js');
const { estimateCsv } = await load('export.js');
const { parseCsv, readLibraryCsv, libraryCsv } = await load('library.js');
let pass = 0, fail = 0;
const eq = (got, want, m) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) pass++; else { fail++; console.log('FAIL ' + m + ':\n   got ' + g + '\n  want ' + w); } };

// rates are in 1/10000 of a dollar, waste in 1/100 of a percent: $2.10 is 21000, 10 % is 1000
const part = (id, name, unit, formula, waste, mat, lab) => ({ id, name, unit, formula, waste, mat, lab });
const entry = (name, type, unit, heightFt, waste, mat, lab, components = []) => ({ name, type, unit, heightFt, waste, mat, lab, components });
const WALL = entry('Partition type A', 'linear', 'LF', 9, 1000, 21000, 33300, [part('c1', 'Gypsum board', 'sheets', 'ceil(A * 2 / 32)', 500, 149800, 220000), part('c2', 'Studs', 'EA', 'ceil(L / 1.333) + N', 0, 42500, 0)]);
const SLAB = entry('Slab', 'area', 'm²', 0.5, 750, 300000, 0, [part('c1', 'Concrete', 'CY', 'A * H / 27', 0, 1850000, 125000)]);
const ROOM = entry('Room 101', 'area', 'SF', 0, 0, 20000, 11000, [part('c1', 'Tile cartons', 'EA', 'ceil(A * 1.1 / 15)', 0, 400000, 0)]);
const DOOR = entry('Door 3070', 'count', 'EA', 0, 0, 3500000, 450000);
const BASE = entry('Base', 'linear', 'LF', 0, 250, 12500, 24000);                       // labor by crew: 3 people at $40 put in 50 LF an hour, $120 / 50 = $2.40
const CREW = { prod: 50, size: 3, wage: 400000 };
const LAMP = entry('Lamps in the room', 'count', 'EA', 0, 0, 800000, 0);

const PLAN = 'a'.repeat(64), SHEET = PLAN + ':0';
const run = (l) => [{ x: 0, y: 0 }, { x: l, y: 0 }], box = (w, h) => [{ x: 0, y: 0 }, { x: w, y: 0 }, { x: w, y: h }, { x: 0, y: h }];
const job = new Takeoff();
job.addFile({ hash: PLAN, name: 'plan.pdf', size: 1, pages: 1 });
job.setScale(SHEET, { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null });
const ids = job.addItems([WALL, SLAB, { ...ROOM, conds: [{ kind: 'count', unit: 'EA', mat: LAMP.mat }] }, DOOR, { ...BASE, crew: CREW, csi: '09 65 13' }]);
[['linear', run(120)], ['area', box(30, 20)], ['area', box(20, 10)], ['count', run(1).slice(1)], ['linear', run(80)]].forEach(([kind, pts], i) => job.addMark({ item: ids[i], sheet: SHEET, pts, kind }));
job.addMark({ item: ids[2], sheet: SHEET, pts: [{ x: 5, y: 5 }], kind: 'count' });
job.setBid({ tax: 825, overhead: 1000, profit: 1000, bond: 150 });
// the estimate gives an item's second kind a row of its own, and a crew's labor as the rate it comes to
const ESTIMATE = [WALL, SLAB, ROOM, { ...LAMP, name: ROOM.name }, DOOR, BASE];
// in the library: a crew, a CSI number, and a labor rate nobody gave
const LIBRARY = [WALL, SLAB, ROOM, { ...DOOR, lab: 0, blank: ['lab'] }, { ...BASE, crew: CREW, csi: '09 65 13' }];

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const read = (csv) => { const r = readLibraryCsv(csv); return sorted(r.ok ? [r.entries, r.warnings, r.notes, r.noHeight] : r.error); };
const all = (entries) => sorted([entries, [], [], []]);

const files = fs.readdirSync(path.join(APP, 'lang')).filter((f) => f.endsWith('.json'));
for (const f of files) {
  const locale = f.slice(0, -5);
  speak(locale, words(f));
  eq(read(estimateCsv(job.state)), all(ESTIMATE), locale + ': the estimate CSV');
  eq(read(libraryCsv(LIBRARY)), all(LIBRARY), locale + ': the library CSV');
}

// one word for the estimate's Item and the library's Component, whatever the language's own words are
speak('en', { 'x.head.item': 'Element', 'lib.head.component': 'Element', 'lib.head.name': 'Article' });
eq([parseCsv(estimateCsv(job.state))[0][0], parseCsv(libraryCsv(LIBRARY))[0][7]], ['Element', 'Element'], 'both files have the word');
eq(read(estimateCsv(job.state)), all(ESTIMATE), 'the word alone: the item');
eq(read(libraryCsv(LIBRARY)), all(LIBRARY), 'beside a column that names the items: the component');
const CURB = entry('Curb', 'linear', 'LF', 0, 0, 120000, 0, [part('c1', 'Mix', 'CY', 'L * H', 0, 1500000, 0)]);
const two = (head) => read(head + '\nCurb,Linear,LF,0,12,0,,\n,,CY,0,150,0,Mix,L * H\n');
const moved = (head) => read(head + '\n,,Curb,Linear,LF,0,12,0\nMix,L * H,,,CY,0,150,0\n');
eq(two('Element,Type,Unit,Waste %,Material per unit,Labor per unit,Element,Formula').slice(0, 2), [sorted([CURB]), []], 'the word twice: the first column is the item, the later one the component');
eq(moved('Element,Formula,Article,Type,Unit,Waste %,Material per unit,Labor per unit').slice(0, 2), [sorted([CURB]), []], 'the component column before the column that names the items');
eq(moved('Element,Formula,Item,Type,Unit,Waste %,Material per unit,Labor per unit').slice(0, 2), [sorted([CURB]), []], 'the same with the English name for the items');
eq(two('Article,Type,Unit,Waste %,Material per unit,Labor per unit,Element,Formula,Part').slice(0, 2), [sorted([CURB]), []], 'a column of part numbers after it is not the component');
// a list whose item column has a name the app does not know stays refused: its parts are not taken for items
eq(two('Thing,Type,Unit,Waste %,Material per unit,Labor per unit,Element,Formula'), 'it needs a header row with an Item (or Name) column.', 'no column that names the items');

// two columns of one file under the same word are told apart by their order
speak('en', { 'lib.head.waste': 'Share', 'lib.head.height': 'Share' });
eq(read(libraryCsv(LIBRARY)), all(LIBRARY), 'one word for Waste % and Height');

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
