// Tutorial helpers: turn a row of data/tutorial.json into a game state, and check the player's orders. No DOM.
import { newGame } from '../engine/game.js';

export function lessonState(map, course, L) {
  const s = { ...newGame(map), season: L.season ?? 'spring', phase: L.phase ?? 'orders', units: L.units.map(([power, type, at]) => ({ power, type, at, coast: null })) };
  Object.assign(s.centres, L.centres);
  if (L.dislodged) s.dislodged = [structuredClone(L.dislodged)];
  if (s.phase === 'builds') {
    const p = course.power, n = Object.values(s.centres).filter(x => x === p).length - s.units.filter(u => u.power === p).length;
    s.adjust = { [p]: n };
  }
  return s;
}

const meets = (want, o) => Object.entries(want).every(([k, v]) => o[k] === v) && (want.type !== 'retreat' || !!o.to);
export const firstUnmet = (L, orders) => L.tasks.find(t => !orders.some(o => meets(t.order, o))) ?? null;
