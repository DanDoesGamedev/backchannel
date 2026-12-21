// Movement adjudicator. Pure: no UI, no network, same code in browser and Worker.
//
// Algorithm: Lucas Kruijswijk, "The Diplomacy Adjudicator Algorithm" (guess-and-check
// resolution with dependency tracking). Convoy paradoxes use the Szykman rule (the
// convoyed army's move fails); circular movement succeeds. Not invented here.
//
// adjudicate(map, units, orders) -> { orders, moves, dislodged, standoffs, units }
//   units:  [{ power, type: 'army'|'fleet', at, coast? }]
//   orders: [{ unit: <at>, type: 'hold' }
//            { unit, type: 'move', to, toCoast?, via?: true }
//            { unit, type: 'support', target: <at>, to?: <dest> }   (no `to` = support hold)
//            { unit, type: 'convoy', target: <army at>, to: <dest> }]
//   Units without an order hold. Illegal orders become holds and carry a `note`.

import { armyNeighbours, canReach, fleetEntry, fleetNeighbourIds, isCoast, isSea, splitRef } from './map.js';

const UNRESOLVED = 0, GUESSING = 1, RESOLVED = 2;

export function adjudicate(map, units, rawOrders = []) {
  const orders = normalise(map, units, rawOrders);
  const at = new Map(orders.map(o => [o.at, o]));
  const moves = orders.filter(o => o.kind === 'move');
  const supports = orders.filter(o => o.kind === 'support');
  const convoys = orders.filter(o => o.kind === 'convoy');

  const state = orders.map(() => UNRESOLVED);
  const result = orders.map(() => false);
  let deps = [];

  // ---- convoy helpers ----
  const adjacentArmy = m => armyNeighbours(map, m.at).includes(m.to);
  for (const m of moves) m.convoyed = m.unit.type === 'army' && (m.via || !adjacentArmy(m));

  function path(m) {
    if (m.noPath) return false;
    if (!m.convoyed) return true;
    const mine = convoys.filter(c => c.target === m.at && c.to === m.to);
    const seen = new Set();
    const walk = c => {
      if (seen.has(c.i)) return false;
      seen.add(c.i);
      if (!resolve(c)) return false;
      if (fleetNeighbourIds(map, c.at).includes(m.to)) return true;
      return mine.some(n => n.i !== c.i && fleetNeighbourIds(map, c.at).includes(n.at) && walk(n));
    };
    return mine.some(c => fleetNeighbourIds(map, c.at).includes(m.at) && walk(c));
  }

  const head2head = m => {
    const d = at.get(m.to);
    return !!d && d.kind === 'move' && d.to === m.at && !m.convoyed && !d.convoyed;
  };

  const supportsFor = (m, exceptPower = null) => supports.filter(s =>
    s.target === m.at && s.to === m.to && s.power !== exceptPower && resolve(s)).length;

  function holdStrength(p) {
    const d = at.get(p);
    if (!d) return 0;
    if (d.kind === 'move') return resolve(d) ? 0 : 1;
    return 1 + supports.filter(s => s.target === p && !s.to && resolve(s)).length;
  }

  function attackStrength(m) {
    if (!path(m)) return 0;
    const d = at.get(m.to);
    let stays = false;
    if (d) stays = d.kind === 'move' ? (head2head(m) ? true : !resolve(d)) : true;
    if (!stays) return 1 + supportsFor(m);
    if (d.power === m.power) return 0;
    return 1 + supportsFor(m, d.power);
  }

  const defendStrength = m => 1 + supportsFor(m);

  function preventStrength(m) {
    if (!path(m)) return 0;
    if (head2head(m) && resolve(at.get(m.to))) return 0;
    return 1 + supportsFor(m);
  }

  function adjudicateOrder(o) {
    switch (o.kind) {
      case 'hold': return true;
      case 'convoy': return !moves.some(m => m.to === o.at && resolve(m));
      case 'support': {
        for (const m of moves) {
          if (m.to !== o.at || m.power === o.power) continue;
          if (o.to && m.at === o.to) { if (resolve(m)) return false; continue; } // only a dislodgement cuts
          if (path(m)) return false;
        }
        return !moves.some(m => m.to === o.at && resolve(m));
      }
      case 'move': {
        const a = attackStrength(o);
        let ok = head2head(o) ? a > defendStrength(at.get(o.to)) : a > holdStrength(o.to);
        for (const x of moves) if (ok && x !== o && x.to === o.to && a <= preventStrength(x)) ok = false;
        return ok;
      }
    }
  }

  function resolve(o) {
    const i = o.i;
    if (state[i] === RESOLVED) return result[i];
    if (state[i] === GUESSING) {
      if (!deps.includes(i)) deps.push(i);
      return result[i];
    }
    const old = deps.length;
    result[i] = false; state[i] = GUESSING;
    const first = adjudicateOrder(o);
    if (deps.length === old) {
      if (state[i] !== RESOLVED) { result[i] = first; state[i] = RESOLVED; }
      return first;
    }
    if (deps[old] !== i) { // depends on someone else's guess: stay open
      deps.push(i); result[i] = first; state[i] = UNRESOLVED;
      return first;
    }
    // Depends on its own guess: try the other guess.
    const reset = () => { for (let k = old; k < deps.length; k++) state[deps[k]] = UNRESOLVED; };
    reset(); deps.length = old;
    result[i] = true; state[i] = GUESSING;
    const second = adjudicateOrder(o);
    if (first === second) {
      reset(); deps.length = old;
      result[i] = first; state[i] = RESOLVED;
      return first;
    }
    const cycle = deps.slice(old);
    reset(); deps.length = old;
    backupRule(cycle.length ? cycle : [i]);
    return resolve(o);
  }

  // Szykman for convoy paradoxes (convoyed moves in the cycle fail), otherwise circular movement succeeds.
  function backupRule(cycle) {
    const list = cycle.map(k => orders[k]);
    const paradox = list.filter(o => o.kind === 'convoy');
    if (paradox.length) {
      // The convoyed armies that these fleets carry (or that are in the cycle) stay put.
      for (const m of moves) {
        if (m.convoyed && (list.includes(m) || paradox.some(c => c.target === m.at && c.to === m.to))) {
          state[m.i] = RESOLVED; result[m.i] = false; m.noPath = true;
        }
      }
    } else {
      for (const m of list) if (m.kind === 'move') { state[m.i] = RESOLVED; result[m.i] = true; }
    }
  }

  orders.forEach(resolve);

  // ---- outcomes ----
  const ok = new Set(moves.filter(m => result[m.i]).map(m => m.i));
  const dislodged = [];
  for (const m of moves) {
    if (!ok.has(m.i)) continue;
    const d = at.get(m.to);
    if (d && !(d.kind === 'move' && ok.has(d.i))) {
      dislodged.push({ ...d.unit, by: m.at, byConvoy: m.convoyed });
    }
  }
  const dislodgedAt = new Set(dislodged.map(d => d.at));
  const standoffs = [];
  const dests = [...new Set(moves.map(m => m.to))];
  for (const p of dests) {
    const tries = moves.filter(m => m.to === p && path(m));
    if (tries.length < 2 || tries.some(m => ok.has(m.i))) continue;
    const d = at.get(p);
    if (!d || (d.kind === 'move' && ok.has(d.i))) standoffs.push(p);
  }

  const after = [];
  for (const o of orders) {
    if (dislodgedAt.has(o.at) && !(o.kind === 'move' && ok.has(o.i))) continue;
    if (o.kind === 'move' && ok.has(o.i)) after.push({ ...o.unit, at: o.to, coast: o.toCoast ?? null });
    else after.push({ ...o.unit });
  }

  return {
    orders: orders.map(o => ({ unit: o.at, power: o.power, type: o.kind, to: o.to, target: o.target, via: o.via, note: o.note,
      success: o.kind === 'hold' ? true : result[o.i] })),
    moves: moves.map(m => ({ from: m.at, to: m.to, success: ok.has(m.i), convoyed: m.convoyed })),
    dislodged, standoffs: standoffs.sort(), units: after,
  };
}

