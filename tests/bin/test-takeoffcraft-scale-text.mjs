#!/usr/bin/env node
/* SPDX-License-Identifier: Apache-2.0 */
/**
 * "From the sheets' text": a number in a text of its own before a scale (a detail, view or sheet number) is not read as the
 * whole part of the scale. "DETAIL 1" above 1/2" = 1'-0" is 1/2" = 1'-0", not 1 1/2" = 1'-0" (three times too large: every
 * length one third, every area one ninth). Where the text leaves both readings open, the dialog names both and does not
 * tick the sheet. The same for the digits of a metric scale: a letter-spaced 1 : 1 0 0 is 1:100, never 1:1.
 * The text items are what pdf.js gives for pages drawn in Helvetica (positions, sizes and widths in points).
 * Run: node bin/test-takeoffcraft-scale-text.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP = path.join(REPO, 'public_html/assets/apps/takeoffcraft/dev');
const load = (f) => import(pathToFileURL(path.join(APP, f)).href);
const { sheetScale, pageText } = await load('scaletext.js');
const { presetFtPerUnit } = await load('units.js');
let pass = 0, fail = 0;
const ok = (c, m, x) => { if (c) pass++; else { fail++; console.log('FAIL ' + m + (x !== undefined ? ' — ' + JSON.stringify(x) : '')); } };
const eq = (got, want, m) => ok(got === want, m + ' → ' + want, got);

const HALF = '1/2" = 1\'-0"', QUARTER = '1/4" = 1\'-0"', EIGHTH = '1/8" = 1\'-0"', ONE_AND_HALF = '1 1/2" = 1\'-0"';
/** A text item: its text, where its baseline starts, its type size and its width. `up` = written up the page (turned 90°). */
const item = (str, x, y, size, width, up = false) => ({ str, dir: 'ltr', transform: up ? [0, size, -size, 0, x, y] : [size, 0, 0, size, x, y], width, height: size, hasEOL: false });
/** pdf.js's own items between two texts: a line end (empty) and a gap on a line (one space). */
const lineEnd = (x, y, size) => ({ ...item('', x, y, size, 0), hasEOL: true });
const gap = (x, y, size, width, up = false) => ({ ...item(' ', x, y, size, width, up), height: 0 });
/** What a sheet gets: its preset, "a or b" when the text leaves both open, or why it gets none. */
const says = (r) => (r.preset ? r.preset + (r.or ? ' or ' + r.or : '') : r.why);
const page = (...items) => says(sheetScale(pageText({ items })));
const text = (s) => says(sheetScale(s));
const OPEN = 'a1-1/2 or a1/2';

// a title or a number on the line above the scale
eq(page(item('ENLARGED PLAN', 144, 330, 18, 151.04), lineEnd(144, 306, 12), item(HALF, 144, 306, 12, 58.51)), 'a1/2', 'ENLARGED PLAN above 1/2" = 1\'-0"');
{
  const got = page(item('DETAIL 1', 144, 330, 18, 78.03), lineEnd(144, 306, 12), item(HALF, 144, 306, 12, 58.51));
  eq(got, 'a1/2', 'DETAIL 1 above 1/2" = 1\'-0"');
  // by hand: a 12 in line on paper is 864 pt; at 1/2" to the foot it is 12 / 0.5 = 24 ft; read as 1 1/2" it would be 12 / 1.5 = 8 ft
  ok(!/ or /.test(got) && Math.abs(presetFtPerUnit(got) * 864 - 24) < 1e-9, 'with the scale read from that sheet, a 12 in line on paper is 24 ft', presetFtPerUnit(got.split(' ')[0]) * 864);
}
eq(page({ ...item('1', 144, 322, 12, 6.67), hasEOL: true }, item(HALF, 144, 306, 12, 58.51)), 'a1/2', 'a view number 1 above 1/2" = 1\'-0"');
eq(page({ ...item('3', 144, 322, 12, 6.67), hasEOL: true }, item(QUARTER, 144, 306, 12, 58.51)), 'a1/4', 'a view number 3 above 1/4" = 1\'-0"');
eq(page(item('A-101', 144, 330, 18, 48.02), lineEnd(144, 306, 12), item(EIGHTH, 144, 306, 12, 58.51)), 'a1/8', 'sheet number A-101 above 1/8" = 1\'-0"');
eq(page({ ...item('SHEET 2 OF 12', 144, 322, 12, 86.7), hasEOL: true }, item(QUARTER, 144, 306, 12, 58.51)), 'a1/4', 'SHEET 2 OF 12 above 1/4" = 1\'-0"');
eq(page(item('DETAIL 1 ', 144, 322, 12, 55.36), item(HALF, 144, 306, 12, 58.51)), 'a1/2', 'a space typed after DETAIL 1 changes nothing');
eq(page(item('DETAIL 1 -', 144, 322, 12, 59.35), item(HALF, 144, 306, 12, 58.51)), 'a1/2', 'nor does a dash');
eq(page(item('1', 144, 315, 18, 10.01), item(HALF, 144, 306, 9, 43.88)), 'a1/2', 'a large 1 close above a small scale note');
eq(page(item('DETAIL 1', 330, 144, 18, 78.03, true), item(HALF, 354, 144, 12, 58.51, true)), 'a1/2', 'DETAIL 1 and the scale written up the page');

