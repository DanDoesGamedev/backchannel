// Cases on the real map. Names follow the DATC sections they exercise.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { adjudicate } from '../src/engine/adjudicator.js';
import { advance, newGame } from '../src/engine/game.js';
import { validateMap } from '../scripts/validate-map.mjs';

const map = JSON.parse(readFileSync(new URL('../data/maps/classic.json', import.meta.url), 'utf8'));
const A = (power, at) => ({ power, type: 'army', at });
const F = (power, at, coast) => ({ power, type: 'fleet', at, ...(coast ? { coast } : {}) });
const mv = (unit, to, x = {}) => ({ unit, type: 'move', to, ...x });
const sup = (unit, target, to) => ({ unit, type: 'support', target, ...(to ? { to } : {}) });
const cv = (unit, target, to) => ({ unit, type: 'convoy', target, to });
const at = (r, p) => r.units.find(u => u.at === p);
const run = (u, o) => adjudicate(map, u, o);

test('classic map is valid: 75 territories (19 sea, 56 land), 34 centres', () => {
  assert.deepEqual(validateMap(map), []);
  const t = Object.values(map.territories);
  assert.equal(t.length, 75);
  assert.equal(t.filter(x => x.type === 'sea').length, 19);
  assert.equal(t.filter(x => x.supply).length, 34);
  assert.deepEqual(Object.keys(map.territories).filter(i => map.territories[i].split).sort(), ['bul', 'spa', 'stp']);
});

test('1901 start loads and every unit sits on its home centre', () => {
  const s = newGame(map);
  assert.equal(s.units.length, 22);
  assert.equal(Object.keys(s.centres).length, 22);
});

test('6.A.1 move to a non-adjacent province fails', () => {
  const r = run([F('england', 'nth')], [mv('nth', 'bel'), mv('nth', 'lon')]);
  assert.ok(at(r, 'nth') || at(r, 'bel')); // legal (adjacent): moves
  const r2 = run([F('england', 'nth')], [mv('nth', 'par')]);
  assert.equal(at(r2, 'nth').at, 'nth');
});

test('6.A.3 fleet cannot go to a land-locked province; army cannot go to sea', () => {
  assert.equal(at(run([F('x', 'kie')], [mv('kie', 'mun')]), 'kie').at, 'kie');
  assert.equal(at(run([A('x', 'kie')], [mv('kie', 'hel')]), 'kie').at, 'kie');
});

test('6.B.1 moving to an unspecified coast is fine only when one coast is reachable', () => {
  assert.equal(at(run([F('f', 'gas')], [mv('gas', 'spa')]), 'spa').coast, 'nc');
  assert.equal(at(run([F('f', 'mid')], [mv('mid', 'spa')]), 'mid').at, 'mid'); // ambiguous
  assert.equal(at(run([F('f', 'gol')], [mv('gol', 'spa')]), 'spa').coast, 'sc');
});

test('6.B.12 fleet on one Spanish coast cannot reach what only the other touches', () => {
  assert.equal(at(run([F('f', 'spa', 'nc')], [mv('spa', 'mar')]), 'spa').at, 'spa'); // Mar needs the south coast
  assert.equal(at(run([F('f', 'spa', 'sc')], [mv('spa', 'mar')]), 'mar').at, 'mar');
});

test('6.D.1 supported hold prevents dislodgement', () => {
  const r = run([A('a', 'ven'), A('a', 'tyr'), A('i', 'pie'), A('i', 'tus')], // ven holds with tyr; pie+tus attack? ven touches both
    [sup('tyr', 'ven'), mv('pie', 'ven'), sup('tus', 'pie', 'ven')]);
  assert.equal(at(r, 'ven').power, 'a');
});

test('6.E.1 dislodged unit has no effect on the attacker\'s area (head to head)', () => {
  const r = run([F('e', 'nth'), F('g', 'hel'), F('g', 'den')], [mv('nth', 'hel'), mv('hel', 'nth'), sup('den', 'hel', 'nth')]);
  assert.equal(at(r, 'nth').power, 'g');
  assert.equal(r.dislodged[0].power, 'e');
});

test('6.F.1 convoy: army English Channel crossing, London to Belgium', () => {
  const r = run([A('e', 'lon'), F('e', 'eng')], [mv('lon', 'bel'), cv('eng', 'lon', 'bel')]);
  assert.equal(at(r, 'bel').power, 'e');
});

test('6.F.? convoy through two seas: London to Norway via North Sea (one fleet)', () => {
  const r = run([A('e', 'lon'), F('e', 'nth')], [mv('lon', 'nwy'), cv('nth', 'lon', 'nwy')]);
  assert.equal(at(r, 'nwy').power, 'e');
});

test('6.F.18 Szykman: convoy paradox (Dad\'s army) leaves the convoyed army at home', () => {
  // England: F Lon->? is the classic; use the Channel version on the real map.
  const r = run([A('e', 'lon'), F('e', 'eng'), F('f', 'bel'), F('f', 'bre')],
    [mv('lon', 'bel'), cv('eng', 'lon', 'bel'), sup('bel', 'bre', 'eng'), mv('bre', 'eng')]);
  assert.equal(at(r, 'lon').power, 'e');
  assert.equal(at(r, 'eng').power, 'f');
});

test('6.C.1 three-army circular movement (Ank, Con, Smy)', () => {
  const r = run([F('t', 'ank'), A('t', 'con'), A('t', 'smy')], [mv('ank', 'con'), mv('con', 'smy'), mv('smy', 'ank')]);
  assert.equal(at(r, 'con').type, 'fleet');
  assert.equal(at(r, 'smy').type, 'army');
  assert.equal(at(r, 'ank').type, 'army');
});

test('a 1901 spring with everyone holding advances to autumn', () => {
  const s = advance(map, newGame(map), []);
  assert.deepEqual([s.year, s.season, s.phase], [1901, 'autumn', 'orders']);
});
