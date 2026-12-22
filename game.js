// Backchannel: local hotseat build. Orders for each power are entered in turn on one device,
// hidden between turns, then the rules engine (src/engine) resolves the season.
import { advance, buildSites, events, exchanges, newGame, noteFriends } from './src/engine/index.js';
import { OrderEntry, describe } from './src/ui/entry.js';
import { createMapView } from './src/ui/mapview.js';
import { $, h, kidsOf } from './src/ui/dom.js';
import { closeDialogue, dialogue } from './src/ui/dialogue.js';
import { portrait } from './src/ui/portrait.js';
import * as settings from './src/ui/settings.js';
import * as sound from './src/ui/sound.js';

const SAVE = 'backchannel.save.v1';
const MAPS = { test: { file: 'data/maps/test.json', label: 'Test map', blurb: '3 powers, 14 territories, first to 4 centres. A game in minutes.' },
               classic: { file: 'data/maps/classic.json', label: 'Classic Europe', blurb: '7 powers, 75 territories, first to 18 centres. Takes a while.' } };

const json = f => fetch(f).then(r => r.json());
const [lines, powers, cast, tunables, gossip] = await Promise.all(['data/lines.json', 'data/powers.json', 'data/commanders.json', 'data/tunables.json', 'data/territories.json'].map(json));
const power = id => powers.find(p => p.id === id);
const commander = id => cast.find(c => c.power === id); // null = the Permanent Secretary
function bust(id, mood = 'neutral', cls = '') {
  const e = h('div', { class: `bust ${cls}` });
  e.innerHTML = portrait(commander(id), mood, power(id)?.colour); // our own markup, no player text
  return e;
}
const maps = {};
const loadMap = async id => maps[id] ??= await json(MAPS[id].file);

const boardHost = $('#board'), panel = $('#panel'), app = $('#app');
let screenKey = '';
// Same screen redrawn (a tap on the board): keep the scroll position. New screen: start at the top.
const setPanel = (...kids) => {
  const key = save ? `${save.screen}|${save.queue?.[0]}|${save.state.phase}|${save.state.year}${save.state.season}` : 'menu';
  const top = key === screenKey ? panel.scrollTop : 0;
  screenKey = key; panel.replaceChildren(...kidsOf(kids)); panel.scrollTop = top;
};
let save = null, map = null, view = null, entry = null, ui = {}; // ui: transient screen state

// ---------- persistence ----------
const persist = () => localStorage.setItem(SAVE, JSON.stringify(save));
const loadSave = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } };
const clearSave = () => localStorage.removeItem(SAVE);

// ---------- place names ----------
const satire = Object.fromEntries(gossip.map(g => [g.map_name, g.name]));
const proper = id => map.territories[id].name;
const nameOf = id => settings.get('names') === 'satire' ? satire[proper(id)] ?? proper(id) : proper(id);
const withCoast = ref => { const [id, c] = ref.split('/'); return nameOf(id) + (c ? ` (${COASTS[c]})` : ''); };
const COASTS = { nc: 'north coast', sc: 'south coast', ec: 'east coast' };
const unitName = u => `${u.type === 'army' ? 'Army' : 'Fleet'} ${nameOf(u.at)}`;

// ---------- who has to act ----------
function pendingFor(state) {
  if (state.phase === 'orders') return [...new Set(state.units.map(u => u.power))];
  if (state.phase === 'retreats') return [...new Set(state.dislodged.map(d => d.power))];
  if (state.phase === 'builds') return Object.keys(state.adjust);
  return [];
}
const phaseTitle = s => s.winner ? 'Game over' : `${s.season === 'spring' ? 'Spring' : 'Autumn'} ${s.year}: ${{ orders: 'orders', retreats: 'retreats', builds: 'builds and disbands' }[s.phase]}`;

