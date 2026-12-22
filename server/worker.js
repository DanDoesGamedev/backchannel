// Cloudflare Worker: a thin shell around match.js. One Durable Object per match keeps its state, letters and clock.
//   POST /api/matches                 start a match            -> { id, keys: { power: secret } }
//   GET  /api/matches/:id?rev=N       what this seat may see   (Authorization: Bearer <seat secret>)
//   POST /api/matches/:id/orders | letters | read | draw
import blacksea from '../data/maps/blacksea.json' with { type: 'json' };
import classic from '../data/maps/classic.json' with { type: 'json' };
import bots from '../data/bots.json' with { type: 'json' };
import tunables from '../data/tunables.json' with { type: 'json' };
import { createMatch, join, markRead, nextAlarm, Refused, submit, tick, view, vote, write } from './match.js';
import { announce } from './notify.js';

const MAPS = { blacksea, classic }, FRIENDS = tunables.banter.friend_seasons;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization, content-type', 'access-control-allow-methods': 'GET, POST', 'access-control-max-age': '86400' };
const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...CORS } });
const token = bytes => [...crypto.getRandomValues(new Uint8Array(bytes))].map(b => b.toString(16).padStart(2, '0')).join('');
const hash = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

async function readBody(request) {
  const raw = await request.text();
  if (raw.length > 16000) throw new Refused(413, 'Too long.');
  try { const v = JSON.parse(raw); if (v && typeof v === 'object') return v; } catch { /* falls through */ }
  throw new Refused(400, 'That is not JSON.');
}
const guarded = async f => {
  try { return await f(); } catch (e) {
    if (e instanceof Refused) return reply({ error: e.message }, e.status);
    console.error(e); return reply({ error: 'The ministry has mislaid something. Try again.' }, 500);
  }
};

export default {
  fetch: (request, env) => guarded(async () => {
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const path = new URL(request.url).pathname;
    if (path === '/') return reply({ backchannel: 'open', needs_code: !!env.HOST_CODE });
    if (path === '/api/matches' && request.method === 'POST') {
      const wish = await readBody(request);
      if (env.HOST_CODE && await hash(String(wish.code ?? '')) !== await hash(env.HOST_CODE)) throw new Refused(403, 'Wrong host code.');
      const id = token(8);
      return env.MATCH.get(env.MATCH.idFromName(id)).fetch('https://match/create', { method: 'POST', body: JSON.stringify({ ...wish, id }) });
    }
    const m = path.match(/^\/api\/matches\/([0-9a-f]{16})(\/(?:orders|letters|read|draw))?$/);
    if (!m) throw new Refused(404, 'No such office.');
    const inner = new Request(`https://match${m[2] ?? '/'}${new URL(request.url).search}`, request);
    return env.MATCH.get(env.MATCH.idFromName(m[1])).fetch(inner);
  }),
};

export class Match {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.m = null; this.letters = [];
    ctx.blockConcurrencyWhile(async () => {
      this.m = await ctx.storage.get('match') ?? null;
      if (this.m) this.letters = [...(await ctx.storage.list({ prefix: 'letter:' })).values()];
    });
  }

  async save(letter = null) {
    const puts = { match: this.m };
    if (letter) puts[`letter:${String(letter.n).padStart(6, '0')}`] = letter;
    await this.ctx.storage.put(puts);
    await this.ctx.storage.setAlarm(nextAlarm(this.m));
  }
  tell(kind) { this.ctx.waitUntil(announce(kind, this.m, MAPS[this.m.map], this.env)); }

  fetch(request) {
    return guarded(async () => {
      const url = new URL(request.url), now = Date.now();
      if (url.pathname === '/create') return this.create(await request.json(), now);
      const secret = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '');
      const body = request.method === 'POST' ? await readBody(request) : null, key = await hash(secret);
      // From here to save() nothing waits, so two requests can never interleave half way through a change.
      const m = this.m, power = m?.keys[key];
      if (!power) throw new Refused(404, 'No match answers to that link.');
      const map = MAPS[m.map];
      let resolved = false, letter = null, changed = true;
      if (url.pathname === '/') {
        changed = join(m, power, now);
        if (!changed && Number(url.searchParams.get('rev')) === m.rev) return reply({ rev: m.rev, unchanged: true });
      } else if (!body) throw new Refused(405, 'Wrong counter.');
      else if (url.pathname === '/orders') resolved = submit(m, map, power, body, now, bots, FRIENDS);
      else if (url.pathname === '/letters') this.letters.push(letter = write(m, power, body, now));
      else if (url.pathname === '/read') changed = markRead(m, power, body);
      else if (url.pathname === '/draw') resolved = vote(m, power, body.yes === true, now);
      if (changed) await this.save(letter);
      if (resolved) this.tell('resolved');
      return reply(view(m, power, this.letters));
    });
  }

  async create({ id, map, ...wish }, now) {
    if (this.m) throw new Refused(409, 'That match exists.');
    if (!Object.hasOwn(MAPS, map)) throw new Refused(400, 'No such map.');
    const m = createMatch(MAPS[map], wish, { seed: token(8), now }), keys = {};
    m.id = id; m.keys = {}; // only fingerprints of the seat secrets are stored
    for (const [p, who] of Object.entries(m.seats)) if (who === 'human') { keys[p] = token(16); m.keys[await hash(keys[p])] = p; }
    this.m = m;
    await this.save(); this.tell('created');
    return reply({ id, keys }, 201);
  }

  async alarm() {
    if (!this.m) return;
    const what = tick(this.m, MAPS[this.m.map], Date.now(), bots, FRIENDS);
    if (what === 'forget') { this.m = null; this.letters = []; return this.ctx.storage.deleteAll(); }
    await this.save();
    if (what) this.tell(what);
  }
}
