// Backchannel: the page. Orders are entered here, then src/season.js resolves the season: on this device
// for local games, on the server for matches by post (src/ui/post.js).
import { buildSites, exchanges, newGame, powersOf } from './src/engine/index.js';
import { isOver, pendingFor, playSeason } from './src/season.js';
import { LEVELS } from './src/bots/bot.js';
import { OrderEntry, describe } from './src/ui/entry.js';
import { createMapView } from './src/ui/mapview.js';
import { $, h, kidsOf } from './src/ui/dom.js';
import { closeDialogue, dialogue } from './src/ui/dialogue.js';
import { portrait } from './src/ui/portrait.js';
import { firstUnmet, lessonState } from './src/ui/lessons.js';
import { postOffice } from './src/ui/post.js';
import * as settings from './src/ui/settings.js';
import * as sound from './src/ui/sound.js';

const SAVE = 'backchannel.save.v1';
const MAPS = {
  blacksea: { file: 'data/maps/blacksea.json', label: 'The Black Sea Question', blurb: '3 powers, 15 provinces, first to 5 centres. Over before the tea is cold.' },
  classic: { file: 'data/maps/classic.json', label: 'Classic Europe', blurb: '7 powers, 75 provinces, first to 18 centres. Bring a cushion.' },
  test: { file: 'data/maps/test.json', label: 'The training map', hidden: true }, // the tutorial, and saves from 1.0
};

const json = f => fetch(f).then(r => r.json());
const [course, bots, lines, powers, cast, tunables, gossip] = await Promise.all(['data/tutorial.json', 'data/bots.json', 'data/lines.json', 'data/powers.json', 'data/commanders.json', 'data/tunables.json', 'data/territories.json'].map(json));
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
  const key = save ? `${save.screen}|${save.post?.thread}|${save.queue?.[0]}|${save.state.phase}|${save.state.year}${save.state.season}` : 'menu';
  const top = key === screenKey ? panel.scrollTop : 0;
  screenKey = key; panel.replaceChildren(...kidsOf(kids)); panel.scrollTop = top;
};
let save = null, map = null, view = null, entry = null, ui = {}; // ui: transient screen state

// ---------- persistence ----------
const persist = () => save.lesson != null || save.post || localStorage.setItem(SAVE, JSON.stringify(save));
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
const isHuman = p => (save.seats?.[p] ?? 'human') === 'human';
const humansPending = state => pendingFor(state).filter(isHuman);
const humans = () => mapPowers(map).filter(isHuman);
const mapPowers = m => powers.map(p => p.id).filter(id => m.start.units.some(u => u.power === id) || Object.values(m.territories).some(t => t.home === id));
const solo = () => humans().length === 1;
const phaseTitle = s => isOver(s) ? 'Game over' : `${s.season === 'spring' ? 'Spring' : 'Autumn'} ${s.year}: ${{ orders: 'orders', retreats: 'retreats', builds: 'builds and disbands' }[s.phase]}`;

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

async function begin(id, seats, lastYear) {
  await openMap(id);
  const state = { ...newGame(map), ...(lastYear ? { last_year: lastYear } : {}) };
  save = { mapId: id, seats, seed: Math.floor(Math.random() * 1e9), state, collected: {}, results: null };
  nextTurn();
}

