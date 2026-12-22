// Computer players. Pure: state in, orders out, all randomness from the rng you pass.
//
// Idea (after David Norman's "DumbBot"): every supply centre pulls on units; the pull spreads out over
// the map; units step towards the strongest pull, and back each other up where rivals can also reach.
//   easy   often takes a worse step and seldom supports
//   normal takes the best step and supports it
//   hard   makes several normal plans, plays each against guesses at everyone else's orders, keeps the best
// The knobs are data (data/bots.json).
import { adjudicate } from '../engine/adjudicator.js';
import { buildSites } from '../engine/game.js';
import { armyNeighbours, canReach, fleetRefs, fleetNeighbourIds, isCoast, isSea, splitRef, supplyCentres } from '../engine/map.js';

export const LEVELS = ['easy', 'normal', 'hard'];

// ---------- the pull of each spot ----------
const ref = (id, coast) => (coast ? `${id}/${coast}` : id);
const spots = map => {
  const out = { army: [], fleet: [] };
  for (const [id, t] of Object.entries(map.territories)) {
    if (t.type !== 'sea') out.army.push(id);
    if (t.type !== 'land') out.fleet.push(...(t.split ? Object.keys(t.fleet).map(c => ref(id, c)) : [id]));
  }
  return out;
};
const steps = (map, type, r) => { const { id, coast } = splitRef(r); return type === 'army' ? armyNeighbours(map, id) : fleetRefs(map, id, coast); };
const reachIds = (map, u) => (u.type === 'army' ? armyNeighbours(map, u.at) : fleetNeighbourIds(map, u.at, u.coast));

function pulls(map, state, power, W) {
  const size = {};
  for (const p of Object.values(state.centres)) size[p] = (size[p] ?? 0) + 1;
  const sizes = Object.values(size), mean = sizes.reduce((a, b) => a + b, 0) / Math.max(1, sizes.length);
  const threat = id => Math.max(0, ...state.units.filter(u => u.power !== power && canReach(map, u, id)).map(u => size[u.power] ?? 1));
  const worth = {};
  for (const id of supplyCentres(map)) {
    const owner = state.centres[id];
    worth[id] = owner === power ? W.defend * threat(id) : owner ? W.attack * (size[owner] ?? 1) * ((size[owner] ?? 1) / mean) ** W.gang : W.unclaimed * mean / 3;
  }
  const value = {};
  for (const type of ['army', 'fleet']) {
    let now = Object.fromEntries(spots(map)[type].map(r => [r, worth[splitRef(r).id] ?? 0]));
    const total = Object.fromEntries(Object.keys(now).map(r => [r, 0]));
    for (const w of W.spread) {
      for (const r in now) total[r] += w * now[r];
      const next = {};
      for (const r in now) next[r] = (now[r] + steps(map, type, r).reduce((s, n) => s + (now[n] ?? 0), 0)) / 5;
      now = next;
    }
    value[type] = total;
  }
  return value;
}

// Where rivals could turn up: the largest number of units any one other power can bring to `id`.
function rivals(map, units, power, id) {
  const n = {};
  for (const u of units) if (u.power !== power && (u.at === id || canReach(map, u, id))) n[u.power] = (n[u.power] ?? 0) + 1;
  return Math.max(0, ...Object.values(n));
}

