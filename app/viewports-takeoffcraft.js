/* SPDX-License-Identifier: Apache-2.0 */
/**
 * viewports-takeoffcraft.js — four views of the open sheet at once (0.12 FX.306; the Multi-view interface style, map
 * docs/apps/app-workspace.md § Rhino). Same idea as modelcraft/dev/viewports-mc.js and markupcraft/dev/viewports-markupcraft.js, for the takeoff sheet.
 *
 * The stage (the canvases' parent, the view's own drawing area) splits 2 × 2. ONE pane is
 * active and is the app's real view: the two canvases (BASE + OVER) are moved over its quadrant with inline `!important` styles, so every tool,
 * pick, snap, key and the pointer maths work as in a single view (PageView.resize reads the BASE canvas's box, see PageView.sizeEl). The other
 * three are plain canvases painted from the view itself: the sheet's low-resolution picture (PageView.whole, ≤ 2400 px: cheap, a little soft
 * above a few hundred percent, the sharp pdf.js render is for the active pane only) and every takeoff mark (the view's own onOverlay painter,
 * run with the pane's z / ox / oy swapped in for that call; it also paints a selection or a shape being drawn, in every pane). A click or Enter on a pane makes it active: the active pane's view is saved,
 * the clicked pane's becomes the view's.
 *
 * Start: pane 1 (top left, active) = the whole sheet fitted; panes 2–4 = the top-right, bottom-left and bottom-right of the sheet at twice
 * the fitted zoom (the corners are where drawings keep their detail and title block). Why not four copies of the fit: a split of identical
 * views shows nothing; one overview and three close-ups is what the person comes to the split for. A different sheet reseeds the three.
 * The 3D check view stays single (it hides the canvases, panes included).
 *
 *   createViewports({ stage, base, over, view, t })   // stage = base.parentElement
 *     .set('four' | 'single')   the layout's way in and out; leaving gives back the view the sheet had before
 *     .activate(i)  .layout  .active  .count (views on screen: 1 or 4)
 *   The PageView calls `view.panes.draw()` after each overlay paint and `view.sizeEl` is the BASE canvas while split.
 */
const GAP = 4;

const PRESET = [null, [0.75, 0.25, 2], [0.25, 0.75, 2], [0.75, 0.75, 2]];   // [fx, fy of the sheet, zoom × fitted]; pane 0 = whole sheet

