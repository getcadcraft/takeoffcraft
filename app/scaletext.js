/* SPDX-License-Identifier: Apache-2.0 */
/**
 * scaletext.js — find a sheet's scale in its own text (0.4 item T20). DOM-free (tested in Node).
 *
 *   scalesInText(text)       → [{ preset, or, label, index, scaleWord }]   every scale notation, in order; `preset` null: 1:2 500, `label` its text
 *   sheetScale(text)         → { preset, or, label, n, others: [preset or text], unread, nts, why }   what to apply to a sheet, or why not
 *   pageText(content)        → a page's texts as one string: "\t" before a text that goes on right after the last; "\v" before one further along
 *                              its line and "\n" before one elsewhere: those stand apart
 *
 * It reads the notations drawings use — 1/4" = 1'-0", 1/8"=1', 3/16" = 1'-0", 1 1/2" = 1'-0", 1" = 20', 1:100 — and keeps
 * only those that are one of TakeoffCraft's preset scales. A sheet says "1/4" = 1'-0"" once in its title block and again
 * under each view; the most frequent wins, and one written after "SCALE" counts double. Several different scales (a plan
 * with enlarged details) are reported in `others` so the person can check. "NTS" / "NOT TO SCALE" is reported as `nts`.
 *
 * A number in another text is not part of a scale: "DETAIL 1" above 1/2" = 1'-0" is 1/2" = 1'-0". Where the text leaves it
 * open (DETAIL 1 1/2" = 1'-0" on one line), `preset` is the scale with the number, `or` the one without it: a person decides.
 * The same goes for the digits of a metric scale: 1 : 1 0 0 (letter-spaced) is 1:100, SCALE 1 : 5 0 is 1:50 or 1:5, never 1:5 alone.
 * 1:2 500 is no preset: it is named in `others` beside a detail's 1:50, and `unread` says that it, not the 1:50, is the sheet's main scale.
 */

import { PRESETS } from './units.js';

