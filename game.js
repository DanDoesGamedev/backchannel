// Backchannel: local hotseat build. Orders for each power are entered in turn on one device,
// hidden between turns, then the rules engine (src/engine) resolves the season.
import { advance, buildSites, newGame } from './src/engine/index.js';
import { OrderEntry, describe } from './src/ui/entry.js';
import { createMapView } from './src/ui/mapview.js';

const SAVE = 'backchannel.save.v1';
const MAPS = { test: { file: 'data/maps/test.json', label: 'Test map', blurb: '3 powers, 14 territories, first to 4 centres. A game in minutes.' },
               classic: { file: 'data/maps/classic.json', label: 'Classic Europe', blurb: '7 powers, 75 territories, first to 18 centres. Takes a while.' } };

const $ = (s, r = document) => r.querySelector(s);
const h = (tag, attrs = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v !== false && v != null) e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat().filter(k => k != null && k !== false));
  return e;
};

const powers = await fetch('data/powers.json').then(r => r.json());
const power = id => powers.find(p => p.id === id);
const maps = {};
const loadMap = async id => maps[id] ??= await fetch(MAPS[id].file).then(r => r.json());

const boardHost = $('#board'), panel = $('#panel'), app = $('#app');
const setPanel = (...kids) => panel.replaceChildren(...kids.flat().filter(k => k != null && k !== false));
let save = null, map = null, view = null, entry = null, ui = {}; // ui: transient screen state

// ---------- persistence ----------
const persist = () => localStorage.setItem(SAVE, JSON.stringify(save));
const loadSave = () => { try { return JSON.parse(localStorage.getItem(SAVE)); } catch { return null; } };
const clearSave = () => localStorage.removeItem(SAVE);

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
  boardHost.replaceChildren();
  view = createMapView(boardHost, map, powers, tapProvince);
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
function menu() {
  app.classList.add('menu'); view = null; map = null;
  const old = loadSave();
  setPanel(
    h('h1', {}, 'Backchannel'),
    h('p', { class: 'lede' }, 'Seven great powers bargain by letter, then every order resolves at once. Pass the device round: each power enters its orders in secret.'),
    old && h('button', { class: 'primary', onclick: resume }, `Continue: ${MAPS[old.mapId].label}, ${phaseTitle(old.state)}`),
    h('h2', {}, 'New game'),
    ...Object.entries(MAPS).map(([id, m]) => h('button', { class: 'choice', onclick: () => { if (!old || confirm('Replace the saved game?')) begin(id); } }, h('b', {}, m.label), h('span', {}, m.blurb))),
    h('details', {}, h('summary', {}, 'How to play'), h('ul', {},
      h('li', {}, 'Each season every power secretly orders each unit: hold, move, support or convoy.'),
      h('li', {}, 'Orders resolve together. A move wins only if it is stronger than what it hits; each support adds 1.'),
      h('li', {}, 'An attack on a supporting unit cuts its support. Equal strength means a bounce.'),
      h('li', {}, 'Autumn: centres change hands. More centres than units earns builds; fewer forces disbands.'),
      h('li', {}, 'Win by holding the target number of supply centres.'))),
    h('a', { class: 'ddgd-quit', href: '/' }, 'Quit game'));
  boardHost.replaceChildren();
}

function render() {
  app.classList.remove('menu');
  const s = save.state;
  if (save.screen === 'results') return results();
  if (s.winner) return over();
  const who = save.queue[0];
  if (save.screen === 'pass') return pass(who);
  if (s.phase === 'orders') return ordersScreen(who);
  if (s.phase === 'retreats') return retreatScreen(who);
  return buildScreen(who);
}

const statusBar = () => h('div', { class: 'status' }, h('b', {}, phaseTitle(save.state)), h('button', { class: 'link', onclick: () => { menu(); } }, 'Menu'));
const centreCounts = () => {
  const n = {}; for (const p of Object.values(save.state.centres)) n[p] = (n[p] ?? 0) + 1;
  return h('div', { class: 'counts' }, ...powers.filter(p => n[p.id] || save.state.units.some(u => u.power === p.id)).map(p =>
    h('span', { class: 'chip' }, h('i', { style: `background:${p.colour}` }), `${p.name} ${n[p.id] ?? 0}/${map.win_centres}`)));
};

function drawBoard(extra = {}) {
  const s = save.state;
  view.draw({ units: s.units, centres: s.centres, standoffs: s.standoffs, ...extra });
}

