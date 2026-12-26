#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * test-takeoffcraft-file-names.mjs — DC.130: the command-line and assistant tools name project files as the apps do.
 * A new takeoff is .takeoffcraft; the older .takeoff.json and .civilcraft.json still open and keep their names.
 * Runs the real tool code (tools/cli/, tools/cli/headless/, tools/mcp/server.mjs) on files from fixtures/; no browser.
 *
 * tools.mjs also loads CadCraft's agents.js, and the site tools need CivilCraft's modules. A repository that has neither gets
 * small stand-ins for those two apps only, written to a temporary folder; the real ones are used when they are there
 * (CADCRAFT_APPS=<folder>, as headless/apps.mjs reads it).
 *
 *   node bin/test-takeoffcraft-file-names.mjs
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const load = (rel) => import(new URL('../' + rel, import.meta.url).href);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'takeoffcraft-names-'));
const at = (name) => path.join(TMP, name);
const read = (name) => fs.readFileSync(at(name));

let pass = 0, fail = 0;
const ok = (cond, name, got) => { if (cond) pass++; else { fail++; console.log('  FAIL ' + name + (got === undefined ? '' : ' — got ' + JSON.stringify(got))); } };
const has = (text, part, name) => ok(String(text).includes(part), name, text);

const STAND_INS = {
  cadcraft: { 'agents.js': "export const BLOCK_INSERT_SCHEMA = { type: 'object', properties: {}, required: [] };" },
  civilcraft: {
    'project.js': `export class Project {
  constructor() { this.state = { name: 'Site', units: 'ft' }; }
  static fromJSON(o) { const project = new Project(); project.state = { name: o.name, units: o.units }; return { project, notes: [] }; }
  toJSON() { return { format: 'civilcraft-project', ...this.state }; }
}`,
    'points.js': 'export const parsePoints = () => ({ points: [], bad: [] });',
    'civil-agent.js': "export const civilTools = (app) => [{ name: 'site_describe', group: 'read', title: 'Describe the site', description: 'The site.', run: () => ({ ...app.project().state, points: { count: 0, groups: [] }, surfaces: {}, alignments: [], pads: 0, parcels: 0 }) }];",
    'landscape/ls-agent.js': 'export const landscapeTools = () => [];',
    'landscape/plants.js': 'export const readPlants = () => ({ library: { species: [] } });',
    'powerline/pl-agent.js': 'export const powerlineTools = () => [];',
    'powerline/library.js': 'export const starterLibrary = () => [];',
    'water-agent.js': 'export const waterTools = () => [];',
  },
};
const { appDir } = await load('tools/cli/headless/apps.mjs');
const missing = Object.keys(STAND_INS).filter((app) => { try { appDir(app); return false; } catch { return true; } });
if (missing.length && !process.env.CADCRAFT_APPS) {
  for (const app of missing) {
    for (const [file, code] of Object.entries(STAND_INS[app])) {
      const to = at(path.join('apps', app, file));
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.writeFileSync(to, code);
    }
  }
  process.env.CADCRAFT_APPS = at('apps');
  console.log('  note: stand-ins for the modules of ' + missing.join(' and ') + ' (not in this repository)');
}

const fixture = (from, to) => fs.copyFileSync(path.join(ROOT, 'fixtures', from), at(to));
fixture('cad/kitchen-count.dxf', 'kitchen.dxf');
fixture('showcase/takeoffcraft-kitchen-bid.takeoff.json', 'bid.takeoff.json');
fixture('showcase/civilcraft-garden.civilcraft.json', 'garden.civilcraft.json');

// ---- the takeoff session ------------------------------------------------------------------------------------------
const { TakeoffSession } = await load('tools/cli/headless/takeoff.mjs');
const drawn = await TakeoffSession.openDrawing(new Uint8Array(read('kitchen.dxf')), 'kitchen.dxf');
ok(drawn.name === 'kitchen.takeoffcraft' && drawn.summary().file === 'kitchen.takeoffcraft', 'a new takeoff on a drawing is <drawing>.takeoffcraft', drawn.name);
ok((await TakeoffSession.open(drawn.save())).name === 'takeoff.takeoffcraft', 'a takeoff opened from bytes with no name is takeoff.takeoffcraft');

// ---- the assistant tools, through the dispatcher the MCP server uses ----------------------------------------------
const { createDispatcher, TOOL_GROUPS } = await load('tools/mcp/core.mjs');
const { createEnv, headlessTools } = await load('tools/cli/headless/tools.mjs');
const env = createEnv({ roots: [TMP] });
const d = createDispatcher({ server: { name: 'cadcraft', title: 'CadCraft', version: '0' }, allowed: () => TOOL_GROUPS });
for (const t of headlessTools(env)) d.tool(t);
const call = async (name, args) => {
  const r = await d.call(name, args, { client: { name: 'test' } });
  return r.isError ? { error: r.structuredContent?.error?.message || r.content?.[0]?.text } : r.structuredContent;
};
const described = Object.fromEntries(d.list().map((t) => [t.name, t.description]));
const TAKEOFF = [/\.takeoffcraft/, '.takeoff.json'], SITE = [/\.civilcraft(?!\.json)/, '.civilcraft.json'];
for (const [tool, [now, older]] of [['takeoff_open', TAKEOFF], ['takeoff_save', TAKEOFF], ['site_open', SITE], ['site_save', SITE]]) {
  ok(!!described[tool].match(now), tool + ' names the new extension', described[tool]);
  has(described[tool], older, tool + ' says ' + older + ' still works');
}