// quote marks as drawings type them: " '' ″ ” and ' ′ ’
const IN = String.raw`(?:"|''|″|”|\s?in\.?|\s?inch(?:es)?)`;
const FT = String.raw`(?:'|′|’|\s?ft\.?|\s?feet|\s?foot)`;
const WHOLE = String.raw`(?:(\d+)(\s*-\s*|\s+)(?=\d+\s*\/))?`;            // the 1 of 1-1/2 and 1 1/2, and what stands after it
const NUM = String.raw`\d+(?:\s*\/\s*\d+|\.\d+)?`;                       // 1/4 · 0.25 · 3
const SP = String.raw`[^\S\n\v]*`;                                        // spaces, not on to a text that stands apart
const IMPERIAL = new RegExp(String.raw`${WHOLE}(${NUM})\s*${IN}\s*=\s*(\d+(?:\.\d+)?)\s*${FT}(?:${SP}-?${SP}(\d+(?:\.\d+)?)\s*${IN})?`, 'gi');
const METRIC = /(?<![\d.:/])1(\s*):(\s*)(\d{1,5})(?![\d:/]|\.\d)/g;
const MORE = /([^\S\n]+)(?!1\s*:)(\d+)(?![\p{L}\d:"'″′”’]|[/.,]\d)/guy;     // the numbers after it on its line; not the 1 of a next 1:50, 5", 50mm, 0.5
const NTS = /\bN\.?\s?T\.?\s?S\.?(?![a-z])|\bNOT\s+TO\s+SCALE\b/i;

/** "1/4" → 0.25, "0.25" → 0.25 */
function inches(s) {
  const f = /^(\d+)\s*\/\s*(\d+)$/.exec(s);
  if (f) return +f[2] ? +f[1] / +f[2] : NaN;
  return Number(s);
}
const byRatio = new Map();
for (const p of PRESETS.values()) {
  const k = (p.group === 'Metric' ? 'm' : 'i') + p.ratio;          // i18n-ignore: a lookup key
  if (!byRatio.has(k)) byRatio.set(k, p);
}

const APART = /[\n\v]/;                                                 // between two texts that stand apart
const afterScale = (before) => /\bscale\b\s*[:=]?\s*$/i.test(before);
/**
 * Is a whole number part of the fraction after it? `before` = the text up to the number, `gap` = what stands between the two,
 * `rest` = the scale from the fraction on.
 * 'yes' when they are written as one number: 1-1/2, or 1 1/2 at the start of a text or after the word SCALE.
 * 'no' when the number is in a text that stands apart.
 * 'open' for the rest: DETAIL 1 1/2, A1 1/2, 1 - 1/2, two texts right after each other, "SCALE: 1" above 1/2, and a number
 * well before a scale that has wide gaps of its own (letter-spaced: 1   1 / 2 "   =   1 ' - 0 ").
 */
function partOfScale(before, gap, rest) {
  if (APART.test(gap)) return afterScale(before) || (gap.includes('\v') && (APART.test(rest) || /\d\s+\/|\/\s+\d/.test(rest))) ? 'open' : 'no';
  if (gap === '-') return /[\p{L}\p{N}#./-]$/u.test(before) ? 'open' : 'yes';
  if (!/^[^\S\t]$/.test(gap)) return 'open';
  return afterScale(before) || !/[\p{L}\p{N}#][^\t\n\v]*$/u.test(before) ? 'yes' : 'open';
}

/** How wide a gap is: 0 none (also: the next text starts right there), 1 spaces, 2 to a text close by, 3 to one further along the line. */
const width = (gap) => (!gap || gap === '\t' || gap.includes('\n') ? 0 : gap.includes('\v') ? 3 : gap.includes('\t') ? 2 : 1);
const metric = (n) => byRatio.get('m' + +n) || null;
const SCALE_NUMBER = /^(?:[1-9]|1[25]|25|75|125)0*$/;                     // what scales are drawn at: 1:1250, 1:5000; not 1:50120
/**
 * What a metric scale can be read as, from `m`, its "1:" and first digits: `read` is [its number], [the longer number, the shorter] when
 * that is open, [] when it is no preset scale, or may be none; `to` is where its digits end.
 * Single digits with gaps no wider than those on both sides of the colon are one letter-spaced number: 1 : 1 0 0. It is open when
 * other words or numbers in the same text are not letter-spaced (1 : 2 5 PLACES), or when they are far apart.
 * A number right after the digits may belong to them if that makes a scale: 1:1 000, 1:5 0, but not SCALE 1:100 2 OF 3.
 */
function metricReadings(s, m) {
  const [, left, right, first] = m, end = m.index + m[0].length;
  const rest = [...s.slice(end, end + 80).matchAll(MORE)];
  const spaced = first.length === 1 ? Math.min(width(left), width(right)) : 0;
  let n = first, i = 0, stop = end, widest = spaced, far = false;
  for (; spaced && i < rest.length && rest[i][2].length === 1 && width(rest[i][1]) <= widest; i++) {
    n += rest[i][2];
    stop += rest[i][0].length;
    widest = width(rest[i][1]);                                           // in 1  :  1 0  0 the last 0 is another text
    far ||= widest === 3;
  }
  const before = s.slice(Math.max(0, m.index - 80), m.index), after = s.slice(stop, stop + 80);
  // 1:2,5 and 1:1,000 and 1:1'000, 1 : 2 . 5, and the time 1 : 1 0 : 3 0
  const goesOn = /^[,'’](?!1\s*:)\d+/.exec(after) || (spaced && /^[^\S\n]+[.,:'’][^\S\n]*(?!1\s*:)\d+/.exec(after));
  if (goesOn) return { read: [], to: stop + goesOn[0].length };
  let longer = null, all = n, at = stop, to = stop;
  for (const [whole, gap, more] of rest.slice(i)) {
    if (width(gap) > spaced + 1) break;
    all += more;
    at += whole.length;
    if (SCALE_NUMBER.test(all)) [longer, to] = [all, at];
  }
  if (!metric(n) || (longer && !metric(longer))) return { read: [], to };           // 1:2 500 is not 1:2
  if (longer) return { read: [longer, n], to };
  const words = /(?:\p{L}{2}|\d{2})[^\t\n\v]*$/u.test(before) || /^[^\t\n\v]*(?:\p{L}{2}|\d{2})/u.test(after);
  return { read: i && (far || words) ? [n, first] : [n], to };
}

export function scalesInText(text) {
  const s = String(text || '');
  const out = [];
  const before = (i) => s.slice(Math.max(0, i - 80), i);
  for (const m of s.matchAll(IMPERIAL)) {
    const [, whole, gap, num, feet, inch] = m;
    const real = +feet * 12 + (inch ? +inch : 0);
    // 1" = 1'-0" is architectural (12); 1" = 10' and up engineering — both are imperial presets by ratio
    const presetOf = (paper) => (paper > 0 && real > 0 && byRatio.get('i' + Math.round(real / paper * 1000) / 1000)) || null;
    const part = whole ? partOfScale(before(m.index), gap, m[0].slice(whole.length + gap.length)) : 'no';
    const [p, or] = [part !== 'no' && presetOf(+whole + inches(num)), part !== 'yes' && presetOf(inches(num))].filter(Boolean);
    if (!p) continue;
    out.push({ preset: p.key, or: or ? or.key : null, label: p.label, index: m.index, scaleWord: afterScale(before(m.index)) });
  }
  for (const m of s.matchAll(METRIC)) {
    const scaleWord = afterScale(before(m.index));
    if (APART.test(m[0]) && !scaleWord) continue;                // "NOTE 1:" above "50 mm" is not 1:50
    const { read, to } = metricReadings(s, m), [p, or] = read.map(metric).filter(Boolean);
    if (p) out.push({ preset: p.key, or: or ? or.key : null, label: p.label, index: m.index, scaleWord });
    else if (metric(m[3])) out.push({ preset: null, or: null, label: s.slice(m.index, to).replace(/\s+/g, ' '), index: m.index, scaleWord });   // its first digits alone would be a preset
  }
  return out.sort((a, b) => a.index - b.index);
}

export function sheetScale(text) {
  const found = scalesInText(text);
  const nts = NTS.test(String(text || ''));
  if (!found.some((f) => f.preset)) return { preset: null, or: null, n: 0, others: [], unread: false, nts, why: nts ? 'nts' : 'none' };
  /** The scales in one reading, the one said most first (said as often: the first on the sheet). */
  const ranked = (read) => {
    const score = new Map();
    for (const f of found) score.set(read(f), (score.get(read(f)) || 0) + (f.scaleWord ? 2 : 1));
    return [...score].sort((a, b) => b[1] - a[1]).map(([k]) => k);
  };
  // the open numbers read as part of their scale, and left out: the sheet's scale is only sure when both come to the same
  const withThem = ranked((f) => f.preset || f.label), without = ranked((f) => f.or || f.preset || f.label);
  const isPreset = (k) => PRESETS.has(k), preset = withThem.find(isPreset), second = without.find(isPreset), or = second === preset ? null : second;
  const unread = !isPreset(withThem[0]) || !isPreset(without[0]);
  const others = [...new Set([...withThem, ...without])].filter((k) => k !== preset && k !== or);
  return { preset, or, label: PRESETS.get(preset).label, n: found.filter((f) => f.preset === preset).length, others, unread, nts, why: or ? 'open' : others.length ? 'several' : 'one' };
}

/**
 * What stands between text `a` and the next, `b`: "\t" when `b` goes on right after `a` (one number can be drawn as two texts: another
 * font, a small raised fraction), "\v" when it is further along the same line, "\n" when it is elsewhere.
 */
function between(a, b) {
  if (!a.transform || !b.transform) return '\t';
  const [ax, ay, , , x0, y0] = a.transform, [bx, by, , , x1, y1] = b.transform;
  const ea = Math.hypot(ax, ay), eb = Math.hypot(bx, by), small = Math.min(ea, eb);
  if (!(ax * bx + ay * by > 0.9 * ea * eb)) return '\n';                    // another direction
  const along = ((x1 - x0) * ax + (y1 - y0) * ay) / ea, across = ((y1 - y0) * ax - (x1 - x0) * ay) / ea;
  if (Math.abs(across) > Math.max(ea, eb) / 2) return '\n';                 // another line
  if (!(a.width > 0)) return along > 0 ? ' \t' : '\n';                      // a drawing's text has no width: anywhere after it on its line
  const space = along - a.width;                                            // a space is 0.3 to 0.6 of the type size
  return space > -0.5 * small ? (space < 1.2 * small ? '\t' : '\v') : '\n';
}

/** pdf.js text content → one string (a notation in several texts, "1/4"" "=" "1'-0"", reads as one). */
export function pageText(content) {
  let out = '', last = null;
  for (const it of content?.items || []) {
    const str = it.str || '', blank = !str.trim();
    out += (blank || !last ? ' ' : between(last, it)) + str;
    if (!blank) last = it;
  }
  return out.slice(1);
}
