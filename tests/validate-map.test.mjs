import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateMap, validateStart } from '../scripts/validate-map.mjs';
import { map } from './helpers.mjs';

const clone = () => structuredClone(map);
const has = (errs, re) => assert.ok(errs.some(e => re.test(e)), `expected an error matching ${re}, got: ${errs.join(' | ')}`);

test('test map passes', () => assert.deepEqual(validateMap(map), []));

test('one-way army adjacency fails', () => {
  const m = clone(); m.territories.par.army = ['bre', 'gas'];
  has(validateMap(m), /par.*army adjacency is one-way|bur -> par/);
});

test('one-way fleet adjacency fails', () => {
  const m = clone(); m.territories.nth.fleet = m.territories.nth.fleet.filter(x => x !== 'lon');
  has(validateMap(m), /lon -> nth: fleet adjacency is one-way/);
});

test('split coast adjacency is checked per coast', () => {
  const m = clone(); m.territories.mid.fleet = m.territories.mid.fleet.filter(x => x !== 'spa/sc');
  has(validateMap(m), /spa\/sc|spa -> mid/);
});

test('armies cannot touch a sea; fleets cannot touch land', () => {
  let m = clone(); m.territories.lon.army = ['eng']; m.territories.eng.army = ['lon'];
  has(validateMap(m), /army cannot touch sea/);
  m = clone(); m.territories.bre.fleet.push('par'); m.territories.par.fleet = ['bre'];
  has(validateMap(m), /fleet cannot touch land/);
});

test('type/list mismatches fail', () => {
  let m = clone(); m.territories.nth.army = [];
  has(validateMap(m), /sea has no army adjacency/);
  m = clone(); m.territories.mun.fleet = [];
  has(validateMap(m), /land territory has no fleet adjacency/);
});

test('supply and home centre counts are checked', () => {
  let m = clone(); m.territories.bur.supply = true;
  has(validateMap(m), /supply centres: expected 6, found 7/);
  m = clone(); delete m.territories.par.home;
  has(validateMap(m), /home centres for france: expected 2, found 1/);
  m = clone(); m.territories.hol.home = 'britain';
  has(validateMap(m), /home centre must be a supply centre/);
});

test('bad start units fail', () => {
  let m = clone(); m.start.units.push({ power: 'france', type: 'fleet', at: 'par' });
  const e = validateMap(m);
  has(e, /fleet on land/); has(e, /two units at par/);
});

test('classic start.json is self-consistent (7 powers, 22 homes, 34 centres)', () => {
  const start = JSON.parse(readFileSync(new URL('../data/start.json', import.meta.url), 'utf8'));
  assert.deepEqual(validateStart(start), []);
  const bad = structuredClone(start); bad.neutral_centres.pop();
  has(validateStart(bad), /expected 34/);
});