// a number on the scale's own line, away from it
eq(page(item('1', 113, 298, 24, 13.34), gap(126.34, 298, 24, 17.66), item(HALF, 144, 298, 9, 43.88)), 'a1/2', 'a view number in its bubble, left of 1/2" = 1\'-0"');
eq(page(item('DETAIL 1', 144, 306, 12, 52.02), gap(196.02, 306, 12, 38.56), item(HALF, 234.58, 306, 12, 58.51)), 'a1/2', 'DETAIL 1, a wide gap, 1/2" = 1\'-0"');

// a mixed number written as one is still read
eq(page(item(ONE_AND_HALF, 144, 306, 12, 68.52)), 'a1-1/2', '1 1/2" = 1\'-0" as one text');
eq(page(item('DETAIL 1', 144, 330, 18, 78.03), lineEnd(144, 306, 12), item(ONE_AND_HALF, 144, 306, 12, 68.52)), 'a1-1/2', 'DETAIL 1 above 1 1/2" = 1\'-0"');
eq(page(item('SCALE: ' + ONE_AND_HALF, 144, 306, 12, 114.54)), 'a1-1/2', 'SCALE: 1 1/2" = 1\'-0" as one text');
eq(text('SCALE ' + ONE_AND_HALF), 'a1-1/2', 'SCALE 1 1/2" = 1\'-0"');
eq(text('1-1/2" = 1\'-0"'), 'a1-1/2', '1-1/2" = 1\'-0"');
eq(text('ENLARGED DETAIL 1-1/2" = 1\'-0"'), 'a1-1/2', 'a dash inside the number: 1-1/2" after a title');
eq(text('2 1/4" = 1\'-0"'), 'none', 'a mixed number that is no preset scale');

