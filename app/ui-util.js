/* SPDX-License-Identifier: Apache-2.0 */
/**
 * ui-util.js — small DOM helpers for the TakeoffCraft UI (this app's own copy; an app's build
 * never imports another app's folder). el() is the only way file-derived text reaches the
 * page: children are appended as text nodes, never parsed as HTML. A PDF is untrusted input.
 */
import { makeEl, bytes, frame } from './ui-util-core.js';
export { bytes, frame };

export const el = makeEl({ styleObject: true });   // PERF.74: the shared builder with this app's own rules (ui-util-core.js)

export const icon = (name) => el('i', { className: 'bi bi-' + name, 'aria-hidden': 'true' });

/**
 * Draw every panel. One that fails does not keep the panels after it on old figures, or the edit that caused the drawing from
 * finishing: its error is thrown by itself afterwards, so the console and the activity log still have it.
 */
export function drawAll(draws) {
  for (const draw of draws) {
    try { draw(); } catch (err) { setTimeout(() => { throw err; }, 0); }
  }
}

/**
 * The text of a CSV file. One that is not UTF-8 is in the older Windows encoding some spreadsheet programs save in: read as UTF-8, its ² and é are lost.
 * But a UTF-8 file with a broken character in it stays UTF-8: read the other way, every ² and é that is right would be lost too.
 */
export async function csvText(file) {
  const text = await file.text(), count = (re) => (text.match(re) || []).length;
  if (!text.includes('\uFFFD') || count(/[\u0080-\uFFFC]/g) >= count(/\uFFFD/g)) return text;
  const bytes = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return new TextDecoder('windows-1252').decode(bytes); }
}

/** Download bytes or text as a file (nothing leaves the computer). */
export function download(data, name, type) {
  const blob = data instanceof Blob ? data : new Blob([data], { type });
  const a = el('a', { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

/** A file name without characters file systems refuse. */
export const safeName = (s) => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120) || 'Takeoff';

/**
 * A small in-page dialog (never window.alert/confirm/prompt). Resolves with the chosen button's
 * key ('cancel' on Esc). `body` is an optional element (e.g. a form field); `onOk(dlg)` may return
 * an error string to keep the dialog open.
 */
export function ask(root, { title, text, body = null, buttons, onOk = null, focus = null }) {
  return new Promise((done) => {
    const err = el('p', { className: 'tc-ask-err', role: 'alert', hidden: true });
    const dlg = el('dialog', { className: 'tc-dialog', 'aria-labelledby': 'tc-ask-h' },
      el('form', { method: 'dialog', className: 'tc-ask' },
        el('div', { className: 'tc-dialog-head dlg-head-cc' }, el('h2', { className: 'tc-h', id: 'tc-ask-h' }, title)),
        el('div', { className: 'tc-ask-body dlg-body-cc' }, text ? el('p', { className: 'tc-ask-text' }, text) : null, body, err),
        el('div', { className: 'tc-dialog-foot dlg-foot-cc' }, ...buttons.map(([key, label, cls]) =>
          el('button', { type: key === 'ok' ? 'submit' : 'button', className: cls + ' btn-sm-cc', dataset: { key } }, label)))));
    let result = 'cancel';
    const finish = (key) => {
      if (key === 'ok' && onOk) {
        const problem = onOk(dlg);
        if (problem) { err.textContent = problem; err.hidden = false; return; }
      }
      result = key;
      dlg.close();
    };
    dlg.addEventListener('submit', (e) => { e.preventDefault(); finish('ok'); });
    dlg.addEventListener('click', (e) => { const b = e.target.closest('button[data-key]'); if (b && b.type !== 'submit') finish(b.dataset.key); });
    dlg.addEventListener('close', () => { dlg.remove(); done(result); });
    root.append(dlg);
    dlg.showModal();
    (focus ? dlg.querySelector(focus) : dlg.querySelector('button[data-key="cancel"]'))?.focus();
  });
}