// ---------- one plan ----------
function plan(map, state, power, cfg, W, value, rand) {
  const mine = state.units.filter(u => u.power === power), todo = [...mine];
  for (let i = todo.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [todo[i], todo[j]] = [todo[j], todo[i]]; }
  const goes = new Map(); // province -> unit that will be there
  const orders = new Map(), backing = {}, danger = {};
  const risk = id => danger[id] ??= rivals(map, state.units, power, id);
  const centre = id => map.territories[id].supply && state.centres[id] !== power;

  const options = u => {
    const here = ref(u.at, u.coast), list = [{ r: here, id: u.at, stay: true }, ...steps(map, u.type, here).map(r => ({ r, id: splitRef(r).id }))];
    for (const o of list) {
      const helpers = mine.filter(m => m !== u && canReach(map, m, o.id)).length;
      o.v = (value[u.type][o.r] ?? 0) + W.strength * helpers - W.rivals * risk(o.id);
      if (state.season === 'autumn' && centre(o.id)) o.v *= 1.35;        // centres change hands now
      if (o.stay && state.season === 'spring' && centre(o.id)) o.v *= .8; // it can wait until autumn to be counted
    }
    return list.sort((a, b) => b.v - a.v);
  };

  const place = (u, depth = 0) => {
    if (orders.has(u)) return;
    orders.set(u, null); // being decided
    let list = options(u);
    if (rand() < (cfg.wild ?? 0)) list = [list[Math.floor(rand() * list.length)], ...list]; // a whim
    while (list.length > 1 && rand() < cfg.slip * (list[1].v > 0 && list[0].v > 0 ? Math.min(1, list[1].v / list[0].v) : .3)) list = list.slice(1);
    for (const o of list) {
      const taken = goes.get(o.id);
      if (taken && taken !== u) {
        // Somebody of ours is going there: help if rivals might contest it.
        if (!o.stay && canReach(map, u, o.id) && (backing[o.id] ?? 0) < risk(o.id) && rand() < cfg.support) {
          const theirs = orders.get(taken);
          backing[o.id] = (backing[o.id] ?? 0) + 1;
          goes.set(u.at, goes.get(u.at) ?? u);
          orders.set(u, theirs?.type === 'move' ? { unit: u.at, type: 'support', target: taken.at, to: o.id } : { unit: u.at, type: 'support', target: taken.at });
          return;
        }
        continue;
      }
      if (o.stay) { goes.set(u.at, u); orders.set(u, { unit: u.at, type: 'hold' }); return; }
      const blocker = mine.find(m => m.at === o.id);
      if (blocker && blocker !== u) {
        goes.set(o.id, u); // claim it, then see whether the unit standing there leaves
        if (!orders.has(blocker) && depth < 8) place(blocker, depth + 1);
        const b = orders.get(blocker);
        if (b?.type !== 'move' || b.to === u.at) { if (goes.get(o.id) === u) goes.set(o.id, blocker); continue; }
      }
      const { id, coast } = splitRef(o.r);
      goes.set(id, u);
      orders.set(u, { unit: u.at, type: 'move', to: id, ...(coast ? { toCoast: coast } : {}) });
      return;
    }
    goes.set(u.at, u); orders.set(u, { unit: u.at, type: 'hold' });
  };
  for (const u of todo) place(u);
  ferry(map, state, power, value, orders, goes, rand, cfg);
  tidy(map, orders, mine);
  return [...orders.values()].filter(Boolean);
}

// One-fleet convoys: an army on the coast with a much better beach across one of our fleets' waters.
function ferry(map, state, power, value, orders, goes, rand, cfg) {
  if (rand() > cfg.support) return;
  for (const [f] of orders) {
    if (f.type !== 'fleet' || !isSea(map, f.at)) continue;
    const shores = fleetNeighbourIds(map, f.at).filter(id => isCoast(map, id));
    let best = null;
    for (const [a, ao] of orders) {
      if (a.type !== 'army' || !shores.includes(a.at) || (ao?.type === 'support' && ao.to)) continue;
      const now = value.army[ao?.type === 'move' ? ao.to : a.at] ?? 0;
      for (const to of shores) {
        if (to === a.at || goes.has(to) || armyNeighbours(map, a.at).includes(to) || state.units.some(u => u.at === to)) continue;
        const gain = (value.army[to] ?? 0) - now * 1.15;
        if (gain > 0 && (!best || gain > best.gain)) best = { a, to, gain };
      }
    }
    if (!best) continue;
    const old = orders.get(best.a), fo = orders.get(f);
    if (old?.type === 'move') goes.delete(old.to);
    if (fo?.type === 'move') goes.delete(fo.to);
    goes.set(best.to, best.a); goes.set(f.at, f);
    orders.set(best.a, { unit: best.a.at, type: 'move', to: best.to, via: true });
    orders.set(f, { unit: f.at, type: 'convoy', target: best.a.at, to: best.to });
  }
}

// Drop anything that no longer adds up: moves onto our own staying units, support for changed orders.
function tidy(map, orders, mine) {
  for (let again = true, n = 0; again && n < 20; n++) {
    again = false;
    const by = new Map([...orders].map(([u, o]) => [u.at, { u, o }]));
    for (const [u, o] of orders) {
      const hold = () => { orders.set(u, { unit: u.at, type: 'hold' }); again = true; };
      if (o?.type === 'move') {
        const b = by.get(o.to);
        const clash = mine.some(m => m !== u && orders.get(m)?.type === 'move' && orders.get(m).to === o.to && m.at < u.at);
        if (clash) hold();
        else if (b && (b.o?.type !== 'move' || b.o.to === u.at)) {
          if (canReach(map, u, o.to) && b.o?.type !== 'move') { orders.set(u, { unit: u.at, type: 'support', target: o.to }); again = true; } else hold();
        }
      } else if (o?.type === 'support') {
        const t = by.get(o.target)?.o;
        if (o.to ? !(t?.type === 'move' && t.to === o.to) : t?.type === 'move') {
          if (t?.type === 'move' && canReach(map, u, t.to) && t.to !== u.at) { orders.set(u, { unit: u.at, type: 'support', target: o.target, to: t.to }); again = true; } else hold();
        }
      } else if (o?.type === 'convoy') {
        const t = by.get(o.target)?.o;
        if (!(t?.type === 'move' && t.to === o.to)) hold();
      }
      if (again) break;
    }
  }
}

