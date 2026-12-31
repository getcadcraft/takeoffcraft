#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * A price library moved by CSV (Export CSV, then Import CSV) keeps each item's crew and CSI number, so an item priced by
 * a crew costs the same labor after the move. Files without those columns read as they always have.
 * Run: node bin/test-takeoffcraft-library-crew.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
(await load('i18n.js')).init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { readLibraryCsv, libraryCsv, entryFromItem, itemFromEntry, parseCsv } = await load('library.js');
const { Takeoff, estimate } = await load('model.js');
let pass = 0, fail = 0;
const eq = (got, want, m) => { const g = JSON.stringify(got), w = JSON.stringify(want); if (g === w) pass++; else { fail++; console.log('FAIL ' + m + ': got ' + g + ', want ' + w); } };

const PLAN = 'a'.repeat(64), SHEET = PLAN + ':0';
const FOOT = { method: 'calibrated', ftPerUnit: 1, preset: null, label: 'Calibrated', cal: null };   // one drawing unit is one foot
const METER = { ...FOOT, ftPerUnit: 1 / 0.3048 };
/** The estimate row of an item measured on a plan: a run (two points) or a room (four). */
const price = (fields, pts, scale = FOOT) => {
  const t = new Takeoff();
  t.addFile({ hash: PLAN, name: 'plan.pdf', size: 1, pages: 1 });
  t.setScale(SHEET, scale);
  const [item] = t.addItems([fields]);
  t.addMark({ item, sheet: SHEET, pts, kind: fields.type });
  return estimate(t.state).rows[0];
};
const moved = (item) => readLibraryCsv(libraryCsv([entryFromItem(item)]));
const itemOf = (fields) => { const t = new Takeoff(); return t.item(t.addItem(fields)); };

const RUN = [{ x: 0, y: 0 }, { x: 110, y: 0 }];
const wall = itemOf({ name: 'Partition', type: 'linear', unit: 'LF', csi: '09 21 16', mat: 21000, crew: { prod: 20, size: 2, wage: 450000 } });

// 110 LF at 20 LF an hour is 5.5 hours; two people at $45 are 11 worker-hours, $495.00 of labor, $4.50 a foot
{
  eq(price(wall, RUN).labExt, 49500, 'the labor before the move');
  const r = moved(wall);
  const e = r.entries[0];
  eq([r.warnings, r.notes], [[], []], 'a file the library wrote reads back with nothing to say');
  eq(e.crew, { prod: 20, size: 2, wage: 450000 }, 'the crew after the move');
  eq(e.csi, '09 21 16', 'the CSI number after the move');
  const row = price(itemFromEntry(e), RUN);
  eq([row.matExt, row.labExt, row.work?.workerHours], [23100, 49500, 11], 'material, labor and worker-hours after the move');
  eq(libraryCsv(r.entries), libraryCsv([entryFromItem(wall)]), 'exported again, the same file');
}

// 50 m² with 5 % waste is 52.5 m²; at 7 m² an hour 7.5 hours, times three people 22.5 worker-hours at 31.25: 703.125
{
  const tile = itemOf({ name: 'Tile', type: 'area', unit: 'm²', waste: 500, crew: { prod: 7, size: 3, wage: 312500 }, components: [{ name: 'Grout', unit: 'kg', formula: 'A * 0.5', mat: 12000 }] });
  const e = moved(tile).entries[0];
  const room = [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 5 }, { x: 0, y: 5 }];
  eq(price(itemFromEntry(e), room, METER).labExt, 70313, 'an area in m² with waste');
  eq([e.components.length, e.components[0].name], [1, 'Grout'], 'its assembly is still there');
}

// every type, awkward productions and every depth of CSI number
for (const [type, prod, csi] of [['linear', 0.0625, '09'], ['area', 1 / 3, '09 21'], ['count', 1250, '09 21 16'], ['fixed', 0.0000005, '09 21 16.23']]) {
  const it = itemOf({ name: 'Thing', type, csi, crew: { prod, size: 4, wage: 387575 } });
  const { entries: [e], warnings, notes } = moved(it);
  eq([e?.crew, e?.csi, warnings, notes], [it.crew, csi, [], []], `${type}, ${prod} an hour, ${csi}`);
}

// an item without either says so with empty cells, and the first nine columns are where older builds wrote them
{
  const rows = parseCsv(libraryCsv([entryFromItem(wall), entryFromItem(itemOf({ name: 'Base', type: 'linear', lab: 12500 }))]));
  eq(rows[0], ['Item', 'Type', 'Unit', 'Waste %', 'Material per unit', 'Labor per unit', 'Height', 'Component', 'Formula', 'CSI number', 'Crew production per hour', 'Crew size', 'Crew wage per hour each'], 'the columns');
  eq(rows[1], ['Partition', 'Linear', 'LF', '0', '2.1', '4.5', '', '', '', '09 21 16', '20', '2', '45'], 'labor per unit is what the crew comes to, for whoever reads only that');
  eq(rows[2], ['Base', 'Linear', 'LF', '0', '0', '1.25', '', '', '', '', '', '', ''], 'an item with a labor rate');
  const [, base] = readLibraryCsv(libraryCsv([entryFromItem(wall), entryFromItem(itemOf({ name: 'Base', type: 'linear', lab: 12500 }))])).entries;
  eq([base.lab, 'crew' in base, 'csi' in base], [12500, false, false], 'and it comes back without a crew');
}

