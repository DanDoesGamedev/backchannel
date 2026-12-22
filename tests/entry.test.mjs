import test from 'node:test';
import assert from 'node:assert/strict';
import { OrderEntry, describe } from '../src/ui/entry.js';
import { adjudicate } from '../src/engine/adjudicator.js';
import { map, A, F } from './helpers.mjs';

const units = [A('france', 'par'), A('france', 'gas'), F('france', 'mid'), A('germany', 'bur'), F('britain', 'eng'), A('britain', 'lon')];
const make = (p = 'france') => new OrderEntry(map, units, p);

test('tap own unit then a lit province gives a move; legal targets only', () => {
  const e = make(); e.tap('par');
  assert.deepEqual(e.highlights().targets.sort(), ['bre', 'bur', 'gas']);
  e.tap('eng'); // not lit: ignored
  assert.equal(e.orderFor('par'), null);
  e.tap('bur');
  assert.deepEqual(e.orderFor('par'), { unit: 'par', type: 'move', to: 'bur' });
});

test('tapping the unit again holds; cannot select an enemy unit', () => {
  const e = make(); e.tap('bur'); assert.equal(e.selected, null);
  e.tap('par'); e.tap('par');
  assert.equal(e.orderFor('par').type, 'hold');
});

test('support: target unit then destination, or tap it again for support-hold', () => {
  const e = make(); e.tap('gas'); e.startSupport(); e.tap('par'); e.tap('bur');
  assert.deepEqual(e.orderFor('gas'), { unit: 'gas', type: 'support', target: 'par', to: 'bur' });
  e.tap('gas'); e.startSupport(); e.tap('par'); e.tap('par');
  assert.deepEqual(e.orderFor('gas'), { unit: 'gas', type: 'support', target: 'par' });
});

test('fleet into a two-coast province asks which coast', () => {
  const e = make(); e.tap('mid'); e.tap('spa');
  assert.deepEqual(e.pendingCoast, { unit: 'mid', to: 'spa', coasts: ['nc', 'sc'] });
  e.chooseCoast('sc');
  assert.deepEqual(e.orderFor('mid'), { unit: 'mid', type: 'move', to: 'spa', toCoast: 'sc' });
});

test('convoy: fleet at sea, then the army, then where it lands; army can order via convoy', () => {
  const e = make('britain'); e.tap('eng'); assert.ok(e.canConvoy()); e.startConvoy(); e.tap('lon'); e.tap('bel');
  assert.deepEqual(e.orderFor('eng'), { unit: 'eng', type: 'convoy', target: 'lon', to: 'bel' });
  e.tap('lon'); assert.ok(e.highlights().soft.includes('bel'));
  e.tap('bel');
  assert.deepEqual(e.orderFor('lon'), { unit: 'lon', type: 'move', to: 'bel', via: true });
  // and the engine agrees it works
  const r = adjudicate(map, units, e.toOrders());
  assert.equal(r.units.find(u => u.power === 'britain' && u.type === 'army').at, 'bel');
});

test('fleets on land cannot convoy; describe reads naturally', () => {
  const e = make('britain'); e.tap('lon'); assert.equal(e.canConvoy(), false);
  assert.equal(describe(map, units, { unit: 'gas', type: 'support', target: 'par', to: 'bur' }), 'A gas supports A par → bur');
});

test('describe with full names: every order type, including those with no target', () => {
  const nm = id => map.territories[id].name; // throws on an unknown id, as the page does
  const say = o => describe(map, units, o, nm);
  assert.equal(say({ unit: 'par', type: 'hold' }), 'Army Paris holds');
  assert.equal(say({ unit: 'par', type: 'move', to: 'bur' }), 'Army Paris → Burgundy');
  assert.equal(say({ unit: 'gas', type: 'support', target: 'par', to: 'bur' }), 'Army Gascony supports Army Paris → Burgundy');
  assert.equal(say({ unit: 'eng', type: 'convoy', target: 'lon', to: 'bel' }), 'Fleet English Channel convoys Army London → Belgium');
});