// both readings are open: both are named
eq(text('DETAIL ' + ONE_AND_HALF), OPEN, 'DETAIL 1 1/2" = 1\'-0" on one line');
eq(text('A1 1/2" = 1\'-0"'), OPEN, 'a 1 that ends a word: A1');
eq(text('A-1-1/2" = 1\'-0"'), OPEN, 'a 1 that ends a word: A-1');
eq(text('1 - 1/2" = 1\'-0"'), OPEN, 'a dash with spaces between the number and the fraction');
eq(page(item('1', 144, 306, 12, 6.67), gap(150.67, 306, 12, 3.3), item(HALF, 153.97, 306, 12, 58.51)), OPEN, 'a 1 in another typeface right before 1/2" = 1\'-0"');
eq(page(item('1', 144, 306, 12, 6.67), gap(150.67, 306, 12, 12), item(HALF, 162.67, 306, 12, 58.51)), OPEN, 'a 1 of the same size, a few spaces before 1/2" = 1\'-0"');
eq(page(item('1', 144, 306, 12, 6.67), item('1', 151.67, 310.5, 7, 3.89), item('/', 155.56, 308, 7, 1.95), item('2', 157.51, 305, 7, 3.89), item('" = 1\'-0"', 161.9, 306, 12, 41.83)), OPEN, 'a 1 and a small raised fraction');
eq(page(item('1', 354, 144, 12, 6.67, true), gap(354, 150.67, 12, 3.3, true), item(HALF, 354, 153.97, 12, 58.51, true)), OPEN, 'the same up the page');
eq(page({ ...item('SCALE: 1', 144, 320, 12, 52.69), hasEOL: true }, item(HALF, 144, 306, 12, 58.51)), OPEN, 'SCALE: 1 above 1/2" = 1\'-0" (one notation on two lines)');
{
  // letter-spaced text: pdf.js gives each wide gap as a text of its own, so the 1 of 1 1/2" stands as far off as a view number would
  const spaced = (...parts) => {
    let x = 144;
    return parts.flatMap(([str, width, after]) => {
      const it = item(str, x, 306, 12, width), sp = gap(x + width, 306, 12, after);
      x += width + after;
      return after ? [it, sp] : [it];
    });
  };
  eq(page(...spaced(['1', 6.67, 15.34], ['1 / 2 "', 38.94, 15.34], ['=', 7.01, 15.34], ['1 \' - 0 "', 47.89, 0])), OPEN, '1 1/2" = 1\'-0" with half the type size between the letters');
  eq(page(...spaced(['1', 6.67, 22.54], ['1', 6.67, 9.6], ['/', 3.34, 9.6], ['2', 6.67, 9.6], ['"', 4.26, 9.6], ['=', 7.01, 9.6], ['1', 6.67, 9.6], ['\'', 2.29, 9.6], ['-', 4, 9.6], ['0', 6.67, 9.6], ['"', 4.26, 0])), OPEN, '1 1/2"=1\'-0" with 0.8 of the type size between the letters');
  eq(page(...spaced(['1', 6.67, 15.34], ['1/2"', 17.6, 15.34], ['=', 7.01, 15.34], ['1\'-0"', 23.4, 0])), OPEN, '1 1/2" = 1\'-0" with wide spaces between the words');
  eq(page(item('D E T A I L', 144, 330, 12, 54.01), gap(198.01, 330, 12, 8.14), { ...item('1', 206.15, 330, 12, 6.67), hasEOL: true }, ...spaced(['1 / 2 "', 28.14, 8.14], ['=', 7.01, 8.14], ['1 \' - 0 "', 33.49, 0])), 'a1/2', 'a letter-spaced DETAIL 1 above a letter-spaced 1/2" = 1\'-0"');
}
eq(text('A-101 ' + EIGHTH), 'a1/8', 'only one reading is a preset scale: A-101 1/8" = 1\'-0"');
{
  const r = sheetScale('SCALE: 1/4" = 1\'-0"\nDETAIL ' + ONE_AND_HALF);
  ok(says(r) === 'a1/4' && r.why === 'several' && r.others.join() === 'a1-1/2,a1/2', 'a sheet that says 1/4" either way gets it, with both readings of the other scale named', r);
  eq(text('DETAIL ' + ONE_AND_HALF + '\nSECTION B\n1/4" = 1\'-0"'), 'a1-1/2 or a1/2', 'said as often, the first on the sheet counts: it is open');
  eq(text('DETAIL ' + ONE_AND_HALF + '\nSCALE: ' + ONE_AND_HALF), 'a1-1/2', 'said for sure more often than not: 1 1/2" = 1\'-0"');
}

// the text after a scale is not part of it either
eq(page({ ...item('1/4" = 1\'', 144, 306, 12, 43.58), hasEOL: true }, item('4" CONC. SLAB', 144, 290, 12, 86.95)), 'a1/4', '1/4" = 1\' above 4" CONC. SLAB (1\'-4" would be 3/16")');
eq(page({ ...item('NOTE 1:', 144, 306, 12, 46.68), hasEOL: true }, item('50 mm INSULATION', 144, 290, 12, 112.02)), 'none', 'NOTE 1: above 50 mm INSULATION');

