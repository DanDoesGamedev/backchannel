import { readFileSync } from 'node:fs';
export const map = JSON.parse(readFileSync(new URL('../data/maps/test.json', import.meta.url), 'utf8'));
export const A = (power, at) => ({ power, type: 'army', at });
export const F = (power, at, coast) => ({ power, type: 'fleet', at, ...(coast ? { coast } : {}) });
export const mv = (unit, to, extra = {}) => ({ unit, type: 'move', to, ...extra });
export const sup = (unit, target, to) => ({ unit, type: 'support', target, ...(to ? { to } : {}) });
export const cv = (unit, target, to) => ({ unit, type: 'convoy', target, to });
export const at = (r, p) => r.units.find(u => u.at === p);
export const moved = (r, from) => r.moves.find(m => m.from === from).success;