// Queue up the people who must act now, and skip the handover when only one person is playing.
function nextTurn() {
  save.queue = humansPending(save.state); save.results = null;
  if (!save.queue.length) return resolveSeason();
  save.screen = solo() ? 'play' : 'pass'; ui = {}; entry = null;
  persist(); render();
  if (save.screen === 'play') view.fit(myPlaces(save.queue[0]));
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
  post.leave(); closeDialogue(); app.classList.add('menu'); view?.destroy(); view = null; map = null; save = null;
  const old = loadSave();
  setPanel(
    h('h1', {}, 'Backchannel'),
    h('div', { class: 'dateline' }, h('span', {}, 'Late edition'), h('span', {}, 'Spring 1901'), h('span', {}, 'One penny')),
    h('p', { class: 'headline' }, 'Seven powers assure one another of their warmest regards'),
    h('p', { class: 'lede' }, 'Armies seen moving. Ministries describe this as “a coincidence”. All orders to be opened at once.'),
    old && h('button', { class: 'primary', onclick: resume }, `Resume: ${MAPS[old.mapId].label}, ${phaseTitle(old.state)}`),
    h('button', { class: old || taught() ? 'choice' : 'primary', onclick: () => lesson(0) }, old || taught() ? [h('b', {}, 'See the Permanent Secretary'), h('span', {}, 'The rules again, in seven short lessons.')] : 'New here? See the Permanent Secretary'),
    h('h2', {}, 'Begin a war'),
    Object.entries(MAPS).filter(([, m]) => !m.hidden).map(([id, m]) => h('button', { class: 'choice', onclick: () => setup(id) }, h('b', {}, m.label), h('span', {}, m.blurb))),
    post.menuBits(),
    h('details', {}, h('summary', {}, 'How to play'), h('ul', {},
      h('li', {}, 'Play alone against computer ministries, or pass one device from hand to hand. Each season every power secretly orders each unit to hold, move, support or convoy.'),
      h('li', {}, 'All orders are opened together. A move succeeds only if it is stronger than what it meets. Each support adds 1.'),
      h('li', {}, 'Attacking a supporting unit cuts its support. Equal strength is a bounce: nobody moves.'),
      h('li', {}, 'After autumn, supply centres (brass stars) pass to whoever stands on them. More centres than units earns builds. Fewer forces disbands.'),
      h('li', {}, 'Hold the target number of centres to win.'))),
    h('details', {}, h('summary', {}, 'Settings'), settingsList()),
    h('div', { class: 'foot' }, h('a', { class: 'ddgd-quit', href: '/' }, 'Quit game')));
  boardHost.replaceChildren();
}

// ---------- tutorial ----------
const TAUGHT = 'backchannel.tutorial.v1';
const taught = () => !!localStorage.getItem(TAUGHT);

async function lesson(i) {
  const L = course.lessons[i];
  if (!L) { localStorage.setItem(TAUGHT, 'done'); return graduate(); }
  if (map?.id !== course.map || !view) await openMap(course.map);
  save = { lesson: i, state: lessonState(map, course, L), queue: [course.power], collected: {}, results: null, screen: 'play' };
  ui = {}; entry = null; render(); view.fit([...myPlaces(course.power), ...L.tasks.flatMap(t => t.order.to ?? [])]);
}

// The Permanent Secretary's card at the top of the panel.
function counsel(text, mood = 'neutral') {
  const L = course.lessons[save.lesson];
  return h('div', { class: 'counsel' }, bust(null, mood, 'mini'), h('div', {},
    h('p', { class: 'small' }, `Lesson ${save.lesson + 1} of ${course.lessons.length}: ${L.title}`), text.map(t => h('p', {}, t))));
}
const skipLesson = () => h('button', { class: 'ghost', onclick: () => lesson(save.lesson + 1) }, 'Skip this lesson');
function advice(orders) {
  if (save.lesson == null) return null;
  const L = course.lessons[save.lesson], t = firstUnmet(L, orders);
  const begun = orders.length || entry?.selected;
  return counsel([!begun && L.intro, t ? t.text : 'Quite so. Now press the seal.'].filter(Boolean), t ? 'neutral' : 'smug');
}
// True when the lesson's orders are not all there yet; the Secretary then says so.
function corrected(orders) {
  if (save.lesson == null || !firstUnmet(course.lessons[save.lesson], orders)) return false;
  const c = $('.counsel'); if (!c) return true;
  c.replaceWith(counsel([course.lessons[save.lesson].nudge ?? 'Not quite what I had in mind, Minister.', firstUnmet(course.lessons[save.lesson], orders).text], 'alarmed'));
  panel.scrollTop = 0; sound.play('bounce');
  return true;
}
function lessonResults() {
  const s = save.state, r = save.results, last = save.lesson === course.lessons.length - 1;
  drawResults(false, true);
  setPanel(statusBar(), counsel([course.lessons[save.lesson].after], 'smug'),
    h('ul', { class: 'log' }, r.lines.map(l => h('li', { class: l.ok === true ? 'ok' : l.ok === false ? 'bad' : '' }, l.text))),
    h('button', { class: 'primary', onclick: () => lesson(save.lesson + 1) }, last ? 'Finish' : `Next: ${course.lessons[save.lesson + 1].title.toLowerCase()}`),
    h('button', { class: 'ghost', onclick: () => lesson(save.lesson) }, 'Do that again'));
}
function graduate() {
  menu();
  dialogue(app, [{ bust: () => bust(null, 'smug'), name: 'The Permanent Secretary', text: course.farewell, side: 'left' }], { lastLabel: 'Very good' }).then(() => { if (app.classList.contains('menu') && !save) setup('blacksea'); });
}