// a metric scale in letter-spaced text: all its digits, never only the first
/** Characters with a gap after each, as pdf.js gives them from 0.6 of the type size on: [text, width, gap after it]. */
const apart = (...parts) => {
  let x = 144;
  return parts.flatMap(([str, width, after]) => {
    const it = item(str, x, 306, 12, width), sp = gap(x + width, 306, 12, after);
    x += width + after;
    return after ? [it, sp] : [it];
  });
};
eq(page(item('1 : 1 0 0', 144, 306, 12, 39.62)), 'm100', '1:100 with 0.2 of the type size between the characters');
eq(page(item('1 : 5 0', 144, 306, 12, 30.55)), 'm50', '1:50, the same');
eq(page(item('S C A L E 1 : 1 0 0', 144, 306, 12, 90.71)), 'm100', 'SCALE 1:100 with 0.15');
eq(page(...apart(['S C A L E', 48.95, 8.14], ['1 : 1 0 0', 39.62, 0])), 'm100', 'SCALE 1:100 with 0.2');
eq(page(...apart(['1', 6.67, 8.14], [':', 3.34, 8.14], ['2 0 0', 24.82, 0])), 'm200', '1 : 200 with 0.2');
eq(page(...apart(['S', 8, 9.6], ['C', 8.66, 9.6], ['A', 8, 9.6], ['L', 6.67, 9.6], ['E', 8, 22.54], ['1', 6.67, 9.6], [':', 3.34, 9.6], ['1', 6.67, 9.6], ['0', 6.67, 9.6], ['0', 6.67, 0])), 'm100', 'SCALE 1:100 with 0.8');
for (const [s, want] of [['1 : 1', 'm1'], ['1 : 5', 'm5'], ['1 : 1 0', 'm10'], ['1 : 2 5', 'm25'], ['1 : 7 5', 'm75'], ['1 : 2 5 0', 'm250'], ['1 : 1 0 0 0', 'm1000'], ['( 1 : 5 0 )', 'm50'], ['1 : 5 0 @ A 1', 'm50'], ['1 : 5 0 / A 1', 'm50']]) eq(text(s), want, s);
for (const s of ['1 : 1 5', '1 : 1 2 5 0', '1 : 5 0 0 0', '1 : 2 . 5', '1 : 1 2 . 5', '1 : 2 , 5', '1 : 1 0 : 3 0']) eq(text(s), 'none', s + ' is no preset scale: nothing is made of its first digits');
{
  const r = sheetScale('1 : 1 0 0 1 : 5 0');
  ok(r.preset === 'm100' && !r.or && r.others.join() === 'm50', 'two letter-spaced scales in a row', r);
}
eq(text('1 : 5 , 1 : 1 0 0'), 'm5', 'a list: 1 : 5 , 1 : 1 0 0');
// where the digits after it may be another number, both are named
eq(text('SCALE 1 : 5 0'), 'm50 or m5', 'SCALE 1 : 5 0: the word beside it is not letter-spaced');
eq(text('SCALE 1 : 2 5 PLACES'), 'm25 or m2', 'SCALE 1 : 2 5 PLACES');
eq(text('1 : 2 5 PLACES'), 'm25 or m2', '1 : 2 5 PLACES');
eq(text('PLAN 2 1 : 5 0'), 'm50 or m5', 'PLAN 2 1 : 5 0');
eq(text('SCALE 1:1 000'), 'm1000 or m1', '1:1 000, a space for the thousands');
eq(text('SCALE 1:5 0'), 'm50 or m5', 'SCALE 1:5 0');
eq(text('SC ALE 1:1 00'), 'm100 or m1', 'spacing just at the limit: pdf.js sees only some of the gaps');
eq(page(...apart(['S C', 20.1, 7.2], ['A L', 18.1, 7.2], ['E', 8, 20.14], ['1 :', 17.2, 7.2], ['1', 6.67, 7.2], ['0', 6.67, 7.2], ['0', 6.67, 0])), 'm100 or m1', 'the same at 0.6 of the type size');
eq(page(...apart(['1 : 1 0', 30.55, 7.2], ['0', 6.67, 0])), 'm100 or m10', 'its last digit in a text of its own close by');
eq(page(item('SCALE', 144, 306, 12, 39.34), ...[['1', 260], [':', 285], ['5', 310], ['0', 335]].map(([s, x]) => item(s, x, 306, 12, 6.67))), 'm50 or m5', 'its characters far apart, after the word SCALE');
eq(page(...apart(['1', 6.67, 8.14], [':', 3.34, 8.14], ['1 0', 15.74, 8.14], ['0', 6.67, 0])), 'm100 or m10', 'a letter-spaced 1 : 10 and a 0 close by');
eq(page(item('1:5', 144, 306, 12, 16.68), item('0', 160.68, 306, 12, 6.67)), 'm50 or m5', '1:50 in two typefaces');
eq(page(item('1:1', 144, 306, 12, 16.68), item('25', 160.68, 306, 12, 13.34)), 'none', '1:125 in two typefaces is not 1:1');
for (const s of ['SCALE 1:15 0', '1 : 75 0', '1:1 25', '1:2 5 00', 'SCALE 1:2 500', 'SCALE 1:1 250', 'SCALE 1 : 5 000', 'SCALE 1:10 000', 'SCALE 1:1,000', 'SCALE 1:2,5', "SCALE 1:1'000", 'SCALE 1:2’500']) eq(text(s), 'none', s + ' is no preset scale, or may be none');
// a scale that is no preset, on a sheet that says a preset too: it is named, and the preset is not ticked when it is the sheet's main scale
for (const [s, want, others, unread] of [
  ['SCALE 1:2 500\nDETAIL A 1:50', 'm50', '1:2 500', true], ['SCALE 1:200 0\n1:50', 'm50', '1:200 0', true], ['SCALE 1:5 000\n1 : 5 0', 'm50', '1:5 000', true],
  ['SCALE 1 : 2 . 5\n1:10', 'm10', '1 : 2 . 5', true], ["SCALE 1:1'000\n1:20", 'm20', "1:1'000", true], ['SCALE 1:1,000\n1:20\n1:10', 'm20', '1:1,000,m10', true],
  ['SCALE 1:100\nKEY PLAN 1:1 250', 'm100', '1:1 250', false], ['SCALE 1:100\nSLOPE 1:1,5', 'm100', '1:1,5', false], ['SCALE 1:100\n1:2500', 'm100', '', false],
]) {
  const r = sheetScale(s);
  ok(r.preset === want && !r.or && r.others.join() === others && r.unread === unread, JSON.stringify(s) + ' → ' + want + ', also ' + others + (unread ? ', not ticked' : ''), r);
}
// another number after it is not part of it
eq(page(item('1 : 1', 144, 306, 12, 21.48), gap(165.48, 306, 12, 30), item('0', 195.48, 306, 12, 6.67)), 'm1', '1 : 1 and a 0 further along the line');
eq(page({ ...item('1 : 1', 144, 306, 12, 21.48), hasEOL: true }, item('0', 144, 290, 12, 6.67)), 'm1', '1 : 1 above a 0');
eq(page(item('1 : 1', 144, 306, 12, 21.48), gap(165.48, 306, 12, 10), item('3', 175.48, 306, 12, 6.67)), 'm1', '1 : 1 and a 3 close by (1:13 is no preset)');
eq(page(...apart(['S C A L E', 48.95, 8.14], ['1 : 1 0 0', 39.62, 8.14], ['2 N D', 29.1, 8.14], ['F L O O R', 52, 0])), 'm100', 'a letter-spaced SCALE 1:100 2ND FLOOR');
for (const [s, want] of [['SCALE 1:100 2ND FLOOR', 'm100'], ['SCALE 1:100 2 OF 3', 'm100'], ['1 : 100 3', 'm100'], ['1:50 120 THK', 'm50'], ['1:10 150 x 150 POST', 'm10'], ['1:2 5mm GAP', 'm2'], ['1:1 0.5 SHIM', 'm1'], ['1:2 5" PIPE', 'm2'], ['1:50, 1:100', 'm50'], ['1:50,1:100', 'm50'], ['1:50 1:100', 'm50'], ['1:50 / A1', 'm50'], ['1:5. 3 PLACES', 'm5'], ['1 : 5. 3 PLACES', 'm5'], ['1 : 5, 3 PLACES', 'm5'], ["1:5'", 'm5']]) eq(text(s), want, s);
{
  const cad = (str, x) => ({ str, transform: [1, 0, 0, 1, x, 1440], width: 0, height: 0.125 });
  eq(page(cad('1:50', 720), cad('0', 790)), 'm50', 'a drawing sheet: 1:50 and revision 0 on one line');
  eq(page(cad('1 : 1 0 0', 720)), 'm100', 'a drawing sheet: 1 : 1 0 0 as one text');
}

