// SVG board, drawn as a war-office map: engraved coastlines, tinted provinces, painted counters,
// order arrows, pan and zoom. Colours and line styles are in style.css.
import { cells, roughen } from './voronoi.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}, parent) => {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.append(e);
  return e;
};
const PAPER = [226, 209, 168];
const tint = (hex, k = 0.58) => `rgb(${[1, 3, 5].map((i, n) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k + PAPER[n] * (1 - k))).join()})`;

// Counter outlines and emblems, centred on 0,0. Shield = army, lozenge = fleet (so shape alone tells them apart).
const SHIELD = 'M-13,-13H13V1C13,9 6,14 0,17C-6,14 -13,9 -13,1Z';
const HULL = 'M0,-17L17,0L0,17L-17,0Z';
const SWORDS = 'M-7,-8L7,8M7,-8L-7,8M-8,4L-4,8M8,4L4,8';
const ANCHOR = 'M0,-6V8M-7,2C-6,7 -3,8 0,8C3,8 6,7 7,2M-4,-3H4M0,-10A2,2 0 1 0 0,-6A2,2 0 1 0 0,-10';
const STAR = 'M0,-6L1.6,-2L5.8,-1.9L2.5,.8L3.6,4.9L0,2.5L-3.6,4.9L-2.5,.8L-5.8,-1.9L-1.6,-2Z';