const seatRow = (p, m, value, choices, onpick) => h('div', { class: 'seat', style: `--c:${power(p).colour}` }, bust(p, 'neutral', 'mini'),
  h('label', { for: `seat-${p}` }, h('b', {}, power(p).name), m.seats?.[p] && h('span', { class: 'small' }, m.seats[p])),
  h('select', { id: `seat-${p}`, onchange: e => onpick(e.target.value) }, choices.map(([v, l]) => h('option', { value: v, selected: value === v }, l))));

// Who sits where, and for how long.
async function setup(id) {
  const m = await loadMap(id), ids = mapPowers(m), saved = loadSave();
  const seats = Object.fromEntries(ids.map((p, i) => [p, i ? 'normal' : 'human']));
  let short = true;
  const choices = [['human', 'A person'], ...LEVELS.map(l => [l, `Computer: ${bots[l].label.toLowerCase()}`])];
  const draw = () => {
    const people = ids.filter(p => seats[p] === 'human').length;
    setPanel(h('div', { class: 'setup' },
      h('div', { class: 'status' }, h('b', {}, MAPS[id].label), h('span', { class: 'small' }, `First to ${m.win_centres}`)),
      h('h2', {}, 'Who speaks for whom?'),
      h('div', { class: 'row' },
        h('button', { class: people === 1 ? 'on' : '', onclick: () => { const me = ids.find(p => seats[p] === 'human') ?? ids[0]; ids.forEach(p => { if (p !== me && seats[p] === 'human') seats[p] = 'normal'; }); seats[me] = 'human'; draw(); } }, 'Just me'),
        h('button', { class: people === ids.length ? 'on' : '', onclick: () => { ids.forEach(p => { seats[p] = 'human'; }); draw(); } }, 'All people, one device')),
      ids.map(p => seatRow(p, m, seats[p], choices, v => {
        const was = ids.find(q => q !== p && seats[q] === 'human'), alone = people === 1;
        seats[p] = v;
        if (alone && v === 'human') seats[was] = 'normal'; // playing alone: taking a chair leaves the old one
        draw();
      })),
      people === 1 && h('p', { class: 'small' }, 'Playing alone: choose “A person” on another power to switch to it.'),
      h('h2', {}, 'How long?'),
      h('div', { class: 'row' },
        h('button', { class: short ? 'on' : '', onclick: () => { short = true; draw(); } }, `Until ${tunables.game.short_last_year}: most centres wins`),
        h('button', { class: short ? '' : 'on', onclick: () => { short = false; draw(); } }, 'To the bitter end')),
      h('button', { class: 'primary', disabled: !people, onclick: () => { if (!saved || confirm('Replace the saved game?')) begin(id, seats, short ? tunables.game.short_last_year : null); } }, people ? 'Declare war' : 'Someone has to play'),
      h('button', { class: 'ghost', onclick: menu }, 'Back')));
  };
  draw(); scrollTo(0, 0);
}

