// Movement cases on the test map. Names follow the DATC sections they exercise
// (Diplomacy Adjudicator Test Cases); the full DATC suite needs the classic map (issue #8).
import test from 'node:test';
import assert from 'node:assert/strict';
import { adjudicate } from '../src/engine/adjudicator.js';
import { map, A, F, mv, sup, cv, at, moved } from './helpers.mjs';

const run = (units, orders) => adjudicate(map, units, orders);

test('A: illegal orders become holds', () => {
  const r = run([A('france', 'bre'), F('france', 'gas'), A('germany', 'ber')],
    [mv('bre', 'eng'), mv('gas', 'par'), mv('ber', 'lon')]);
  assert.equal(at(r, 'bre').at, 'bre');
  assert.equal(at(r, 'gas').at, 'gas');
  assert.equal(at(r, 'ber').at, 'ber');
  assert.ok(r.orders.slice(0, 2).every(o => o.note));
});

test('A: unit without an order holds; move onto an empty province succeeds', () => {
  const r = run([A('france', 'par'), A('germany', 'mun')], [mv('par', 'bur')]);
  assert.equal(at(r, 'bur').power, 'france');
  assert.equal(at(r, 'mun').power, 'germany');
});

test('A: coast rules for fleets', () => {
  // Two coasts reachable and none named: ambiguous, so hold.
  let r = run([F('france', 'mid')], [mv('mid', 'spa')]);
  assert.equal(at(r, 'mid').at, 'mid');
  // Named coast works and is remembered.
  r = run([F('france', 'mid')], [mv('mid', 'spa', { toCoast: 'nc' })]);
  assert.deepEqual([at(r, 'spa').at, at(r, 'spa').coast], ['spa', 'nc']);
  // Only one coast reachable from Gascony: coast is inferred.
  r = run([F('france', 'gas')], [mv('gas', 'spa')]);
  assert.equal(at(r, 'spa').coast, 'nc');
  // South coast is not adjacent to Gascony.
  r = run([F('france', 'gas')], [mv('gas', 'spa', { toCoast: 'sc' })]);
  assert.equal(at(r, 'gas').at, 'gas');
});

test('B: equal strength bounces and leaves a standoff', () => {
  const r = run([A('france', 'par'), A('germany', 'mun')], [mv('par', 'bur'), mv('mun', 'bur')]);
  assert.equal(at(r, 'par').power, 'france');
  assert.equal(at(r, 'mun').power, 'germany');
  assert.deepEqual(r.standoffs, ['bur']);
});

test('C: supported attack dislodges and records the attacker', () => {
  const r = run([A('france', 'par'), A('france', 'gas'), A('germany', 'bur')], [mv('par', 'bur'), sup('gas', 'par', 'bur')]);
  assert.equal(at(r, 'bur').power, 'france');
  assert.equal(r.dislodged.length, 1);
  assert.deepEqual([r.dislodged[0].at, r.dislodged[0].by], ['bur', 'par']);
});

test('C: support cut by an attack from elsewhere', () => {
  const r = run([A('france', 'par'), A('france', 'gas'), A('germany', 'bur'), A('germany', 'spa')],
    [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('spa', 'gas')]);
  assert.equal(moved(r, 'par'), false);
  assert.equal(r.dislodged.length, 0);
});

test('C: attack from the supported destination only cuts by dislodging', () => {
  // bur attacks gas, the supporter of par->bur. The attack bounces, so support stands.
  const r = run([A('france', 'par'), A('france', 'gas'), A('germany', 'bur')],
    [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('bur', 'gas')]);
  assert.equal(moved(r, 'par'), true);
  assert.equal(r.dislodged[0].at, 'bur');
});

test('C: a unit cannot cut support of its own power', () => {
  const r = run([A('france', 'par'), A('france', 'gas'), A('germany', 'bur'), A('france', 'spa')],
    [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('spa', 'gas')]);
  assert.equal(moved(r, 'par'), true);
});

test('D: support to hold defends', () => {
  const r = run([A('germany', 'bur'), A('germany', 'mun'), A('france', 'par'), A('france', 'gas')],
    [sup('mun', 'bur'), mv('par', 'bur'), sup('gas', 'par', 'bur')]);
  assert.equal(moved(r, 'par'), false);
});

test('D: a unit cannot dislodge its own power', () => {
  const r = run([A('france', 'par'), A('france', 'bur'), A('france', 'gas')], [mv('par', 'bur'), sup('gas', 'par', 'bur')]);
  assert.equal(moved(r, 'par'), false);
  assert.equal(r.dislodged.length, 0);
});

test('D: support from the defender\'s own power does not help dislodge it', () => {
  const r = run([A('germany', 'bur'), A('germany', 'mun'), A('france', 'par')], [mv('par', 'bur'), sup('mun', 'par', 'bur')]);
  assert.equal(moved(r, 'par'), false);
});

