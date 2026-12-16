/* SPDX-License-Identifier: Apache-2.0 */
/**
 * handles-item-to.js: the color of a selected mark's corner handles (0.15 VX.9, owner 2026-12-15). DOM-free.
 *
 *   readHandlesSetting(storage)               true unless Settings > Global (cc-settings-global, handlesLayer) is off
 *   markHandleColor(item, on, bg, normal)     the item's own color when the switch is on and it shows on bg (3:1, handlecolor.js); else `normal`
 *
 * TakeoffCraft has no layers on its marks; the item (a line, area or count with a color) is what a mark belongs to, so no new layer concept
 * is added: a mark's handles take its item's color.
 */
import { handleColor, handleMode } from './handlecolor.js';

export function readHandlesSetting(storage) {
  try { const g = JSON.parse(storage.getItem('cc-settings-global') || 'null'); return !(g && g.handlesLayer === false); } catch { return true; }
}

export function markHandleColor(item, on, bg, normal) {
  if (handleMode(on) !== 'layer' || !item || !/^#[0-9a-f]{6}$/i.test(item.color || '')) return normal;
  return handleColor(item.color, bg, normal);
}