function render(fresh = false) {
  closeDialogue();
  app.classList.remove('menu');
  const s = save.state;
  if (save.screen === 'results') return results(fresh);
  if (save.screen === 'letters') return post.letters();
  if (isOver(s)) return over();
  if (save.screen === 'wait') return post.wait();
  const who = save.queue[0];
  if (save.screen === 'pass') return pass(who);
  if (s.phase === 'orders') return ordersScreen(who);
  if (s.phase === 'retreats') return retreatScreen(who);
  return buildScreen(who);
}

const statusBar = () => save.post ? [statusLine(), post.bar()] : statusLine();
const statusLine = () => save.lesson != null ? h('div', { class: 'status' }, h('b', {}, 'Instruction'), h('button', { class: 'ghost', onclick: menu }, 'Leave')) : h('div', { class: 'status' }, h('b', {}, phaseTitle(save.state)), h('span', { class: 'small' }, `First to ${map.win_centres}${save.state.last_year ? `, or ${save.state.last_year}` : ''}`));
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
      h('p', { class: 'small' }, `${save.queue.length} of ${humansPending(save.state).length} still to act this phase.`)),
    centreCounts(),
    h('button', { class: 'ghost', onclick: agreeDraw }, 'Everyone agrees a draw'));
}

function agreeDraw() {
  if (!confirm('End the war as a draw between everyone still standing?')) return;
  save.state = { ...save.state, phase: 'over', draw: powersOf(save.state) }; persist(); render();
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
  const cue = save.lesson != null && !hl.selected && firstUnmet(course.lessons[save.lesson], orders);
  if (cue) hl.units = [cue.order.unit];
  drawBoard({ highlights: hl, orders: orders.filter(o => o.type !== 'hold') });
  const mine = entry.mine;
  const sel = entry.selected && entry.unitAt(entry.selected);
  const again = f => () => { f(); sound.play('tap'); ordersScreen(who, true); };
  setPanel(statusBar(),
    advice(orders) ?? whoBar(who, ` · ${mine.length} units`),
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
    h('button', { class: 'primary', onclick: () => { if (corrected(orders)) return; if (save.lesson != null || mayseal(mine.length - orders.length)) submit(who, entry.toOrders()); } }, 'Seal the orders'),
    save.lesson != null && skipLesson());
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
    advice([]) ?? whoBar(who, ' · retreat or disband', 'alarmed'),
    ...mine.map(d => h('div', { class: 'card' }, h('b', {}, unitName(d)), h('span', { class: 'small' }, ` driven out by the attack from ${nameOf(d.by)}`),
      h('div', { class: 'row' },
        ...d.options.map(o => h('button', { class: ui.retreat[d.at] === o ? 'on' : '', onclick: () => { ui.retreat[d.at] = o; retreatScreen(who); } }, `To ${withCoast(o)}`)),
        h('button', { class: ui.retreat[d.at] == null ? 'on' : '', onclick: () => { ui.retreat[d.at] = null; retreatScreen(who); } }, 'Disband')))),
    h('button', { class: 'primary', onclick: () => send(who, mine.map(d => {
      const ref = ui.retreat[d.at]; if (!ref) return { unit: d.at, type: 'retreat', to: null };
      const [to, toCoast] = ref.split('/'); return { unit: d.at, type: 'retreat', to, ...(toCoast ? { toCoast } : {}) };
    })) }, 'Seal the retreats'),
    save.lesson != null && skipLesson());
}

