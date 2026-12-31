/* SPDX-License-Identifier: Apache-2.0 */
/**
 * fixedqty.js — quantities that arrive from another app (0.6 TK.5+). DOM-free (tested in Node).
 *
 * A quantities file is plain JSON any app or script can write; CivilCraft writes one for its cut and fill
 * (Earthwork › Send to TakeoffCraft):
 *
 *   { "format": "cadcraft-quantities", "version": 1, "app": "CivilCraft", "project": "North lot", "made": "<ISO time>",
 *     "items": [ { "key": "earthwork:cut", "name": "Earthwork: cut", "unit": "CY", "qty": 1234.56, "note": "…" }, … ] }
 *
 * `key` names the quantity in the app that sent it; units are TakeoffCraft's (LS EA CY m³ LF m SF SY m²). Each item becomes a
 * typed quantity (item type `fixed`) with `origin` { app, project, key, at }. Opening a newer file from the same app and
 * project updates those items' quantities (names, rates, waste and assemblies stay the estimator's) instead of adding more. The item
 * keeps the file's `note` (how a number was found, or what is missing from it): like the quantity, it follows the file.
 *
 * 0.12 CL: an item may say `"as": "count"` (optional; absent = a typed quantity, exactly as before). It then becomes a true count item
 * (type `count`, unit EA, whole-number qty kept as `given`, no marks needed; marks added later count on top), with its `note` kept on the item.
 * Sending again updates the count, the note and, for these items only, the name.
 */

import { normalItem, PALETTE, LIMITS, cleanOrigin } from './model.js';
import { UNITS_FOR } from './units.js';
import { t } from './i18n.js';

export const QTY_FORMAT = 'cadcraft-quantities';
export const QTY_VERSION = 1;
export const QTY_MAX_ITEMS = 500;

const str = (v, max = 200) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const KEY_RE = /^[a-z0-9][a-z0-9:._-]{0,79}$/i;

/** Is this parsed JSON a quantities file (any version)? */
export const isQuantities = (json) => !!json && typeof json === 'object' && json.format === QTY_FORMAT;

/**
 * Validate an untrusted quantities file. → { ok: true, app, project, made, items: [{ key, name, unit, qty, note }], skipped }
 * | { ok: false, error }. Bad items are skipped and counted, never guessed.
 */
export function readQuantities(json) {
  if (!isQuantities(json)) return { ok: false, error: t('qty.in.err.format') };
  if (!(json.version >= 1)) return { ok: false, error: t('qty.in.err.format') };
  if (json.version > QTY_VERSION) return { ok: false, error: t('qty.in.err.newer') };
  const app = str(json.app, 40), project = str(json.project);
  if (!app) return { ok: false, error: t('qty.in.err.app') };
  const made = typeof json.made === 'string' && /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/.test(json.made) ? json.made : null;
  const items = [], keys = new Set();
  let skipped = 0;
  const list = Array.isArray(json.items) ? json.items : [];
  for (const raw of list.slice(0, QTY_MAX_ITEMS)) {
    const key = typeof raw?.key === 'string' && KEY_RE.test(raw.key) ? raw.key : null;
    const asCount = raw?.as === 'count';
    const unit = asCount ? (raw.unit === undefined || raw.unit === 'EA' ? 'EA' : null) : UNITS_FOR.fixed.includes(raw?.unit) ? raw.unit : null;
    const qty = typeof raw?.qty === 'number' && Number.isFinite(raw.qty) && raw.qty >= 0 && raw.qty <= LIMITS.qty && (!asCount || Number.isInteger(raw.qty)) ? raw.qty : null;
    if (!key || keys.has(key.toLowerCase()) || !unit || qty === null) { skipped++; continue; }
    keys.add(key.toLowerCase());
    items.push({ key, name: str(raw.name) || key, unit, qty, note: str(raw.note, 400), ...(asCount ? { as: 'count' } : {}) });
  }
  skipped += Math.max(0, list.length - QTY_MAX_ITEMS);
  if (!items.length) return { ok: false, error: t('qty.in.err.empty') };
  return { ok: true, app, project, made, items, skipped };
}