// ---------- boot ----------
async function openMap(id) {
  map = await loadMap(id);
  view?.destroy(); boardHost.replaceChildren();
  view = createMapView(boardHost, map, powers, tapProvince, { nameOf, tunables });
  boardHost.append(
    h('div', { class: 'zoom' }, h('button', { onclick: () => view.zoomIn(), 'aria-label': 'Zoom in' }, '+'),
      h('button', { onclick: () => view.zoomOut(), 'aria-label': 'Zoom out' }, '−'),
      h('button', { onclick: () => view.reset(), 'aria-label': 'Reset view' }, '⤢')));
}

async function begin(id) {
  await openMap(id);
  const state = newGame(map);
  save = { mapId: id, state, queue: pendingFor(state), collected: {}, screen: 'pass', results: null };
  persist(); render();
}

async function resume() {
  save = loadSave();
  if (!save) return menu();
  await openMap(save.mapId);
  render();
}

// ---------- screens ----------
const settingsList = () => h('div', { class: 'settings' }, settings.ROWS.map(r => {
  const b = h('button', { onclick: () => { settings.next(r); b.textContent = settings.text(r); sound.play('tap'); } }, settings.text(r));
  return b;
}));

function menu() {
  closeDialogue(); app.classList.add('menu'); view?.destroy(); view = null; map = null; save = null;
  const old = loadSave();
  setPanel(
    h('h1', {}, 'Backchannel'),
    h('div', { class: 'dateline' }, h('span', {}, 'Late edition'), h('span', {}, 'Spring 1901'), h('span', {}, 'One penny')),
    h('p', { class: 'headline' }, 'Seven powers assure one another of their warmest regards'),
    h('p', { class: 'lede' }, 'Armies seen moving. Ministries describe this as “a coincidence”. All orders to be opened at once.'),
    old && h('button', { class: 'primary', onclick: resume }, `Resume: ${MAPS[old.mapId].label}, ${phaseTitle(old.state)}`),
    h('h2', {}, 'Begin a war'),
    Object.entries(MAPS).map(([id, m]) => h('button', { class: 'choice', onclick: () => { if (!old || confirm('Replace the saved game?')) begin(id); } }, h('b', {}, m.label), h('span', {}, m.blurb))),
    h('details', {}, h('summary', {}, 'How to play'), h('ul', {},
      h('li', {}, 'One device, passed from hand to hand. Each season every power secretly orders each unit to hold, move, support or convoy.'),
      h('li', {}, 'All orders are opened together. A move succeeds only if it is stronger than what it meets. Each support adds 1.'),
      h('li', {}, 'Attacking a supporting unit cuts its support. Equal strength is a bounce: nobody moves.'),
      h('li', {}, 'After autumn, supply centres (brass stars) pass to whoever stands on them. More centres than units earns builds. Fewer forces disbands.'),
      h('li', {}, 'Hold the target number of centres to win.'))),
    h('details', {}, h('summary', {}, 'Settings'), settingsList()),
    h('div', { class: 'foot' }, h('a', { class: 'ddgd-quit', href: '/' }, 'Quit game')));
  boardHost.replaceChildren();
}

function render(fresh = false) {
  closeDialogue();
  app.classList.remove('menu');
  const s = save.state;
  if (save.screen === 'results') return results(fresh);
  if (s.winner) return over();
  const who = save.queue[0];
  if (save.screen === 'pass') return pass(who);
  if (s.phase === 'orders') return ordersScreen(who);
  if (s.phase === 'retreats') return retreatScreen(who);
  return buildScreen(who);
}

const statusBar = () => h('div', { class: 'status' }, h('b', {}, phaseTitle(save.state)), h('span', { class: 'small' }, `First to ${map.win_centres}`));
const centreCounts = () => {
  const n = {}; for (const p of Object.values(save.state.centres)) n[p] = (n[p] ?? 0) + 1;
  return h('div', { class: 'counts' }, ...powers.filter(p => n[p.id] || save.state.units.some(u => u.power === p.id)).map(p =>
    h('span', { class: 'chip' }, h('i', { style: `background:${p.colour}` }), p.name, h('em', {}, n[p.id] ?? 0))));
};

