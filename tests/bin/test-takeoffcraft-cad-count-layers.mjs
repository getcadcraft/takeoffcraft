#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * CAD count and Layers agree with the sheet: what is taken as a legend's samples is named and can be counted, what a layer that does not
 * plot holds is hidden like any other hidden layer (and can be ticked on), and a text is one object. Goes through the dialog's and the
 * panel's own code (the page is a stand-in here) on small DXF drawings written below; every figure is counted by hand.
 * Run: node bin/test-takeoffcraft-cad-count-layers.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const I18N = await load('i18n.js');
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const same = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), m, a);

class Node {
  constructor(tag) { this.tag = tag; this.kids = []; this.dataset = {}; this.style = {}; this.on = {}; this.checked = false; this.disabled = false; }
  addEventListener(k, f) { this.on[k] = f; }
  setAttribute(k, v) { this[k] = v; }
  append(...kids) { this.kids.push(...kids); }
  replaceChildren(...kids) { this.kids = kids; }
  get children() { return this.kids.filter((k) => k instanceof Node); }
  get textContent() { return this.kids.map((k) => (k instanceof Node ? k.textContent : String(k))).join(' '); }
  set textContent(s) { this.kids = [s]; }
  all(f) { return this.children.flatMap((k) => [...(f(k) ? [k] : []), ...k.all(f)]); }
  querySelector() { return null; }
  closest() { return null; }
}
globalThis.document = { createElement: (tag) => new Node(tag) };
const { openCad, layerShown, sheetRefs, cadLinework } = await load('cadset.js');
const { indexDrawing, hiddenLayers, catalog, countBlocks, countTexts } = await load('cadcount.js');
const { openCadCount } = await load('cadcount-ui.js');
const { mountLayers } = await load('layers-ui.js');
const { cadCatalog, cadCount, cadCountAdd } = await load('agents.js');
const { Takeoff } = await load('model.js');
const { readDxfModel } = await load('dxf-model.js');

