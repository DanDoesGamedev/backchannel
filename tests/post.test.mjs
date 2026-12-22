// Matches by post: the real Worker code, with a stand-in for Cloudflare's storage, clock and Discord.
import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { Match } from '../server/worker.js';
import { RULES, HOUR, DAY } from '../server/match.js';
import { message } from '../server/notify.js';
import tunables from '../data/tunables.json' with { type: 'json' };

const HOOK = 'https://discord.com/api/webhooks/123/abc-DEF';
function office(env = {}) {
  const rooms = new Map(), sent = [];
  const e = { ...env, DISCORD_FETCH: async (url, o) => { sent.push(JSON.parse(o.body).content); return { ok: true }; } };
  const disk = new Map();
  const open = id => {
    const store = disk.get(id) ?? disk.set(id, new Map()).get(id);
    const ctx = { alarmAt: null, waitUntil() {}, blockConcurrencyWhile: f => { ctx.ready = f(); }, storage: {
      get: async k => structuredClone(store.get(k)), put: async o => { for (const [k, v] of Object.entries(o)) store.set(k, structuredClone(v)); },
      list: async ({ prefix }) => new Map([...store].filter(([k]) => k.startsWith(prefix)).sort()), setAlarm: async t => { ctx.alarmAt = t; }, deleteAll: async () => store.clear() } };
    const room = new Match(ctx, e); rooms.set(id, { room, ctx, store }); return rooms.get(id);
  };
  e.MATCH = { idFromName: n => n, get: id => ({ fetch: async (r, init) => { const x = rooms.get(id) ?? open(id); await x.ctx.ready; return x.room.fetch(r instanceof Request ? r : new Request(r, init)); } }) };
  const call = async (path, { key, body } = {}) => { const r = await worker.fetch(new Request(`https://x${path}`, { method: body ? 'POST' : 'GET', headers: key ? { authorization: `Bearer ${key}` } : {}, body: body && JSON.stringify(body) }), e); return { status: r.status, ...(await r.json()) }; };
  return { call, sent, rooms, restart: id => open(id) };
}
const HUMAN3 = { 'austria-hungary': 'human', russia: 'human', turkey: 'human' };
async function start(o = office(), extra = {}) {
  const { id, keys, status, error } = await o.call('/api/matches', { body: { map: 'blacksea', seats: HUMAN3, hours: 48, webhook: HOOK, ...extra } });
  assert.equal(status, 201, error);
  const as = (p, path = '', body) => o.call(`/api/matches/${id}${path}`, { key: keys[p], body });
  return { o, id, keys, as, everyone: async () => { for (const p of Object.keys(keys)) await as(p); }, late: async t => { const x = o.rooms.get(id); const real = Date.now; Date.now = () => t; try { await x.room.alarm(); } finally { Date.now = real; } return x; } };
}

test('issue #12: two browsers join the same match and see the same board', async () => {
  const g = await start();
  const a = await g.as('russia'), b = await g.as('turkey');
  assert.deepEqual(a.state, b.state); assert.equal(a.me, 'russia'); assert.equal(b.me, 'turkey');
  assert.equal((await g.as('russia', `?rev=${b.rev}`)).unchanged, true);
});

test('a wrong link opens nothing; secrets are not stored', async () => {
  const g = await start();
  assert.equal((await g.o.call(`/api/matches/${g.id}`, { key: 'f'.repeat(32) })).status, 404);
  assert.equal((await g.o.call(`/api/matches/${g.id}`)).status, 404);
  assert.equal((await g.o.call(`/api/matches/${'0'.repeat(16)}`, { key: g.keys.russia })).status, 404);
  const disk = JSON.stringify([...g.o.rooms.get(g.id).store]);
  for (const k of Object.values(g.keys)) assert.ok(!disk.includes(k));
});

test('issue #13: sealed orders stay secret until the season opens', async () => {
  const g = await start(); await g.everyone();
  const v = await g.as('russia', '/orders', { stage: 1, orders: [{ unit: 'mos', type: 'move', to: 'gal' }] });
  assert.equal(v.mine[0].to, 'gal');
  const t = await g.as('turkey');
  assert.deepEqual(t.sealed, ['russia']); assert.equal(t.mine, null);
  assert.ok(!JSON.stringify({ ...t, state: 0 }).includes('"gal"'));
  assert.ok(!('seed' in t) && !('webhook' in t) && !('keys' in t));
  await g.as('turkey', '/orders', { stage: 1, orders: [] });
  const done = await g.as('austria-hungary', '/orders', { stage: 1, orders: [] });
  assert.equal(done.stage, 2); assert.equal(done.state.season, 'autumn');
  assert.ok(done.last.report.moves.some(m => m.from === 'mos' && m.to === 'gal'));
});