// a file from an older build
{
  const r = readLibraryCsv('Item,Type,Unit,Waste %,Material per unit,Labor per unit,Height,Component,Formula\r\nPartition,Linear,LF,10,2.1,3.33,"9\'-0""",,\r\n,Component,EA,0,4.25,0,,Studs,ceil(L / 1.333) + N\r\n');
  eq([r.entries, r.warnings], [[{ name: 'Partition', type: 'linear', unit: 'LF', heightFt: 9, waste: 1000, mat: 21000, lab: 33300, components: [{ id: 'c1', name: 'Studs', unit: 'EA', formula: 'ceil(L / 1.333) + N', waste: 0, mat: 42500, lab: 0 }] }], []], 'reads as it did');
}

/** One row under the columns a crew needs → its entry, and what the import says. */
const HEAD = 'Item,Type,Unit,Labor per unit,CSI number,Crew production per hour,Crew size,Crew wage per hour each';
const read = (row, head = HEAD) => { const r = readLibraryCsv(`${head}\nWall,${row}\nPlain,Linear,LF,1\n`); return { e: r.entries.find((x) => x.name === 'Wall'), warnings: r.warnings, notes: r.notes }; };

// edited in a spreadsheet: the crew sets the labor, and a labor rate that says something else is pointed out
{
  const wage = read('Linear,LF,4.5,,20,2,50');
  eq([wage.e.crew?.wage, wage.e.lab, wage.warnings], [500000, 50000, []], 'a new wage: 2 x $50 / 20 is $5.00');
  eq(wage.notes, ['row 2: labor comes from its crew, $5.00 per unit; the labor rate $4.50 is not used'], 'and the old rate beside it is said');
  eq(read('Linear,LF,,,20,2,45').notes, [], 'an empty labor rate needs no note');
  const rate = read('Linear,LF,4.5,,,2,45');
  eq([rate.e.lab, 'crew' in rate.e, rate.notes], [45000, false, []], 'no production: labor by the rate, $4.50');
  eq(read('Linear,LF,"$1,000.00",,"0.5",10,$50.00').e.crew, { prod: 0.5, size: 10, wage: 500000 }, 'amounts as a spreadsheet shows them');
  eq(read('Linear,LF,,,"1,250",2,45').e.crew?.prod, 1250, 'a production with a thousands comma');
}

// a crew that cannot be read would price labor wrong: the row is left out, and it says which and why
for (const [row, why] of [
  ['Linear,LF,4.5,,fast,2,45', 'Type how much the crew puts in per hour, more than 0.'],
  ['Linear,LF,4.5,,0,2,45', 'Type how much the crew puts in per hour, more than 0.'],
  ['Linear,LF,4.5,,-20,2,45', 'Type how much the crew puts in per hour, more than 0.'],
  ['Linear,LF,4.5,,20,,45', 'Type a crew size from 1 to 1000.'],
  ['Linear,LF,4.5,,20,2.5,45', 'Type a crew size from 1 to 1000.'],
  ['Linear,LF,4.5,,20,2,', 'Type an amount like 12.50.'],
  ['Linear,LF,4.5,,20,2,abc', 'Type an amount like 12.50.'],
  ['Linear,LF,4.5,,20,2,200000', 'That amount is too large.'],
]) {
  const r = read(row);
  eq([r.e, r.warnings, r.notes], [undefined, ['row 2: ' + why], []], row);
}
{
  const r = readLibraryCsv('Item,Type,Unit,Component,Formula,Crew production per hour,Crew size,Crew wage per hour each\nDoor,Count,EA,,,,,\nWall,Linear,LF,,,x,2,45\n,Component,EA,Studs,L,,,\n');
  eq([r.entries.length, r.entries[0].components.length, r.warnings.length], [1, 0, 2], 'the parts of a row left out do not go to the item above it');
}

// CSI numbers: a spreadsheet drops the zero of a division; one that is no CSI number is left out of the item, and said
eq(read('Linear,LF,1,9,,,').e.csi, '09', 'division 9');
eq(read('Linear,LF,1,09  21 16,,,').e.csi, '09 21 16', 'spaces as the item editor takes them');
{
  const r = read('Linear,LF,1,gypsum,,,');
  eq([r.e.lab, 'csi' in r.e, r.warnings, r.notes], [10000, false, [], ['row 2: Type a CSI MasterFormat number like 09 21 16, or leave it empty.']], 'not a CSI number');
}

// somebody's own price list that happens to name a crew size reads as before
{
  const r = read('Linear,LF,4.5,3,8', 'Item,Type,Unit,Labor per unit,Crew size,Wage');
  eq([r.e.lab, 'crew' in r.e, r.warnings, r.notes], [45000, false, [], []], 'a crew size with no production');
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
