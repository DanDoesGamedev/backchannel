import test from 'node:test';
import assert from 'node:assert/strict';
import { cells, area, roughen } from '../src/ui/voronoi.js';
import { readFileSync } from 'node:fs';

for (const f of ['test', 'classic']) {
  test(`${f} map: territory outlines tile the board exactly`, () => {
    const m = JSON.parse(readFileSync(new URL(`../data/maps/${f}.json`, import.meta.url), 'utf8'));
    const sites = Object.values(m.territories).map(t => t.pos);
    const polys = cells(sites, ...m.view);
    assert.ok(polys.every(p => p.length >= 3), 'every territory has an outline');
    const total = polys.reduce((s, p) => s + area(p), 0);
    assert.ok(Math.abs(total - m.view[0] * m.view[1]) < 1, `area ${total}`);
  });
}

test('hand-drawn borders: neighbours bend a shared edge the same way, the frame stays straight', () => {
  const [l, r] = cells([[25, 50], [75, 48]], 100, 100).map(p => roughen(p, 100, 100, 0.09).map(q => q.map(n => n.toFixed(2)).join()));
  const inner = l.filter(q => r.includes(q));
  assert.ok(inner.length > 4, 'shared border has bends in common');
  assert.ok(l.includes('0.00,0.00') && r.includes('100.00,100.00'));
});