test('nobody can order another power\'s units, or order twice for one', async () => {
  const g = await start(); await g.everyone();
  const v = await g.as('russia', '/orders', { stage: 1, orders: [{ unit: 'ank', type: 'move', to: 'arm' }, { unit: 'mos', type: 'move', to: 'gal', power: 'turkey', junk: 1 }, { unit: 'mos', type: 'hold' }, null, { type: 'build', at: 'mos' }] });
  assert.deepEqual(v.mine, [{ unit: 'mos', type: 'move', to: 'gal' }]);
  assert.equal((await g.as('russia', '/orders', { stage: 9, orders: [] })).status, 409);
  assert.equal((await g.as('russia', '/orders', { stage: 1, orders: 'x' })).status, 400);
});

test('issue #13: a season resolves on its own at the deadline, missing orders hold', async () => {
  const g = await start();
  await g.as('russia'); await g.as('turkey');
  assert.equal((await g.as('turkey')).deadline, null, 'no clock until everybody has arrived');
  const v = await g.as('austria-hungary'); assert.ok(v.deadline > Date.now() + 47 * HOUR);
  await g.as('russia', '/orders', { stage: 1, orders: [{ unit: 'mos', type: 'move', to: 'gal' }] });
  const x = g.o.rooms.get(g.id); assert.equal(x.ctx.alarmAt, v.deadline - 12 * HOUR);
  await g.late(x.ctx.alarmAt); assert.equal((await g.as('turkey')).stage, 1); assert.equal(x.ctx.alarmAt, v.deadline);
  await g.late(v.deadline);
  const t = await g.as('turkey');
  assert.equal(t.stage, 2); assert.ok(t.state.units.some(u => u.at === 'gal' && u.power === 'russia')); assert.ok(t.state.units.some(u => u.at === 'ank'));
  assert.equal(t.deadline, v.deadline + 48 * HOUR);
});

test('issue #14: a letter is invisible to third parties, counted once, and cannot be changed', async () => {
  const g = await start(); await g.everyone();
  await g.as('russia', '/letters', { to: 'turkey', body: '  Galicia is yours. I swear.  ' });
  assert.deepEqual((await g.as('turkey')).unread, { russia: 1 });
  assert.equal((await g.as('turkey')).letters[0].body, 'Galicia is yours. I swear.');
  const third = await g.as('austria-hungary');
  assert.deepEqual([third.letters, third.unread], [[], {}]); assert.ok(!JSON.stringify(third).includes('swear'));
  assert.deepEqual((await g.as('turkey', '/read', { from: 'russia', upto: 1 })).unread, {});
  assert.equal((await g.as('russia', '/letters', { to: 'russia', body: 'x' })).status, 400);
  assert.equal((await g.as('russia', '/letters', { to: 'turkey', body: 'x'.repeat(RULES.letter_chars + 1) })).status, 400);
  assert.equal((await g.as('russia', '/letters', { to: 'turkey', body: ' ' })).status, 400);
});

test('everything survives the server going to sleep', async () => {
  const g = await start(); await g.everyone();
  await g.as('russia', '/letters', { to: 'turkey', body: 'Still there?' });
  await g.as('russia', '/orders', { stage: 1, orders: [{ unit: 'mos', type: 'hold' }] });
  const before = await g.as('russia'); g.o.restart(g.id); await g.o.rooms.get(g.id).ctx.ready;
  assert.deepEqual(await g.as('russia'), before);
});

