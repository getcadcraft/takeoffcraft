#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
// lane: light
/**
 * TakeoffCraft: the color of a selected mark's corner handles (0.15 VX.9) without a browser. Marks have no layer; they take the color of
 * their item (3:1 fallback; Global switch off = the normal handle color). No file format change.
 *   node bin/test-takeoffcraft-layer-color.mjs
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(ROOT, 'public_html/assets/apps/takeoffcraft/dev');
let pass = 0, fail = 0;
const ok = (c, what, d) => { if (c) pass++; else { fail++; console.log('  FAIL  ' + what + (d !== undefined ? ' - ' + JSON.stringify(d).slice(0, 300) : '')); } };

const H = await import(path.join(APP, 'handles-item-to.js'));
ok(H.markHandleColor({ color: '#B3122E' }, true, '#ffffff', '#1e48c8') === '#B3122E', 'on: the handles take the item color');
ok(H.markHandleColor({ color: '#B3122E' }, false, '#ffffff', '#1e48c8') === '#1e48c8', 'off: the one normal color');
ok(H.markHandleColor(null, true, '#ffffff', '#1e48c8') === '#1e48c8' && H.markHandleColor({}, true, '#ffffff', '#1e48c8') === '#1e48c8', 'a mark with no item color: the normal color');
ok(H.markHandleColor({ color: 'red' }, true, '#ffffff', '#1e48c8') === '#1e48c8', 'a color that is not #rrggbb: the normal color');
ok(H.markHandleColor({ color: '#F4F4F4' }, true, '#ffffff', '#1e48c8') === '#1e48c8', 'a color under 3:1 on the background: the normal color');
ok(H.markHandleColor({ color: '#F4F4F4' }, true, '#101010', '#1e48c8') === '#F4F4F4', 'the same color on a dark background shows, so it is used');
const mem = (v) => ({ getItem: () => v });
ok(H.readHandlesSetting(mem(null)) && !H.readHandlesSetting(mem('{"handlesLayer":false}')) && H.readHandlesSetting(mem('{bad')), 'the Global switch: on unless it is false');
console.log(pass + ' passed, ' + fail + ' failed');
process.exit(fail ? 1 : 0);