// what was read before is read the same
eq(page(item('1/4"', 144, 306, 12, 17.5), item('=', 165, 306, 12, 7), item('1\'-0"', 175.4, 306, 12, 23.4)), 'a1/4', 'a notation in three texts');
eq(page({ ...item('SCALE 1:', 144, 306, 12, 50), hasEOL: true }, item('100', 144, 290, 12, 20.02)), 'm100', 'SCALE 1: above 100');
eq(page(item('PLAN', 144, 330, 12, 30), item(QUARTER, 144, 316, 12, 58.51), item('SCALE:', 144, 290, 12, 40), item(EIGHTH, 144, 276, 12, 58.51)), 'a1/8', 'a scale after the word SCALE in the text before it counts double');
{
  const cad = (str, x, y, h) => ({ str, transform: [1, 0, 0, 1, x, y], width: 0, height: h });   // a drawing sheet's texts: no widths
  eq(page(cad('DETAIL 1', 720, 1440, 0.25), cad(HALF, 720, 1410, 0.125)), 'a1/2', 'a drawing sheet: DETAIL 1 above 1/2" = 1\'-0"');
  eq(page(cad('1', 720, 1440, 0.125), cad(HALF, 730, 1440, 0.125)), OPEN, 'a drawing sheet: 1 left of 1/2" = 1\'-0"');
  eq(page(cad(ONE_AND_HALF, 720, 1440, 0.125)), 'a1-1/2', 'a drawing sheet: 1 1/2" = 1\'-0" as one text');
}
ok(pageText({ items: [] }) === '' && pageText(null) === '' && page() === 'none', 'a sheet without text');