test('issue #15: one Discord message per opened season, with nothing secret in it', async () => {
  const g = await start(); await g.everyone();
  assert.equal(g.o.sent.length, 1);
  await g.as('russia', '/letters', { to: 'turkey', body: 'Tell nobody.' });
  for (const p of Object.keys(g.keys)) await g.as(p, '/orders', { stage: 1, orders: [] });
  assert.equal(g.o.sent.length, 2);
  assert.match(g.o.sent[1], /spring 1901.*Letters sent that season: 1.*Autumn 1901 begins/s); assert.match(g.o.sent[1], /<t:\d+:R>/);
  for (const s of g.o.sent) for (const k of [...Object.values(g.keys), 'Tell nobody', g.id]) assert.ok(!s.includes(k));
  for (const bad of ['http://discord.com/api/webhooks/1/a', 'https://evil.example/api/webhooks/1/a', 'https://discord.com.evil.example/api/webhooks/1/a', 'https://discord.com/api/webhooks/1/a?x=1'])
    assert.equal((await g.o.call('/api/matches', { body: { map: 'blacksea', seats: HUMAN3, hours: 48, webhook: bad } })).status, 400, bad);
});

test('empty seats can be computers; letters to them are refused', async () => {
  const g = await start(office(), { seats: { ...HUMAN3, turkey: 'normal' } });
  assert.deepEqual(Object.keys(g.keys).sort(), ['austria-hungary', 'russia']); await g.everyone();
  assert.equal((await g.as('russia', '/letters', { to: 'turkey', body: 'Hello?' })).status, 400);
  await g.as('russia', '/orders', { stage: 1, orders: [] });
  const v = await g.as('austria-hungary', '/orders', { stage: 1, orders: [] });
  assert.ok(v.last.report.orders.some(o => ['ank', 'sin'].includes(o.unit) && o.type !== 'hold'), 'the computer moved');
});

test('a draw needs every surviving person', async () => {
  const g = await start(); await g.everyone();
  await g.as('russia', '/draw', { yes: true }); await g.as('turkey', '/draw', { yes: true }); await g.as('turkey', '/draw', { yes: false });
  assert.equal((await g.as('austria-hungary', '/draw', { yes: true })).state.draw, undefined);
  const v = await g.as('turkey', '/draw', { yes: true });
  assert.equal(v.state.draw.length, 3); assert.equal(v.deadline, null); assert.match(g.o.sent.at(-1), /over/);
  assert.equal((await g.as('turkey', '/orders', { stage: v.stage, orders: [] })).status, 409);
});

test('an abandoned match stops its clock, wakes on the next order, and is deleted after 60 quiet days', async () => {
  const g = await start(); await g.everyone();
  for (let i = 0; i < RULES.sleep_after; i++) { let x = await g.late(g.o.rooms.get(g.id).ctx.alarmAt); if (x.room.m.reminded) await g.late(x.ctx.alarmAt); }
  let v = await g.as('russia'); assert.equal(v.asleep, true); assert.equal(v.deadline, null);
  if (v.pending.includes('russia')) { v = await g.as('russia', '/orders', { stage: v.stage, orders: [] }); assert.equal(v.asleep, false); assert.ok(v.deadline); }
  const h = await start(), x = await h.late(Date.now() + 61 * DAY);
  assert.equal(x.store.size, 0); assert.equal((await h.as('russia')).status, 404);
});

test('a host code, when set, is needed to start a match', async () => {
  const o = office({ HOST_CODE: 'marmalade' }), body = { map: 'blacksea', seats: HUMAN3, hours: 24 };
  assert.equal((await o.call('/')).needs_code, true);
  assert.equal((await o.call('/api/matches', { body })).status, 403);
  assert.equal((await o.call('/api/matches', { body: { ...body, code: 'marmalade' } })).status, 201);
  assert.equal((await o.call('/api/matches', { body: { ...body, code: 'marmalade', map: '__proto__' } })).status, 400);
  assert.equal((await o.call('/api/matches', { body: { ...body, code: 'marmalade', seats: { russia: 'human' } } })).status, 400);
});

test('a whole short classic match with six computers plays to the end', async () => {
  const powers = ['britain', 'germany', 'france', 'italy', 'austria-hungary', 'russia', 'turkey'];
  const g = await start(office(), { map: 'classic', last_year: 1903, seats: Object.fromEntries(powers.map(p => [p, p === 'france' ? 'human' : 'normal'])) });
  let v = await g.as('france'), n = 0;
  while (!v.state.winner && !v.state.draw && n++ < 20) v = await g.as('france', '/orders', { stage: v.stage, orders: [] });
  assert.ok(v.state.winner || v.state.draw, `still going after ${n}`); assert.ok(v.sent); assert.equal(v.deadline, null);
});

test('page and server offer the same deadlines and computers', () => {
  assert.deepEqual(tunables.online.hours, RULES.hours); assert.deepEqual(tunables.online.levels, RULES.levels);
});
