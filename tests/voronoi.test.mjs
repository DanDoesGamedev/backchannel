import test from 'node:test';
import assert from 'node:assert/strict';
import { cells, area } from '../src/ui/voronoi.js';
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
