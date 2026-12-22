// Matches by post: talks to the server (server/worker.js) and draws the screens that only exist online.
// The game's own order, retreat, build and results screens are reused through `g`, handed over by game.js.
import { $, h } from './dom.js';
import { isOver, pendingFor } from '../season.js';

const SEATS = 'backchannel.seats.v1', HOSTED = 'backchannel.hosted.v1';
const stored = k => { try { return JSON.parse(localStorage.getItem(k)) ?? []; } catch { return []; } };
const keep = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } };
const HASH = /^#seat=([0-9a-f]{16})\.([0-9a-f]{32})$/;

export function postOffice(g) {
  const T = g.tunables.online;
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const url = ((local && new URLSearchParams(location.search).get('server')) || T.url).replace(/\/$/, '');
  const site = local ? location.origin + location.pathname + location.search : T.site;
  const linkFor = (id, secret) => `${site}#seat=${id}.${secret}`;
  const names = ids => ids.map(p => g.power(p).name).join(', ');
  const title = document.title;
  let timer = null, busy = false;

  const here = () => g.save()?.post ?? null;
  const v = () => here().view;

  async function call(path, { secret, body } = {}) {
    let r;
    try {
      r = await fetch(url + path, { method: body ? 'POST' : 'GET', headers: { ...(secret ? { authorization: `Bearer ${secret}` } : {}), ...(body ? { 'content-type': 'application/json' } : {}) }, body: body && JSON.stringify(body) });
    } catch { throw new Error('The post office cannot be reached. Check your connection.'); }
    const out = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(out.error ?? 'The post office is closed. Try again later.');
    return out;
  }
  const mine = (path, body) => call(`/api/matches/${here().id}${path}`, { secret: here().secret, body });
  const complain = e => { const box = $('#panel .trouble') ?? $('#panel').appendChild(h('p', { class: 'trouble', role: 'alert' })); box.textContent = e.message; box.scrollIntoView({ block: 'nearest' }); };
  // Run something that talks to the server; a second tap while it runs does nothing.
  const attempt = f => async () => { if (busy) return; busy = true; try { await f(); } catch (e) { console.error(e); complain(e); } finally { busy = false; } };

  // ---------- opening a seat ----------
  const fromHash = () => { const m = location.hash.match(HASH); return m && { id: m[1], secret: m[2] }; };
  const seatRow = () => stored(SEATS).find(s => s.id === here().id && s.secret === here().secret);
  const remember = patch => keep(SEATS, [{ ...seatRow(), id: here().id, secret: here().secret, ...patch }, ...stored(SEATS).filter(s => !(s.id === here().id && s.secret === here().secret))].slice(0, 20));

  async function open({ id, secret }) {
    if (location.hash !== `#seat=${id}.${secret}`) history.replaceState(null, '', `#seat=${id}.${secret}`);
    let view;
    try { view = await call(`/api/matches/${id}`, { secret }); } catch (e) { g.menu(); return complain(e); }
    await g.openMap(view.map);
    g.setSave({ post: { id, secret, view }, mapId: view.map, seats: view.seats, state: view.state, collected: {}, queue: [view.me], results: null, screen: 'wait' });
    remember({ map: view.map, me: view.me });
    clearInterval(timer); timer = setInterval(poll, T.poll_seconds * 1000);
    news();
  }

  // Decide what to show: unopened dispatches first, then orders to give, then the waiting room.
  function news() {
    const save = g.save(), w = v(), seen = seatRow()?.seen ?? 1;
    save.state = w.state; save.queue = [w.me]; g.resetEntry();
    if (w.last && w.stage > seen) {
      save.results = { report: w.last.report, lines: w.last.steps.flatMap(s => g.dispatches(s.prev, { ...s.next, report: w.last.report })) /* sent once, not per step */, was: w.last.steps[0].prev };
      save.screen = 'results'; remember({ seen: w.stage }); g.render(true); badge();
      return g.banter(w.last.talk);
    }
    remember({ seen: w.stage });
    save.screen = isOver(w.state) ? 'over' : w.pending.includes(w.me) && !w.mine ? 'play' : 'wait';
    const d = here().draft; // orders half written before a look at the letters
    if (save.screen === 'play' && d?.stage === w.stage && w.state.phase === 'orders') { g.edit(d.orders); return badge(); }
    g.render(); badge();
    if (save.screen === 'play') g.focus(w.me);
  }

  async function poll() {
    if (!here() || document.hidden || busy) return;
    const at = here();
    try { const w = await mine(`?rev=${v().rev}`); if (here() === at) take(w); } catch { /* offline for a moment: try again next time */ }
  }
  function take(w) {
    if (w.unchanged) return;
    const save = g.save(), moved = w.stage !== v().stage;
    here().view = w;
    if (moved && save.screen !== 'letters' && save.screen !== 'results') return news(); // never snatch away a letter being written
    if (save.screen === 'wait') g.render();
    if (save.screen === 'letters') { drawThread(); if (!here().thread) letters(); }
    $('#postbar')?.replaceWith(bar()); badge();
  }
  const unread = () => Object.values(v().unread).reduce((a, b) => a + b, 0);
  const badge = () => { const n = here() ? unread() : 0; document.title = n ? `(${n}) ${title}` : title; };
  document.addEventListener('visibilitychange', poll);
  addEventListener('hashchange', () => { const s = fromHash(); if (s && s.secret !== here()?.secret) open(s); });

  function leave() {
    clearInterval(timer); timer = null; document.title = title;
    if (location.hash.startsWith('#seat=')) history.replaceState(null, '', location.pathname + location.search);
  }

  // ---------- the strip above every screen of a match ----------
  const clock = () => {
    const w = v();
    if (isOver(w.state)) return 'Over';
    if (w.asleep) return 'Clock stopped';
    if (!w.deadline) return 'Clock not started';
    const mins = Math.max(0, Math.round((w.deadline - Date.now()) / 60e3)), d = Math.floor(mins / 1440), hrs = Math.floor(mins % 1440 / 60);
    return `${d ? `${d}d ${hrs}h` : hrs ? `${hrs}h ${mins % 60}m` : `${mins}m`} left`;
  };
  function bar() {
    const save = g.save(), n = unread(), on = save.screen === 'letters';
    return h('div', { id: 'postbar', class: 'row postbar' },
      h('button', { class: on ? '' : 'on', onclick: () => { if (on) { here().thread = null; news(); } } }, v().stage > (seatRow()?.seen ?? 1) ? 'Orders are open' : isOver(v().state) ? 'Result' : 'Orders'),
      h('button', { class: on ? 'on' : '', onclick: () => { if (save.screen === 'play') here().draft = { stage: v().stage, orders: g.orders() ?? [] }; here().thread = null; save.screen = 'letters'; letters(); } }, `Letters${n ? ` (${n} new)` : ''}`),
      h('span', { class: 'small', title: v().deadline ? new Date(v().deadline).toLocaleString() : '' }, clock()));
  }

  // ---------- waiting room ----------
  async function seal(orders) { await attempt(async () => { const w = await mine('/orders', { stage: v().stage, orders }); here().view = w; here().draft = null; news(); })(); }
  function wait() {
    const w = v(), away = Object.keys(w.seats).filter(p => w.seats[p] === 'human' && !w.joined.includes(p));
    const on = w.pending.filter(p => !w.sealed.includes(p)), due = w.pending.includes(w.me), agreed = w.votes.includes(w.me);
    const living = pendingFor({ ...w.state, phase: 'orders' }).includes(w.me) || Object.values(w.state.centres).includes(w.me);
    g.drawBoard({ orders: w.state.phase === 'orders' ? (w.mine ?? []).filter(o => o.type !== 'hold') : [], highlights: {} });
    g.setPanel(g.statusBar(), g.whoBar(w.me, w.mine ? ' · sealed' : due ? ' · orders wanted' : living ? ' · nothing to decide' : ' · ministry closed'),
      w.asleep && h('p', { class: 'hint' }, 'Nobody sealed anything for three deadlines, so the clock has stopped. It starts again when somebody does.'),
      h('p', {}, on.length ? `Waiting on: ${names(on)}.` : 'Everything is in. Opening the envelopes.'),
      away.length > 0 && h('p', { class: 'hint' }, `Not yet arrived: ${names(away)}. The clock starts when they open their links.`),
      h('p', { class: 'small' }, 'You can close this page. Your private link brings you back.'),
      due && h('button', { class: w.mine ? '' : 'primary', onclick: () => { g.save().screen = 'play'; g.edit(w.mine ?? []); } }, w.mine ? 'Change my orders' : 'Write my orders'),
      h('div', { class: 'row' }, copyButton('Copy my private link', linkFor(here().id, here().secret)),
        living && h('button', { class: agreed ? 'on' : '', onclick: attempt(async () => { here().view = await mine('/draw', { yes: !agreed }); news(); }) }, agreed ? 'Draw offered: withdraw' : 'Offer a draw')),
      w.votes.length > 0 && h('p', { class: 'small' }, `Willing to call it a draw: ${names(w.votes)}. It takes every surviving person.`),
      g.centreCounts());
  }

  // ---------- letters ----------
  function letters() {
    const w = v(), who = here().thread;
    g.drawBoard({ orders: [], highlights: {} });
    if (!who) {
      return g.setPanel(g.statusBar(), h('h2', {}, 'Correspondence'),
        Object.keys(w.seats).filter(p => p !== w.me).map(p => {
          const last = w.letters.findLast(l => l.from === p || l.to === p), n = w.unread[p], person = w.seats[p] === 'human';
          return h('button', { class: `choice seat-letter ${n ? 'new' : ''}`, style: `--c:${g.power(p).colour}`, disabled: !person, onclick: () => { here().thread = p; letters(); } }, g.bust(p, 'neutral', 'mini'),
            h('span', {}, h('b', {}, g.power(p).name, n ? ` (${n} new)` : ''), h('span', { class: 'snip' }, !person ? 'A computer. It does not read letters.' : last ? `${last.from === w.me ? 'You: ' : ''}${last.body.slice(0, 70)}` : 'Nothing yet. Suspicious.')));
        }),
        h('p', { class: 'small' }, 'Letters are private to the two of you, and cannot be recalled.'));
    }
    const box = h('textarea', { rows: 3, maxlength: 2000, 'aria-label': `Letter to ${g.power(who).name}`, placeholder: 'My dear colleague,', oninput: () => { (here().drafts ??= {})[who] = box.value; } });
    box.value = here().drafts?.[who] ?? '';
    g.setPanel(g.statusBar(), g.whoBar(who, ` · ${g.commander(who).name}`),
      h('div', { class: 'thread', id: 'thread' }), box,
      h('div', { class: 'row' },
        h('button', { class: 'primary', onclick: attempt(async () => { if (!box.value.trim()) return; here().view = await mine('/letters', { to: who, body: box.value }); box.value = ''; here().drafts[who] = ''; g.sound.play('paper'); drawThread(); }) }, 'Send it'),
        h('button', { class: 'ghost', onclick: () => { here().thread = null; letters(); } }, 'All letters')));
    drawThread();
  }
  function drawThread() {
    const who = here()?.thread, host = $('#thread'); if (!who || !host) return;
    const w = v(), list = w.letters.filter(l => l.from === who || l.to === who);
    let when = null;
    host.replaceChildren(...(list.length ? list : [null]).flatMap(l => {
      if (!l) return [h('p', { class: 'small' }, 'No letters yet.')];
      const head = l.when !== when ? [h('p', { class: 'when' }, l.when)] : []; when = l.when;
      return [...head, h('p', { class: `letter ${l.from === w.me ? 'mine' : ''}` }, l.body)];
    }));
    host.scrollTop = host.scrollHeight;
    if (w.unread[who]) mine('/read', { from: who, upto: list.at(-1).n }).then(x => { if (here()) { here().view = x; $('#postbar')?.replaceWith(bar()); badge(); } }, () => {});
  }

  // ---------- hosting ----------
  const copyButton = (label, text) => { const b = h('button', { onclick: async () => { try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { prompt('Copy this link:', text); } setTimeout(() => { b.textContent = label; }, 1500); } }, label); return b; };

  async function host(mapId = 'blacksea') {
    const m = await g.loadMap(mapId), ids = g.mapPowers(m), seats = Object.fromEntries(ids.map(p => [p, 'human']));
    const form = { hours: T.default_hours, short: true, webhook: '', code: '' };
    let needsCode = false; call('/').then(r => { needsCode = r.needs_code; if (needsCode) draw(); }, complain);
    const choices = [['human', 'A person'], ...T.levels.map(l => [l, `Computer: ${g.bots[l].label.toLowerCase()}`])];
    const field = (label, name, note, attrs = {}) => h('label', { class: 'field' }, h('b', {}, label), h('span', { class: 'small' }, note), h('input', { value: form[name], autocomplete: 'off', oninput: e => { form[name] = e.target.value.trim(); }, ...attrs }));
    const draw = () => g.setPanel(h('div', { class: 'setup' },
      h('h2', {}, 'A war by post'),
      h('p', { class: 'small' }, 'Everybody plays on their own device, writes private letters, and seals orders before the deadline.'),
      h('div', { class: 'row' }, g.mapChoices().map(([id, label]) => h('button', { class: id === mapId ? 'on' : '', onclick: () => host(id) }, label))),
      h('h2', {}, 'Who speaks for whom?'),
      ids.map(p => g.seatRow(p, m, seats[p], choices, x => { seats[p] = x; draw(); })),
      h('h2', {}, 'How long for each season?'),
      h('div', { class: 'row' }, T.hours.map(n => h('button', { class: n === form.hours ? 'on' : '', onclick: () => { form.hours = n; draw(); } }, n < 24 ? `${n} hour${n > 1 ? 's' : ''}` : `${n / 24} day${n > 24 ? 's' : ''}`))),
      h('h2', {}, 'How long altogether?'),
      h('div', { class: 'row' }, [[true, `Until ${g.tunables.game.short_last_year}: most centres wins`], [false, 'To the bitter end']].map(([x, l]) => h('button', { class: form.short === x ? 'on' : '', onclick: () => { form.short = x; draw(); } }, l))),
      field('Discord webhook (optional)', 'webhook', 'Posts to your channel when a season opens or a deadline is close.', { type: 'url', placeholder: 'https://discord.com/api/webhooks/…' }),
      needsCode && field('Host code', 'code', 'Ask whoever runs this server.', { type: 'password' }),
      h('button', { class: 'primary', disabled: !ids.some(p => seats[p] === 'human'), onclick: attempt(async () => {
        const { id, keys } = await call('/api/matches', { body: { map: mapId, seats, hours: form.hours, last_year: form.short ? g.tunables.game.short_last_year : null, webhook: form.webhook, code: form.code } });
        const row = { id, map: mapId, keys, at: Date.now() };
        keep(HOSTED, [row, ...stored(HOSTED)].slice(0, 10)); invitations(row);
      }) }, 'Declare war'),
      h('button', { class: 'ghost', onclick: g.menu }, 'Back')));
    draw(); scrollTo(0, 0);
  }

  function invitations({ id, map, keys }) {
    g.setPanel(h('div', { class: 'setup' }, h('h2', {}, 'Send the invitations'),
      h('p', {}, 'Each link is one seat. ', h('b', {}, 'Whoever has the link plays that power and reads its letters'), ', so send each one privately and open only your own.'),
      Object.entries(keys).map(([p, secret]) => {
        const link = linkFor(id, secret), note = `You are ${g.power(p).in_text} in Backchannel (${g.mapLabel(map)}). This link is yours alone: ${link}`;
        return h('div', { class: 'seat invite', style: `--c:${g.power(p).colour}` }, g.bust(p, 'neutral', 'mini'), h('b', {}, g.power(p).name),
          h('div', { class: 'row' }, copyButton('Copy link', link), h('a', { class: 'button', href: `https://wa.me/?text=${encodeURIComponent(note)}`, target: '_blank', rel: 'noopener noreferrer' }, 'WhatsApp'), h('button', { onclick: () => open({ id, secret }) }, 'This is me')));
      }),
      h('p', { class: 'small' }, 'These stay under “Matches I started” on this device. The clock starts when everybody has opened their link.'),
      h('button', { class: 'ghost', onclick: g.menu }, 'Back')));
    scrollTo(0, 0);
  }

  // The title page's section. Nothing at all until a server is configured.
  function menuBits() {
    if (!url) return null;
    return [h('h2', {}, 'By post'),
      stored(SEATS).filter(s => s.me).map(s => h('button', { class: 'choice', onclick: () => open(s) }, h('b', {}, g.power(s.me).name), h('span', {}, `${g.mapLabel(s.map)}. Return to your desk.`))),
      h('button', { class: 'choice', onclick: () => host() }, h('b', {}, 'Start a match by post'), h('span', {}, 'Everybody on their own device, with private letters and a deadline. Days, not minutes.')),
      stored(HOSTED).length > 0 && h('details', {}, h('summary', {}, 'Matches I started'), stored(HOSTED).map(r => h('button', { class: 'choice', onclick: () => invitations(r) }, h('b', {}, g.mapLabel(r.map)), h('span', {}, `Started ${new Date(r.at).toLocaleDateString()}. See the links again.`))))];
  }

  return { on: !!url, fromHash, open, leave, bar, wait, letters, seal, news, menuBits };
}
