// Game flow: orders -> (retreats) -> next season; autumn also updates centres and runs builds.
// Pure functions: state in, new state out. No UI, no network.
//
// state: { year, season: 'spring'|'autumn', phase: 'orders'|'retreats'|'builds',
//          units: [{power,type,at,coast?}], centres: {province: power},
//          dislodged: [{power,type,at,coast?,by,options:[ref]}],
//          standoffs: [province], adjust: {power: +builds | -disbands}, winner: power|null,
//          draw: [powers] when it ends level, last_year: optional year after which the game stops }

import { adjudicate } from './adjudicator.js';
import { armyNeighbours, fleetRefs, fleetNeighbourIds, homeCentres, splitRef, supplyCentres } from './map.js';

export function newGame(map, start = map.start) {
  const centres = {};
  for (const id of supplyCentres(map)) if (map.territories[id].home) centres[id] = map.territories[id].home;
  return {
    year: 1901, season: 'spring', phase: 'orders',
    units: start.units.map(u => ({ ...u, coast: u.coast ?? null })),
    centres, dislodged: [], standoffs: [], adjust: {}, winner: null,
  };
}

export const powersOf = state => [...new Set([...state.units.map(u => u.power), ...Object.values(state.centres)])];
const count = (arr, p) => arr.filter(x => x.power === p).length;

// Who is who in the state's current phase: pass the right kind of orders.
export function advance(map, state, orders = []) {
  if (state.winner || state.draw) throw new Error('game is over');
  if (state.phase === 'orders') return afterMovement(map, resolveOrders(map, state, orders));
  if (state.phase === 'retreats') return afterMovement(map, resolveRetreats(map, state, orders));
  if (state.phase === 'builds') return nextYear(resolveBuilds(map, state, orders));
  throw new Error(`unknown phase ${state.phase}`);
}

// ---- movement ----
function resolveOrders(map, state, orders) {
  const r = adjudicate(map, state.units, orders);
  const occupied = new Set(r.units.map(u => u.at));
  const dislodged = r.dislodged.map(d => ({ ...d, options: retreatOptions(map, d, occupied, r.standoffs) }));
  return {
    ...state, units: r.units, standoffs: r.standoffs, report: r,
    dislodged: dislodged.filter(d => d.options.length), // no way out: disbanded at once
    lost: dislodged.filter(d => !d.options.length),
  };
}

function retreatOptions(map, d, occupied, standoffs) {
  const refs = d.type === 'army' ? armyNeighbours(map, d.at) : fleetRefs(map, d.at, d.coast);
  return refs.filter(ref => {
    const { id } = splitRef(ref);
    if (occupied.has(id) || standoffs.includes(id)) return false;
    return d.byConvoy || id !== d.by; // cannot retreat to where the attacker came from (unless convoyed in)
  });
}

function resolveRetreats(map, state, orders) {
  const want = new Map();
  for (const d of state.dislodged) {
    const o = orders.find(x => x.unit === d.at && x.type === 'retreat');
    if (!o || !o.to) continue;
    const opt = d.options.map(splitRef).filter(r => r.id === o.to && (!o.toCoast || r.coast === o.toCoast));
    const coasts = [...new Set(opt.map(r => r.coast))];
    if (coasts.length === 1) want.set(d.at, { to: o.to, coast: coasts[0] });
  }
  const dest = [...want.values()].map(w => w.to);
  const units = [...state.units];
  for (const d of state.dislodged) {
    const w = want.get(d.at);
    if (w && dest.filter(x => x === w.to).length === 1) units.push({ power: d.power, type: d.type, at: w.to, coast: w.coast });
  }
  return { ...state, units, dislodged: [], standoffs: [] };
}

// ---- seasons ----
function afterMovement(map, state) {
  if (state.dislodged.length) return { ...state, phase: 'retreats' };
  const s = { ...state, dislodged: [], standoffs: [] };
  if (s.season === 'spring') return { ...s, season: 'autumn', phase: 'orders' };
  return afterAutumn(map, s);
}