// ---------- judging a result (hard) ----------
function score(map, state, r, power, value) {
  let s = 0;
  const autumn = state.season === 'autumn';
  const held = new Set(Object.entries(state.centres).filter(([, p]) => p === power).map(([id]) => id));
  for (const u of r.units) {
    const own = u.power === power;
    if (own) s += (value[u.type][ref(u.at, u.coast)] ?? 0) / 400;
    if (!map.territories[u.at].supply) continue;
    if (own && !held.has(u.at)) s += autumn ? 10 : 5;
    if (!own && held.has(u.at)) s -= autumn ? 10 : 5;
  }
  for (const d of r.dislodged) s += d.power === power ? -6 : r.units.some(u => u.at === d.at && u.power === power) ? 3 : 0;
  return s;
}

// ---------- what the game asks for ----------
export function botOrders(map, state, power, level, bots, rand) {
  const cfg = bots[level], W = bots.weights;
  if (state.phase === 'retreats') return botRetreats(map, state, power, W);
  if (state.phase === 'builds') return botBuilds(map, state, power, W, rand);
  if (!state.units.some(u => u.power === power)) return [];
  const value = pulls(map, state, power, W);
  if (cfg.plans <= 1) return plan(map, state, power, cfg, W, value, rand);
  const others = [...new Set(state.units.map(u => u.power))].filter(p => p !== power);
  const theirValue = Object.fromEntries(others.map(p => [p, pulls(map, state, p, W)]));
  const guesses = Array.from({ length: cfg.guesses }, () => others.flatMap(p => plan(map, state, p, bots.normal, W, theirValue[p], rand)));
  let best = null;
  for (let i = 0; i < cfg.plans; i++) {
    const mine = plan(map, state, power, i ? cfg : { ...cfg, slip: 0 }, W, value, rand);
    const s = guesses.reduce((sum, g) => sum + score(map, state, adjudicate(map, state.units, [...mine, ...g]), power, value), 0);
    if (!best || s > best.s) best = { s, mine };
  }
  return best.mine;
}

function botRetreats(map, state, power, W) {
  const value = pulls(map, state, power, W), used = new Set();
  return state.dislodged.filter(d => d.power === power).map(d => {
    const [to] = d.options.filter(o => !used.has(splitRef(o).id)).sort((a, b) => (value[d.type][b] ?? 0) - (value[d.type][a] ?? 0));
    if (!to) return { unit: d.at, type: 'retreat', to: null };
    const { id, coast } = splitRef(to); used.add(id);
    return { unit: d.at, type: 'retreat', to: id, ...(coast ? { toCoast: coast } : {}) };
  });
}

function botBuilds(map, state, power, W, rand) {
  const value = pulls(map, state, power, W), delta = state.adjust[power] ?? 0;
  const mine = state.units.filter(u => u.power === power);
  if (delta < 0) return mine.sort((a, b) => value[a.type][ref(a.at, a.coast)] - value[b.type][ref(b.at, b.coast)]).slice(0, -delta).map(u => ({ type: 'disband', power, at: u.at }));
  const land = Object.values(map.territories).filter(t => t.type !== 'sea').length, sea = Object.keys(map.territories).length - land;
  let fleets = mine.filter(u => u.type === 'fleet').length, total = mine.length;
  const out = [], sites = buildSites(map, state, power);
  while (out.length < delta && sites.length) {
    let best = null;
    for (const at of sites) {
      const t = map.territories[at], kinds = [{ type: 'army', r: at }];
      if (t.type === 'coast') kinds.push(...(t.split ? Object.keys(t.fleet).map(c => ({ type: 'fleet', r: ref(at, c), coast: c })) : [{ type: 'fleet', r: at }]));
      for (const k of kinds) {
        const island = k.type === 'army' && !homeHasRoad(map, at) ? .35 : 1;
        const glut = k.type === 'fleet' ? Math.max(.4, 1.25 - fleets / Math.max(1, total)) : Math.max(.5, 1.05 - (total - fleets) / Math.max(1, total) * .35);
        const v = value[k.type][k.r] * island * glut * (.9 + rand() * .2) * (k.type === 'fleet' && sea < land / 4 ? .6 : 1);
        if (!best || v > best.v) best = { ...k, at, v };
      }
    }
    out.push({ type: 'build', power, at: best.at, unitType: best.type, ...(best.coast ? { coast: best.coast } : {}) });
    sites.splice(sites.indexOf(best.at), 1); total++; if (best.type === 'fleet') fleets++;
  }
  return out;
}

// Can an army walk from here to a centre that is not its own home? (False on an island.)
const roads = new WeakMap();
function homeHasRoad(map, at) {
  const memo = roads.get(map) ?? roads.set(map, {}).get(map);
  if (at in memo) return memo[at];
  const seen = new Set([at]), queue = [at], home = map.territories[at].home;
  while (queue.length) for (const n of armyNeighbours(map, queue.shift())) if (!seen.has(n)) { seen.add(n); queue.push(n); }
  return memo[at] = [...seen].some(id => map.territories[id].supply && map.territories[id].home !== home);
}
