/* SPDX-License-Identifier: Apache-2.0 */
/**
 * overlay-ui.js: takeoffcraft.js's 4 bindings for this topic, moved out of init() unchanged (0.11 PERF.71 round two, perf-finish-11 r2; no behaviour change). ST is init()'s state object (tools/perf/main-state.mjs).
 * mountOverlay(ctx) is called once by init(); ctx carries what the closure shared with this code: values by name, and
 * accessors for the variables init() assigns (read and written as ctx.<name>, exactly as the closure's own variable was).
 */
import * as G from './geom.js';
import * as CMK from './countmarker.js';
import { t } from './i18n.js';
import { measureMark, backouts } from './model.js';
import { readHandlesSetting, markHandleColor } from './handles-item-to.js';   // 0.15 VX.9: handles in the item's color, under the Global switch

export function mountOverlay(mc) {
  const { ST, model, app, selMore, selIds, isSel, renderTouchBar, drawPick, drawSnap, previewPts, arcHandles } = mc;
  // 0.15 VX.9: Settings > Global handlesLayer (shared entry cc-settings-global), on by default; the shell sends cc-handles-setting on a change
  let byItem = readHandlesSetting(localStorage);
  window.addEventListener('cc-handles-setting', () => { byItem = readHandlesSetting(localStorage); mc.view.invalidate(); });
  const handleOf = (m) => markHandleColor(model.item(m.item), byItem, ST.colors.sheet, ST.colors.action);

  // ---- PERF.81: pan from a cached marks bitmap ----
  // Exact for a pure translation (same zoom, rotation, size, dpr) by a whole number of device pixels. The cache holds only the marks loop (the
  // static part); the notes layer, handles, drafts, previews, snaps and cursor are drawn on top every frame as before. Anything not in the key
  // below, or any doubt, draws in full. The real full redraw happens when the pan ends (settle timer, and the sharp re-render's repaint).
  const P81 = { cache: null, last: null, timer: 0, hits: 0, builds: 0 };
  ST.perf81 = P81;
  const P81_MIN_MARKS = 200, P81_MARGIN = 0.12;
  const sel81 = () => [app.sel, ST.selMain, ...[...selMore].sort()].join(',');
  function p81Key(dotPx) {
    const v = mc.view, M = v.matrix;
    return [model.version, model.state, model.state.marks, model.state.marks.length, model.state.items, ST.cur.key, sel81(), app.hl || '', app.curArea || '',
      dotPx, v.z, M[0], M[1], M[2], M[3], v.w, v.h, v.dpr, mc.FLAG_COLOR];
  }
  const sameKey = (a, b) => !!a && !!b && a.length === b.length && a.every((x, i) => x === b[i]);
  function marksLayer(ctx, paintMarks, S, dotPx, drag, mkTrace) {
    const v = mc.view;
    const direct = () => { P81.lastDraw = paintMarks(ctx); return P81.lastDraw; };
    const eligible = !globalThis.__perf81Off && ctx.canvas === v.over && !drag && !app.cmp && !app.drag && ctx.canvas.width === Math.round(v.w * v.dpr) && ctx.canvas.height === Math.round(v.h * v.dpr);
    if (!eligible) { P81.last = null; direct(); return; }
    const key = p81Key(dotPx), M = v.matrix, last = P81.last;
    const panning = last && sameKey(last.key, key) && (last.ox !== M[4] || last.oy !== M[5]);
    P81.last = { key, ox: M[4], oy: M[5], pans: panning ? last.pans + 1 : 0 };
    clearTimeout(P81.timer);
    if (!panning || model.marksOn(ST.cur.key).length < P81_MIN_MARKS) { direct(); return; }
    const d = v.dpr;
    let c = P81.cache;
    // a pan of one frame is not worth a cache: the bitmap is built on the second frame of a pan (or used at once if it is still good)
    if (P81.last.pans < 2 && !(c && sameKey(c.key, key))) { direct(); return; }
    const shift = () => c && sameKey(c.key, key) ? [(M[4] - c.ox) * d, (M[5] - c.oy) * d] : null;
    let sh = shift();
    const inside = (s) => s && Math.abs(s[0] - Math.round(s[0])) < 1e-6 && Math.abs(s[1] - Math.round(s[1])) < 1e-6 && Math.abs(s[0]) <= c.mx && Math.abs(s[1]) <= c.my;
    if (sh && !inside(sh)) {
      // out of the margin, or a part-pixel shift: a part-pixel shift would resample (not exact), so draw in full
      const frac = Math.abs(sh[0]) <= c.mx && Math.abs(sh[1]) <= c.my;
      if (frac) { direct(); return; }
      sh = null;
    }
    if (!sh) {                                   // (re)build around the current view, with a margin each side so the exposed edge is already drawn
      const mx = Math.round(v.w * d * P81_MARGIN), my = Math.round(v.h * d * P81_MARGIN);
      const cv = c?.canvas || document.createElement('canvas');
      cv.width = ctx.canvas.width + 2 * mx; cv.height = ctx.canvas.height + 2 * my;
      const g = cv.getContext('2d');
      g.setTransform(d, 0, 0, d, mx, my);
      g.lineJoin = 'round'; g.lineCap = 'round';
      const drew = paintMarks(g);
      if (!drew) { P81.cache = null; direct(); return; }
      c = P81.cache = { canvas: cv, key, ox: M[4], oy: M[5], mx, my, left: { lineWidth: g.lineWidth, strokeStyle: g.strokeStyle, fillStyle: g.fillStyle } };
      sh = [0, 0]; P81.builds++;
    } else P81.hits++;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(c.canvas, Math.round(sh[0]) - c.mx, Math.round(sh[1]) - c.my);
    ctx.restore();
    // the context state the marks loop leaves behind (later layers may lean on it)
    ctx.globalAlpha = 1; ctx.setLineDash([]); ctx.lineWidth = c.left.lineWidth; ctx.strokeStyle = c.left.strokeStyle; ctx.fillStyle = c.left.fillStyle;
    P81.timer = setTimeout(() => { P81.last = null; mc.view.overlayOnly(); }, 600);   // the pan has stopped: draw in full (the sharp re-render's repaint usually comes first and cancels this)
  }

  // What the back-outs take out of the selected area, kept between frames: the takeoff is gone through again only after an edit, and the
  // overlaps again only then, at another scale, or while a corner is dragged (the mark is then a new shape on every frame).
  const cuts = { version: -1, state: null, bo: null, m: null, ftPerUnit: 0, sqft: 0 };
  function cutOf(m, ftPerUnit) {
    if (cuts.version !== model.version || cuts.state !== model.state) Object.assign(cuts, { version: model.version, state: model.state, bo: backouts(model.state), m: null });
    if (cuts.m !== m || cuts.ftPerUnit !== ftPerUnit) Object.assign(cuts, { m, ftPerUnit, sqft: cuts.bo.cut(m, ftPerUnit) });
    return cuts.sqft;
  }

  function drawOverlay(ctx) {
    renderTouchBar();
    if (!ST.cur) return;
    const items = new Map(model.state.items.map((i) => [i.id, i]));
    const M = mc.view.matrix;
    const S = (p) => G.apply(M, p);
    const mkTrace = (c) => (pts, close) => {      // PERF.81: bound to a context, so the marks layer can be drawn into the cache canvas as well
      for (const op of G.pathOps(pts, close)) {
        if (op[0] === 'M') { const s = S(op[1]); c.moveTo(s.x, s.y); }
        else if (op[0] === 'L') { const s = S(op[1]); c.lineTo(s.x, s.y); }
        else if (op[0] === 'C') { const a = S(op[1]), b = S(op[2]), d = S(op[3]); c.bezierCurveTo(a.x, a.y, b.x, b.y, d.x, d.y); }
        else c.closePath();
      }
    };
    const trace = mkTrace(ctx);
    const line = (pts, close) => { ctx.beginPath(); trace(pts, close); };
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    mc.drawCompare(ctx);
    const drag = app.drag?.moved ? app.drag : null;
    const dotPx = CMK.markerPx(mc.settings.marker);        // 0.9.1: the count marker size set in Settings (6 px unless changed); the PDF draws the same size on paper
    // PERF.81: the marks layer (the per-mark loop) is the cost of a pan frame. Drawn into `ctx` directly, or (while a pure pan is under way) blitted from a cached bitmap.
    const paintMarks = (ctx) => {
      const trace = mkTrace(ctx);
      const line = (pts, close) => { ctx.beginPath(); trace(pts, close); };
      let drew = 0;
    for (const m0 of model.marksOn(ST.cur.key)) {
      const it = items.get(m0.item);
      if (!it) continue;
      drew++;
      const m = drag && drag.id === m0.id ? { ...m0, pts: drag.pts, holes: drag.holes } : m0;
      const dim = (app.hl && app.hl !== m.item) || (app.curArea && m.area !== app.curArea);
      ctx.globalAlpha = dim ? 0.22 : 1;
      if (m.flag) {                       // T13: the drawing changed under it in the revision — an orange halo until checked
        ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = mc.FLAG_COLOR; ctx.lineWidth = 9; ctx.setLineDash([8, 6]);
        if (m.kind === 'count') { const s = S(m.pts[0]); ctx.beginPath(); ctx.arc(s.x, s.y, dotPx * 2, 0, Math.PI * 2); ctx.stroke(); }
        else { ctx.beginPath(); for (const ring of [m.pts, ...(m.kind === 'area' ? m.holes : [])]) trace(ring, m.kind === 'area'); ctx.stroke(); }
        ctx.restore();
      }
      ctx.strokeStyle = it.color; ctx.fillStyle = it.color;
      const selected = isSel(m.id);
      if (m.kind === 'linear') {
        for (const sp of G.spans(m.pts, new Set(m.deducts || []))) {
          ctx.lineWidth = (selected ? 4 : 2.5) * (sp.deduct ? 0.6 : 1);
          if (sp.deduct) ctx.setLineDash([7, 5]);
          line(sp.pts, false); ctx.stroke();
          ctx.setLineDash([]);
        }
      } else if (m.kind === 'area') {
        ctx.beginPath();
        for (const ring of [m.pts, ...m.holes]) trace(ring, true);
        ctx.globalAlpha = dim ? 0.06 : it.backout ? 0.1 : 0.2; ctx.fill('evenodd');
        ctx.globalAlpha = dim ? 0.22 : 1;
        if (it.backout) ctx.setLineDash([4, 4]);          // a back-out (T14): dashed, lighter
        ctx.lineWidth = selected ? 3.5 : 2; ctx.stroke();
        ctx.setLineDash([]);
      } else {
        const s = S(m.pts[0]);
        ctx.beginPath(); ctx.arc(s.x, s.y, selected ? dotPx * CMK.SELECTED : dotPx, 0, Math.PI * 2); ctx.fill();
        ctx.lineWidth = dotPx * CMK.OUTLINE; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
      return drew;
    };
    marksLayer(ctx, paintMarks, S, dotPx, drag, mkTrace);
    mc.drawNotesLayer(ctx, S);
    // typical groups (T16): a dashed box round each group's marks on this sheet, with its name and repeat count
    const gbox = new Map();
    for (const m of model.marksOn(ST.cur.key)) {
      if (!m.group) continue;
      let b = gbox.get(m.group);
      if (!b) gbox.set(m.group, (b = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }));
      for (const p of m.pts) { const q = S(p); b.minX = Math.min(b.minX, q.x); b.minY = Math.min(b.minY, q.y); b.maxX = Math.max(b.maxX, q.x); b.maxY = Math.max(b.maxY, q.y); }
    }
    for (const [gid, b] of gbox) {
      const g = model.group(gid);
      if (!g) continue;
      const pad = 10;
      ctx.save(); ctx.globalAlpha = 0.7; ctx.strokeStyle = ST.colors.ink; ctx.lineWidth = 1; ctx.setLineDash([6, 4]);
      ctx.strokeRect(b.minX - pad, b.minY - pad, b.maxX - b.minX + 2 * pad, b.maxY - b.minY + 2 * pad);
      ctx.restore();
      tag(ctx, { x: (b.minX + b.maxX) / 2, y: b.minY - pad - 10 }, t('group.tag', { name: g.name, n: g.repeat }));
    }
    // several selected: a small square on every corner, no handles to drag
    if (selMore.size) {
      ctx.lineWidth = 1.5; ctx.strokeStyle = ST.colors.action; ctx.fillStyle = ST.colors.sheet;
      for (const id of selIds()) {
        const m = model.mark(id);
        if (m.sheet !== ST.cur.key) continue;
        ctx.strokeStyle = handleOf(m);
        for (const ring of [m.pts, ...m.holes]) for (const p of ring) { const s = S(p); ctx.fillRect(s.x - 3, s.y - 3, 6, 6); ctx.strokeRect(s.x - 3, s.y - 3, 6, 6); }
      }
    }
    // the selected mark: corner handles and its measurements
    const sm = app.sel && !selMore.size && model.mark(app.sel);
    if (sm && sm.sheet === ST.cur.key) {
      const m = drag && drag.id === sm.id ? { ...sm, pts: drag.pts, holes: drag.holes } : sm;
      const hc = handleOf(m);
      ctx.lineWidth = 1.5; ctx.strokeStyle = hc; ctx.fillStyle = ST.colors.sheet;
      const hs = ST.coarse ? 7 : 4;                       // corner handles: bigger for fingers (S.8)
      for (const ring of [m.pts, ...m.holes]) for (const p of ring) { const s = S(p); ctx.fillRect(s.x - hs, s.y - hs, 2 * hs, 2 * hs); ctx.strokeRect(s.x - hs, s.y - hs, 2 * hs, 2 * hs); }
      const sc = model.scaleOf(ST.cur.key);
      if (sc && m.kind === 'linear') {
        const r = measureMark(m, sc.ftPerUnit, model.item(m.item));          // rakes and hips read along their slope (T15)
        for (let i = 1; i < m.pts.length; i++) {
          let at = S(segMid(m.pts[i - 1], m.pts[i]));
          if (m.pts[i - 1].b) {                       // an arc: its label sits outside the curve, clear of the bend handle (T11)
            const a = S(m.pts[i - 1]), z = S(m.pts[i]), vx = at.x - (a.x + z.x) / 2, vy = at.y - (a.y + z.y) / 2, l = Math.hypot(vx, vy);
            if (l > 1e-6) at = { x: at.x + vx / l * 18, y: at.y + vy / l * 18 };
          }
          label(ctx, S(m.pts[i - 1]), S(m.pts[i]), mc.ftIn(r.slopedFt[i - 1]), at);
        }
      }
      if (sc && m.kind === 'area') {                       // the area it counts, as the Selected mark panel has it: less the back-outs (T14), on the slope
        const it = model.item(m.item), r = measureMark(m, sc.ftPerUnit, it);
        const cut = it.backout || it.type !== m.kind ? 0 : cutOf(m, sc.ftPerUnit) * r.factor;
        tag(ctx, S(G.centroid(m.pts)), mc.areaShow(Math.max(0, r.areaSqft - cut), it));
      }
      // T11: a round handle in the middle of each arc (drag to bend), over the labels
      ctx.lineWidth = 1.5; ctx.strokeStyle = hc; ctx.fillStyle = ST.colors.sheet;
      for (const h of arcHandles(m)) { const s = S(h.at); ctx.beginPath(); ctx.arc(s.x, s.y, hs + 1, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    // the draft
    const d = app.draft;
    if (d && d.pts.length) {
      const it = items.get(app.active);
      const hole = app.tool === 'cutout' || app.tool === 'cutcircle';
      const c = app.tool === 'calibrate' || app.tool === 'check' ? ST.colors.layer : hole ? ST.colors.ink : it?.color || ST.colors.ink;
      ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 2;
      if ((app.tool === 'circle' || app.tool === 'cutcircle') && app.cursor) {
        const r = G.dist(d.pts[0], app.cursor);
        const ring = [{ x: d.pts[0].x + r, y: d.pts[0].y, b: 1 }, { x: d.pts[0].x - r, y: d.pts[0].y, b: 1 }];
        line(ring, true); ctx.globalAlpha = 0.15; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
        line([d.pts[0], app.cursor], false); ctx.setLineDash([6, 4]); ctx.stroke(); ctx.setLineDash([]);
      } else {
        const pts = previewPts();
        if ((app.tool === 'area' || app.tool === 'cutout') && (pts.length >= 3 || G.hasArcs(pts))) { line(pts, true); ctx.globalAlpha = 0.15; ctx.fill(); ctx.globalAlpha = 1; }
        if (app.tool === 'linear' && d.ded?.size) {
          for (const sp of G.spans(pts.slice(0, d.pts.length), d.ded)) { ctx.lineWidth = sp.deduct ? 1.2 : 2; if (sp.deduct) ctx.setLineDash([7, 5]); line(sp.pts, false); ctx.stroke(); ctx.setLineDash([]); }
          ctx.lineWidth = 2;
        } else { line(pts.slice(0, d.pts.length), false); ctx.stroke(); }
        if (app.cursor && pts.length >= 2) { ctx.setLineDash([6, 4]); line(pts.slice(-2), false); ctx.stroke(); ctx.setLineDash([]); }
        if (d.mid) { const s = S(d.mid); ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.stroke(); }
        for (const g of d.arcGot || []) if (typeof g !== 'number') { const s = S(g); ctx.beginPath(); ctx.arc(s.x, s.y, 4, 0, Math.PI * 2); ctx.stroke(); }   // FX.137: the centre / end given so far
      }
      for (const p of d.pts) { const s = S(p); ctx.fillRect(s.x - 3, s.y - 3, 6, 6); }
      if ((app.tool === 'area' || app.tool === 'cutout') && d.pts.length >= 3) { const s = S(d.pts[0]); ctx.beginPath(); ctx.arc(s.x, s.y, mc.closePx(), 0, Math.PI * 2); ctx.lineWidth = 1; ctx.stroke(); }
    }
    if (app.check) {
      ctx.strokeStyle = ST.colors.layer; ctx.lineWidth = 2;
      const a = S(app.check.a), b = S(app.check.b);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      for (const p of [a, b]) { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.stroke(); }
      label(ctx, a, b, app.check.text);
    }
    mc.drawAutoCount(ctx, S, line);
    ST.countAllUi?.draw(ctx, S, line);
    mc.drawCadGeom(ctx, S, trace);
    mc.drawPaste(ctx, trace);
    drawPick(ctx, S);
    drawSnap(ctx, S);
    // the cursor's crosshair while picking points
    if (app.cursor && app.tool !== 'select') {
      const s = S(app.cursor);
      ctx.strokeStyle = ST.colors.action; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(s.x - 10, s.y); ctx.lineTo(s.x + 10, s.y); ctx.moveTo(s.x, s.y - 10); ctx.lineTo(s.x, s.y + 10); ctx.stroke();
    }
  }
  /** A dimension-style label at the middle of a segment (our own computed text). */
  function label(ctx, a, b, text, at = null) {
    if (Math.hypot(b.x - a.x, b.y - a.y) < 40) return;
    tag(ctx, at || { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, text);
  }
  /** The middle of a segment, on the arc when it is one. */
  function segMid(p, q) {
    const a = G.arcOf(p, q, p.b);
    if (!a) return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
    const t = a.a0 + a.sweep / 2;
    return { x: a.cx + a.r * Math.cos(t), y: a.cy + a.r * Math.sin(t) };
  }
  function tag(ctx, at, text) {
    ctx.font = '600 12px Archivo, system-ui, sans-serif';
    const w = ctx.measureText(text).width + 10;
    ctx.fillStyle = ST.colors.sheet; ctx.strokeStyle = ST.colors.ink; ctx.lineWidth = 1;
    ctx.fillRect(at.x - w / 2, at.y - 9, w, 18); ctx.strokeRect(at.x - w / 2, at.y - 9, w, 18);
    ctx.fillStyle = ST.colors.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, at.x, at.y + 0.5);
  }

  return { drawOverlay, segMid, tag };
}