function afterAutumn(map, state) {
  const centres = { ...state.centres };
  for (const u of state.units) if (map.territories[u.at].supply) centres[u.at] = u.power;
  const s = { ...state, centres };
  const tally = {};
  for (const p of Object.values(centres)) tally[p] = (tally[p] ?? 0) + 1;
  const winner = Object.keys(tally).find(p => tally[p] >= map.win_centres) ?? null;
  const adjust = {};
  for (const p of powersOf(s)) {
    const d = (tally[p] ?? 0) - count(s.units, p);
    if (d) adjust[p] = d;
  }
  if (winner) return { ...s, winner, adjust, phase: 'over' };
  if (s.last_year && s.year >= s.last_year) { // short game: the bell rings, most centres wins, a tie is a draw
    const top = Math.max(...Object.values(tally)), lead = Object.keys(tally).filter(p => tally[p] === top);
    return lead.length === 1 ? { ...s, winner: lead[0], adjust, phase: 'over' } : { ...s, draw: lead, adjust, phase: 'over' };
  }
  if (Object.keys(adjust).length) return { ...s, adjust, phase: 'builds' };
  return nextYear(s);
}

const nextYear = s => ({ ...s, year: s.year + 1, season: 'spring', phase: 'orders', adjust: {}, dislodged: [], standoffs: [] });

// ---- builds and disbands ----
// Free home centres a power may build in right now.
export const buildSites = (map, state, power) =>
  homeCentres(map, power).filter(id => state.centres[id] === power && !state.units.some(u => u.at === id));

// orders: { type:'build', unitType:'army'|'fleet', at, coast? } | { type:'disband', at }
function resolveBuilds(map, state, orders) {
  let units = [...state.units];
  for (const [power, delta] of Object.entries(state.adjust)) {
    const mine = orders.filter(o => (o.power ?? power) === power);
    if (delta > 0) {
      let left = delta;
      for (const o of mine.filter(x => x.type === 'build')) {
        if (left <= 0) break;
        const t = map.territories[o.at];
        const free = t?.home === power && state.centres[o.at] === power && !units.some(u => u.at === o.at);
        if (!free) continue;
        if (o.unitType === 'fleet' && (t.type === 'land' || (t.split && !o.coast))) continue;
        if (o.unitType !== 'army' && o.unitType !== 'fleet') continue;
        units.push({ power, type: o.unitType, at: o.at, coast: o.unitType === 'fleet' && t.split ? o.coast : null });
        left--;
      }
    } else {
      let left = -delta;
      for (const o of mine.filter(x => x.type === 'disband')) {
        if (left <= 0) break;
        const i = units.findIndex(u => u.power === power && u.at === o.at);
        if (i < 0) continue;
        units.splice(i, 1);
        left--;
      }
      while (left-- > 0) units = civilDisorder(map, units, power);
    }
  }
  return { ...state, units };
}

// Missing disbands: remove the unit furthest from a home centre (own movement graph),
// fleets before armies on a tie, then alphabetical by province id.
function civilDisorder(map, units, power) {
  const homes = homeCentres(map, power);
  const dist = u => {
    const seen = new Set([u.at]);
    let frontier = [u.at], d = 0;
    while (frontier.length) {
      if (frontier.some(p => homes.includes(p))) return d;
      const next = [];
      for (const p of frontier) {
        const ns = u.type === 'army' ? armyNeighbours(map, p) : fleetNeighbourIds(map, p);
        for (const n of ns) if (!seen.has(n)) { seen.add(n); next.push(n); }
      }
      frontier = next; d++;
    }
    return Infinity;
  };
  const mine = units.filter(u => u.power === power).map(u => ({ u, d: dist(u) }));
  mine.sort((a, b) => b.d - a.d || (a.u.type === b.u.type ? 0 : a.u.type === 'fleet' ? -1 : 1) || a.u.at.localeCompare(b.u.at));
  return mine.length ? units.filter(u => u !== mine[0].u) : units;
}