// ---------- builds ----------
function buildScreen(who) {
  const s = save.state, delta = s.adjust[who];
  ui.build ??= { builds: {}, disbands: new Set() };
  const B = ui.build;
  drawBoard({ highlights: { targets: delta > 0 ? buildSites(map, s, who) : [] }, orders: [] });
  const done = () => send(who, delta > 0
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
  setPanel(statusBar(), advice([]) ?? whoBar(who, delta > 0 ? ' · builds' : ' · disbands', delta > 0 ? 'smug' : 'alarmed'), ...body,
    h('button', { class: 'primary', onclick: done }, delta > 0 ? 'Seal the builds' : 'Seal the disbands'),
    save.lesson != null && skipLesson());
}

// ---------- resolution ----------
const send = (who, orders) => corrected(orders) || submit(who, orders);
function submit(who, orders) {
  sound.play('seal');
  if (save.post) return post.seal(orders);
  save.collected[who] = orders; save.queue.shift(); ui = {}; entry = null;
  if (save.queue.length) { save.screen = 'pass'; persist(); return render(); }
  resolveSeason();
}

// Open every order at once.
function resolveSeason() {
  const first = save.state, others = save.lesson != null ? course.lessons[save.lesson].others ?? [] : null;
  const r = playSeason({ map, ...save }, Object.values(save.collected).flat(), { bots, friendSeasons: tunables.banter.friend_seasons, others });
  Object.assign(save, { state: r.state, friends: r.friends, turn: r.turn, collected: {}, screen: 'results',
    results: { report: r.report, lines: r.steps.flatMap(x => dispatches(x.prev, x.next)), was: first } });
  persist(); render(true);
  if (save.lesson == null) banter(r.talk);
}
const banter = talk => { if (settings.get('banter') === 'on') gossipRound(exchanges(talk, lines, { max: tunables.banter.max_exchanges })); };

// One line per thing that happened.
function dispatches(prev, next) {
  const log = [], say = (ok, text) => log.push({ ok, text }), unitAt = id => prev.units.find(u => u.at === id);
  if (prev.phase === 'orders') {
    const r = next.report;
    for (const m of r.moves) say(m.success, `${unitName(unitAt(m.from))} → ${nameOf(m.to)}: ${m.success ? 'arrives' : 'bounced'}`);
    for (const o of r.orders) if (o.type === 'support' && !o.success) say(false, `${unitName(unitAt(o.unit))}: support cut`);
    for (const d of r.dislodged) say(false, `${power(d.power).name}: ${unitName(d)} driven out by the attack from ${nameOf(d.by)}`);
    for (const d of next.lost ?? []) say(false, `${power(d.power).name}: ${unitName(d)} had nowhere to go and is disbanded`);
    if (r.standoffs.length) say(null, `Standoff in ${r.standoffs.map(nameOf).join(', ')}`);
  } else if (prev.phase === 'retreats') {
    for (const d of prev.dislodged) {
      const u = next.units.find(x => x.power === d.power && d.options.some(o => o.split('/')[0] === x.at) && !unitAt(x.at));
      say(!!u, `${power(d.power).name}: ${unitName(d)} ${u ? `falls back to ${nameOf(u.at)}` : 'is disbanded'}`);
    }
  } else {
    for (const u of next.units) if (!unitAt(u.at)) say(true, `${power(u.power).name} raises ${unitName(u)}`);
    for (const u of prev.units) if (!next.units.some(x => x.at === u.at)) say(false, `${power(u.power).name} disbands ${unitName(u)}`);
  }
  for (const [id, p] of Object.entries(next.centres)) if (prev.centres[id] !== p) say(true, `${power(p).name} takes the centre at ${nameOf(id)}`);
  if (next.winner) say(true, `${power(next.winner).name} wins the war.`);
  if (next.draw) say(null, 'The war ends level.');
  return log;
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

function drawResults(fresh, stay = false) {
  const r = save.results, s = save.state;
  if (!stay) view.reset();
  view.draw({ units: s.units, centres: s.centres, standoffs: s.standoffs, report: r.report, dislodged: s.dislodged, highlights: {},
    march: fresh && r.report ? Object.fromEntries(r.report.moves.filter(m => m.success).map(m => [m.to, m.from])) : null });
}

function results(fresh) {
  const r = save.results, s = save.state;
  if (fresh) sound.play(s.winner ? 'win' : r.report?.dislodged.length ? 'cannon' : r.report?.moves.some(m => !m.success) ? 'bounce' : 'telegraph', .25);
  if (save.lesson != null) return lessonResults();
  drawResults(fresh);
  setPanel(statusBar(), h('h2', {}, `Dispatches from ${r.was.season} ${r.was.year}`),
    h('ul', { class: 'log' }, ...(r.lines.length ? r.lines : [{ text: 'Nobody moved. Every ministry claims this was the plan.' }]).map(l => h('li', { class: l.ok === true ? 'ok' : l.ok === false ? 'bad' : '' }, l.text))),
    centreCounts(),
    !isOver(s) && !humansPending(s).length && s.phase === 'orders' && h('p', { class: 'hint' }, 'Your ministry has closed. You may watch the others from the gallery.'),
    h('button', { class: 'primary', onclick: () => { if (save.post) return post.news(); if (!isOver(s)) return nextTurn(); save.screen = 'over'; persist(); over(); } }, isOver(s) ? 'See result' : `Next: ${phaseTitle(s)}`));
}

function over() {
  closeDialogue();
  const s = save.state, p = s.winner && power(s.winner), sat = s.draw?.map(power);
  view.draw({ units: s.units, centres: s.centres, highlights: {} });
  const outright = p && Object.values(s.centres).filter(x => x === p.id).length >= map.win_centres;
  setPanel(save.post && post.bar(), h('div', { class: 'envelope', style: `--c:${(p ?? sat[0]).colour}` },
    h('p', { class: 'small' }, `${s.season === 'spring' ? 'Spring' : 'Autumn'} ${s.year}`),
    h('h2', {}, p ? `${p.name} wins` : 'A draw'),
    p ? [bust(p.id, 'smug'), h('p', { class: 'small' }, commander(p.id).name), h('p', {}, outright ? 'Europe has been informed.' : 'Most centres when the money ran out.')]
      : [h('div', { class: 'row busts' }, sat.map(x => bust(x.id, 'neutral', 'mini'))), h('p', {}, `Shared by ${sat.map(x => x.name).join(', ')}.`)],
    centreCounts(),
    h('button', { class: 'primary', onclick: () => { if (!save.post) clearSave(); menu(); } }, save.post ? 'To the title page' : 'New game')));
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
const post = postOffice({
  tunables, bots, power, commander, bust, sound, setPanel, menu, openMap, loadMap, mapPowers, seatRow, statusBar, whoBar, centreCounts, drawBoard, render, dispatches, banter,
  save: () => save, setSave: v => { save = v; }, mapLabel: id => MAPS[id].label, mapChoices: () => Object.entries(MAPS).filter(([, m]) => !m.hidden).map(([id, m]) => [id, m.label]),
  resetEntry: () => { ui = {}; entry = null; }, focus: who => view.fit(myPlaces(who)), orders: () => entry?.toOrders() ?? null,
  edit: orders => { // reopen a sealed envelope
    ui = {}; if (save.state.phase !== 'orders') return render();
    entry = new OrderEntry(map, save.state.units, save.queue[0]); for (const o of orders) entry.setOrder(o);
    ordersScreen(save.queue[0], true); view.fit(myPlaces(save.queue[0]));
  },
});
const invited = post.on && post.fromHash();
if (invited) post.open(invited); else if (loadSave()) resume(); else menu();

// a saved game auto-resumes on load, so go to the title screen directly instead of reloading
window.DDGDMenu?.setup({
  playing: () => !app.classList.contains('menu'), toTitle: menu,
  settings: settings.ROWS.map(r => ({ label: () => settings.text(r), click: () => { settings.next(r); if (entry) ordersScreen(save.queue[0], true); else if (view && !save.post?.thread) render(); } })),
});
