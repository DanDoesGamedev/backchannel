// SVG board: territories (Voronoi cells), owner colours, unit tokens, order arrows, pan and zoom.
import { cells } from './voronoi.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (name, attrs = {}, parent) => {
  const e = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  parent?.append(e);
  return e;
};

export function createMapView(host, map, powers, onTap) {
  const [W, H] = map.view;
  const ids = Object.keys(map.territories);
  const colour = Object.fromEntries(powers.map(p => [p.id, p.colour]));
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, class: 'board', role: 'img', 'aria-label': `${map.name} board` }, host);
  const L = n => el('g', { class: n }, svg);
  const gCells = L('cells'), gDots = L('centres'), gArrows = L('arrows'), gLabels = L('labels'), gUnits = L('units');

  const polys = cells(ids.map(i => map.territories[i].pos), W, H);
  const path = {};
  ids.forEach((id, i) => {
    const t = map.territories[id];
    const p = el('path', { d: 'M' + polys[i].map(q => q.map(n => n.toFixed(1)).join(',')).join('L') + 'Z', class: `t ${t.type}`, 'data-id': id }, gCells);
    path[id] = p;
    const [x, y] = t.pos;
    if (t.supply) el('circle', { cx: x + 14, cy: y - 12, r: 4, class: 'sc' }, gDots);
    const lab = el('text', { x, y: y + 22, class: 'lab' }, gLabels);
    lab.textContent = id.toUpperCase();
  });

  // ---- pan and zoom ----
  let vb = { x: 0, y: 0, w: W, h: H };
  const apply = () => svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
  const clamp = () => {
    vb.w = Math.min(W, Math.max(W / 6, vb.w)); vb.h = vb.w * H / W;
    vb.x = Math.min(W - vb.w, Math.max(0, vb.x)); vb.y = Math.min(H - vb.h, Math.max(0, vb.y));
  };
  const toBoard = (cx, cy) => { const r = svg.getBoundingClientRect(); return [vb.x + (cx - r.left) / r.width * vb.w, vb.y + (cy - r.top) / r.height * vb.h]; };
  function zoomAt(f, cx, cy) {
    const [bx, by] = toBoard(cx, cy), nw = vb.w * f;
    const k = Math.min(W, Math.max(W / 6, nw)) / vb.w;
    vb.x = bx - (bx - vb.x) * k; vb.y = by - (by - vb.y) * k; vb.w *= k; vb.h = vb.w * H / W;
    clamp(); apply();
  }
  const ptrs = new Map(); let moved = 0, last = null;
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, [e.clientX, e.clientY]); moved = 0; last = null; });
  svg.addEventListener('pointermove', e => {
    if (!ptrs.has(e.pointerId)) return;
    const prev = ptrs.get(e.pointerId), r = svg.getBoundingClientRect();
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d0 = Math.hypot(a[0] - b[0], a[1] - b[1]);
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      const [c, d] = [...ptrs.values()], d1 = Math.hypot(c[0] - d[0], c[1] - d[1]);
      if (d0 > 0 && d1 > 0) zoomAt(d0 / d1, (c[0] + d[0]) / 2, (c[1] + d[1]) / 2);
      moved = 99; return;
    }
    const dx = e.clientX - prev[0], dy = e.clientY - prev[1];
    moved += Math.abs(dx) + Math.abs(dy);
    if (moved > 8) { vb.x -= dx / r.width * vb.w; vb.y -= dy / r.height * vb.h; clamp(); apply(); }
    ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  });
  const up = e => {
    const wasTap = ptrs.size === 1 && moved <= 8 && e.type === 'pointerup';
    ptrs.delete(e.pointerId);
    if (wasTap) { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-id]'); if (t) onTap(t.dataset.id); }
  };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.deltaY > 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); }, { passive: false });
  const zoomBtn = f => { const r = svg.getBoundingClientRect(); zoomAt(f, r.left + r.width / 2, r.top + r.height / 2); };

  // ---- drawing ----
  function unitToken(u, cls = '') {
    const [x, y] = map.territories[u.at].pos;
    const dx = u.coast === 'nc' ? -10 : u.coast === 'sc' ? 10 : u.coast === 'ec' ? 12 : 0;
    const g = el('g', { class: `unit ${u.type} ${cls}`, transform: `translate(${x + dx} ${y - 2})`, 'data-id': u.at }, gUnits);
    const fill = colour[u.power] ?? '#888';
    if (u.type === 'army') el('circle', { r: 13, fill }, g); else el('path', { d: 'M0,-15L14,0L0,15L-14,0Z', fill }, g);
    el('text', { class: 'ut', y: 5 }, g).textContent = u.type === 'army' ? 'A' : 'F';
    if (u.coast) el('text', { class: 'uc', y: 26 }, g).textContent = u.coast;
  }
  const arrow = (from, to, cls) => {
    const [x1, y1] = map.territories[from].pos, [x2, y2] = map.territories[to].pos;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const sx = x1 + ux * 14, sy = y1 + uy * 14, ex = x2 - ux * 16, ey = y2 - uy * 16;
    el('line', { x1: sx, y1: sy, x2: ex, y2: ey, class: `arr ${cls}` }, gArrows);
    el('path', { d: `M${ex},${ey}l${-ux * 10 - uy * 5},${-uy * 10 + ux * 5}l${uy * 10},${-ux * 10}Z`, class: `head ${cls}` }, gArrows);
  };

  // view: { units, centres, highlights, orders (current power), report, dislodged }
  function draw(v) {
    for (const id of ids) {
      const t = map.territories[id], owner = v.centres?.[id];
      const p = path[id];
      p.style.fill = owner && colour[owner] ? colour[owner] : '';
      p.classList.toggle('owned', !!owner);
      p.classList.toggle('sel', v.highlights?.selected === id);
      p.classList.toggle('target', !!v.highlights?.targets?.includes(id));
      p.classList.toggle('soft', !!v.highlights?.soft?.includes(id));
      p.classList.toggle('pick', !!v.highlights?.units?.includes(id));
      p.classList.toggle('standoff', !!v.standoffs?.includes(id));
      void t;
    }
    gUnits.replaceChildren(); gArrows.replaceChildren();
    for (const u of v.units ?? []) unitToken(u);
    for (const u of v.dislodged ?? []) unitToken(u, 'dis');
    for (const o of v.orders ?? []) {
      if (o.type === 'move') arrow(o.unit, o.to, 'move');
      else if (o.type === 'support') arrow(o.unit, o.to ?? o.target, 'support');
      else if (o.type === 'convoy') arrow(o.unit, o.to, 'convoy');
    }
    for (const m of v.report?.moves ?? []) if (m.from !== m.to) arrow(m.from, m.to, m.success ? 'ok' : 'bad');
  }

  return { svg, draw, zoomIn: () => zoomBtn(1 / 1.4), zoomOut: () => zoomBtn(1.4), reset: () => { vb = { x: 0, y: 0, w: W, h: H }; apply(); } };
}
