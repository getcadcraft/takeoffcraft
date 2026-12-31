#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Price memory (prices.js): a rate is only ever used, averaged or compared in the unit it was remembered in; a takeoff brought
 * in with "Learn from a past takeoff" counts from the day it was last saved, not from the moment it was learned; and the same
 * words on a linear, an area and a count item are three prices, each remembered.
 * Run: node bin/test-takeoffcraft-price-memory.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
(await load('i18n.js')).init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { Takeoff } = await load('model.js'), { jobKey } = await load('learn.js'), P = await load('prices.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, { got: a, want: b });

const PTS = { linear: [[0, 0], [10, 0]], area: [[0, 0], [10, 0], [10, 10], [0, 10]], count: [[5, 5]] };
/** A takeoff of one plan (its own job) whose items are priced and used. Rates are 1/10000 of a dollar: 12000 = $1.20. */
const job = (plan, items) => {
  const m = new Takeoff(), hash = plan.repeat(64);
  m.addFile({ hash, name: plan + '.pdf', size: 1, pages: 1 });
  for (const it of items) { const id = m.addItem(it); m.addMark({ item: id, sheet: hash + ':0', pts: PTS[it.type], kind: it.type }); }
  return m.state;
};
const save = (store, state, at) => P.recordJob(store, state, jobKey(state), at).store;
const learn = (store, state, at) => P.recordJob(store, state, jobKey(state), at, { past: true });
/** The memory as a version before this one left it: it did not note which dates are known to be the day of a save. */
const asReleased = (store) => { const s = JSON.parse(JSON.stringify(store)); for (const r of Object.values(s.names)) for (const o of r.obs) delete o.dated; return s; };
const item = (name, type, unit, more = {}) => ({ id: 'i1', name, type, unit, mat: 0, lab: 0, waste: 0, ...more });
const day = (d) => d + 'T12:00:00.000Z';

// ---- units: $1.00 and $1.20 per SF, then $9.90 per SY
{
  const vinyl = (unit, mat, waste = 0) => [{ name: 'Sheet vinyl', type: 'area', unit, mat, waste }];
  let s = save(P.emptyStore(), job('a', vinyl('SF', 10000, 500)), day('2026-01-10'));
  s = save(s, job('b', vinyl('SF', 12000, 700)), day('2026-02-10'));
  s = save(s, job('c', vinyl('SY', 99000)), day('2026-03-10'));
  const plan = (unit, mode) => P.plan(s, [item('Sheet vinyl', 'area', unit)], { mode });

  eq(plan('SY', 'median')[0]?.patch, { mat: 99000, lab: 0 }, 'typical for an item per SY is what was remembered per SY');
  eq(plan('SY', 'last')[0]?.patch, { mat: 99000, lab: 0 }, 'last for an item per SY');
  eq(plan('SF', 'median')[0]?.patch, { mat: 11000, lab: 0, waste: 600 }, 'typical per SF: the middle of $1.00 and $1.20, and of 5% and 7% waste');
  eq(plan('SF', 'last')[0]?.patch, { mat: 12000, lab: 0, waste: 700 }, 'last per SF is the newest job per SF, not the job per SY');
  for (const mode of ['last', 'median']) {
    const p = plan('m²', mode);
    eq([p.length, p.skipped], [0, [{ id: 'i1', name: 'Sheet vinyl', why: 'unit', was: 'SY', is: 'm²' }]], 'nothing per m² is remembered: left alone and said (' + mode + ')');
  }

  const rec = P.find(s, item('Sheet vinyl', 'area', 'SY')).exact;
  const brief = (st) => [st.unit, st.min, st.max, st.jobs, st.differs, st.others];
  eq(brief(P.statsOf(rec, 'SY')), ['SY', 99000, 99000, 1, false, ['SF', 'SF']], 'the range and the number of jobs per SY, and the two jobs per SF left out');
  eq(brief(P.statsOf(rec, 'SF')), ['SF', 10000, 12000, 2, false, ['SY']], 'the range and the number of jobs per SF');
  eq(brief(P.statsOf(rec, 'm²')), ['SY', 99000, 99000, 1, true, ['SF', 'SF']], 'an item per m²: the newest unit is shown, marked as different');
  eq(brief(P.statsOf(rec)), ['SY', 99000, 99000, 1, false, ['SF', 'SF']], 'with no unit asked for: the newest one, never a mix');
  eq(P.unitsOf(rec), ['SY', 'SF'], 'the units a name is remembered in, newest first');
}

// ---- dates: a past takeoff counts from the day it was last saved
{
  const tile = (mat, lab) => [{ name: 'Carpet tile', type: 'area', unit: 'SF', mat, lab }];
  const thisYear = save(P.emptyStore(), job('a', tile(30000, 10000)), day('2026-11-01'));
  const old = job('b', tile(18000, 6000));
  const last = (s) => P.plan(s, [item('Carpet tile', 'area', 'SF')])[0].patch;
  let r = learn(thisYear, old, day('2024-05-06'));
  eq([r.seen, r.changed, r.older], [1, 1, 0], 'an older takeoff is remembered');
  eq(last(r.store), { mat: 30000, lab: 10000 }, 'and this year\'s job is still the last one');
  eq(P.statsOf(r.store.names['carpet tile']).at, day('2026-11-01'), 'the date of the last job');
  eq([r.store.names['carpet tile'].obs.map((o) => o.at)], [[day('2024-05-06'), day('2026-11-01')]], 'each job has its own date');
  eq(last(learn(thisYear, old, day('2026-12-01')).store), { mat: 18000, lab: 6000 }, 'a takeoff last saved after it is the last job');
  eq(last(learn(thisYear, old, '').store), { mat: 30000, lab: 10000 }, 'a file without a date is never the last job');

  // learned by an earlier version, so dated the moment it was learned: picking the file again puts it right
  const wrong = asReleased(save(thisYear, old, day('2026-12-20')));
  eq(last(wrong), { mat: 18000, lab: 6000 }, '(the old job is taken for the last one)');
  r = learn(wrong, old, day('2024-05-06'));
  eq([r.seen, r.changed, last(r.store)], [1, 1, { mat: 30000, lab: 10000 }], 'learning the same file again corrects its date');
  eq(learn(r.store, old, day('2024-05-06')).changed, 0, 'once more changes nothing');
  eq(learn(r.store, old, '').changed, 0, 'and a copy without a date does not take the date away');

  // an older copy of a job that is already remembered
  r = learn(thisYear, job('a', tile(20000, 5000)), day('2026-03-01'));
  eq([r.seen, r.changed, r.older, last(r.store)], [0, 0, 1, { mat: 30000, lab: 10000 }], 'an older copy of the same job does not replace its newer price, and that is counted');
  // the same with an unchanged price: the job stays where it is, in whatever order its copies are learned
  {
    const two = save(save(P.emptyStore(), old, day('2026-09-01')), job('a', tile(30000, 10000)), day('2026-11-01'));
    for (const at of [day('2026-05-01'), '']) {
      r = learn(two, job('a', tile(30000, 10000)), at);
      eq([r.seen, r.older, r.store], [0, 1, two], 'an older copy with the same price does not make the job older (' + (at || 'no date') + ')');
    }
    r = learn(learn(P.emptyStore(), job('a', tile(30000, 10000)), day('2026-05-01')).store, job('a', tile(30000, 10000)), day('2026-11-01'));
    eq([r.changed, P.statsOf(r.store.names['carpet tile']).at], [1, day('2026-11-01')], 'a newer copy with the same price makes it newer');
    eq(P.readStore(JSON.parse(JSON.stringify(two))), two, 'the known dates are read back');
  }
  // a save in the app always replaces its own, also when the clock was set back
  eq(last(save(thisYear, job('a', tile(31000, 10000)), day('2026-10-01'))), { mat: 31000, lab: 10000 }, 'saving the job again with a new price replaces its own');

  // twelve newer jobs: the old one is not kept, and the newest name and unit stay
  let full = P.emptyStore();
  for (let i = 0; i < 12; i++) full = save(full, job('0123456789ab'[i], tile(30000 + i, 0)), day('2026-01-' + String(i + 10)));
  r = learn(full, job('f', [{ name: 'CARPET TILE', type: 'area', unit: 'SY', mat: 90000 }]), day('2020-01-01'));
  eq([r.seen, r.changed, r.older], [0, 0, 1], 'older than the twelve jobs kept: not remembered, and counted');
  eq(r.store, full, 'nothing in the memory changed');
  r = learn(thisYear, job('f', [{ name: 'CARPET TILE', type: 'area', unit: 'SY', mat: 90000 }]), day('2020-01-01'));
  eq([r.store.names['carpet tile'].name, r.store.names['carpet tile'].unit], ['Carpet tile', 'SF'], 'the name and unit shown are the newest job\'s');
}

// ---- the date in the file
{
  const now = Date.parse('2026-12-31T00:00:00.000Z');
  const model = new Takeoff();
  eq(P.savedDate(model.toJSON('2025-02-03T04:05:06.789Z'), now), '2025-02-03T04:05:06.789Z', 'a saved takeoff says when it was saved');
  eq(P.savedDate({ savedAt: '2031-01-01T00:00:00.000Z' }, now), '2026-12-31T00:00:00.000Z', 'a date to come counts as today');
  for (const savedAt of [undefined, null, 7, '', 'yesterday', '2025-13-45T00:00:00Z', '1']) eq(P.savedDate({ savedAt }, now), '', 'no usable date: ' + savedAt);
}

// ---- the same words on another kind of item
{
  const base = (type, unit, mat) => [{ name: 'Base', type, unit, mat }];
  const linear = save(P.emptyStore(), job('a', base('linear', 'LF', 15000)), day('2026-01-10'));
  const r = P.recordJob(linear, job('b', base('count', 'EA', 250000)), jobKey(job('b', [])), day('2026-02-10'));
  eq([r.seen, r.changed, P.count(r.store)], [1, 1, 2], 'a count item "Base" is remembered beside the linear one');
  const s = save(r.store, job('c', base('count', 'EA', 270000)), day('2026-03-10'));
  eq(P.count(s), 2, 'its next job joins it');
  const mat = (store, type, unit) => P.plan(store, [item('BASE', type, unit)])[0]?.patch.mat;
  eq([mat(s, 'linear', 'LF'), mat(s, 'count', 'EA'), mat(s, 'area', 'SF')], [15000, 270000, undefined], 'each kind gets its own price, a third kind none');
  eq(P.find(s, item('Base', 'area', 'SF')).similar, [], 'the same words on another kind are not a similar name');
  eq(P.find(s, item('Wall base', 'count', 'EA')).similar.map((x) => x.type), ['count'], 'a similar name finds the price of its own kind');

  // storage: earlier versions read the first one exactly as before; they pass over the added one
  eq(s.names.base, linear.names.base, 'what was stored before is untouched');
  eq(P.readStore(JSON.parse(JSON.stringify(s))), s, 'the memory reads back the same');
  const added = Object.keys(s.names).filter((k) => k !== P.keyOf(s.names[k].name));
  eq([s.v, added.length], [1, 1], 'the added one is under a key earlier versions do not take for a name');
  eq(P.readStore({ v: 1, names: { 'base|area': s.names[added[0]] } }).names, {}, 'a key of another kind than its record is dropped');

  // forget one, the other stays and is found again
  const f = P.forget(s, 'base');
  eq([P.count(f), mat(f, 'linear', 'LF'), mat(f, 'count', 'EA')], [1, undefined, 270000], 'forgetting the linear one keeps the count one');
  const g = save(f, job('b', base('count', 'EA', 260000)), day('2026-04-10'));
  eq([P.count(g), mat(g, 'count', 'EA')], [1, 260000], 'and its next price goes to the same place');
  eq(P.count(P.forget(s, added[0])), 1, 'forgetting the added one');
}

// ---- the dialog: Learn from a past takeoff, This takeoff, Everything remembered (a page of plain objects, no browser)
{
  class Node0 {
    constructor(tag) { Object.assign(this, { tag, kids: [], dataset: {}, style: {}, attrs: {}, on: {}, disabled: false }); }
    append(...k) { this.kids.push(...k); }
    replaceChildren(...k) { this.kids = k; }
    setAttribute(k, v) { this.attrs[k] = v; }
    addEventListener(k, fn) { this.on[k] = fn; }
    querySelector() { return null; }
    showModal() { this.open = true; }
    get text() { return this.kids.map((k) => k.text ?? k).filter(Boolean).join(' '); }
    all(key) { return [...(key in this.dataset ? [this] : []), ...this.kids.flatMap((k) => (k instanceof Node0 ? k.all(key) : []))]; }
  }
  const kept = {};
  Object.defineProperty(globalThis, 'document', { configurable: true, value: { createElement: (tag) => new Node0(tag) } });
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: (k) => kept[k] ?? null, setItem: (k, v) => { kept[k] = v; } } });
  const { mountPrices } = await load('prices-ui.js');
  const now = new Takeoff(), root = new Node0('main');
  now.addItem({ name: 'Sheet vinyl', type: 'area', unit: 'SY' });
  now.addItem({ name: 'Carpet tile', type: 'area', unit: 'm²' });
  let said = '', picked = null;
  const ui = mountPrices({ root, model: now, status: (x) => { said = x; }, projectTypes: [], modKey: 'Ctrl', host: { openFile: async () => [picked], recent: { refused: async () => {} } } });
  ui.open();
  const learnFile = async (name, plan, savedAt, items) => {
    const m = new Takeoff();
    m.state = job(plan, items); m.state.name = name;
    picked = { name: name + '.takeoffcraft', file: async () => ({ text: async () => JSON.stringify(m.toJSON(savedAt)) }) };
    said = '';
    root.all('pricesLearn')[0].on.click();
    for (let i = 0; i < 50 && !said; i++) await new Promise((r) => setTimeout(r, 5));
    return said;
  };
  const area = (name, unit, mat) => ({ name, type: 'area', unit, mat }), base = (type, mat) => ({ name: 'Base', type, mat });
  await learnFile('Office', 'a', day('2026-10-05'), [area('Sheet vinyl', 'SY', 99000), area('Carpet tile', 'SF', 30000), base('linear', 15000)]);
  eq(await learnFile('Shop', 'b', day('2024-05-06'), [area('Sheet vinyl', 'SF', 10000), area('Carpet tile', 'SF', 18000), base('count', 250000)]),
    'Remembered the prices of 3 items from Shop (1 new). Shop was last saved on May 6, 2024, and its prices count from that day.', 'the status line says the date the prices count from');
  eq(await learnFile('Office', 'a', day('2025-01-02'), [area('Carpet tile', 'SF', 27000)]),
    '1 item keeps its newer remembered prices.', 'and says when an older copy changes nothing');
  eq(await learnFile('Undated', 'c', 'some day', [area('Rug', 'SF', 20000)]),
    'Remembered the price of 1 item from Undated (1 new). Undated does not say when it was saved, so its prices count as the oldest.', 'a file without a date');

  const [vinyl, carpet] = root.all('pricesItem').map((x) => x.text);
  ok(vinyl.includes('Last job: $9.90 material + $0.00 labor. 1 job in another unit (SF) is left out.') && !vinyl.includes('Typical'), 'an item per SY: the job per SY, and the one left out', vinyl);
  ok(carpet.includes('Last job: $3.00') && carpet.includes('Remembered per SF; this item is per m².'), 'an item per m² with prices per SF only: said', carpet);
  eq([root.all('pricesUseLast').map((b) => b.disabled), root.all('pricesUseMedian').map((b) => b.disabled)], [[false, true], [true]], 'and its buttons are off');
  eq(root.all('pricesName').map((x) => x.text.replaceAll(' material + $0.00 labor', '').trim()), ['Base · Linear Last job: $1.50. Per LF.', 'Base · Count Last job: $25.00. Per EA.',
    'Carpet tile Last job: $3.00. Typical: $2.40. 2 jobs, $1.80 to $3.00 a unit in all. Per SF.', 'Rug Last job: $2.00. Per SF.', 'Sheet vinyl Last job: $9.90. Per SY. Last job: $1.00. Per SF.'], 'everything remembered: a line for each unit, and the kind where the words are the same');
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
