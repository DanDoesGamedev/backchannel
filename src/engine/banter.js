// What was worth talking about this season, and who says what. Pure: no DOM, no randomness of its own.
//
// events(prev, next, { friends, turn, window }) -> [{ type, by, to, place }], most dramatic first
//   by speaks first, `to` (may be null) replies. Types are the keys in data/lines.json.
// exchanges(list, lines, { rng, max }) -> [{ type, place, beats: [{ power, mood, about, text }] }]
//   text still holds {them} and {place}: the page fills in names.
import { powersOf } from './game.js';

const REPLY = { dislodge: 'dislodged', betray: 'betrayed', gain: 'lose' };
const MOOD = { bounce: 'neutral', dislodge: 'smug', dislodged: 'alarmed', betray: 'smug', betrayed: 'alarmed', cut: 'alarmed', gain: 'smug', lose: 'alarmed', eliminated: 'alarmed', win: 'smug', draw: 'neutral' };
const RANK = ['win', 'draw', 'eliminated', 'betray', 'dislodge', 'gain', 'cut', 'bounce'];

const pair = (a, b) => [a, b].sort().join('|');

// Remember who helped whom: supporting or convoying another power's unit makes you friends for a while.
export function noteFriends(friends, prev, report, turn) {
  const out = { ...friends }, owner = Object.fromEntries(prev.units.map(u => [u.at, u.power]));
  for (const o of report.orders) if ((o.type === 'support' || o.type === 'convoy') && owner[o.target] && owner[o.target] !== o.power) out[pair(o.power, owner[o.target])] = turn;
  return out;
}

export function events(prev, next, { friends = {}, turn = 0, window = 3 } = {}) {
  const list = [], report = next.report;
  const owner = Object.fromEntries(prev.units.map(u => [u.at, u.power]));
  const friendly = (a, b) => { const t = friends[pair(a, b)]; return t != null && turn - t <= window; };
  const add = (type, by, to, place) => {
    if (to && friendly(by, to) && ['dislodge', 'gain', 'bounce'].includes(type)) type = 'betray';
    if (!list.some(e => e.by === by && (e.type === type || (e.to === to && e.place === place)))) list.push({ type, by, to: to ?? null, place: place ?? null });
  };
  if (next.winner) add('win', next.winner);
  if (next.draw) add('draw', next.draw[0]);
  const alive = new Set(powersOf(next));
  for (const p of powersOf(prev)) if (!alive.has(p)) add('eliminated', p);
  if (report && prev.phase === 'orders') {
    for (const d of report.dislodged) add('dislodge', owner[d.by], d.power, d.at);
    const gone = new Set(report.dislodged.map(d => d.at));
    for (const o of report.orders) if (o.type === 'support' && !o.success && !gone.has(o.unit)) {
      const who = report.moves.find(m => m.to === o.unit && owner[m.from] !== o.power);
      if (who) add('cut', o.power, owner[who.from], o.unit);
    }
    for (const m of report.moves) if (!m.success) {
      const by = owner[m.from], rival = owner[m.to] && owner[m.to] !== by ? owner[m.to] : report.moves.filter(x => x.to === m.to && owner[x.from] !== by).map(x => owner[x.from])[0];
      if (rival && !list.some(e => e.type === 'bounce' && e.place === m.to)) add('bounce', by, rival, m.to);
    }
  }
  for (const [id, p] of Object.entries(next.centres)) if (prev.centres[id] !== p) add('gain', p, prev.centres[id], id);
  return list.sort((a, b) => RANK.indexOf(a.type) - RANK.indexOf(b.type));
}

export function exchanges(list, lines, { rng = Math.random, max = 8 } = {}) {
  const beat = (power, key, about) => ({ power, mood: MOOD[key], about, text: lines[power][key][Math.floor(rng() * lines[power][key].length)] });
  return list.slice(0, max).map(e => {
    const beats = [beat(e.by, e.type, e.to)];
    if (e.to && REPLY[e.type]) beats.push(beat(e.to, REPLY[e.type], e.by));
    return { type: e.type, place: e.place, beats };
  });
}