// Hand the device over: nothing about the previous power's orders is on screen.
function pass(who) {
  const p = power(who);
  drawBoard({ units: save.state.units, orders: [], highlights: {} });
  setPanel(statusBar(), centreCounts(),
    h('div', { class: 'pass', style: `--c:${p.colour}` },
      h('p', { class: 'small' }, 'Pass the device to'),
      h('h2', {}, p.name), h('p', { class: 'small' }, p.leader_title),
      h('button', { class: 'primary', onclick: () => { save.screen = 'play'; persist(); ui = {}; render(); } }, `I am ${p.name}`),
      h('p', { class: 'small' }, `${save.queue.length} of ${pendingFor(save.state).length} still to act this phase.`)));
}

// ---------- orders ----------
function tapProvince(id) {
  if (save?.screen !== 'play' || save.state.phase !== 'orders' || !entry) return;
  entry.tap(id); ordersScreen(save.queue[0], true);
}

function ordersScreen(who, keep = false) {
  const s = save.state, p = power(who);
  if (!keep) entry = new OrderEntry(map, s.units, who);
  const hl = entry.highlights();
  const orders = entry.toOrders();
  drawBoard({ highlights: hl, orders: orders.filter(o => o.type !== 'hold') });
  const mine = entry.mine;
  const sel = entry.selected && entry.unitAt(entry.selected);
  setPanel(statusBar(),
    h('div', { class: 'who', style: `--c:${p.colour}` }, h('b', {}, p.name), h('span', {}, ` · ${mine.length} units`)),
    h('p', { class: 'hint' }, entry.hint()),
    entry.pendingCoast && h('div', { class: 'row' }, ...entry.pendingCoast.coasts.map(c => h('button', { onclick: () => { entry.chooseCoast(c); ordersScreen(who, true); } }, `${entry.pendingCoast.to}/${c}`))),
    sel && !entry.pendingCoast && h('div', { class: 'row' },
      h('button', { onclick: () => { entry.hold(); ordersScreen(who, true); } }, 'Hold'),
      h('button', { onclick: () => { entry.startSupport(); ordersScreen(who, true); } }, 'Support'),
      entry.canConvoy() && h('button', { onclick: () => { entry.startConvoy(); ordersScreen(who, true); } }, 'Convoy'),
      h('button', { onclick: () => { entry.clear(); ordersScreen(who, true); } }, 'Clear'),
      h('button', { class: 'ghost', onclick: () => { entry.cancel(); ordersScreen(who, true); } }, 'Cancel')),
    h('ol', { class: 'orders' }, ...mine.map(u => {
      const o = entry.orderFor(u.at);
      return h('li', { class: o ? 'set' : 'unset' },
        h('button', { class: 'ord', onclick: () => { entry.cancel(); entry.tap(u.at); ordersScreen(who, true); } }, o ? describe(map, s.units, o) : `${u.type === 'army' ? 'A' : 'F'} ${u.at}${u.coast ? '/' + u.coast : ''} holds (no order)`),
        o && h('button', { class: 'x', 'aria-label': `Remove order for ${u.at}`, onclick: () => { entry.clearOrder(u.at); ordersScreen(who, true); } }, '✕'));
    })),
    h('button', { class: 'primary', onclick: () => submit(who, entry.toOrders()) }, 'Submit orders'));
}

// ---------- retreats ----------
function retreatScreen(who) {
  const s = save.state, p = power(who);
  const mine = s.dislodged.filter(d => d.power === who);
  ui.retreat ??= {};
  drawBoard({ dislodged: mine, highlights: {}, orders: [] });
  setPanel(statusBar(),
    h('div', { class: 'who', style: `--c:${p.colour}` }, h('b', {}, p.name), h('span', {}, ' · retreat or disband')),
    ...mine.map(d => h('div', { class: 'card' }, h('b', {}, `${d.type === 'army' ? 'A' : 'F'} ${d.at}`, h('span', { class: 'small' }, ` driven out from ${d.by}`)),
      h('div', { class: 'row' },
        ...d.options.map(o => h('button', { class: ui.retreat[d.at] === o ? 'on' : '', onclick: () => { ui.retreat[d.at] = o; retreatScreen(who); } }, `→ ${o}`)),
        h('button', { class: ui.retreat[d.at] == null ? 'on' : '', onclick: () => { ui.retreat[d.at] = null; retreatScreen(who); } }, 'Disband')))),
    h('button', { class: 'primary', onclick: () => submit(who, mine.map(d => {
      const ref = ui.retreat[d.at]; if (!ref) return { unit: d.at, type: 'retreat', to: null };
      const [to, toCoast] = ref.split('/'); return { unit: d.at, type: 'retreat', to, ...(toCoast ? { toCoast } : {}) };
    })) }, 'Submit retreats'));
}