// the dialog: a sheet is ticked when its text says one scale, and not when it leaves two open
{
  class Node {   // the few parts of a page element the dialog uses
    constructor(tag) { this.tagName = tag.toUpperCase(); this.kids = []; this.dataset = {}; this.attrs = {}; this.on = {}; this.checked = false; this.disabled = false; }
    append(...c) { this.kids.push(...c); }
    after() {}
    setAttribute(k, v) { this.attrs[k] = v; }
    addEventListener(k, f) { (this.on[k] ||= []).push(f); }
    fire(k, e = { preventDefault() {} }) { return Promise.all((this.on[k] || []).map((f) => f(e))); }
    all(tag) { return this.kids.flatMap((c) => (c instanceof Node ? [...(c.tagName === tag ? [c] : []), ...c.all(tag)] : [])); }
    get textContent() { return this.kids.map((c) => (c instanceof Node ? c.textContent : String(c))).join(''); }
    querySelector() { return null; }
    showModal() {} remove() {} close() { this.fire('close'); }
  }
  globalThis.document = { createElement: (tag) => new Node(tag) };
  const en = JSON.parse(fs.readFileSync(path.join(APP, 'lang/en.json'), 'utf8'));
  (await load('i18n.js')).init({ strings: en });
  const { mountScales } = await load('scales-ui.js');
  const texts = {
    'above': [item('DETAIL 1', 144, 330, 18, 78.03), item(HALF, 144, 306, 12, 58.51)],
    'one line': [item('DETAIL ' + ONE_AND_HALF, 144, 306, 12, 112.39)],
    'one text': [item(ONE_AND_HALF, 144, 306, 12, 68.52)],
    'letter-spaced': [item('1 : 1 0 0', 144, 306, 12, 39.62)],
    'word beside': [item('SCALE 1 : 5 0', 144, 306, 12, 75.9)],
    'site plan': [item('SCALE 1:2 500', 144, 306, 12, 79.24), item('1:50', 144, 100, 12, 23.35)],
    'key plan': [item('SCALE 1:100', 144, 306, 12, 69.23), item('1:1 250', 144, 100, 12, 36.69)],
  };
  const sheets = Object.entries(texts).map(([title, items], index) => ({ key: 's' + index, title, file: { doc: { getPage: async () => ({ getTextContent: async () => ({ items }) }) } }, info: { index, userUnit: 1 } }));
  const ui = { preset: new Node('select') }, root = new Node('div');
  let set = null;
  mountScales({ ST: { sheets, cur: sheets[0] }, ui, root, isCad: () => false, status() {}, busy() {}, scaleText: () => '', renderSheetBar() {}, model: { scaleOf: () => null, marksOn: () => [], setScales: (m) => { set = m; return true; } } });
  ui.preset.value = '__detect';
  const done = ui.preset.fire('change');
  for (let i = 0; i < 50 && !root.kids.length; i++) await new Promise((r) => setTimeout(r, 5));
  const dlg = root.kids[0], rows = dlg.all('LI').map((li) => ({ ticked: li.all('INPUT')[0].checked, off: li.all('INPUT')[0].disabled, text: li.textContent }));
  ok(rows[0].ticked && rows[0].text.includes('Says 1/2" = 1\'-0".'), 'DETAIL 1 above 1/2" = 1\'-0": ticked, says 1/2"', rows[0]);
  ok(!rows[1].ticked && !rows[1].off && rows[1].text.includes('1 1/2" = 1\'-0", or 1/2" = 1\'-0"'), 'DETAIL 1 1/2" = 1\'-0" on one line: both named, not ticked', rows[1]);
  ok(rows[2].ticked && rows[2].text.includes('Says 1 1/2" = 1\'-0".'), '1 1/2" = 1\'-0" as one text: ticked', rows[2]);
  ok(rows[3].ticked && rows[3].text.includes('Says 1:100.'), '1 : 1 0 0: ticked, says 1:100', rows[3]);
  ok(!rows[4].ticked && !rows[4].off && rows[4].text.includes('Says 1:50, or 1:5 if the last digits are another number'), 'SCALE 1 : 5 0: both named, not ticked', rows[4]);
  ok(!rows[5].ticked && !rows[5].off && rows[5].text.includes('Says 1:50. Also says 1:2 500: check it'), 'SCALE 1:2 500 and a detail at 1:50: both named, not ticked', rows[5]);
  ok(rows[6].ticked && rows[6].text.includes('Says 1:100. Also says 1:1 250: check it'), 'SCALE 1:100 and a key plan at 1:1 250: ticked, both named', rows[6]);
  await dlg.fire('submit');
  await done;
  const got = set && Object.fromEntries(Object.entries(set).map(([k, v]) => [k, v.preset]));
  eq(JSON.stringify(got), '{"s0":"a1/2","s2":"a1-1/2","s3":"m100","s6":"m100"}', '"Set the ticked scales" leaves the open sheets without a scale');
  // by hand: 7.2 in on paper (518.4 pt) at 1:100 is 720 in = 60 ft; read as 1:1 it would be 0.6 ft
  ok(set && Math.abs(set.s3?.ftPerUnit * 518.4 - 60) < 1e-9, 'a 7.2 in line on the 1:100 sheet is 60 ft', set?.s3);
  ok(set && Math.abs(set.s0?.ftPerUnit * 864 - 24) < 1e-9, 'a 12 in line on the first sheet is 24 ft', set?.s0);
}

console.log(pass + ' passed, ' + fail + ' failed'); process.exit(fail ? 1 : 0);
