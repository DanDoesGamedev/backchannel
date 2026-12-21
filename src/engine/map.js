// Map helpers. Pure data lookups: no DOM, no network.
// Territory shape (see data/maps/test.json):
//   type: 'land' | 'sea' | 'coast'; supply, home (power id); split: true for two-coast provinces
//   army: [ids]                     (land/coast only)
//   fleet: [refs] or {coast: [refs]} (sea/coast only; a ref is "id" or "id/coast")

export const splitRef = ref => {
  const [id, coast] = ref.split('/');
  return { id, coast: coast || null };
};

export const isSea = (map, id) => map.territories[id]?.type === 'sea';
export const isCoast = (map, id) => map.territories[id]?.type === 'coast';

// Fleet neighbour refs for a fleet standing at `id` (on `coast` if the province is split).
export function fleetRefs(map, id, coast = null) {
  const f = map.territories[id]?.fleet;
  if (!f) return [];
  return Array.isArray(f) ? f : (f[coast] ?? []);
}

export function armyNeighbours(map, id) {
  return map.territories[id]?.army ?? [];
}

// Every province id a fleet at (id, coast) touches, ignoring which coast it enters.
export const fleetNeighbourIds = (map, id, coast = null) => [...new Set(fleetRefs(map, id, coast).map(r => splitRef(r).id))];

// Can the unit move to `to` (province id)? Province-level: used for support legality.
export function canReach(map, unit, to) {
  return unit.type === 'army'
    ? armyNeighbours(map, unit.at).includes(to)
    : fleetNeighbourIds(map, unit.at, unit.coast).includes(to);
}

// Resolve a fleet destination. Returns { ok, coast } where coast is the entered coast (or null).
// An unspecified coast is fine when only one coast is reachable, and ambiguous otherwise.
export function fleetEntry(map, unit, to, toCoast = null) {
  const hits = fleetRefs(map, unit.at, unit.coast).map(splitRef).filter(r => r.id === to);
  if (!hits.length) return { ok: false };
  if (toCoast) return hits.some(h => h.coast === toCoast) ? { ok: true, coast: toCoast } : { ok: false };
  const coasts = [...new Set(hits.map(h => h.coast))];
  return coasts.length === 1 ? { ok: true, coast: coasts[0] } : { ok: false };
}

export const supplyCentres = map => Object.keys(map.territories).filter(id => map.territories[id].supply);
export const homeCentres = (map, power) => supplyCentres(map).filter(id => map.territories[id].home === power);