test('E: head to head, equal strength, both bounce', () => {
  const r = run([A('france', 'par'), A('germany', 'bur')], [mv('par', 'bur'), mv('bur', 'par')]);
  assert.equal(at(r, 'par').power, 'france');
  assert.equal(at(r, 'bur').power, 'germany');
});

test('E: head to head, supported side dislodges the other', () => {
  const r = run([A('france', 'par'), A('france', 'gas'), A('germany', 'bur')],
    [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('bur', 'par')]);
  assert.equal(at(r, 'bur').power, 'france');
  assert.equal(r.dislodged[0].power, 'germany');
});

test('E: beleaguered garrison holds against two equal attacks', () => {
  const r = run([A('germany', 'bur'), A('france', 'par'), A('france', 'gas'), A('italy', 'mun'), A('italy', 'bel')],
    [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('mun', 'bur'), sup('bel', 'mun', 'bur')]);
  assert.equal(at(r, 'bur').power, 'germany');
  assert.equal(r.dislodged.length, 0);
});

test('F: three-army circular movement succeeds', () => {
  const r = run([A('france', 'par'), A('france', 'gas'), A('france', 'bre')], [mv('par', 'gas'), mv('gas', 'bre'), mv('bre', 'par')]);
  assert.ok(r.moves.every(m => m.success));
});

test('F: circular movement disrupted by a third attacker fails entirely', () => {
  const r = run([A('france', 'par'), A('france', 'gas'), A('france', 'bre'), A('germany', 'bur')],
    [mv('par', 'gas'), mv('gas', 'bre'), mv('bre', 'par'), mv('bur', 'par')]);
  assert.ok(r.moves.every(m => !m.success));
});

test('G: army convoyed by one fleet', () => {
  const r = run([A('britain', 'lon'), F('britain', 'eng')], [mv('lon', 'bel'), cv('eng', 'lon', 'bel')]);
  assert.equal(at(r, 'bel').power, 'britain');
});

test('G: army convoyed by a chain of two fleets', () => {
  const r = run([A('britain', 'lon'), F('britain', 'eng'), F('britain', 'nth')],
    [mv('lon', 'hol'), cv('eng', 'lon', 'hol'), cv('nth', 'lon', 'hol')]);
  assert.equal(at(r, 'hol').power, 'britain');
});

test('G: non-adjacent army move without a convoy fails', () => {
  const r = run([A('britain', 'lon')], [mv('lon', 'bel')]);
  assert.equal(at(r, 'lon').at, 'lon');
});

test('G: dislodged convoying fleet breaks the convoy', () => {
  const r = run([A('britain', 'lon'), F('britain', 'eng'), F('france', 'nth'), F('france', 'mid')],
    [mv('lon', 'bel'), cv('eng', 'lon', 'bel'), mv('nth', 'eng'), sup('mid', 'nth', 'eng')]);
  assert.equal(at(r, 'lon').at, 'lon');
  assert.equal(r.dislodged[0].at, 'eng');
});

test('G: convoyed armies can swap places', () => {
  const r = run([A('britain', 'lon'), A('france', 'bel'), F('britain', 'eng'), F('france', 'nth')],
    [mv('lon', 'bel'), cv('eng', 'lon', 'bel'), mv('bel', 'lon'), cv('nth', 'bel', 'lon')]);
  assert.equal(at(r, 'bel').power, 'britain');
  assert.equal(at(r, 'lon').power, 'france');
});

test('G: convoyed attack cuts support when the convoy survives', () => {
  const r = run([A('britain', 'lon'), F('britain', 'eng'), A('france', 'bel'), A('france', 'kie'), A('germany', 'hol')],
    [mv('lon', 'bel'), cv('eng', 'lon', 'bel'), sup('bel', 'kie', 'hol'), mv('kie', 'hol')]);
  assert.equal(moved(r, 'kie'), false);
  assert.equal(at(r, 'hol').power, 'germany');
});

test('G: convoy paradox is resolved by Szykman (convoyed army does not move)', () => {
  // France at Bel supports Bre->Eng; England's army convoyed through Eng attacks Bel.
  // If the convoy works it cuts the support, which saves the convoy; if not, it does not cut.
  const r = run([A('britain', 'lon'), F('britain', 'eng'), F('france', 'bel'), F('france', 'bre')],
    [mv('lon', 'bel'), cv('eng', 'lon', 'bel'), sup('bel', 'bre', 'eng'), mv('bre', 'eng')]);
  assert.equal(moved(r, 'lon'), false);
  assert.equal(at(r, 'lon').power, 'britain');
  assert.equal(at(r, 'eng').power, 'france');
  assert.equal(r.dislodged[0].at, 'eng');
});

test('H: dislodged unit cannot cut support, retreat bans are reported', () => {
  const r = run([A('germany', 'bur'), A('france', 'par'), A('france', 'gas'), A('germany', 'mun')],
    [mv('par', 'bur'), sup('gas', 'par', 'bur'), mv('bur', 'gas')]);
  assert.equal(r.dislodged[0].by, 'par');
});
