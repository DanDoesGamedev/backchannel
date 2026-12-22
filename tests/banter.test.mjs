import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { advance, events, exchanges, newGame, noteFriends } from '../src/engine/index.js';
import { map, A, F, mv, sup } from './helpers.mjs';

const json = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const lines = json('lines.json'), powers = json('powers.json');
const KEYS = ['bounce', 'dislodge', 'dislodged', 'betray', 'betrayed', 'cut', 'gain', 'lose', 'eliminated', 'win', 'draw'];
const state = (units, extra = {}) => ({ ...newGame(map), units: units.map(u => ({ coast: null, ...u })), ...extra });
const types = l => l.map(e => e.type);

test('every commander has several short lines for every event', () => {
  assert.deepEqual(Object.keys(lines).sort(), powers.map(p => p.id).sort());
  for (const [p, set] of Object.entries(lines)) {
    assert.deepEqual(Object.keys(set).sort(), [...KEYS].sort(), p);
    for (const k of KEYS) {
      assert.ok(set[k].length >= 3 && new Set(set[k]).size === set[k].length, `${p}.${k}`);
      for (const l of set[k]) {
        assert.ok(l.length <= 110, `too long: ${l}`);
        assert.ok((l.match(/\{\w+\}/g) ?? []).every(t => ['{them}', '{place}'].includes(t)), l);
      }
    }
    for (const k of ['eliminated', 'win', 'draw']) for (const l of set[k]) assert.ok(!l.includes('{'), `nobody to name in: ${l}`);
  }
});

test('a bounce and a cut support are both noticed', () => {
  const s = state([A('france', 'par'), A('germany', 'mun'), A('france', 'gas')]);
  const n = advance(map, s, [mv('par', 'bur'), mv('mun', 'bur')]);
  assert.deepEqual(types(events(s, n)), ['bounce']);
  const t = state([A('france', 'par'), A('france', 'bur'), A('germany', 'mun')]);
  const m = advance(map, t, [sup('bur', 'par'), mv('mun', 'bur')]);
  assert.ok(types(events(t, m)).includes('cut'));
});

test('dislodging gets a gloat and a reply; doing it to a recent helper is a betrayal', () => {
  const s = state([A('france', 'par'), A('france', 'gas'), A('germany', 'bur')]);
  const n = advance(map, s, [mv('par', 'bur'), sup('gas', 'par', 'bur')]);
  const [e] = events(s, n);
  assert.deepEqual(e, { type: 'dislodge', by: 'france', to: 'germany', place: 'bur' });
  const [x] = exchanges([e], lines, { rng: () => 0 });
  assert.deepEqual(x.beats.map(b => [b.power, b.mood]), [['france', 'smug'], ['germany', 'alarmed']]);
  assert.equal(events(s, n, { friends: { 'france|germany': 1 }, turn: 2 })[0].type, 'betray');
  assert.equal(events(s, n, { friends: { 'france|germany': 1 }, turn: 9 })[0].type, 'dislodge');
});

test('supporting a foreign unit makes friends', () => {
  const s = state([A('france', 'par'), A('germany', 'mun')]);
  const n = advance(map, s, [mv('mun', 'bur'), sup('par', 'mun', 'bur')]);
  assert.deepEqual(noteFriends({}, s, n.report, 4), { 'france|germany': 4 });
});

test('captured centres and eliminations are announced', () => {
  const s = state([A('germany', 'bel'), A('france', 'par')], { season: 'autumn', centres: { bel: 'britain', par: 'france', ber: 'germany' } });
  const n = advance(map, s, []);
  assert.deepEqual(types(events(s, n)), ['eliminated', 'gain']);
});
