/* SPDX-License-Identifier: Apache-2.0 */
/**
 * item-list-ui.js: takeoffcraft.js's 9 bindings for this topic, moved out of init() unchanged (0.11 PERF.71 round two, perf-finish-11 r2; no behaviour change). ST is init()'s state object (tools/perf/main-state.mjs).
 * mountItemList(ctx) is called once by init(); ctx carries what the closure shared with this code: values by name, and
 * accessors for the variables init() assigns (read and written as ctx.<name>, exactly as the closure's own variable was).
 */
import * as U from './units.js';
import { t } from './i18n.js';
import { itemQty, wallArea, condQty } from './model.js';
import { el, icon } from './ui-util.js';
import { onUnitsChange } from './unit-prefs.js';

export function mountItemList(ctx) {
  const { ST, ui, model, app, selChanged, setSelection, view, status, settings, areaShow, syncSettingsForm, showSheet, renderSheets, setTool, refresh, announcePick } = ctx;

  ui.itemNew.addEventListener('click', () => openItemForm());
  ui.library.addEventListener('click', () => ctx.libraryDialog());
  function openItemForm(type) {
    ui.itemForm.hidden = false;
    if (type) ui.itemForm.elements.type.value = type;
    ui.itemForm.elements.name.focus();
  }
  ui.itemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = ui.itemForm.elements.name.value.trim();
    if (!name) { ui.itemForm.elements.name.focus(); return; }
    const type = ui.itemForm.elements.type.value;
    // an add-on's item type (0.5 AO.6): "addon:<add-on id>:<kind>", made with that type's defaults
    const id = type.startsWith('addon:') ? ST.addonsApi?.createFromSelect(type, { name }) : model.addItem({ name, type, waste: settings.waste, unit: U.defaultUnitFor(type) });
    if (!id) return;
    ui.itemForm.reset(); ui.itemForm.elements.type.value = type; ui.itemForm.hidden = true;
    setActive(id);
    status(t('item.ready.' + model.item(id).type, { item: name }));
  });
  ui.itemForm.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); ui.itemForm.hidden = true; } });

  function setActive(id, highlight = true) {
    app.active = id;
    if (highlight) ST.pickRow = id;   // SC.5: a quantity row chosen by a person (or shown from another panel) is the pick when no mark is selected
    selChanged();
    if (highlight) app.hl = id;
    renderItems(); ctx.renderItemProps(); renderSheets(); ctx.renderQty();
    view.overlayOnly();
  }
  /** Click an item: highlight its marks everywhere (again: stop) and jump to a sheet that has them. */
  function focusItem(id) {
    if (app.hl === id && app.active === id) { app.hl = null; ST.pickRow = null; announcePick(); renderItems(); renderSheets(); ctx.renderQty(); view.overlayOnly(); return; }
    setActive(id);
    const marks = model.state.marks.filter((m) => m.item === id);
    if (marks.length && !marks.some((m) => m.sheet === ST.cur?.key)) {
      const target = ST.sheets.find((s) => marks.some((m) => m.sheet === s.key));
      if (target) showSheet(target.key);
      else status(t('item.marks.closed'));
    }
  }

  /** 0.10 BK.142: select the marks an item's figures came from (its marks on the sheet shown, else on the first sheet that has some); `id` may be a list of items shown as one line. → how many */
  async function selectMarks(id) {
    const ids = [id].flat();
    const marks = model.state.marks.filter((m) => ids.includes(m.item));
    if (!marks.length) return 0;
    if (!marks.some((m) => m.sheet === ST.cur?.key)) { const target = ST.sheets.find((s) => marks.some((m) => m.sheet === s.key)); if (!target) { status(t('item.marks.closed')); return 0; } await showSheet(target.key); }
    const here = marks.filter((m) => m.sheet === ST.cur?.key).map((m) => m.id);
    if (!ids.includes(app.active)) setActive(ids[0]);
    if (app.tool !== 'select') setTool('select');
    setSelection(here);
    ctx.renderMarkProps(); view.overlayOnly();
    return here.length;
  }

  const qtyLabel = (it) => {
    const tq0 = ST.qmap.get(it.id);
    if (!tq0) return '';
    const main = U.fixed(itemQty(it, tq0), it.type === 'count' ? 0 : 2) + ' ' + U.UNITS[it.unit].label + (it.type === 'count' && it.given !== undefined ? ' ' + t('item.given.tag') : '');   // 0.12 CL: a count from a file
    // T8: a second condition's quantity follows the main one ("120.00 SF + 4 EA")
    const wall = it.type === 'linear' && it.heightFt > 0 && tq0.lengthFt > 0 ? ' · ' + t('qty.wall.short', { area: areaShow(wallArea(it, tq0).net, it) }) : '';
    return [main + wall, ...(it.conds || []).map((c) => U.fixed(condQty(c, tq0.conds?.[c.kind]), c.kind === 'count' ? 0 : 2) + ' ' + U.UNITS[c.unit].label)].join(' + ');
  };

  // 0.13 FX (s-2396): an item's color and name are changed in the list itself: the color square opens the color picker, a double-click on
  // the item (or F2) renames it in place. One undo step each (model.updateItem, the item editor's own labels).
  let renaming = null, renameDraft = '';
  const recolor = (id, value) => { const it = model.item(id); if (!it || it.color.toLowerCase() === value.toLowerCase()) return; try { model.updateItem(id, { color: value }, t('undo.item.color')); } catch (err) { status(err.message); } renderItems(); };
  function startRename(id) {
    const it = model.item(id);
    if (!it) return;
    if (app.hl !== id || app.active !== id) setActive(id);   // a double-click is two clicks: the second one stopped the highlight
    renaming = id; renameDraft = it.name;
    renderItems();
    const n = ui.items.querySelector('[data-item-rename]');
    if (n) { n.focus(); n.select(); }
  }
  function endRename(id, keep) {
    if (renaming !== id) return;   // Enter, then the blur it causes
    const it = model.item(id), name = renameDraft.trim();
    renaming = null;
    if (keep && it && name && name !== it.name) { try { model.updateItem(id, { name }, t('undo.item.rename')); } catch (err) { status(err.message); } }
    else if (keep && !name) status(t('item.err.name'));
    renderItems();
    ui.items.querySelector('[data-item="' + CSS.escape(id) + '"]')?.focus({ preventScroll: true });
  }
  function itemRow(it) {
    const pick = el('input', { type: 'color', className: 'tc-item-color', value: it.color.toLowerCase(), title: t('item.color.title', { item: it.name }), 'aria-label': t('item.color.title', { item: it.name }), dataset: { itemColor: it.id } });
    pick.addEventListener('change', () => recolor(it.id, pick.value));
    if (renaming === it.id) {
      const box = el('input', { type: 'text', className: 'tc-input tc-item-rename', value: renameDraft, maxLength: 200, autocomplete: 'off', spellcheck: false, 'aria-label': t('item.rename.label', { item: it.name }), dataset: { itemRename: it.id } });
      box.addEventListener('input', () => { renameDraft = box.value; });
      box.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); endRename(it.id, true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); endRename(it.id, false); } });
      box.addEventListener('blur', () => endRename(it.id, true));
      return el('li', { className: 'is-renaming' }, el('span', { className: 'tc-chip', style: { background: it.color } }), box);
    }
    const btn = el('button', { type: 'button', className: 'tc-item' + (app.hl === it.id ? ' is-hl' : ''), 'aria-pressed': String(app.active === it.id), dataset: { item: it.id }, title: t('item.button.title') + '\n' + t('item.rename.tip'), onclick: () => focusItem(it.id) },
      el('span', { className: 'tc-chip', style: { background: it.color } }),
      icon(ctx.TYPE_ICONS[it.type]),
      el('span', { className: 'tc-item-name' }, it.name),
      el('span', { className: 'tc-item-qty' }, qtyLabel(it)));
    btn.addEventListener('dblclick', (e) => { e.preventDefault(); startRename(it.id); });
    btn.addEventListener('keydown', (e) => { if (e.key === 'F2') { e.preventDefault(); startRename(it.id); } });
    return el('li', {}, btn, pick);
  }

  function renderItems() {
    ui.itemsEmpty.hidden = model.state.items.length > 0;
    if (renaming && !model.item(renaming)) renaming = null;
    const typing = renaming && ui.items.ownerDocument.activeElement?.dataset?.itemRename === renaming;
    ui.items.replaceChildren(...model.state.items.map(itemRow));
    if (typing) { const n = ui.items.querySelector('[data-item-rename]'); if (n) { n.focus({ preventScroll: true }); const e = n.value.length; n.setSelectionRange(e, e); } }
  }

  /** Keep focus (and the caret) in a re-rendered panel. */
  function keepFocus(container, render) {
    const a = container.ownerDocument.activeElement;   // the panel may be in the panels window
    const key = a && container.contains(a) ? a.dataset.field : null;
    const sel = key && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null;
    render();
    if (!key) return;
    const n = container.querySelector('[data-field="' + CSS.escape(key) + '"]');
    if (n) { n.focus({ preventScroll: true }); if (sel && n.setSelectionRange) try { n.setSelectionRange(...sel); } catch { /* not a text field */ } }
  }

  const fieldRow = (label, input, err) => [el('label', { for: input.id }, label), input, err ? el('p', { className: 'tc-field-err' }, err) : null];
  const textInput = (id, field, value, onCommit, extra = {}) => {
    const n = el('input', { type: 'text', className: 'tc-input', id, dataset: { field }, value, autocomplete: 'off', spellcheck: false, ...extra });
    n.addEventListener('change', () => onCommit(n.value, n));
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter') n.blur(); });
    return n;
  };

  onUnitsChange(() => { ctx.renderItemProps(); syncSettingsForm(); if (typeof refresh === 'function' && ST.booted) refresh(); });   // 0.7 UNITS: the unit lists changed in Settings

  return { openItemForm, setActive, focusItem, selectMarks, qtyLabel, renderItems, keepFocus, fieldRow, textInput };
}