function drawBoard(extra = {}) {
  const s = save.state;
  view.draw({ units: s.units, centres: s.centres, standoffs: s.standoffs, ...extra });
}

// Hand the device over: nothing about the previous power's orders is on screen.
function pass(who) {
  const p = power(who);
  view.reset();
  drawBoard({ units: save.state.units, orders: [], highlights: {} });
  setPanel(statusBar(),
    h('div', { class: 'envelope', style: `--c:${p.colour}` },
      h('p', { class: 'small' }, 'Sealed dispatch. Pass the device to'),
      h('h2', {}, p.name), bust(who), h('p', { class: 'small' }, commander(who).name),
      h('button', { class: 'primary', onclick: () => { save.screen = 'play'; persist(); ui = {}; sound.play('paper'); render(); view.fit(myPlaces(who)); } }, `Break the seal`),
      h('p', { class: 'small' }, `${save.queue.length} of ${pendingFor(save.state).length} still to act this phase.`)),
    centreCounts());
}

const myPlaces = who => [...save.state.units, ...save.state.dislodged].filter(u => u.power === who).map(u => u.at);

const whoBar = (who, note, mood) => h('div', { class: 'who', style: `--c:${power(who).colour}` }, bust(who, mood, 'mini'), h('div', {}, h('b', {}, power(who).name), h('span', {}, note)));

// ---------- orders ----------
function tapProvince(id) {
  if (save?.screen !== 'play' || save.state.phase !== 'orders' || !entry) return;
  const before = entry.toOrders().length; ui.place = id;
  entry.tap(id); sound.play(entry.toOrders().length > before ? 'order' : 'tap');
  ordersScreen(save.queue[0], true);
}

// What the board says about a province: its proper name, what people call it, who holds it.
function placeCard(id) {
  const t = map.territories[id], owner = save.state.centres[id], u = save.state.units.find(x => x.at === id);
  const other = settings.get('names') === 'satire' ? (satire[t.name] ? t.name : null) : satire[t.name];
  return h('p', { class: 'place' }, h('b', {}, nameOf(id)), other && `, ${settings.get('names') === 'satire' ? 'properly' : 'known as'} “${other}”`,
    `. ${t.type === 'sea' ? 'Sea' : t.type === 'coast' ? 'Coast' : 'Inland'}`, t.supply && `, supply centre (${owner ? power(owner).name : 'unclaimed'})`, u && `. ${u.type === 'army' ? 'Army' : 'Fleet'}: ${power(u.power).name}`, '.');
}

function ordersScreen(who, keep = false) {
  const s = save.state;
  if (!keep) entry = new OrderEntry(map, s.units, who);
  const hl = entry.highlights();
  const orders = entry.toOrders();
  drawBoard({ highlights: hl, orders: orders.filter(o => o.type !== 'hold') });
  const mine = entry.mine;
  const sel = entry.selected && entry.unitAt(entry.selected);
  const again = f => () => { f(); sound.play('tap'); ordersScreen(who, true); };
  setPanel(statusBar(),
    whoBar(who, ` · ${mine.length} units`),
    h('p', { class: 'hint' }, entry.hint()),
    ui.place && placeCard(ui.place),
    entry.pendingCoast && h('div', { class: 'row' }, ...entry.pendingCoast.coasts.map(c => h('button', { onclick: again(() => { entry.chooseCoast(c); }) }, COASTS[c][0].toUpperCase() + COASTS[c].slice(1)))),
    sel && !entry.pendingCoast && h('div', { class: 'row' },
      h('button', { onclick: again(() => { entry.hold(); }) }, 'Hold'),
      h('button', { onclick: again(() => { entry.startSupport(); }) }, 'Support'),
      entry.canConvoy() && h('button', { onclick: again(() => { entry.startConvoy(); }) }, 'Convoy'),
      h('button', { onclick: again(() => { entry.clear(); }) }, 'Clear'),
      h('button', { class: 'ghost', onclick: again(() => { entry.cancel(); }) }, 'Cancel')),
    h('ol', { class: 'orders' }, ...mine.map(u => {
      const o = entry.orderFor(u.at);
      return h('li', { class: o ? 'set' : 'unset' },
        h('button', { class: `ord ${entry.selected === u.at ? 'cur' : ''}`, onclick: again(() => { entry.cancel(); entry.tap(u.at); }) }, o ? describe(map, s.units, o, nameOf) : `${unitName(u)}: no order (holds)`),
        o && h('button', { class: 'x', 'aria-label': `Remove order for ${nameOf(u.at)}`, onclick: again(() => { entry.clearOrder(u.at); }) }, '✕'));
    })),
    h('button', { class: 'primary', onclick: () => { if (mayseal(mine.length - orders.length)) submit(who, entry.toOrders()); } }, 'Seal the orders'));
}

