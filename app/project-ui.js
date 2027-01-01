/* SPDX-License-Identifier: Apache-2.0 */
/**
 * project-ui.js: takeoffcraft.js's 8 bindings for this topic, moved out of init() unchanged (0.11 PERF.71 round two, perf-finish-11 r2; no behaviour change). ST is init()'s state object (tools/perf/main-state.mjs).
 * mountProject(ctx) is called once by init(); ctx carries what the closure shared with this code: values by name, and
 * accessors for the variables init() assigns (read and written as ctx.<name>, exactly as the closure's own variable was).
 */
import { ask, safeName, el, bytes } from './ui-util.js';
import { t } from './i18n.js';
import { isQuantities, readQuantities, importQuantities, sharedText } from './fixedqty.js';
import { matchFiles } from './pdfset.js';
import { olderCopy } from './model.js';
import { fixed } from './units.js';

export function mountProject(ctx) {
  const { ST, ui, model, files, app, view, status, busy, rebuildSheets, showSheet, host, PROJECT_TYPES, PROJECT_SAVE_TYPES, root } = ctx;   // DC.130

  // ---- project files ----
  /** Ask before work is thrown away. `what`: open | new | leave (+ fills, e.g. {file}). */
  async function confirmDiscard(what, fills = {}) {
    if (!model.dirty) return true;
    const choice = await ask(root, {
      title: t('discard.title'),
      text: t('discard.text.' + what, fills),
      buttons: [['cancel', t('btn.cancel'), 'btn-line'], ['discard', t('discard.discard'), 'btn-line btn-danger'], ['save', t('discard.save'), 'btn-plot']],
    });
    if (choice === 'save') return saveProject();
    return choice === 'discard';
  }

  async function openProject(file, opts = {}) {   // opts.onRefused(file): the file could not be opened (files-ui.js)
    let json;
    try { json = JSON.parse(await file.text()); } catch { status(t('open.notjson', { file: file.name }), 10000); await opts.onRefused?.(file); return; }   // Owner 2026-11-28: a file this app could not open leaves Recent files (host.recent.refused)
    if (isQuantities(json)) { importQuantityFile(json, file.name); return; }     // TK.5+: quantities from another app join this takeoff
    if (!(await confirmDiscard('open', { file: file.name }))) return;
    const r = await loadProject(json);
    if (!r.ok) { status(r.error, 10000); await opts.onRefused?.(file); return; }   // Owner 2026-11-28: a file this app could not open leaves Recent files (host.recent.refused)
    const m = matchFiles(model.state.files, files);
    const msg = [t('open.project.done', { file: file.name, items: t('n.items', { n: model.state.items.length }), marks: t('n.marks', { n: model.state.marks.length }) })];
    for (const w of r.warnings) msg.push(w);   // before the PDFs to open: the status bar cuts a long line, and those are listed under Sheets too
    if (m.missing.length || m.changed.length) msg.push(t('open.project.pdfs'));
    status(msg.join(' '), 12000);
  }
  /** 0.8 SU.882: an IFC 4.3 file (roads, rails, bridges, earthworks …) becomes a quantities file: a count per class and predefined type, and the lengths, areas and volumes the file states. */
  async function importIfcFile(f, opts = {}) {
    busy(t('open.busy', { file: f.name }));
    try {
      const [{ IfcFile }, I43, { compare }] = await Promise.all([import('./ifc/model.js'), import('./ifc/ifc43.js'), import('./modeltakeoff/rows.js')]);
      const r = I43.read43(IfcFile.open(new Uint8Array(await f.arrayBuffer())));
      if (!r.elements.length) {          // 0.11 MT.1: a building model (no roads, rails or bridges): its elements are measured and picked in the model takeoff panel
        busy(null);
        if (ST.modelUi) { await ST.modelUi.openFile(f); return; }
        status(t('ifc43.none', { file: f.name, schema: r.schema }), 12000); return;
      }
      const made = I43.quantitiesFile(r, { project: f.name.replace(/\.ifc$/i, ''), app: 'IFC' });   // i18n-ignore: the origin label
      const done = importQuantityFile(made, f.name);
      const left = I43.leftOut(r), gone = compare(model.state.items, made).gone;
      if (done && left.length + gone.length) { busy(null); await sayLeftOut(f.name, left, gone); }
    } catch (err) {
      status(t('ifc43.failed', { file: f.name, error: String(err?.message || err) }), 12000);
      await opts.onRefused?.(f);   // Owner 2026-11-28: a file this app could not open leaves Recent files (host.recent.refused)
    } finally { busy(null); }
  }

  /** What an IFC file states that became no item (ifc43.js leftOut) and the names of earlier items it no longer fills: a dialog, because the status line
   *  has room for one short line. */
  const sayLeftOut = (file, rows, gone) => {
    const line = (x) => {
      let d = 2;
      while (d < 9 && fixed(x.value, d) === fixed(x.other || 0, d)) d++;   // enough decimals to see a small amount, and two amounts apart
      const say = { item: x.label, name: x.part ? t('ifc43.left.part', { name: x.name, part: x.part }) : x.name, n: x.count, of: x.of,
        amount: fixed(x.value, d) + ' ' + x.unit, other: fixed(x.other, d) + ' ' + x.unit };
      return t({ name: 'ifc43.left.row', section: 'ifc43.left.section', unit: 'ifc43.left.unit', twice: 'ifc43.left.twice', differ: 'ifc43.left.differ' }[x.why], say);
    };
    const list = (lines) => el('ul', {}, ...lines.map((s) => el('li', {}, s)));
    return ask(root, {
      title: t('ifc43.left.title'), text: rows.length ? t('ifc43.left.text', { file }) : null,
      body: [rows.length ? list(rows.map(line)) : null, rows.some((x) => x.part) ? el('p', { className: 'tc-ask-text' }, t('ifc43.left.parts')) : null,
        ...(gone.length ? [el('p', { className: 'tc-ask-text' }, t('ifc43.left.gone', { file })), list(gone)] : [])],
      buttons: [['cancel', t('btn.close'), 'btn-plot']],
    });
  };

  /** A quantities file (fixedqty.js, e.g. CivilCraft's cut and fill): its items join the takeoff as typed quantities, one undo step. */
  function importQuantityFile(json, name, more = []) {
    const r = readQuantities(json);
    if (!r.ok) { status(t('qty.in.failed', { file: name, error: r.error }), 12000); return false; }
    let o;
    try { o = importQuantities(model, r); } catch (err) { status(err.message, 12000); return false; }
    const msg = [t('qty.in.done', { file: name, app: r.app, added: o.added, updated: o.updated, same: o.same })];
    if (o.unitChanged.length) msg.push(t('qty.in.unit', { items: ctx.itemList(o.unitChanged) }));
    msg.push(...sharedText(o.shared, ctx.itemList));
    if (r.skipped) msg.push(t('qty.in.skipped', { n: r.skipped }));
    msg.push(...more);   // sentences the sender adds (tagqty-ui.js: what a limit left out)
    if (o.ids.length) ctx.setActive(o.ids[0], false);
    status(msg.join(' '), 12000);
    return true;   // 0.11 MT.4: window.takeoffcraft.importQuantities says whether the file joined the takeoff
  }

  /** Replace the takeoff with a parsed project (a file, or an autosaved copy); the open PDFs stay open. */
  async function loadProject(json) {
    const r = model.load(json);
    if (!r.ok) return r;
    model.takeIdBlock();   // 0.11 DC.27: this session's new ids come from a block of its own
    for (const f of files) model.addFile({ hash: f.hash, name: f.name, size: f.size, pages: f.pages.length });
    app.sel = null; app.hl = null; app.draft = null; app.check = null;
    app.active = model.state.items[0]?.id || null;
    rebuildSheets();
    if (!ST.cur && ST.sheets.length) await showSheet(ST.sheets[0].key);
    else if (ST.cur) { ctx.renderSheetBar(); view.invalidate(); }
    return r;
  }

  /** Save the takeoff (host.save: in place on the desktop, a download in the browser). → true when it was saved. */
  // MW.1212 (lab): the open takeoff for About > Report a problem's "Attach a copy of the open file": what Save writes now, built only at Send
  window.ccAboutFile = { name: () => safeName(model.state.name || 'Takeoff') + '.takeoffcraft', size: () => null, bytes: () => new Blob([JSON.stringify(model.toJSON(), null, 1)], { type: 'application/json' }) };   // i18n-ignore: a file name
  async function saveProject() {
    if (model.readOnly) { status(t('handover.save.refused'), 9000); return false; }   // MW.446
    const name = safeName(model.state.name || 'Takeoff') + '.takeoffcraft';   // i18n-ignore: a file name   // DC.130: was .takeoff.json; the content is the same JSON
    const was = ST.projectTarget;
    const r = await host.save({ target: was, data: JSON.stringify(model.toJSON(), null, 1), name, types: PROJECT_SAVE_TYPES, type: 'application/json' });
    if (!r.ok) { if (!r.cancelled) status(t('file.save_failed', { error: String(r.error?.message || r.error || '') }), 12000); return false; }
    if (r.target?.writable) ST.projectTarget = r.target;
    model.markSaved();
    // 2026-12-09: a NEW file the person named in the Save dialog (Studio, or a browser that saves in place) names the takeoff: the title bar and the tab follow it.
    // A plain Save over the same file, and a download, change nothing. The file is written once more with its new name inside, so opening it shows the same name.
    const fileKey = (f) => (f && (f.path || f.name)) || '';
    if (r.how === 'written' && fileKey(r.target) && fileKey(r.target) !== fileKey(was)) {
      const stem = String(r.name || r.target?.name || '').replace(/^.*[\\/]/, '').replace(/\.(takeoffcraft|json)$/i, '').replace(/\.takeoff$/i, '').trim().slice(0, 200);
      if (stem && stem !== safeName(model.state.name || 'Takeoff')) {
        model.state.name = stem;   // as files-ui.js names a takeoff from its first plan: no undo step of its own
        const again = await host.save({ target: ST.projectTarget, data: JSON.stringify(model.toJSON(), null, 1), name: safeName(stem) + '.takeoffcraft', types: PROJECT_SAVE_TYPES, type: 'application/json' });   // i18n-ignore: a file name
        if (!again.ok) model.markUnsaved();   // the name is in the takeoff now: if this write fails, the next Save writes it
      }
      window.ccWorkspaceEngine?.refresh?.();   // the layout's title bar redraws now (the tab title follows host.document().name by its own poll)
    }
    ST.pricesUi?.saved();   // 0.8 EG.68: this job's prices are remembered
    if (r.target?.handle || r.path) ST.docFile = r.target;
    ST.startPicture?.();   // MW.670
    status(r.how === 'written' ? t('file.written', { file: r.path || r.name || name }) : t('file.saved', { file: name }));
    return true;
  }

  /** 0.11 DC.27: Save for 0.10: a copy whose new ids are numbered again into the range 0.10 and older read (model.js olderCopy).
   *  Only when someone picks it; Save (Ctrl+S) always writes the file as it is. The copy is not this takeoff's file. */
  async function saveOlder() {
    let data;
    try { data = olderCopy(model.toJSON()); } catch { status(t('file.older.full'), 12000); return false; }
    const name = safeName(model.state.name || 'Takeoff') + ' (0.10).takeoffcraft';   // i18n-ignore: a file name   // DC.130
    const r = await host.save({ target: null, data: JSON.stringify(data, null, 1), name, types: PROJECT_SAVE_TYPES, type: 'application/json' });
    if (!r.ok) { if (!r.cancelled) status(t('file.save_failed', { error: String(r.error?.message || r.error || '') }), 12000); return false; }
    status(t('file.older.saved', { file: r.path || r.name || name }), 12000);
    return true;
  }

  function renderMissing() {
    ui.missing.replaceChildren();
    const open = new Set(files.map((f) => f.hash));
    const used = new Set([...model.state.marks.map((m) => m.sheet.split(':')[0]), ...Object.keys(model.state.sheets).filter((k) => model.state.sheets[k]?.scale).map((k) => k.split(':')[0])]);
    const missing = model.state.files.filter((f) => !open.has(f.hash) && used.has(f.hash));
    if (!missing.length) return;
    const m = matchFiles(missing, files);
    ui.missing.append(el('div', { className: 'tc-missing' },
      el('p', {}, t('missing.text')),
      el('ul', {}, missing.map((f) => el('li', {}, !f.size ? f.name : t(m.changed.some((c) => c.want.hash === f.hash) ? 'missing.file.changed' : 'missing.file', { file: f.name, size: bytes(f.size) }))))));
  }

  return { confirmDiscard, openProject, importIfcFile, importQuantityFile, loadProject, saveProject, saveOlder, renderMissing };
}
