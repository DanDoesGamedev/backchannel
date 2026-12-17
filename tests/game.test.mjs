import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, newGame } from '../src/engine/game.js';
import { map, A, F, mv, sup } from './helpers.mjs';

const withUnits = (units, over = {}) => ({ ...newGame(map), units: units.map(u => ({ coast: null, ...u })), ...over });
const where = (s, p) => s.units.find(u => u.at === p);

test('start: units and home centres load from the map', () => {
  const s = newGame(map);
  assert.equal(s.units.length, 5);
  assert.deepEqual(s.centres, { lon: 'britain', bre: 'france', par: 'france', kie: 'germany', ber: 'germany' });
  assert.deepEqual([s.year, s.season, s.phase], [1901, 'spring', 'orders']);
});

test('retreat: options exclude attacker origin, occupied provinces and standoffs', () => {
  let s = withUnits([A('germany', 'bur'), A('germany', 'mun'), A('france', 'par'), A('france', 'gas'), A('italy', 'spa')]);
  // Fr par->bur (+gas) dislodges bur. spa->gas is bounced by the support-holding gas? no: spa and mun bounce at... keep simple.
  s = advance(map, s, [mv('par', 'bur'), sup('gas', 'par', 'bur')]);
  assert.equal(s.phase, 'retreats');
  const d = s.dislodged[0];
  assert.deepEqual(d.at, 'bur');
  assert.ok(!d.options.includes('par'));
  assert.ok(!d.options.includes('gas') && !d.options.includes('mun')); // occupied
  assert.deepEqual(d.options, ['bel']);
});

test('retreat: a unit with nowhere to go is disbanded at once', () => {
  // Berlin's only exits are Kiel (occupied) and Munich (the attacker's origin).
  const s = advance(map, withUnits([A('germany', 'ber'), A('france', 'mun'), A('france', 'kie')]), [mv('mun', 'ber'), sup('kie', 'mun', 'ber')]);
  assert.equal(where(s, 'ber').power, 'france');
  assert.equal(s.dislodged.length, 0);
  assert.equal(s.units.filter(u => u.power === 'germany').length, 0);
  assert.deepEqual([s.season, s.phase], ['autumn', 'orders']);
});

test('retreat: the standoff province is not an option', () => {
  // Bel ends empty after a standoff (nth and hol both go in), so the dislodged Bur army cannot use it.
  const s = advance(map, withUnits([A('germany', 'bur'), A('france', 'par'), A('france', 'gas'), A('italy', 'hol'), F('italy', 'nth')]),
    [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('hol', 'bel'), mv('nth', 'bel')]);
  assert.deepEqual(s.standoffs, ['bel']);
  assert.deepEqual(s.dislodged[0].options, ['mun']); // not par (attacker), gas (occupied) or bel (standoff)
});

test('retreat: two units retreating to the same province both disband', () => {
  let s = withUnits([A('germany', 'bur'), A('germany', 'hol'), A('france', 'par'), A('france', 'gas'), A('italy', 'kie'), F('italy', 'nth')]);
  s = advance(map, s, [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('kie', 'hol'), sup('nth', 'kie', 'hol')]);
  assert.equal(s.dislodged.length, 2);
  s = advance(map, s, [{ unit: 'bur', type: 'retreat', to: 'bel' }, { unit: 'hol', type: 'retreat', to: 'bel' }]);
  assert.ok(!where(s, 'bel'));
  assert.equal(s.units.filter(u => u.power === 'germany').length, 0);
});

test('retreat: a valid retreat is applied', () => {
  let s = withUnits([A('germany', 'bur'), A('france', 'par'), A('france', 'gas')]);
  s = advance(map, s, [mv('par', 'bur'), sup('gas', 'par', 'bur')]);
  s = advance(map, s, [{ unit: 'bur', type: 'retreat', to: 'mun' }]);
  assert.equal(where(s, 'mun').power, 'germany');
  assert.equal(s.season, 'autumn');
});

