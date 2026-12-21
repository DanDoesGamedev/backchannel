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