// ---- order legality: illegal orders become holds ----
function normalise(map, units, raw) {
  const byAt = new Map(units.map(u => [u.at, u]));
  const given = new Map();
  for (const r of raw) if (byAt.has(r.unit) && !given.has(r.unit)) given.set(r.unit, r);

  return units.map((u, i) => {
    const r = given.get(u.at);
    const base = { i, at: u.at, power: u.power, unit: u, kind: 'hold' };
    if (!r || r.type === 'hold') return base;
    const bad = note => ({ ...base, note });

    if (r.type === 'move') {
      if (!map.territories[r.to] || r.to === u.at) return bad('no such destination');
      if (u.type === 'fleet') {
        const e = fleetEntry(map, u, r.to, r.toCoast ?? null);
        return e.ok ? { ...base, kind: 'move', to: r.to, toCoast: e.coast } : bad('fleet cannot go there');
      }
      if (map.territories[r.to].type === 'sea') return bad('army cannot enter a sea');
      const adj = armyNeighbours(map, u.at).includes(r.to);
      if (adj && !r.via) return { ...base, kind: 'move', to: r.to, via: false };
      if (isCoast(map, u.at) && isCoast(map, r.to)) return { ...base, kind: 'move', to: r.to, via: true };
      return bad('army cannot go there');
    }
    if (r.type === 'support') {
      const t = byAt.get(r.target);
      if (!t || t === u) return bad('nothing to support');
      if (r.to) {
        if (!canReach(map, u, r.to) || r.to === r.target) return bad('cannot support into there');
        if (!map.territories[r.to] || (t.type === 'army' && isSea(map, r.to))) return bad('supported unit cannot go there');
      } else if (!canReach(map, u, r.target)) return bad('cannot reach unit to support');
      return { ...base, kind: 'support', target: r.target, to: r.to ?? null };
    }
    if (r.type === 'convoy') {
      const t = byAt.get(r.target);
      if (u.type !== 'fleet' || !isSea(map, u.at)) return bad('only a fleet at sea can convoy');
      if (!t || t.type !== 'army' || !isCoast(map, t.at) || !isCoast(map, r.to)) return bad('nothing to convoy');
      return { ...base, kind: 'convoy', target: r.target, to: r.to };
    }
    return bad('unknown order type');
  });
}

export { splitRef };