test('scripted two-year game on the test map', () => {
  let s = newGame(map);
  // 1901
  s = advance(map, s, [mv('par', 'bur'), mv('bre', 'eng'), mv('ber', 'mun'), mv('kie', 'hol'), mv('lon', 'nth')]);
  assert.deepEqual([s.season, s.phase], ['autumn', 'orders']);
  s = advance(map, s, [mv('bur', 'bel'), mv('mun', 'bur')]);
  assert.equal(s.centres.bel, 'france');
  assert.deepEqual([s.phase, s.adjust], ['builds', { france: 1 }]);
  s = advance(map, s, [{ power: 'france', type: 'build', unitType: 'army', at: 'par' }]);
  assert.deepEqual([s.year, s.season, s.phase], [1902, 'spring', 'orders']);
  assert.equal(s.units.filter(u => u.power === 'france').length, 3);
  // 1902 spring: Britain's fleet helps France dislodge the German fleet in Holland
  s = advance(map, s, [mv('bel', 'hol'), sup('nth', 'bel', 'hol')]);
  assert.equal(s.phase, 'retreats');
  assert.deepEqual(s.dislodged[0].options, ['kie']);
  s = advance(map, s, [{ unit: 'hol', type: 'retreat', to: 'kie' }]);
  // 1902 autumn: Germany takes empty Belgium; France is one unit over its centres
  s = advance(map, s, [mv('bur', 'bel')]);
  assert.equal(s.centres.bel, 'germany');
  assert.deepEqual(s.adjust, { germany: 1, france: -1 });
  s = advance(map, s, [{ power: 'germany', type: 'build', unitType: 'army', at: 'ber' }]); // France: civil disorder
  assert.deepEqual([s.year, s.season, s.phase, s.winner], [1903, 'spring', 'orders', null]);
  const key = u => `${u.power}:${u.type}:${u.at}`;
  assert.deepEqual(s.units.map(key).sort(), [
    'britain:fleet:nth', 'france:army:par', 'france:fleet:eng',
    'germany:army:ber', 'germany:army:bel', 'germany:fleet:kie',
  ].sort());
});

test('builds: only free home centres you still own; fleets need a coast', () => {
  let s = withUnits([A('france', 'par')], { season: 'autumn', phase: 'builds', adjust: { france: 2 }, centres: { par: 'france', bre: 'france', bel: 'france', lon: 'britain' } });
  s = advance(map, s, [
    { type: 'build', unitType: 'army', at: 'lon' },   // not a French home
    { type: 'build', unitType: 'army', at: 'par' },   // occupied
    { type: 'build', unitType: 'fleet', at: 'bre' },  // ok
  ]);
  assert.deepEqual(s.units.map(u => `${u.type}:${u.at}`).sort(), ['army:par', 'fleet:bre']);
});

test('disbands: chosen units go first, then civil disorder removes the furthest', () => {
  const units = [A('france', 'par'), A('france', 'bur'), F('france', 'bre'), A('germany', 'ber'), A('germany', 'kie')];
  let s = withUnits(units, { season: 'autumn', phase: 'builds', adjust: { france: -2 }, centres: { par: 'france', ber: 'germany', kie: 'germany' } });
  s = advance(map, s, [{ power: 'france', type: 'disband', at: 'par' }]);
  assert.deepEqual(s.units.filter(u => u.power === 'france').map(u => u.at), ['bre']);
});

test('victory: reaching win_centres ends the game', () => {
  let s = withUnits([A('france', 'bel')], { season: 'autumn', centres: { par: 'france', bre: 'france', lon: 'france', ber: 'germany' } });
  s = advance(map, s, [mv('bel', 'bel')].slice(0, 0));
  assert.equal(s.centres.bel, 'france');
  assert.equal(s.winner, 'france');
  assert.throws(() => advance(map, s, []));
});