/** The typed quantity a file's item already became in this takeoff (same app, project and key), or null. */
export function findImported(state, app, project, key) {
  return state.items.find((it) => (it.type === 'fixed' || (it.type === 'count' && it.given !== undefined)) && it.origin && it.origin.app === app && it.origin.project === project && it.origin.key.toLowerCase() === key.toLowerCase()) || null;
}

/**
 * Bring a read file's quantities into the takeoff — ONE undo step. New keys become typed quantities (no rates: the estimator
 * prices them); known keys update their quantity (and unit, said). → { added, updated, same, unitChanged: [names], ids }
 */
export function importQuantities(model, file) {
  const out = { added: 0, updated: 0, same: 0, unitChanged: [], ids: [] };
  const at = file.made || new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  model.change(t('undo.qty.import', { app: file.app }), (s) => {
    let n = 0;
    for (const q of file.items) {
      const origin = cleanOrigin({ app: file.app, project: file.project, key: q.key, at });
      const old = findImported(s, file.app, file.project, q.key);
      if (old) {
        out.ids.push(old.id);
        if (q.as === 'count') {                        // 0.12 CL: a true count item; the count, the note and the name follow the file
          const now = old.type === 'count' ? old.given : old.qty;
          const same = old.type === 'count' && now === q.qty && (old.note || '') === q.note && old.name === q.name;
          if (same) { out.same++; continue; }
          const next = normalItem({ ...old, type: 'count', unit: 'EA', name: q.name, note: q.note, given: q.qty, origin });
          delete next.qty; delete next.area;
          for (const k of ['qty', 'area', 'note']) if (!(k in next)) delete old[k];
          Object.assign(old, next);
          out.updated++; n++;
          continue;
        }
        const next = normalItem({ ...old, qty: q.qty, unit: q.unit, note: q.note, origin });
        if (old.qty === q.qty && old.unit === q.unit && old.note === next.note) { out.same++; continue; }
        if (old.unit !== q.unit) out.unitChanged.push(old.name);
        if (!next.note) delete old.note;
        Object.assign(old, next);
        out.updated++; n++;
        continue;
      }
      if (s.items.length >= LIMITS.items) throw new Error(t('err.items.many'));
      const id = model.nextId('i');
      s.items.push(normalItem(q.as === 'count'
        ? { id, name: q.name, type: 'count', unit: 'EA', given: q.qty, origin, note: q.note, color: PALETTE[s.items.length % PALETTE.length] }
        : { id, name: q.name, type: 'fixed', unit: q.unit, qty: q.qty, origin, note: q.note, color: PALETTE[s.items.length % PALETTE.length] }));
      out.ids.push(id);
      out.added++; n++;
    }
    if (!n) return false;                                 // nothing new: no undo step
  });
  return out;
}

const keysOf = (file) => new Set(file.items.map((q) => q.key.toLowerCase()));
/** The items of the takeoff that came from the app a file is from, in any of its projects. */
const cameFrom = (state, { app }) => state.items.filter((it) => it.origin?.app === app && (it.type === 'fixed' || it.given !== undefined));
/** The app's other projects that already have some of a read file's quantities: → [{ project, n }], most first. None when the file's own project has some: that one is updated. */
export function alsoIn(state, file) {
  const keys = keysOf(file), n = new Map();
  for (const { origin: o } of cameFrom(state, file)) if (keys.has(o.key.toLowerCase())) n.set(o.project, (n.get(o.project) || 0) + 1);
  return n.has(file.project) ? [] : [...n].map(([project, k]) => ({ project, n: k })).sort((a, b) => b.n - a.n);
}
/** The names of the project's items that a read file has no quantity for: they keep the one they have (an item at 0 counts nothing and is left out). */
export function leftBehind(state, file) {
  const keys = keysOf(file);
  return cameFrom(state, file).filter((it) => it.origin.project === file.project && !keys.has(it.origin.key.toLowerCase()) && (it.qty || it.given)).map((it) => it.name);
}

/** "From CivilCraft, North lot (earthwork:cut), 2026-10-18" — where a typed quantity came from, for notes and the editor. */
export function originText(o) {
  if (!o) return '';
  return t(o.project ? 'qty.from.project' : 'qty.from', { app: o.app, project: o.project, key: o.key, date: o.at ? o.at.slice(0, 10) : '—' });
}