// ---------- builds ----------
function buildScreen(who) {
  const s = save.state, p = power(who), delta = s.adjust[who];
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
        return h('div', { class: 'card' }, h('b', {}, t.name), h('div', { class: 'row' }, opt('Army', { type: 'army' }),
          t.type !== 'land' && (t.split ? [opt('Fleet nc', { type: 'fleet', coast: 'nc' }), opt('Fleet sc', { type: 'fleet', coast: 'sc' })] : opt('Fleet', { type: 'fleet' })), opt('None', null)));
      })];
  } else {
    const mine = s.units.filter(u => u.power === who), need = -delta;
    body = [h('p', { class: 'hint' }, `You must disband ${need}. ${B.disbands.size} chosen. Any you skip are removed for you (furthest from home first).`),
      h('div', { class: 'row' }, ...mine.map(u => h('button', { class: B.disbands.has(u.at) ? 'on' : '', onclick: () => { if (B.disbands.has(u.at)) B.disbands.delete(u.at); else if (B.disbands.size < need) B.disbands.add(u.at); buildScreen(who); } }, `${u.type === 'army' ? 'A' : 'F'} ${u.at}`)))];
  }
  setPanel(statusBar(), h('div', { class: 'who', style: `--c:${p.colour}` }, h('b', {}, p.name), h('span', {}, delta > 0 ? ' · builds' : ' · disbands')), ...body,
    h('button', { class: 'primary', onclick: done }, 'Submit'));
}

// ---------- resolution ----------
function submit(who, orders) {
  save.collected[who] = orders; save.queue.shift(); ui = {}; entry = null;
  if (save.queue.length) { save.screen = 'pass'; persist(); return render(); }
  resolveSeason();
}

function resolveSeason() {
  const prev = save.state, all = Object.values(save.collected).flat();
  const next = advance(map, prev, all);
  const lines = [];
  if (prev.phase === 'orders') {
    const r = next.report;
    for (const m of r.moves) lines.push({ ok: m.success, text: `${prev.units.find(u => u.at === m.from).type === 'army' ? 'A' : 'F'} ${m.from} → ${m.to}: ${m.success ? 'moves' : 'bounced'}` });
    for (const d of r.dislodged) lines.push({ ok: false, text: `${power(d.power).name}'s ${d.type === 'army' ? 'A' : 'F'} ${d.at} dislodged by ${d.by}` });
    for (const d of next.lost ?? []) lines.push({ ok: false, text: `${power(d.power).name}'s ${d.at} had nowhere to retreat and is disbanded` });
    if (r.standoffs.length) lines.push({ ok: null, text: `Standoff in ${r.standoffs.join(', ')}` });
    save.results = { report: r, lines, was: prev };
  } else if (prev.phase === 'retreats') {
    save.results = { lines: [{ ok: null, text: 'Retreats resolved.' }], was: prev };
  } else {
    save.results = { lines: [{ ok: null, text: 'Builds and disbands applied.' }], was: prev };
  }
  if (next.phase === 'over' || next.winner) lines.push({ ok: true, text: `${power(next.winner).name} holds ${map.win_centres} centres and wins.` });
  const { report, lost, ...clean } = next;
  save.state = clean;
  save.collected = {}; save.screen = 'results';
  persist(); render();
}

function results() {
  const r = save.results, s = save.state;
  view.draw({ units: s.units, centres: s.centres, standoffs: s.standoffs, report: r.report, dislodged: s.dislodged, highlights: {} });
  setPanel(statusBar(), h('h2', {}, 'Resolution'),
    h('ul', { class: 'log' }, ...(r.lines.length ? r.lines : [{ text: 'Nobody moved.' }]).map(l => h('li', { class: l.ok === true ? 'ok' : l.ok === false ? 'bad' : '' }, l.text))),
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
  setPanel(h('div', { class: 'pass', style: `--c:${p.colour}` }, h('p', { class: 'small' }, `${s.season === 'spring' ? 'Spring' : 'Autumn'} ${s.year}`), h('h2', {}, `${p.name} wins`), centreCounts(),
    h('button', { class: 'primary', onclick: () => { clearSave(); menu(); } }, 'New game')));
}

// ---------- start ----------
if (new URLSearchParams(location.search).has('fresh')) clearSave();
const old = loadSave();
if (old) resume(); else menu();

// a saved game auto-resumes on load, so go to the title screen directly instead of reloading
window.DDGDMenu?.setup({ playing: () => !app.classList.contains('menu'), toTitle: menu });
