import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, buildSites, newGame } from '../src/engine/index.js';
import { rng } from '../src/engine/rng.js';
import { botOrders, LEVELS } from '../src/bots/bot.js';
import { bots, loadMap, playGame, powersIn } from '../scripts/sim.mjs';

for (const id of ['blacksea', 'classic']) for (const level of LEVELS) test(`${id}, ${level}: every bot order is legal for six years`, () => {
  const map = loadMap(id), rand = rng(`legal-${level}`), powers = powersIn(map);
  let s = { ...newGame(map), last_year: 1906 };
  while (s.phase !== 'over') {
    const orders = powers.flatMap(p => botOrders(map, s, p, level, bots, rand));
    const next = advance(map, s, orders);
    if (s.phase === 'orders') {
      assert.deepEqual(next.report.orders.filter(o => o.note), []);
      assert.equal(new Set(orders.map(o => o.unit)).size, orders.length, 'one order per unit');
    }
    if (s.phase === 'builds') for (const p of powers) {
      const n = x => x.units.filter(u => u.power === p).length;
      const want = s.adjust[p] > 0 ? Math.min(s.adjust[p], buildSites(map, s, p).length) : s.adjust[p] ?? 0;
      assert.equal(n(next) - n(s), want, `${p} builds`);
    }
    s = next;
  }
});

test('same seed, same game; another seed, another game', () => {
  const map = loadMap('classic'), seats = Object.fromEntries(powersIn(map).map(p => [p, 'normal']));
  assert.deepEqual(playGame(map, seats, 'a', 5), playGame(map, seats, 'a', 5));
  assert.notDeepEqual(playGame(map, seats, 'a', 5).centres, playGame(map, seats, 'b', 5).centres);
});

test('a short game stops on time and names a winner or a draw', () => {
  const map = loadMap('blacksea');
  for (let i = 0; i < 10; i++) { const r = playGame(map, Object.fromEntries(powersIn(map).map(p => [p, 'normal'])), i, 3); assert.ok(r.year <= 1903 && (r.winner || r.draw.length > 1)); }
});
