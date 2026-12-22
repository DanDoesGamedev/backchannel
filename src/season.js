// Resolve one season. Used by the page (local games) and by the server (matches by post). No DOM, no network.
import { advance, events, noteFriends } from './engine/index.js';
import { rng } from './engine/rng.js';
import { botOrders } from './bots/bot.js';

export const isOver = s => !!(s.winner || s.draw);

// Powers that have something to decide in this phase.
export function pendingFor(state) {
  if (state.phase === 'orders') return [...new Set(state.units.map(u => u.power))];
  if (state.phase === 'retreats') return [...new Set(state.dislodged.map(d => d.power))];
  if (state.phase === 'builds') return Object.keys(state.adjust);
  return [];
}

const clean = ({ report, lost, ...s }) => s;

// g: { map, state, seats, seed, friends, turn }. orders: everything the people sent for this phase.
// Computers decide for themselves, and follow-up phases with only computers to act are played straight through.
// others: fixed orders for everybody else (the tutorial); then exactly one phase is played.
export function playSeason(g, orders, { bots, friendSeasons, others = null }) {
  const isHuman = p => (g.seats?.[p] ?? 'human') === 'human';
  let { state, friends, turn = 0 } = g, report = null;
  const steps = [], talk = [];
  do {
    const prev = state, rand = rng(`${g.seed}-${prev.year}-${prev.season}-${prev.phase}`);
    const theirs = others ?? pendingFor(prev).filter(p => !isHuman(p)).flatMap(p => botOrders(g.map, prev, p, g.seats[p], bots, rand));
    const next = advance(g.map, prev, [...(steps.length ? [] : orders), ...theirs]);
    if (prev.phase === 'orders') { turn++; report = next.report; }
    talk.push(...events(prev, next, { friends, turn, window: friendSeasons }));
    if (prev.phase === 'orders') friends = noteFriends(friends, prev, report, turn);
    steps.push({ prev, next });
    state = clean(next);
  } while (!others && !isOver(state) && state.phase !== 'orders' && !pendingFor(state).some(isHuman));
  return { state, friends, turn, report, steps, talk };
}