const mayseal = missing => {
  const ask = settings.get('confirm');
  if (ask === 'never' || (ask === 'missing' && !missing)) return true;
  return confirm(missing ? `${missing} unit${missing > 1 ? 's have' : ' has'} no order and will hold. Seal anyway?` : 'Seal these orders?');
};

// ---------- retreats ----------
function retreatScreen(who) {
  const s = save.state;
  const mine = s.dislodged.filter(d => d.power === who);
  ui.retreat ??= {};
  drawBoard({ dislodged: mine, highlights: {}, orders: [] });
  setPanel(statusBar(),
    whoBar(who, ' · retreat or disband', 'alarmed'),
    ...mine.map(d => h('div', { class: 'card' }, h('b', {}, unitName(d)), h('span', { class: 'small' }, ` driven out by the attack from ${nameOf(d.by)}`),
      h('div', { class: 'row' },
        ...d.options.map(o => h('button', { class: ui.retreat[d.at] === o ? 'on' : '', onclick: () => { ui.retreat[d.at] = o; retreatScreen(who); } }, `To ${withCoast(o)}`)),
        h('button', { class: ui.retreat[d.at] == null ? 'on' : '', onclick: () => { ui.retreat[d.at] = null; retreatScreen(who); } }, 'Disband')))),
    h('button', { class: 'primary', onclick: () => submit(who, mine.map(d => {
      const ref = ui.retreat[d.at]; if (!ref) return { unit: d.at, type: 'retreat', to: null };
      const [to, toCoast] = ref.split('/'); return { unit: d.at, type: 'retreat', to, ...(toCoast ? { toCoast } : {}) };
    })) }, 'Seal the retreats'));
}

// ---------- builds ----------
function buildScreen(who) {
  const s = save.state, delta = s.adjust[who];
  ui.build ??= { builds: {}, disbands: new Set() };
  const B = ui.build;
  drawBoard({ highlights: { targets: delta > 0 ? buildSites(map, s, who) : [] }, orders: [] });
  const done = () => submit(who, delta > 0
    ? Object.entries(B.builds).filter(([, v]) => v).map(([at, v]) => ({ type: 'build', power: who, at, unitType: v.type, ...(v.coast ? { coast: v.coast } : {}) }))
    : [...B.disbands].map(at => ({ type: 'disband', power: who, at })));
  let body;
  if (delta > 0) {
    const sites = buildSites(map, s, who), n = Object.values(B.builds).filter(Boolean).length;
    body = [h('p', { class: 'hint' }, `You may build ${delta}. ${n} chosen. Leave the rest unbuilt to waive.`),
      !sites.length && h('p', {}, 'No free home centre: nothing can be built.'),
      ...sites.map(at => {
        const t = map.territories[at];
        const opt = (label, v) => h('button', { class: JSON.stringify(B.builds[at]) === JSON.stringify(v) ? 'on' : '', onclick: () => { if (v && !B.builds[at] && n >= delta) return; B.builds[at] = v; buildScreen(who); } }, label);
        return h('div', { class: 'card' }, h('b', {}, nameOf(at)), h('div', { class: 'row' }, opt('Army', { type: 'army' }),
          t.type !== 'land' && (t.split ? Object.keys(t.fleet).map(c => opt(`Fleet, ${COASTS[c]}`, { type: 'fleet', coast: c })) : opt('Fleet', { type: 'fleet' })), opt('None', null)));
      })];
  } else {
    const mine = s.units.filter(u => u.power === who), need = -delta;
    body = [h('p', { class: 'hint' }, `You must disband ${need}. ${B.disbands.size} chosen. Any you skip are removed for you (furthest from home first).`),
      h('div', { class: 'row' }, ...mine.map(u => h('button', { class: B.disbands.has(u.at) ? 'on' : '', onclick: () => { if (B.disbands.has(u.at)) B.disbands.delete(u.at); else if (B.disbands.size < need) B.disbands.add(u.at); buildScreen(who); } }, unitName(u))))];
  }
  setPanel(statusBar(), whoBar(who, delta > 0 ? ' · builds' : ' · disbands', delta > 0 ? 'smug' : 'alarmed'), ...body,
    h('button', { class: 'primary', onclick: done }, delta > 0 ? 'Seal the builds' : 'Seal the disbands'));
}

