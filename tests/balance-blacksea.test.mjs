// Balance on the quick map: nobody favoured, and the difficulty names mean something. Seeded, so never flaky.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadMap, powerBalance, seatStrength } from '../scripts/sim.mjs';
const map = loadMap('blacksea'), YEARS = 7;

test('three equal ministries: each wins 22% to 45%', () => {
  const b = powerBalance(map, 150, 'normal', YEARS);
  for (const [p, v] of Object.entries(b.powers)) assert.ok(v.wins > .22 && v.wins < .45, `${p} ${v.wins}`);
});
test('easy < normal < hard, by a clear margin', () => {
  const [easy, hard, bully] = [['easy', 'normal'], ['hard', 'normal'], ['normal', 'easy']].map(([a, f]) => seatStrength(map, 60, a, f, YEARS).wins);
  assert.ok(easy < .25, `easy ${easy}`); assert.ok(hard > .5, `hard ${hard}`); assert.ok(bully > .4, `normal in an easy field ${bully}`);
});
