// Territory outlines: each province is the region of the board closest to its site (a Voronoi cell),
// clipped to the board rectangle. Generated at load, so no traced or board-game art is involved.
export function cells(sites, w, h) {
  return sites.map((a, i) => {
    let poly = [[0, 0], [w, 0], [w, h], [0, h]];
    for (let j = 0; j < sites.length && poly.length; j++) if (j !== i) poly = clip(poly, a, sites[j]);
    return poly;
  });
}

// Keep the half-plane of points nearer to a than to b.
function clip(poly, a, b) {
  const nx = b[0] - a[0], ny = b[1] - a[1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const side = p => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out = [];
  for (let k = 0; k < poly.length; k++) {
    const cur = poly[k], nxt = poly[(k + 1) % poly.length];
    const sc = side(cur), sn = side(nxt);
    if (sc <= 0) out.push(cur);
    if ((sc < 0 && sn > 0) || (sc > 0 && sn < 0)) {
      const t = sc / (sc - sn);
      out.push([cur[0] + t * (nxt[0] - cur[0]), cur[1] + t * (nxt[1] - cur[1])]);
    }
  }
  return out;
}

export const area = p => Math.abs(p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - r[0] * q[1]; }, 0)) / 2;

// Hand-drawn borders: bend each straight edge with noise seeded by its end points, so the two
// provinces sharing an edge bend it the same way. Edges on the board frame stay straight.
export function roughen(poly, w, h, wobble = 0.09) {
  const onFrame = (a, b) => [0, w].some(x => Math.abs(a[0] - x) < .01 && Math.abs(b[0] - x) < .01) || [0, h].some(y => Math.abs(a[1] - y) < .01 && Math.abs(b[1] - y) < .01);
  const out = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const pts = onFrame(a, b) ? [a, b] : bend(a, b, wobble);
    out.push(...pts.slice(0, -1));
  });
  return out;
}
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) - .5; };
function bend(a, b, wobble) {
  const flip = a[0] > b[0] + 1e-6 || (Math.abs(a[0] - b[0]) <= 1e-6 && a[1] > b[1]);
  const [p, q] = flip ? [b, a] : [a, b];
  const seed = Math.round(p[0] + q[0]) * 3.7 + Math.round(p[1] + q[1]) * 11.3;
  const split = (u, v, k, depth) => {
    const dx = v[0] - u[0], dy = v[1] - u[1];
    if (!depth || Math.hypot(dx, dy) < 9) return [u, v];
    const n = hash(seed + k) * 2 * wobble, m = [(u[0] + v[0]) / 2 - dy * n, (u[1] + v[1]) / 2 + dx * n];
    return [...split(u, m, k * 2, depth - 1).slice(0, -1), ...split(m, v, k * 2 + 1, depth - 1)];
  };
  const line = split(p, q, 1, 4);
  return flip ? line.reverse() : line;
}