// ---------- resolution ----------
function submit(who, orders) {
  sound.play('seal');
  save.collected[who] = orders; save.queue.shift(); ui = {}; entry = null;
  if (save.queue.length) { save.screen = 'pass'; persist(); return render(); }
  resolveSeason();
}

function resolveSeason() {
  const prev = save.state, all = Object.values(save.collected).flat();
  const next = advance(map, prev, all);
  save.turn = (save.turn ?? 0) + (prev.phase === 'orders' ? 1 : 0);
  const talk = exchanges(events(prev, next, { friends: save.friends, turn: save.turn, window: tunables.banter.friend_seasons }), lines, { max: tunables.banter.max_exchanges });
  if (next.report && prev.phase === 'orders') save.friends = noteFriends(save.friends, prev, next.report, save.turn);
  const log = [];
  if (prev.phase === 'orders') {
    const r = next.report;
    const unitAt = id => prev.units.find(u => u.at === id);
    for (const m of r.moves) log.push({ ok: m.success, text: `${unitName(unitAt(m.from))} → ${nameOf(m.to)}: ${m.success ? 'arrives' : 'bounced'}` });
    for (const o of r.orders) if (o.type === 'support' && !o.success) log.push({ ok: false, text: `${unitName(unitAt(o.unit))}: support cut` });
    for (const d of r.dislodged) log.push({ ok: false, text: `${power(d.power).name}: ${unitName(d)} driven out by the attack from ${nameOf(d.by)}` });
    for (const d of next.lost ?? []) log.push({ ok: false, text: `${power(d.power).name}: ${unitName(d)} had nowhere to go and is disbanded` });
    if (r.standoffs.length) log.push({ ok: null, text: `Standoff in ${r.standoffs.map(nameOf).join(', ')}` });
    save.results = { report: r, lines: log, was: prev };
  } else if (prev.phase === 'retreats') {
    for (const d of prev.dislodged) {
      const u = next.units.find(x => x.power === d.power && d.options.some(o => o.split('/')[0] === x.at) && !prev.units.some(y => y.at === x.at));
      log.push({ ok: !!u, text: `${power(d.power).name}: ${unitName(d)} ${u ? `falls back to ${nameOf(u.at)}` : 'is disbanded'}` });
    }
    save.results = { lines: log, was: prev };
  } else {
    for (const u of next.units) if (!prev.units.some(x => x.at === u.at)) log.push({ ok: true, text: `${power(u.power).name} raises ${unitName(u)}` });
    for (const u of prev.units) if (!next.units.some(x => x.at === u.at)) log.push({ ok: false, text: `${power(u.power).name} disbands ${unitName(u)}` });
    save.results = { lines: log, was: prev };
  }
  for (const [id, p] of Object.entries(next.centres)) if (prev.centres[id] !== p) log.push({ ok: true, text: `${power(p).name} takes the centre at ${nameOf(id)}` });
  if (next.phase === 'over' || next.winner) log.push({ ok: true, text: `${power(next.winner).name} holds ${map.win_centres} centres and wins.` });
  const { report, lost, ...clean } = next;
  save.state = clean;
  save.collected = {}; save.screen = 'results';
  const r = save.results.report;
  sound.play(next.winner ? 'win' : r?.dislodged.length ? 'cannon' : r?.moves.some(m => !m.success) ? 'bounce' : 'telegraph', .25);
  persist(); render(true);
  if (settings.get('banter') === 'on') gossipRound(talk);
}

