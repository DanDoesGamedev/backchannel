// Checks a map file (and the start position it carries) for broken data.
// Run: node scripts/validate-map.mjs data/maps/test.json [--start data/start.json]
// Exported as validateMap(map, start?) so tests can feed it broken maps.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { splitRef } from '../src/engine/map.js';

const TYPES = ['land', 'sea', 'coast'];

export function validateMap(map, start = map.start) {
  const errors = [];
  const T = map.territories ?? {};
  const ids = Object.keys(T);
  const err = m => errors.push(m);

  // Fleet refs a territory lists, as [ownerCoast|null, ref] pairs.
  const fleetEntries = t => {
    if (!t.fleet) return [];
    if (Array.isArray(t.fleet)) return t.fleet.map(r => [null, r]);
    return Object.entries(t.fleet).flatMap(([c, list]) => list.map(r => [c, r]));
  };

  for (const id of ids) {
    const t = T[id];
    if (!TYPES.includes(t.type)) { err(`${id}: type must be one of ${TYPES.join(', ')}`); continue; }
    if (t.type === 'sea' && t.army) err(`${id}: a sea has no army adjacency`);
    if (t.type === 'land' && t.fleet) err(`${id}: a land territory has no fleet adjacency`);
    if (t.type !== 'sea' && !t.army) err(`${id}: missing "army" list`);
    if (t.type !== 'land' && !t.fleet) err(`${id}: missing "fleet" list`);
    if (t.split && (Array.isArray(t.fleet) || !t.fleet)) err(`${id}: split-coast territory needs "fleet" keyed by coast`);
    if (!t.split && t.fleet && !Array.isArray(t.fleet)) err(`${id}: "fleet" keyed by coast only for split territories`);
    if (t.supply && t.type === 'sea') err(`${id}: a sea cannot be a supply centre`);
    if (t.home && !t.supply) err(`${id}: home centre must be a supply centre`);

    // Armies: land/coast neighbours only, two-way.
    for (const n of t.army ?? []) {
      const o = T[n];
      if (!o) { err(`${id}: army neighbour "${n}" does not exist`); continue; }
      if (o.type === 'sea') err(`${id}: army cannot touch sea "${n}"`);
      else if (!(o.army ?? []).includes(id)) err(`${id} -> ${n}: army adjacency is one-way`);
    }

    // Fleets: sea/coast neighbours only, two-way (coast-aware).
    for (const [coast, ref] of fleetEntries(t)) {
      const { id: n, coast: nc } = splitRef(ref);
      const o = T[n];
      if (!o) { err(`${id}: fleet neighbour "${ref}" does not exist`); continue; }
      if (o.type === 'land') { err(`${id}: fleet cannot touch land "${n}"`); continue; }
      if (o.split && !nc) err(`${id}: fleet neighbour "${n}" is split-coast, name the coast ("${n}/nc")`);
      if (!o.split && nc) err(`${id}: "${ref}" names a coast but ${n} is not split`);
      const back = fleetEntries(o).filter(([c]) => !o.split || c === nc);
      const mine = t.split ? `${id}/${coast}` : id;
      if (!back.some(([, r]) => r === mine)) err(`${id} -> ${ref}: fleet adjacency is one-way (expected "${mine}" in ${n})`);
    }
  }

  // Supply and home centre counts.
  const sc = ids.filter(i => T[i].supply);
  const homes = {};
  for (const i of sc) if (T[i].home) homes[T[i].home] = (homes[T[i].home] ?? 0) + 1;
  const e = map.expect;
  if (!e) err('missing "expect" block (supply_centres and home_centres counts)');
  else {
    if (sc.length !== e.supply_centres) err(`supply centres: expected ${e.supply_centres}, found ${sc.length}`);
    for (const [p, n] of Object.entries(e.home_centres ?? {})) {
      if ((homes[p] ?? 0) !== n) err(`home centres for ${p}: expected ${n}, found ${homes[p] ?? 0}`);
    }
    for (const p of Object.keys(homes)) if (!(p in (e.home_centres ?? {}))) err(`home centres: unexpected power ${p}`);
  }
  if (!Number.isInteger(map.win_centres) || map.win_centres > sc.length) err('"win_centres" must be a whole number no larger than the supply centre count');

  // Start position.
  if (start?.units) {
    const seen = new Set();
    for (const u of start.units) {
      const t = T[u.at];
      if (!t) { err(`start: unit at unknown territory "${u.at}"`); continue; }
      if (seen.has(u.at)) err(`start: two units at ${u.at}`);
      seen.add(u.at);
      if (u.type === 'army' && t.type === 'sea') err(`start: army at sea (${u.at})`);
      if (u.type === 'fleet' && t.type === 'land') err(`start: fleet on land (${u.at})`);
      if (u.type === 'fleet' && t.split && !u.coast) err(`start: fleet at split-coast ${u.at} needs a coast`);
      if (t.home !== u.power) err(`start: ${u.power} unit at ${u.at}, which is not its home centre`);
    }
  }
  return errors;
}

// Checks start.json on its own (needs no map): home/neutral counts and unit placement.
export function validateStart(start) {
  const errors = [];
  const homes = Object.values(start.home_centres ?? {}).flat();
  const all = [...homes, ...(start.neutral_centres ?? [])];
  if (new Set(all).size !== all.length) errors.push('start: a centre is listed twice');
  if (Object.keys(start.home_centres ?? {}).length !== 7) errors.push('start: expected 7 powers');
  if (homes.length !== 22) errors.push(`start: expected 22 home centres, found ${homes.length}`);
  if (all.length !== 34) errors.push(`start: expected 34 supply centres, found ${all.length}`);
  const seen = new Set();
  for (const u of start.units ?? []) {
    if (!(start.home_centres[u.power] ?? []).includes(u.at)) errors.push(`start: ${u.power} unit at ${u.at} is not on its home centre`);
    if (seen.has(u.at)) errors.push(`start: two units at ${u.at}`);
    seen.add(u.at);
  }
  for (const [p, list] of Object.entries(start.home_centres ?? {})) {
    const n = (start.units ?? []).filter(u => u.power === p).length;
    if (n !== list.length) errors.push(`start: ${p} has ${n} units for ${list.length} home centres`);
  }
  return errors;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const si = args.indexOf('--start');
  const startFile = si >= 0 ? args.splice(si, 2)[1] : null;
  const files = args;
  let errors = [];
  for (const f of files) {
    const m = JSON.parse(readFileSync(f, 'utf8'));
    const errs = validateMap(m);
    errs.forEach(x => errors.push(`${f}: ${x}`));
    if (!errs.length) console.log(`${f} OK (${Object.keys(m.territories).length} territories)`);
  }
  if (startFile) {
    const errs = validateStart(JSON.parse(readFileSync(startFile, 'utf8')));
    errs.forEach(x => errors.push(`${startFile}: ${x}`));
    if (!errs.length) console.log(`${startFile} OK`);
  }
  if (errors.length) { errors.forEach(x => console.error(x)); process.exit(1); }
}
