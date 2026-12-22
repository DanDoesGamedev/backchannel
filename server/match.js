// One match by post: the whole rulebook of who may see and do what. Pure: no Cloudflare, no clock, no randomness.
// `now` is passed in, and every function changes the match it is given. Refusals are thrown as Refused.
import { newGame, powersOf } from '../src/engine/index.js';
import { isOver, pendingFor, playSeason } from '../src/season.js';

export const HOUR = 3600e3, DAY = 24 * HOUR;
export const RULES = {
  hours: [1, 12, 24, 48, 72], levels: ['easy', 'normal'],
  letter_chars: 2000, letters_per_stage: 60, letters_total: 4000,
  remind_share: .25,    // remind people when a quarter of the time is left
  sleep_after: 3,       // deadlines in a row that nobody met: stop the clock until somebody comes back
  forget_after: 60 * DAY,
};
export class Refused extends Error { constructor(status, message) { super(message); this.status = status; } }
const refuse = (status, message) => { throw new Refused(status, message); };
const WEBHOOK = /^https:\/\/(discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+$/;

export const mapPowers = map => [...new Set([...map.start.units.map(u => u.power), ...Object.values(map.territories).map(t => t.home).filter(Boolean)])];

export function createMatch(map, { seats = {}, hours, last_year = null, webhook = '' }, { seed, now }) {
  const powers = mapPowers(map);
  if (Object.keys(seats).length !== powers.length || !powers.every(p => ['human', ...RULES.levels].includes(seats[p]))) refuse(400, 'Every power needs a person or a computer.');
  if (!powers.some(p => seats[p] === 'human')) refuse(400, 'Somebody has to play.');
  if (!RULES.hours.includes(hours)) refuse(400, 'Pick one of the listed deadlines.');
  if (last_year !== null && !(Number.isInteger(last_year) && last_year >= 1901 && last_year <= 1950)) refuse(400, 'That last year makes no sense.');
  if (webhook && !WEBHOOK.test(webhook)) refuse(400, 'That is not a Discord webhook address.');
  return {
    v: 1, map: map.id, seats: Object.fromEntries(powers.map(p => [p, seats[p]])), hours, webhook, seed,
    state: { ...newGame(map), ...(last_year ? { last_year } : {}) },
    friends: undefined, turn: 0, stage: 1, rev: 1, last: null,
    collected: {}, joined: [], votes: [],
    deadline: null, reminded: false, idle: 0, asleep: false, touched: now,
    letters: 0, sent: {}, sentNow: {}, read: {},
  };
}

const humans = m => Object.keys(m.seats).filter(p => m.seats[p] === 'human');
const alive = m => { const on = powersOf(m.state); return humans(m).filter(p => on.includes(p)); };
export const pending = m => pendingFor(m.state).filter(p => m.seats[p] === 'human');
export const waitingOn = m => pending(m).filter(p => !m.collected[p]);
const touch = (m, now) => { m.rev++; m.touched = now; };

// The clock runs only while everybody has turned up, the game is on, and somebody is still playing it.
function wind(m, now) {
  if (isOver(m.state) || m.asleep || humans(m).some(p => !m.joined.includes(p))) { m.deadline = null; return; }
  m.deadline = now + m.hours * HOUR; m.reminded = false;
}

export function join(m, power, now) {
  if (m.joined.includes(power)) return false;
  m.joined.push(power); touch(m, now);
  if (m.deadline === null) wind(m, now);
  return true;
}

const text = (v, max = 8) => (typeof v === 'string' && v.length <= max ? v : null);
// Keep only the fields the engine knows, and only orders for the sender's own units.
function tidy(m, power, orders) {
  if (!Array.isArray(orders) || orders.length > 40) refuse(400, 'Those are not orders.');
  const s = m.state, own = s.phase === 'retreats' ? s.dislodged : s.units, mine = id => own.some(u => u.power === power && u.at === id);
  const kinds = { orders: ['hold', 'move', 'support', 'convoy'], retreats: ['retreat'], builds: ['build', 'disband'] }[s.phase], seen = new Set();
  return orders.flatMap(o => {
    if (!o || !kinds.includes(o.type)) return [];
    const where = text(s.phase === 'builds' ? o.at : o.unit);
    if (!where || seen.has(where) || (o.type !== 'build' && !mine(where))) return [];
    seen.add(where);
    if (o.type === 'build') return [{ type: 'build', power, at: where, unitType: text(o.unitType), ...(text(o.coast) ? { coast: o.coast } : {}) }];
    if (o.type === 'disband') return [{ type: 'disband', power, at: where }];
    const out = { unit: where, type: o.type };
    for (const k of ['to', 'target', 'toCoast']) if (text(o[k])) out[k] = o[k];
    if (o.via === true) out.via = true;
    return [out];
  });
}

// Returns true when that was the last missing envelope and the season was resolved.
export function submit(m, map, power, { stage, orders }, now, bots, friendSeasons) {
  if (isOver(m.state)) refuse(409, 'The war is over.');
  if (stage !== m.stage) refuse(409, 'Too late: that season has already been opened.');
  if (!pending(m).includes(power)) refuse(409, 'You have nothing to decide right now.');
  m.collected[power] = tidy(m, power, orders);
  m.idle = 0; touch(m, now);
  if (m.asleep) { m.asleep = false; wind(m, now); }
  if (waitingOn(m).length) return false;
  resolve(m, map, now, bots, friendSeasons);
  return true;
}

function resolve(m, map, now, bots, friendSeasons) {
  const r = playSeason({ map, state: m.state, seats: m.seats, seed: m.seed, friends: m.friends, turn: m.turn }, Object.values(m.collected).flat(), { bots, friendSeasons });
  const season = `${m.state.season} ${m.state.year}`;
  Object.assign(m, { state: r.state, friends: r.friends, turn: r.turn, collected: {}, votes: [], sentNow: {} });
  m.last = { season, report: r.report, steps: r.steps.map(({ prev, next: { report, ...next } }) => ({ prev, next })), talk: r.talk };
  m.stage++; touch(m, now);
  if (!isOver(m.state) && !alive(m).length) m.state = { ...m.state, phase: 'over', draw: powersOf(m.state) }; // no people left
  wind(m, now);
}

// Called by the alarm. Returns 'resolved', 'reminder', 'forget' or null.
export function tick(m, map, now, bots, friendSeasons) {
  if (m.deadline === null) return now >= m.touched + RULES.forget_after ? 'forget' : null;
  if (now >= m.deadline) {
    m.idle = Object.keys(m.collected).length ? 0 : m.idle + 1;
    m.asleep = m.idle >= RULES.sleep_after;
    resolve(m, map, now, bots, friendSeasons);
    return 'resolved';
  }
  if (!m.reminded && now >= remindAt(m)) { m.reminded = true; return waitingOn(m).length ? 'reminder' : null; }
  return null;
}
const remindAt = m => m.deadline - m.hours * HOUR * RULES.remind_share;
export const nextAlarm = m => (m.deadline === null ? m.touched + RULES.forget_after : m.reminded ? m.deadline : remindAt(m));

// ---- letters ----
export function write(m, from, { to, body }, now) {
  if (to === from || !m.seats[to]) refuse(400, 'Nobody by that name.');
  if (m.seats[to] !== 'human') refuse(400, 'That ministry is a computer. It does not read letters.');
  const words = typeof body === 'string' ? body.trim() : '';
  if (!words) refuse(400, 'The letter is empty.');
  if (words.length > RULES.letter_chars) refuse(400, `Letters stop at ${RULES.letter_chars} characters.`);
  if ((m.sentNow[from] ?? 0) >= RULES.letters_per_stage || m.letters >= RULES.letters_total) refuse(429, 'The post office has asked you to stop. Try again next season.');
  m.letters++; m.sentNow[from] = (m.sentNow[from] ?? 0) + 1;
  const turn = m.turn + 1; m.sent[turn] = (m.sent[turn] ?? 0) + 1;
  touch(m, now);
  return { n: m.letters, from, to, body: words, when: `${m.state.season} ${m.state.year}`, at: now };
}
export const mayRead = (letter, power) => letter.from === power || letter.to === power;
export function markRead(m, power, { from, upto }) {
  if (!m.seats[from] || !Number.isInteger(upto)) refuse(400, 'Nothing to mark.');
  const mine = m.read[power] ??= {};
  if (upto <= (mine[from] ?? 0)) return false;
  mine[from] = Math.min(upto, m.letters); m.rev++;
  return true;
}

// ---- a draw needs every surviving person ----
export function vote(m, power, yes, now) {
  if (isOver(m.state)) refuse(409, 'The war is over.');
  if (!alive(m).includes(power)) refuse(409, 'Your ministry has closed.');
  m.votes = m.votes.filter(p => p !== power).concat(yes ? [power] : []);
  touch(m, now);
  if (!alive(m).every(p => m.votes.includes(p))) return false;
  m.state = { ...m.state, phase: 'over', draw: powersOf(m.state) }; m.stage++; m.last = null; m.collected = {}; m.deadline = null;
  return true;
}

// Everything one power may know. Other people's sealed orders are a yes or a no, nothing more.
export function view(m, power, letters) {
  const own = letters.filter(l => mayRead(l, power)), read = m.read[power] ?? {}, unread = {};
  for (const l of own) if (l.to === power && l.n > (read[l.from] ?? 0)) unread[l.from] = (unread[l.from] ?? 0) + 1;
  return {
    map: m.map, me: power, seats: m.seats, joined: m.joined, state: m.state, stage: m.stage, rev: m.rev, last: m.last,
    hours: m.hours, deadline: m.deadline, asleep: m.asleep, pending: pending(m), sealed: Object.keys(m.collected),
    mine: m.collected[power] ?? null, votes: m.votes, letters: own, unread, ...(isOver(m.state) ? { sent: m.sent } : {}),
  };
}