// Commanders discuss the season: the speaker on the left, the reply on the right, the province ringed on the map.
const inText = (raw, about, place) => {
  const t = raw.replaceAll('{them}', about ? power(about).in_text : 'somebody').replaceAll('{place}', place ? nameOf(place) : 'there');
  return t.replace(/(^|[.!?] )([a-z])/g, (_, gap, c) => gap + c.toUpperCase());
};
async function gossipRound(talk) {
  if (!talk.length) return;
  const beats = talk.flatMap(x => x.beats.map((b, i) => ({
    bust: () => bust(b.power, b.mood), name: `${commander(b.power).name}, ${power(b.power).name}`, text: inText(b.text, b.about, x.place),
    side: i ? 'right' : 'left', show: () => view?.spotlight(x.place),
  })));
  await dialogue(app, beats, { onStep: () => sound.play('tap') });
  view?.spotlight(null);
}

function results(fresh) {
  const r = save.results, s = save.state;
  view.reset();
  view.draw({ units: s.units, centres: s.centres, standoffs: s.standoffs, report: r.report, dislodged: s.dislodged, highlights: {},
    march: fresh && r.report ? Object.fromEntries(r.report.moves.filter(m => m.success).map(m => [m.to, m.from])) : null });
  setPanel(statusBar(), h('h2', {}, `Dispatches from ${r.was.season} ${r.was.year}`),
    h('ul', { class: 'log' }, ...(r.lines.length ? r.lines : [{ text: 'Nobody moved. Every ministry claims this was the plan.' }]).map(l => h('li', { class: l.ok === true ? 'ok' : l.ok === false ? 'bad' : '' }, l.text))),
    centreCounts(),
    h('button', { class: 'primary', onclick: () => {
      save.results = null;
      if (s.winner) { save.screen = 'over'; persist(); return over(); }
      save.queue = pendingFor(s); save.screen = 'pass'; persist(); render();
    } }, s.winner ? 'See result' : `Next: ${phaseTitle(s)}`));
}

function over() {
  const s = save.state, p = power(s.winner);
  view.draw({ units: s.units, centres: s.centres, highlights: {} });
  setPanel(h('div', { class: 'envelope', style: `--c:${p.colour}` }, h('p', { class: 'small' }, `${s.season === 'spring' ? 'Spring' : 'Autumn'} ${s.year}`), h('h2', {}, `${p.name} wins`), bust(p.id, 'smug'), h('p', { class: 'small' }, commander(p.id).name), centreCounts(),
    h('button', { class: 'primary', onclick: () => { clearSave(); menu(); } }, 'New game')));
}

// ---------- start ----------
sound.configure(tunables.sound);
document.documentElement.style.setProperty('--march', `${tunables.motion.march_ms}ms`);
settings.onChange(v => {
  sound.setLevel({ on: 1, quiet: tunables.sound.quiet, off: 0 }[v.sound]);
  document.documentElement.classList.toggle('large', v.text === 'large');
  view?.rename();
});
if (new URLSearchParams(location.search).has('fresh')) clearSave();
const old = loadSave();
if (old) resume(); else menu();

// a saved game auto-resumes on load, so go to the title screen directly instead of reloading
window.DDGDMenu?.setup({
  playing: () => !app.classList.contains('menu'), toTitle: menu,
  settings: settings.ROWS.map(r => ({ label: () => settings.text(r), click: () => { settings.next(r); if (entry) ordersScreen(save.queue[0], true); else if (view) render(); } })),
});
