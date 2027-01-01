#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * Opening a PDF that is already open says so and nothing else: no error, the plan stays listed once and in Recent files, the
 * second reading of it is closed, and the other files picked in the same Open still open. Read with the app's own pdf.js.
 * Run: node bin/test-takeoffcraft-open-twice.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const VENDOR = path.join(REPO, 'public_html/assets/vendor');
const load = (f) => import(pathToFileURL(f).href);
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };

const I18N = await load(path.join(APP, 'i18n.js'));
I18N.init({ strings: JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8')) });
const { mountFiles } = await load(path.join(APP, 'files-ui.js'));
const { Takeoff } = await load(path.join(APP, 'model.js'));
const PDFLib = await load(path.join(VENDOR, 'pdf-lib/current/pdf-lib.esm.js'));
// The Node build of the same pdf.js version where the tests' packages are installed, else the build the app ships (needs a recent Node).
const legacy = path.join(REPO, 'tools/takeoffcraft-test/node_modules/pdfjs-dist/legacy/build');
const build = fs.existsSync(legacy) ? legacy : path.join(VENDOR, 'pdfjs/current/build');
const pdfjs = await load(path.join(build, 'pdf.mjs'));
pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(path.join(build, 'pdf.worker.mjs')).href;
globalThis.requestAnimationFrame ??= (fn) => setTimeout(fn, 0);

/** One page of its own size, so two plans never have the same contents. */
const pdf = async (w) => { const d = await PDFLib.PDFDocument.create(); d.addPage([w, 792]); return d.save(); };
const plan = (bytes, name) => new File([bytes], name, { type: 'application/pdf' });
const A = await pdf(612), B = await pdf(500), C = await pdf(400);

/** The app's own file opening with an empty takeoff; what the page would show is written down. */
function app() {
  const seen = { status: [], refused: [], errors: [], tasks: [], shown: [] };
  const files = [], model = new Takeoff();
  const reader = { getDocument: (o) => { const task = pdfjs.getDocument(o); seen.tasks.push(task); return task; } };
  const { openFiles } = mountFiles({
    ST: { pdfjs: reader, cur: null, sheets: [] }, ui: { hint: {} }, urls: {}, model, files, CAD_RE: /\.(dwg|dxf)$/i, isCad: (f) => !!f.cad, snaps: new Map(),
    status: (s) => seen.status.push(s), busy() {}, ready: Promise.resolve(), refresh() {}, root: null,
    rebuildSheets() {}, showSheet: async (key) => { seen.shown.push(key); },
  });
  const open = async (...list) => {
    const was = console.error;
    console.error = (e) => { if (e instanceof Error) seen.errors.push(e.message); };   // not Node's own notices
    try { await openFiles(list, { onRefused: (f) => seen.refused.push(f.name) }); } finally { console.error = was; }
  };
  return { seen, files, model, open, names: () => files.map((f) => f.name).join(), listed: () => model.state.files.map((f) => f.name).join() };
}

// the same plan opened again, under another name
{
  const a = app();
  await a.open(plan(A, 'plan.pdf'));
  ok(a.names() === 'plan.pdf' && !a.seen.status.length, 'a plan opens', a.seen.status);
  await a.open(plan(A, 'plan copy.pdf'));
  ok(a.seen.status.join('|') === 'plan copy.pdf is already open.', 'the status line says it is already open, and nothing else', a.seen.status);
  ok(!a.seen.errors.length, 'no error', a.seen.errors);
  ok(!a.seen.refused.length, 'it is not reported as a file the app could not open (that takes it off Recent files)', a.seen.refused);
  ok(a.names() === 'plan.pdf' && a.listed() === 'plan.pdf', 'the plan is open and listed once', [a.names(), a.listed()]);
  ok(a.seen.tasks.length === 2 && a.seen.tasks[1].destroyed && !a.seen.tasks[0].destroyed, 'the second reading is closed, the first is not', a.seen.tasks.map((x) => x.destroyed));
  const page = await a.files[0].doc.getPage(1);
  ok((await page.getOperatorList()).fnArray !== undefined, 'the open plan is still read');
}

// other files of the same Open, before and after the one that is open
{
  const a = app();
  await a.open(plan(A, 'plan.pdf'));
  await a.open(plan(B, 'before.pdf'), plan(A, 'plan.pdf'), plan(C, 'after.pdf'));
  ok(a.names() === 'plan.pdf,before.pdf,after.pdf' && a.listed() === a.names(), 'the other files open', [a.names(), a.listed()]);
  ok(a.seen.status.join('|') === 'plan.pdf is already open.', 'one message, for the plan that was open', a.seen.status);
  ok(a.seen.shown.at(-1) === a.files[1].hash + ':0', 'the first new plan is shown', a.seen.shown);
  ok(!a.seen.errors.length && !a.seen.refused.length, 'nothing is reported as failed', [a.seen.errors, a.seen.refused]);
}

// a file that cannot be read is still an error, and still leaves Recent files
{
  const a = app();
  await a.open(plan(new TextEncoder().encode('not a plan'), 'broken.pdf'));
  ok(!a.files.length && a.seen.errors.length === 1 && a.seen.refused.join() === 'broken.pdf' && a.seen.status.length === 1 && a.seen.status[0].includes('broken.pdf'), 'a broken PDF is refused with a message', [a.seen.errors, a.seen.refused, a.seen.status]);
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