export function createMapView(host, map, powers, onTap, { nameOf, tunables }) {
  const [W, H] = map.view, T = tunables.map;
  const ids = Object.keys(map.territories);
  const colour = Object.fromEntries(powers.map(p => [p.id, p.colour]));
  const clip = `board-${map.id}`;
  const svg = el('svg', { class: 'board', role: 'img', 'aria-label': `${map.name} board` }, host);
  const defs = el('defs', {}, svg);
  const waves = el('pattern', { id: 'waves', width: 26, height: 9, patternUnits: 'userSpaceOnUse' }, defs);
  el('path', { d: 'M0,5Q6.5,2 13,5T26,5', class: 'wave' }, waves);
  el('rect', { width: W, height: H }, el('clipPath', { id: clip }, defs));
  el('rect', { width: W, height: H, class: 'water' }, svg);
  el('rect', { width: W, height: H, fill: 'url(#waves)', 'pointer-events': 'none' }, svg);
  const L = n => el('g', { class: n }, svg);
  const gCoast = L('coastline'), gCells = L('cells'), gMark = L('marks'), gArrows = L('arrows'), gDots = L('centres'), gLabels = L('labels'), gUnits = L('units');
  el('rect', { x: 3, y: 3, width: W - 6, height: H - 6, class: 'neatline' }, svg);
  el('rect', { x: 8, y: 8, width: W - 16, height: H - 16, class: 'neatline thin' }, svg);

  const polys = cells(ids.map(i => map.territories[i].pos), W, H);
  gCoast.setAttribute('clip-path', `url(#${clip})`);
  const path = {}, outline = {}, labels = {};
  ids.forEach((id, i) => {
    const t = map.territories[id];
    const d = outline[id] = 'M' + roughen(polys[i], W, H, T.border_wobble).map(q => q.map(n => n.toFixed(1)).join(',')).join('L') + 'Z';
    if (t.type !== 'sea') for (const k of ['c3', 'c2', 'c1']) el('path', { d, class: k }, gCoast);
    path[id] = el('path', { d, class: `t ${t.type}`, 'data-id': id }, gCells);
    const [x, y] = t.pos;
    if (t.supply) el('path', { d: STAR, transform: `translate(${x + 21} ${y - 15}) scale(1.25)`, class: 'sc' }, gDots);
    const g = labels[id] = el('g', { class: `lab ${t.type}` }, gLabels);
    el('text', { x, y: y + 29, class: 'code' }, g).textContent = id.toUpperCase();
    el('text', { x, y: y + 29, class: 'full' }, g);
  });
  // paint coast layers in order, widest first, so no province's shading covers its neighbour
  for (const k of ['c3', 'c2', 'c1']) gCoast.append(...gCoast.querySelectorAll('.' + k));
  const rename = () => { for (const id of ids) labels[id].lastChild.textContent = nameOf(id); };
  rename();

  // ---- pan and zoom: vb covers the whole host, so narrow screens use their full height ----
  let vb = { x: 0, y: 0, w: W, h: H };
  const box = () => { const r = svg.getBoundingClientRect(); return r.width && r.height ? r : { left: 0, top: 0, width: W, height: H }; };
  const widest = r => Math.max(W, H * r.width / r.height);
  const hold = (v, size, full) => size >= full ? (full - size) / 2 : Math.min(full - size, Math.max(0, v));
  function apply() {
    const r = box();
    vb.w = Math.min(widest(r), Math.max(W * T.min_view, vb.w)); vb.h = vb.w * r.height / r.width;
    vb.x = hold(vb.x, vb.w, W); vb.y = hold(vb.y, vb.h, H);
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    const perPx = vb.w / r.width;
    svg.style.setProperty('--px', perPx.toFixed(3));
    svg.classList.toggle('near', vb.w < T.names_below || perPx < 0.62);
  }
  function show(x0, y0, x1, y1) {
    const r = box(), w = Math.max(x1 - x0, (y1 - y0) * r.width / r.height);
    vb.w = w; vb.h = w * r.height / r.width;
    vb.x = (x0 + x1) / 2 - vb.w / 2; vb.y = (y0 + y1) / 2 - vb.h / 2;
    apply();
  }
  const whole = () => show(0, 0, W, H);
  // Close in on some provinces; does nothing on a board big enough to read whole.
  function fit(list) {
    if (box().width >= 700 || !list.length) return whole();
    const p = list.map(id => map.territories[id].pos), pad = T.fit_padding;
    show(Math.min(...p.map(q => q[0])) - pad, Math.min(...p.map(q => q[1])) - pad, Math.max(...p.map(q => q[0])) + pad, Math.max(...p.map(q => q[1])) + pad);
  }
  function zoomAt(f, cx, cy) {
    const r = box(), fx = (cx - r.left) / r.width, fy = (cy - r.top) / r.height;
    const bx = vb.x + fx * vb.w, by = vb.y + fy * vb.h;
    vb.w = Math.min(widest(r), Math.max(W * T.min_view, vb.w * f)); vb.h = vb.w * r.height / r.width;
    vb.x = bx - fx * vb.w; vb.y = by - fy * vb.h;
    apply();
  }
  const ptrs = new Map(); let moved = 0;
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); if (ptrs.size === 1) moved = 0; });
  svg.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    const prev = ptrs.get(e.pointerId), r = box();
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]);
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const [c, d] = [...ptrs.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]);
      if (d0 > 0 && d1 > 0) zoomAt(d0 / d1, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
      moved = 99; return;
    }
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 8) { vb.x -= dx / r.width * vb.w; vb.y -= dy / r.height * vb.h; apply(); }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const up = e => {
    const wasTap = ptrs.size === 1 && moved <= 8 && e.type === 'pointerup';
    ptrs.delete(e.pointerId);
    if (wasTap) { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-id]'); if (t) onTap(t.dataset.id); }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  const zoomBtn = f => { const r = box(); zoomAt(f, r.left + r.width / 2, r.top + r.height / 2); };
  let lastW = 0;
  const watch = new ResizeObserver(() => { const r = box(); if (Math.abs(r.width - lastW) > 1) { lastW = r.width; refit(); } else apply(); });
  let refit = whole;
  watch.observe(svg);

  // ---- drawing ----
  const spot = u => { const [x, y] = map.territories[u.at].pos; return [x + (u.by ? 20 : 0) + (u.coast === 'nc' ? -12 : u.coast === 'sc' ? 12 : u.coast === 'ec' ? 14 : 0), y - 1 + (u.by ? 16 : 0)]; }; // a dislodged unit stands aside for the victor
  const put = (g, [x, y]) => { g.style.transform = `translate(${x}px, ${y}px)`; };
  function unitToken(u, cls = '', from = null) {
    const g = el('g', { class: `unit ${u.type} ${cls}`, 'data-id': u.at }, gUnits);
    put(g, spot(from ? { ...u, at: from, coast: null } : u));
    const shape = u.type === 'army' ? SHIELD : HULL;
    el('path', { class: 'shadow', d: shape, transform: 'translate(1.5 2.5)' }, g);
    el('path', { class: 'body', d: shape, fill: colour[u.power] ?? '#888' }, g);
    el('path', { class: 'rim', d: shape, transform: 'scale(.8)' }, g);
    el('path', { class: 'emblem', d: u.type === 'army' ? SWORDS : ANCHOR }, g);
    if (u.coast) el('text', { class: 'uc', y: -19 }, g).textContent = u.coast.toUpperCase();
    if (from) requestAnimationFrame(() => requestAnimationFrame(() => put(g, spot(u))));
  }
  const arrow = (from, to, cls) => {
    const [x1, y1] = map.territories[from].pos, [x2, y2] = map.territories[to].pos;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const sx = x1 + ux * 15, sy = y1 + uy * 15, ex = x2 - ux * 19, ey = y2 - uy * 19;
    const bend = Math.min(16, len * .12), mx = (sx + ex) / 2 - uy * bend, my = (sy + ey) / 2 + ux * bend;
    el('path', { d: `M${sx},${sy}Q${mx},${my} ${ex},${ey}`, class: `arr ${cls}` }, gArrows);
    const a = Math.atan2(ey - my, ex - mx) * 180 / Math.PI;
    el('path', { d: 'M8,0L-6,-7L-2,0L-6,7Z', transform: `translate(${ex} ${ey}) rotate(${a})`, class: `head ${cls}` }, gArrows);
  };
  const mark = (id, cls) => id && el('path', { d: outline[id], class: `mark ${cls}` }, gMark);

  // view: { units, centres, highlights, orders (current power), report, dislodged, march: {to: from} }
  function draw(v) {
    for (const id of ids) {
      const owner = v.centres?.[id];
      path[id].style.fill = owner && colour[owner] ? tint(colour[owner]) : '';
    }
    gMark.replaceChildren(); gUnits.replaceChildren(); gArrows.replaceChildren();
    const hl = v.highlights ?? {};
    for (const id of v.standoffs ?? []) mark(id, 'standoff');
    for (const id of hl.units ?? []) mark(id, 'pick');
    for (const id of hl.soft ?? []) mark(id, 'soft');
    for (const id of hl.targets ?? []) mark(id, 'target');
    mark(hl.selected, 'sel');
    for (const u of v.units ?? []) unitToken(u, '', v.march?.[u.at]);
    for (const u of v.dislodged ?? []) unitToken(u, 'dis');
    for (const o of v.orders ?? []) {
      if (o.type === 'move') arrow(o.unit, o.to, 'move');
      else if (o.type === 'support') arrow(o.unit, o.to ?? o.target, 'support');
      else if (o.type === 'convoy') arrow(o.unit, o.to, 'convoy');
    }
    for (const m of v.report?.moves ?? []) if (m.from !== m.to) arrow(m.from, m.to, m.success ? 'ok' : 'bad');
  }

  // Ring one province while somebody is talking about it.
  function spotlight(id) { gMark.querySelector('.spot')?.remove(); mark(id, 'spot'); }

  return { svg, draw, rename, spotlight,
    zoomIn: () => zoomBtn(1 / 1.4), zoomOut: () => zoomBtn(1.4), reset: () => { refit = whole; whole(); },
    fit: list => { refit = () => fit(list); refit(); }, destroy: () => watch.disconnect() };
}