// ---- small drawings
const g = (...pairs) => pairs.map(String).join('\n') + '\n';
const layer = (name, o = {}) => g(0, 'LAYER', 2, name, 70, o.frozen ? 1 : 0, 62, o.off ? -7 : 7, 6, 'Continuous') + (o.plot === false ? g(290, 0) : '');
const insert = (name, x, y, on = '0') => g(0, 'INSERT', 8, on, 2, name, 10, x, 20, y, 30, 0);
const text = (s, x, y, on = '0') => g(0, 'TEXT', 8, on, 10, x, 20, y, 30, 0, 40, 2, 1, s);
const mtext = (s, x, y, on = '0') => g(0, 'MTEXT', 8, on, 10, x, 20, y, 30, 0, 40, 2, 71, 1, 1, s);
const rect = (x0, y0, x1, y1, on = '0') => g(0, 'LWPOLYLINE', 8, on, 90, 4, 70, 1, 10, x0, 20, y0, 10, x1, 20, y0, 10, x1, 20, y1, 10, x0, 20, y1);
const line = (x0, y0, x1, y1, on = '0') => g(0, 'LINE', 8, on, 10, x0, 20, y0, 30, 0, 11, x1, 21, y1, 31, 0);
const block = (name, body) => g(0, 'BLOCK', 8, '0', 2, name, 70, 0, 10, 0, 20, 0, 30, 0, 3, name, 1, '') + body + g(0, 'ENDBLK', 8, '0');
const DOOR = block('DOOR', line(0, 0, 3, 0) + line(0, 0, 0, 3)), WINDOW = block('WINDOW', line(0, 0, 4, 0));
const dxf = (entities, { layers = '', blocks = DOOR + WINDOW } = {}) => g(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1015', 9, '$INSUNITS', 70, 2, 0, 'ENDSEC')
  + g(0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LAYER') + layer('0') + layers + g(0, 'ENDTAB', 0, 'ENDSEC')
  + g(0, 'SECTION', 2, 'BLOCKS') + blocks + g(0, 'ENDSEC') + g(0, 'SECTION', 2, 'ENTITIES') + entities + g(0, 'ENDSEC', 0, 'EOF');
const open = (s) => openCad(new TextEncoder().encode(s), 'plan.dxf', { hash: 'a'.repeat(64), readers: { dxf: async (b) => readDxfModel(new TextDecoder().decode(b)) } });

/** The CAD count window on `set`: pick / tick by the words of the row, then say what it shows. */
async function countWindow(set, t = null) {
  let body = null, ok1 = null, done = null;
  const { t: words } = I18N;
  const end = openCadCount({ root: null, t: words, set, sheetIndex: 0, items: [], activeId: null, existingFor: () => [], status() {},
    ask: (_, o) => new Promise((r) => { body = o.body; ok1 = o.onOk; done = r; }), commit: (a) => (t ? t.addCounted(a) : { item: 'x', ids: a.list.map((_x, i) => i) }) });
  const inputs = (type) => body.all((n) => n.tag === 'label').filter((l) => l.children[0]?.type === type);
  const by = (cls) => body.all((n) => n.className === cls)[0];
  return {
    list: () => body.all((n) => n.className === 'tc-cc-list')[0].children.map((li) => li.children[0].textContent.replace(/\s+/g, ' ').trim()),
    empty: () => (body.all((n) => n.className === 'tc-cc-more')[0]?.textContent || ''),
    pick: (name) => { const l = inputs('radio').find((x) => x.children[0].name === 'cc-block' && x.textContent.trim().startsWith(name)); l.children[0].on.change({ target: { checked: true } }); },
    onLayer: (name) => { const s = body.all((n) => n.tag === 'select' && n.on.change && n.all((o) => o.value === name).length)[0]; s.on.change({ target: { value: name } }); },
    tick: (words1, on = true) => { const l = inputs('checkbox').find((x) => x.textContent.includes(words1)); if (!l) return false; l.children[0].on.change({ target: { checked: on } }); return true; },
    tab: (k) => body.all((n) => n.dataset.ccTab === k)[0].on.click(),
    notes: () => by('tc-cc-notes').children.map((n) => n.textContent.replace(/\s+/g, ' ').trim()),
    result: () => by('tc-cc-result').textContent,
    add: async () => { const err = ok1(); done(err ? 'cancel' : 'ok'); return err || (await end).n; },
  };
}
/** The Layers panel on `set`: what each row says, and a tick. */
function layersPanel(set) {
  const box = new Node('div'), menu = Object.assign(new Node('details'), { open: true, querySelector: () => box });
  let drawn = 0;
  const { renderLayers } = mountLayers({ ST: { cur: { file: set, info: { index: 0 } }, cadMod: { sheetRefs, layerShown } }, isCad: () => true, view: { rerender: () => { drawn++; } }, root: { querySelector: () => menu } });
  renderLayers();
  const rows = () => box.all((n) => n.className === 'tc-layers-row');
  const row = (name) => rows().find((r) => r.children[0].dataset.layer === name);
  return {
    says: (name) => { const c = row(name).children; return [c[0].checked, c[3].textContent, c[4].textContent].map((v) => (typeof v === 'string' ? v.trim() : v)); },
    tick: (name, on) => row(name).children[0].on.change({ target: { checked: on } }),
    press: (i) => box.all((n) => n.tag === 'button')[i].on.click(),
    drawn: () => drawn,
  };
}

// ---- a legend in a rectangle of its own: its sample stays out, and the window says which and why
{
  const set = await open(dxf(rect(0, 0, 200, 100) + rect(150, 10, 190, 40) + text('LEGEND', 155, 35) + insert('DOOR', 160, 20) + insert('DOOR', 10, 10) + insert('DOOR', 50, 10) + insert('DOOR', 90, 10)));
  const w = await countWindow(set);
  same(w.list(), ['DOOR 3'], 'three doors are listed, the legend\'s is not');
  same(w.notes(), ['1 block inside the rectangle around “LEGEND” (DOOR) is taken as a legend sample and not counted. Count it too'], 'the one left out is named before anything is picked');
  w.pick('DOOR');
  same(w.result(), '3 found, 3 to add. 1 in the drawing\'s legend left out.', 'the count without the sample');
}

// ---- the sheet border is the only rectangle round the word LEGEND: four real doors and a window
{
  const set = await open(dxf(rect(0, 0, 200, 100) + text('LEGEND', 155, 35) + insert('DOOR', 10, 10) + insert('DOOR', 50, 10) + insert('DOOR', 90, 10) + insert('DOOR', 130, 10) + insert('WINDOW', 20, 60)));
  const t = new Takeoff(), w = await countWindow(set, t);
  same(w.list(), [], 'the rule still leaves them out');
  same(w.empty(), 'The only blocks here are taken as legend samples: see below.', 'the empty list does not say that nothing is placed here');
  same(w.notes(), ['5 blocks inside the rectangle around “LEGEND” (DOOR, WINDOW) are taken as legend samples and not counted. Count them too'], 'all five are named');
  ok(w.tick('around “LEGEND”'), 'they can be ticked');
  same(w.list(), ['DOOR 4', 'WINDOW 1'], 'ticked: they are listed');
  if (w.list().length) {
    w.pick('DOOR');
    same(w.result(), '4 found, 4 to add.', 'and counted');
    same(await w.add(), 4, 'and added');
    same(t.state.marks.length, 4, 'as four marks');
  }
}

// ---- a room with the text KEY and two of the three doors, one of them on a layer of its own
{
  const set = await open(dxf(rect(0, 0, 40, 40) + mtext('KEY', 20, 20) + insert('DOOR', 10, 5) + insert('DOOR', 20, 5, 'A-DOOR') + insert('DOOR', 90, 5), { layers: layer('A-DOOR') }));
  const w = await countWindow(set);
  w.pick('DOOR');
  same(w.result(), '1 found, 1 to add. 2 in the drawing\'s legend left out.', 'one outside the room');
  ok(w.tick('around “KEY”'), 'the two inside can be ticked');
  same(w.result(), '3 found, 3 to add.', 'three with them');
  if (w.list().join() === 'DOOR 3') w.onLayer('A-DOOR');
  same(w.result(), '1 found, 1 to add.', 'one of them on its layer');
  w.tick('around “KEY”', false);
  same(w.result(), '1 found, 1 to add. 2 in the drawing\'s legend left out.', 'unticked: the layer only a sample is on does not stay chosen out of sight');
  w.tab('text');
  same(w.notes(), [], 'texts are counted wherever they are: no note there');

  // the same for an assistant
  same((await cadCatalog(set, 0)).legendLeftOut, [{ name: 'DOOR', count: 2 }], 'cad_catalog names what the list leaves out');
  const n = await cadCount(set, 0, { block: 'DOOR' }), all = await cadCount(set, 0, { block: 'DOOR', legend: 'include' });
  same([n.total, n.legendSkipped, all.total, all.legendSkipped], [1, 2, 3, 0], 'cad_count leaves them out, says so, and counts them when asked');
  const t = new Takeoff(), a = await cadCountAdd(t, set, 0, { block: 'DOOR' }), b = await cadCountAdd(t, set, 0, { block: 'DOOR', legend: 'include' }, { item: 'DOOR' });
  same([a.added, a.legendSkipped, b.added, b.alreadyCounted, t.state.marks.length], [1, 2, 2, 1, 3], 'cad_count_add too: 1, then the 2 others');
}

// ---- an attribute is counted wherever it is, so its tag is offered too
{
  const tag = (v) => g(0, 'ATTRIB', 8, '0', 10, 0, 20, 0, 30, 0, 40, 1, 1, v, 2, 'ITEM', 70, 0);
  const withTag = (x, y, v) => g(0, 'INSERT', 8, '0', 66, 1, 2, 'DOOR', 10, x, 20, y, 30, 0) + tag(v) + g(0, 'SEQEND', 8, '0');
  const ix = (await open(dxf(rect(0, 0, 40, 40) + text('KEY', 20, 20) + withTag(10, 5, 'A3') + withTag(20, 5, 'A3') + withTag(90, 5, 'A3')))).cad.index();
  same([countTexts(ix, ix.all, { text: 'A3' }).total, catalog(ix, ix.all).attributes], [3, [{ tag: 'ITEM', value: 'A3', count: 3 }]], 'the number offered is the number found');
}

// ---- a layer set not to plot, DEFPOINTS, a layer that is off, one that is frozen and an ordinary one
{
  const LAYERS = layer('A-DOOR') + layer('NOPLOT', { plot: false }) + layer('Defpoints') + layer('OFF', { off: true }) + layer('FROZEN', { frozen: true });
  const doors = insert('DOOR', 10, 10, 'A-DOOR') + insert('DOOR', 50, 10, 'A-DOOR') + insert('DOOR', 90, 10, 'NOPLOT') + insert('DOOR', 130, 10, 'NOPLOT') + insert('DOOR', 170, 10, 'Defpoints') + insert('DOOR', 10, 60, 'OFF') + insert('DOOR', 50, 60, 'FROZEN');
  const set = await open(dxf(doors, { layers: LAYERS }));
  const cad = set.cad, ix = cad.index(), names = ['A-DOOR', 'NOPLOT', 'Defpoints', 'OFF', 'FROZEN'];
  const agree = () => names.every((n) => ix.isHidden(n) === !layerShown(cad, n));
  ok(agree(), 'a layer is hidden for a count exactly when the sheet does not draw it', names.map((n) => [n, ix.isHidden(n), layerShown(cad, n)]));
  const w = await countWindow(set);
  w.pick('DOOR');
  same(w.result(), '2 found, 2 to add. 5 on hidden layers left out.', 'two doors are drawn: two are counted');
  same(w.notes(), ['5 on hidden layers (NOPLOT, Defpoints, FROZEN, OFF) are not counted. Count them too'], 'the line names every hidden layer');
  w.tick('on hidden layers');
  same(w.result(), '7 found, 7 to add.', 'all seven when asked for');

  const p = layersPanel(set);
  same(names.map((n) => p.says(n)), [[true, '', '2 objects'], [false, 'does not plot', '2 objects'], [false, 'does not plot', '1 object'], [false, 'off in the file', '1 object'], [false, 'frozen in the file', '1 object']], 'the panel says why each one is hidden');
  const drawn = () => countBlocks(ix, ix.all, { names: ['DOOR'] }).total;
  p.tick('NOPLOT', true);
  same([p.says('NOPLOT'), p.drawn(), drawn(), agree()], [[true, 'does not plot, changed here', '2 objects'], 1, 4, true], 'ticking it draws it and counts its two: 2 + 2');
  p.tick('NOPLOT', false);
  same([p.says('NOPLOT'), drawn(), cad.layerOverride.size], [[false, 'does not plot', '2 objects'], 2, 0], 'unticking it goes back to the file');
  p.tick('OFF', true); p.tick('A-DOOR', false);
  same([p.says('OFF')[0], p.says('A-DOOR')[0], drawn(), agree()], [true, false, 1, true], 'the other layers as before: the one that was off');
  p.tick('OFF', false); p.tick('A-DOOR', true);
  same([cad.layerOverride.size, drawn()], [0, 2], 'and back');
  p.press(0);
  same([drawn(), agree()], [7, true], 'Show all: seven');
  p.press(1);
  same([drawn(), agree()], [2, true], 'Back to the file\'s layers: two');
}

// ---- a block goes by the layer it is placed on, also where its own line is on a layer that shows: said, never silent
{
  const set = await open(dxf(insert('BENCH', 10, 10, 'SHOWN') + insert('BENCH', 50, 10, 'NOPLOT'), { layers: layer('SHOWN') + layer('NOPLOT', { plot: false }), blocks: block('BENCH', line(0, 0, 5, 0, 'SHOWN')) }));
  const w = await countWindow(set);
  w.pick('BENCH');
  same([cadLinework(set.cad, 0).n, w.result()], [2, '1 found, 1 to add. 1 on hidden layers left out.'], 'two are drawn, one is counted and the other is named');
  w.tick('on hidden layers');
  same(w.result(), '2 found, 2 to add.', 'and it can be ticked in');
}

// ---- a linked drawing's own layers: the same answers
{
  const base = readDxfModel(dxf(insert('DOOR', 0, 0, 'NOPLOT') + insert('DOOR', 9, 0, 'OFF') + insert('DOOR', 18, 0), { layers: layer('NOPLOT', { plot: false }) + layer('OFF', { off: true }) }));
  const host = readDxfModel(dxf(insert('base', 0, 0), { blocks: g(0, 'BLOCK', 8, '0', 2, 'base', 70, 4, 10, 0, 20, 0, 30, 0, 3, 'base', 1, 'base.dxf') + g(0, 'ENDBLK', 8, '0') }));
  const { buildSet } = await load('cadset.js');
  const set = buildSet(host, { name: 'host.dxf', hash: 'b'.repeat(64), size: 1, format: 'dxf', xrefs: new Map([['base', base]]) });
  const ix = set.cad.index(), n = () => { const r = countBlocks(ix, ix.all, { names: ['DOOR'] }); return [r.total, r.hiddenSkipped]; };
  same(n(), [1, 2], 'one of its three doors is drawn');
  const p = layersPanel(set);
  p.tick('base|OFF', true);
  same([p.says('base|OFF')[0], n()], [true, [2, 1]], 'its layer that is off can be ticked on');
  p.tick('base|NOPLOT', true);
  same([p.says('base|NOPLOT')[0], n()], [true, [3, 0]], 'and the one that does not plot');
}

// ---- a text is one object: 5 texts on one layer; 1 text, 1 MTEXT and 2 doors on another; 3 texts on one that is off
{
  const set = await open(dxf([1, 2, 3, 4, 5].map((i) => text('A' + i, i * 10, 50, 'NOTES')).join('') + text('E1', 10, 80, 'E-LITE') + mtext('E2', 20, 80, 'E-LITE') + insert('DOOR', 30, 80, 'E-LITE') + insert('DOOR', 40, 80, 'E-LITE') + [1, 2, 3].map((i) => text('X' + i, i * 10, 90, 'OLD')).join(''),
    { layers: layer('NOTES') + layer('E-LITE') + layer('OLD', { off: true }) }));
  const p = layersPanel(set);
  same(['NOTES', 'E-LITE', 'OLD'].map((n) => p.says(n)[2]), ['5 objects', '4 objects', '3 objects'], 'Layers');
  const ix = set.cad.index();
  same(catalog(ix, ix.all).layers.map((l) => [l.name, l.count]), [['NOTES', 5], ['E-LITE', 4], ['OLD', 3]], 'the catalog');
  same(hiddenLayers(ix).map((l) => [l.name, l.count]), [['OLD', 3]], 'and the line about hidden layers');
  const w = await countWindow(set);
  same(w.notes(), ['3 on hidden layers (OLD) are not counted. Count them too'], 'as the window words it');
  same(catalog(ix, ix.all).shapes.filter((s) => s.type !== 'INSERT').map((s) => [s.layer, s.type, s.count]), [['NOTES', 'TEXT', 5], ['OLD', 'TEXT', 3], ['E-LITE', 'TEXT', 1], ['E-LITE', 'MTEXT', 1]], 'texts can still be counted by layer and type');
  same([countTexts(ix, ix.all, { text: 'A3' }).total, countTexts(ix, ix.all, { text: 'A', mode: 'contains' }).total], [1, 5], 'and by what they say');
}

same(I18N.missing(), [], 'every word the window shows is in the language file');
console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