export function createViewports({ stage, base, over, view, t = (k) => k }) {
  let layout = 'single', active = 0, home = null, pageRef = null;
  const saved = [null, null, null, null];   // each pane's { z, ox, oy } (the active pane's lives in the view)
  let panes = [], frame = null, labels = [], ro = null;
  const DESK = () => getComputedStyle(stage.parentElement || stage).backgroundColor || '#e5e7eb', LINE = () => '#7a8796';
  const SIDES = ['left', 'top', 'width', 'height', 'right', 'bottom', 'inset'];

  const size = () => {
    const A = stage.getBoundingClientRect();
    const w = Math.max(1, Math.floor((Math.max(2, A.width) - GAP) / 2)), h = Math.max(1, Math.floor((Math.max(2, A.height) - GAP) / 2));
    const R = [0, 1, 2, 3].map((i) => ({ x: (i % 2) * (w + GAP), y: Math.floor(i / 2) * (h + GAP), w, h }));
    return { R, w, h };
  };
  const place = (n, r) => { n.style.setProperty('inset', 'auto', 'important'); for (const [k, v] of [['left', r.x], ['top', r.y], ['width', r.w], ['height', r.h]]) n.style.setProperty(k, v + 'px', 'important'); };

  /** Where pane i starts for the open sheet: i = 0 the fitted whole sheet, others a close-up. */
  function seed(i, w, h) {
    const fz = Math.max(0.01, Math.min((w - 32) / view.info.width, (h - 32) / view.info.height));
    const p = PRESET[i];
    if (!p) return { z: fz, ox: (w - view.info.width * fz) / 2, oy: (h - view.info.height * fz) / 2 };
    const z = fz * p[2];
    return { z, ox: w / 2 - p[0] * view.info.width * z, oy: h / 2 - p[1] * view.info.height * z };
  }
  function reseed() {
    if (!view.info) return;
    const { w, h } = size();
    pageRef = view.info;
    for (let i = 0; i < 4; i++) if (i !== active) saved[i] = seed(i, w, h);
  }

  function layoutAll() {
    if (layout !== 'four') return;
    const { R } = size();
    place(base, R[active]); place(over, R[active]);
    for (const p of panes) place(p.box, R[p.i]);
    place(frame, R[active]);
    labels.forEach((l, i) => { l.style.left = R[i].x + 8 + 'px'; l.style.top = R[i].y + 6 + 'px'; });
    view.resize();
    paintOthers();
  }

  function build() {
    teardown();
    frame = document.createElement('div'); frame.className = 'tc-mv-frame'; stage.append(frame);
    for (let i = 0; i < 4; i++) {
      const l = document.createElement('div'); l.className = 'tc-mv-label'; l.textContent = t('ui.vp.view', { n: i + 1 }); l.dataset.pane = String(i); stage.append(l); labels.push(l);
    }
    for (let i = 0; i < 4; i++) {
      const box = document.createElement('div'); box.className = 'tc-mv-pane'; box.dataset.pane = String(i); box.setAttribute('role', 'button'); box.tabIndex = 0;
      box.setAttribute('aria-label', t('ui.vp.activate', { view: t('ui.vp.view', { n: i + 1 }) }));
      const canvas = document.createElement('canvas'); box.append(canvas);
      box.addEventListener('pointerdown', (e) => { e.preventDefault(); activate(i); });
      box.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(i); } });
      stage.append(box);
      panes.push({ i, box, canvas, ctx: canvas.getContext('2d') });
    }
    syncActive();
  }
  function teardown() {
    for (const p of panes) p.box.remove();
    for (const l of labels) l.remove();
    frame?.remove(); frame = null; panes = []; labels = [];
  }
  function syncActive() {
    for (const p of panes) p.box.hidden = p.i === active;
    labels.forEach((l, i) => l.classList.toggle('is-active', i === active));
    layoutAll();
  }

  /** The inactive panes: the desk, the sheet's low-resolution picture, the saved markups, at each pane's own view. */
  function paintOthers() {
    if (layout !== 'four') return;
    if (view.info && view.info !== pageRef) reseed();
    const { w, h } = size(), dpr = view.dpr;
    const keep = { z: view.z, ox: view.ox, oy: view.oy, w: view.w, h: view.h };
    try {
      for (const p of panes) {
        if (p.i === active) continue;
        const c = p.canvas, W = Math.round(w * dpr), H = Math.round(h * dpr);
        if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
        const b = p.ctx; b.setTransform(1, 0, 0, 1, 0, 0);
        b.fillStyle = DESK(); b.fillRect(0, 0, W, H);
        const s = saved[p.i];
        if (!view.info || !s) continue;
        b.setTransform(dpr, 0, 0, dpr, 0, 0);
        const pw = view.info.width * s.z, ph = view.info.height * s.z;
        b.fillStyle = '#ffffff'; b.fillRect(s.ox, s.oy, pw, ph);
        b.save(); b.beginPath(); b.rect(s.ox, s.oy, pw, ph); b.clip();
        b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high';
        if (view.whole) { const k = s.z / view.whole.s; b.drawImage(view.whole.canvas, s.ox, s.oy, view.whole.canvas.width * k, view.whole.canvas.height * k); }
        view.z = s.z; view.ox = s.ox; view.oy = s.oy; view.w = w; view.h = h;   // the view's own painters read these
        b.restore();
        view.onOverlay(b, view);
        b.strokeStyle = LINE(); b.lineWidth = 1; b.strokeRect(Math.round(s.ox) - 0.5, Math.round(s.oy) - 0.5, Math.round(pw) + 1, Math.round(ph) + 1);
      }
    } finally { view.z = keep.z; view.ox = keep.ox; view.oy = keep.oy; view.w = keep.w; view.h = keep.h; }
  }

  function activate(i) {
    if (layout !== 'four' || i === active || i < 0 || i > 3) return;
    saved[active] = { z: view.z, ox: view.ox, oy: view.oy };
    const s = saved[i]; active = i;
    if (s) { view.z = s.z; view.ox = s.ox; view.oy = s.oy; }
    syncActive();
    view.invalidate(true);
  }

  function set(next) {
    if (next === layout) return;
    if (next === 'four') {
      home = view.info ? { z: view.z, ox: view.ox, oy: view.oy, key: view.info } : null;
      layout = 'four'; active = 0; pageRef = null;
      stage.classList.add('tc-mv');
      view.panes = { draw: paintOthers }; view.sizeEl = base;
      build();
      if (view.info) { const { w, h } = size(); const s = seed(0, w, h); view.z = s.z; view.ox = s.ox; view.oy = s.oy; reseed(); }
      ro = new ResizeObserver(layoutAll); ro.observe(stage);
      view.invalidate(true);
    } else {
      layout = 'single'; active = 0;
      ro?.disconnect(); ro = null;
      view.panes = null; view.sizeEl = null;
      teardown();
      stage.classList.remove('tc-mv');
      for (const n of [base, over]) for (const k of SIDES) n.style.removeProperty(k);
      view.resize();
      if (home && view.info === home.ref) { view.z = home.z; view.ox = home.ox; view.oy = home.oy; view.invalidate(true); } else if (view.info) view.fit('page');
      home = null;
    }
  }

  return { set, activate, get layout() { return layout; }, get active() { return active; }, get count() { return layout === 'four' ? 4 : 1; } };
}
