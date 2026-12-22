// Balance on Classic Europe. The 1901 start is uneven by design (it is the classic one), so the limits are loose:
// no power runs away with it, none is hopeless, and difficulty still does what it says.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadMap, powerBalance, seatStrength } from '../scripts/sim.mjs';
const map = loadMap('classic'), YEARS = 7;

test('no power wins more than 45%, all average at least 2.5 centres', () => {
  const b = powerBalance(map, 42, 'normal', YEARS);
  for (const [p, v] of Object.entries(b.powers)) { assert.ok(v.wins < .45, `${p} wins ${v.wins}`); assert.ok(v.centres > 2.5, `${p} centres ${v.centres}`); }
});
test('easy < normal < hard (average centres; an even share is 4.9)', () => {
  const [easy, hard] = [['easy', 'normal'], ['hard', 'normal']].map(([a, f]) => seatStrength(map, 21, a, f, YEARS).centres);
  assert.ok(easy < 4.6, `easy ${easy}`); assert.ok(hard > 5.6, `hard ${hard}`);
});