const fresh = await call('takeoff_open', { path: 'kitchen.dxf' });
ok(fresh.file === 'kitchen.takeoffcraft', 'takeoff_open on a drawing: the new takeoff is kitchen.takeoffcraft', fresh.file ?? fresh.error);
has(fresh.note, 'a .takeoffcraft path', 'takeoff_open on a drawing says to save it as .takeoffcraft');
const saved = await call('takeoff_save', { doc: fresh.doc, path: 'kitchen.takeoffcraft' });
ok(path.basename(saved.path || '') === 'kitchen.takeoffcraft', 'takeoff_save writes the .takeoffcraft file', saved);
const again = await call('takeoff_open', { path: 'kitchen.takeoffcraft' });
ok(path.basename(again.file || '') === 'kitchen.takeoffcraft' && again.items === 0, 'takeoff_open opens a .takeoffcraft', again);

const old = await call('takeoff_open', { path: 'bid.takeoff.json' });
ok(old.items === 7 && old.marks === 21, 'takeoff_open opens an older .takeoff.json', old);
const kept = await call('takeoff_save', { doc: old.doc });
ok(path.basename(kept.path || '') === 'bid.takeoff.json', 'saved with no path, it keeps its older name', kept);
ok(!!(await call('takeoff_save', { doc: old.doc, path: 'bid.json' })).error && !fs.existsSync(at('bid.json')), 'a takeoff is still not saved under another ending');

const site = await call('site_open', { path: 'garden.civilcraft.json' });
ok(site.name === 'Hillside garden', 'site_open opens an older .civilcraft.json', site);
const siteKept = await call('site_save', { doc: site.doc });
ok(path.basename(siteKept.path || '') === 'garden.civilcraft.json', 'saved with no path, it keeps its older name', siteKept);
ok(!(await call('site_save', { doc: site.doc, path: 'garden.civilcraft' })).error && (await call('site_open', { path: 'garden.civilcraft' })).name === 'Hillside garden', 'the same site saves and opens as .civilcraft');
fs.writeFileSync(at('site.xml'), '<LandXML/>');
fs.writeFileSync(at('site.dat'), '');
has((await call('site_open', { path: 'site.xml' })).error, 'open a .civilcraft project (or an older .civilcraft.json)', 'the LandXML message names .civilcraft');
has((await call('site_open', { path: 'site.dat' })).error, 'CivilCraft opens .civilcraft projects (and older .civilcraft.json ones)', 'the unknown file message names .civilcraft');

// ---- the command line ---------------------------------------------------------------------------------------------
const node = (script, args, input) => spawnSync(process.execPath, [path.join(ROOT, script), ...args], { encoding: 'utf8', input, timeout: 60000 });
const cli = (...args) => node('tools/cli/cadcraft.mjs', args);
const info = (name) => { const r = cli('info', at(name), '--json'); try { return JSON.parse(r.stdout); } catch { return { error: r.stderr }; } };
ok(info('kitchen.takeoffcraft').name === 'kitchen', 'cadcraft info reads .takeoffcraft');
ok(info('bid.takeoff.json').items === 7, 'cadcraft info reads an older .takeoff.json');
ok(info('garden.civilcraft.json').name === 'Hillside garden', 'cadcraft info reads an older .civilcraft.json');
ok(info('garden.civilcraft').name === 'Hillside garden', 'cadcraft info reads .civilcraft');

const help = cli('--help').stdout;
has(help, '.takeoffcraft · .civilcraft · .partcraft.json', 'the help for info names .takeoffcraft and .civilcraft');
has(help, 'the older names .takeoff.json and .civilcraft.json are read too', 'the help for info says the older names are read');
has(help, 'cadcraft convert <site.civilcraft|points.csv> <out.xml>', 'the help for LandXML names .civilcraft');
has(help, 'JSON project file (.takeoffcraft, .civilcraft, .detailcraft, .json, …)', 'the help for merge names the project files');
fs.writeFileSync(at('notes.txt'), 'x');
has(info('notes.txt').error, '.takeoffcraft (or .takeoff.json), .civilcraft (or .civilcraft.json)', 'cadcraft info names both spellings when it refuses a file');

// ---- the MCP server's instructions, and the merge driver on .takeoffcraft files -------------------------------------
const hello = node('tools/mcp/server.mjs', ['--root', TMP], JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } }) + '\n');
let instructions = hello.stderr;
try { instructions = JSON.parse(hello.stdout.split('\n')[0]).result.instructions; } catch { /* the check below shows what came instead */ }
has(instructions, 'a .takeoffcraft or older .takeoff.json', 'the server\'s instructions name both');

// ---- the JavaScript library opens a new takeoff under the name the tools give it, and the older name ----------------
const { open } = await load('tools/mcp/lib.mjs');
for (const name of ['kitchen.takeoffcraft', 'bid.takeoff.json']) {
  let got;
  try { const session = await open(at(name)); got = session.kind; await session.close(); } catch (e) { got = e.message; }
  ok(got === 'takeoff', 'the library\'s open() opens ' + name, got);
}

const base = JSON.parse(read('bid.takeoff.json').toString('utf8'));
const ours = structuredClone(base), theirs = structuredClone(base);
ours.name = 'Renamed by us';
theirs.items[0].name = 'Renamed by them';
for (const [name, value] of Object.entries({ base, ours, theirs })) fs.writeFileSync(at(name + '.takeoffcraft'), JSON.stringify(value, null, 1));
const merge = node('tools/cli/merge.mjs', [at('base.takeoffcraft'), at('ours.takeoffcraft'), at('theirs.takeoffcraft')]);
const merged = JSON.parse(read('ours.takeoffcraft').toString('utf8'));
ok(merge.status === 0 && merged.name === 'Renamed by us' && merged.items[0].name === 'Renamed by them', 'cadcraft merge merges .takeoffcraft files', merge.stdout + merge.stderr);

fs.rmSync(TMP, { recursive: true, force: true });
console.log('\n' + pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
