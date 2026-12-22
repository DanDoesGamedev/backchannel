// Balance sims: bots play whole games headless. Same seed, same result.
//   node scripts/sim.mjs [--map classic|test] [--games 60] [--years 12] [--out report.md]
// Also imported by tests/balance.test.mjs, which runs a smaller batch in CI.
import { readFileSync, writeFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { advance, newGame } from '../src/engine/index.js';
import { rng } from '../src/engine/rng.js';
import { botOrders } from '../src/bots/bot.js';

const json = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
export const bots = json('bots.json');
export const loadMap = id => json(`maps/${id}.json`);

export function playGame(map, levels, seed, years = 12) {
  const rand = rng(seed), powers = Object.keys(levels);
  let s = { ...newGame(map), last_year: 1900 + years };
  while (s.phase !== 'over') s = advance(map, s, powers.flatMap(p => botOrders(map, s, p, levels[p], bots, rand)));
  const centres = Object.fromEntries(powers.map(p => [p, Object.values(s.centres).filter(x => x === p).length]));
  return { centres, winner: s.winner, solo: s.winner && centres[s.winner] >= map.win_centres, draw: s.draw ?? null, year: s.year };
}
export const powersIn = map => [...new Set(map.start.units.map(u => u.power))];

// Everyone at one level: who does the map favour?
export function powerBalance(map, games, level = 'normal', years = 12, seed = 'power') {
  const ps = powersIn(map), out = Object.fromEntries(ps.map(p => [p, { wins: 0, centres: 0, survived: 0 }]));
  let solos = 0, length = 0;
  for (let g = 0; g < games; g++) {
    const r = playGame(map, Object.fromEntries(ps.map(p => [p, level])), `${seed}${g}`, years);
    solos += r.solo ? 1 : 0; length += r.year - 1900;
    for (const p of ps) { out[p].centres += r.centres[p] / games; out[p].survived += r.centres[p] > 0 ? 1 / games : 0; if (r.winner === p) out[p].wins += 1 / games; else if (r.draw?.includes(p)) out[p].wins += 1 / games / r.draw.length; }
  }
  return { powers: out, solos: solos / games, years: length / games };
}

// One seat at `level`, everyone else at `field`, rotating the seat: does difficulty do what it says?
export function seatStrength(map, games, level, field, years = 12, seed = 'seat') {
  const ps = powersIn(map); let wins = 0, centres = 0;
  for (let g = 0; g < games; g++) {
    const me = ps[g % ps.length];
    const r = playGame(map, Object.fromEntries(ps.map(p => [p, p === me ? level : field])), `${seed}${g}`, years);
    centres += r.centres[me] / games; if (r.winner === me) wins += 1 / games; else if (r.draw?.includes(me)) wins += 1 / games / r.draw.length;
  }
  return { wins, centres };
}

// Each row of the report runs on its own thread.
if (!isMainThread && workerData?.sim) {
  const { map, games, years, seat } = workerData.sim, m = loadMap(map);
  parentPort.postMessage(seat ? seatStrength(m, games, ...seat, years) : powerBalance(m, games, 'normal', years));
}
const row = sim => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: { sim } }).once('message', ok).once('error', no));

if (isMainThread && process.argv[1]?.endsWith('sim.mjs')) {
  const arg = (k, d) => { const i = process.argv.indexOf(`--${k}`); return i < 0 ? d : process.argv[i + 1]; };
  const map = loadMap(arg('map', 'classic')), games = +arg('games', 60), years = +arg('years', 12), t0 = Date.now();
  const pct = n => `${Math.round(n * 100)}%`, L = [`# Balance report: ${map.name}`, '', `${games} games per row, ${years} game-years at most, bots only. Rerun: \`node scripts/sim.mjs --map ${map.id} --games ${games} --years ${years}\``, ''];
  const ladder = [['easy', 'normal'], ['normal', 'normal'], ['hard', 'normal'], ['normal', 'easy'], ['normal', 'hard']], base = { map: map.id, games, years };
  const [b, ...seats] = await Promise.all([row(base), ...ladder.map(seat => row({ ...base, seat }))]);
  L.push('## Which power does the map favour? (all Normal)', '', '| Power | Wins | Average centres | Still alive at the end |', '|---|---|---|---|');
  for (const [p, v] of Object.entries(b.powers).sort((x, y) => y[1].wins - x[1].wins)) L.push(`| ${p} | ${pct(v.wins)} | ${v.centres.toFixed(1)} | ${pct(v.survived)} |`);
  L.push('', `Won outright (${map.win_centres} centres): ${pct(b.solos)}. Average length: ${b.years.toFixed(1)} years.`, '', '## Do the difficulty levels work? (one seat against a field, seats rotate)', '', '| Seat | Field | Wins | Average centres |', '|---|---|---|---|');
  for (const [i, [a, f]] of ladder.entries()) { const r = seats[i]; L.push(`| ${a} | ${f} | ${pct(r.wins)} | ${r.centres.toFixed(1)} |`); }
  L.push('', `An even split would be ${pct(1 / powersIn(map).length)} wins per seat.`);
  const text = L.join('\n') + '\n'; console.log(text, `(${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  if (arg('out')) writeFileSync(arg('out'), text);
}
