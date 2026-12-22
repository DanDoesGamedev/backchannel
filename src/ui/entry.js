// Order entry as a small state machine. No DOM: the page feeds it taps and draws what it says.
// One OrderEntry per power per season. Units with no order hold.
import { armyNeighbours, canReach, fleetEntry, fleetNeighbourIds, isCoast, isSea, splitRef } from '../engine/map.js';

export class OrderEntry {
  constructor(map, units, power) {
    this.map = map; this.units = units; this.power = power;
    this.orders = new Map();      // unit.at -> order
    this.mode = { kind: 'idle' };
    this.pendingCoast = null;     // { unit, to, coasts } while a coast choice is open
  }

  get mine() { return this.units.filter(u => u.power === this.power); }
  unitAt(id) { return this.units.find(u => u.at === id); }
  get selected() { return this.mode.at ?? null; }

  // What to light up: { selected, targets, soft } (soft = convoy-only destinations).
  highlights() {
    const m = this.mode, out = { selected: m.at ?? null, targets: [], soft: [], units: [] };
    if (m.kind === 'unit') {
      const u = this.unitAt(m.at);
      out.targets = this.reach(u);
      if (u.type === 'army' && isCoast(this.map, u.at)) out.soft = this.convoyDests(u).filter(d => !out.targets.includes(d));
    } else if (m.kind === 'support') {
      const s = this.unitAt(m.at);
      if (m.stage === 'target') out.units = this.units.filter(u => u.at !== s.at).map(u => u.at);
      else out.targets = this.supportDests(s, this.unitAt(m.target));
    } else if (m.kind === 'convoy') {
      const f = this.unitAt(m.at);
      if (m.stage === 'army') out.units = this.units.filter(u => u.type === 'army' && isCoast(this.map, u.at) && fleetNeighbourIds(this.map, f.at).length).map(u => u.at);
      else out.targets = this.convoyDests(this.unitAt(m.army)).filter(d => d !== m.army);
    }
    return out;
  }

  reach(u) { return u.type === 'army' ? armyNeighbours(this.map, u.at) : fleetNeighbourIds(this.map, u.at, u.coast); }
  convoyDests(u) { return Object.keys(this.map.territories).filter(id => isCoast(this.map, id) && id !== u.at); }
  supportDests(s, t) {
    return this.reach(s).filter(d => d !== t.at &&
      (canReach(this.map, t, d) || (t.type === 'army' && isCoast(this.map, t.at) && isCoast(this.map, d))) &&
      !(t.type === 'army' && isSea(this.map, d)));
  }

  // ---- inputs ----
  tap(id) {
    const m = this.mode, u = this.unitAt(id);
    if (this.pendingCoast) return;
    if (m.kind === 'idle') { if (u?.power === this.power) this.mode = { kind: 'unit', at: id }; return; }
    if (m.kind === 'unit') {
      if (id === m.at) return this.hold();
      if (u?.power === this.power && !this.reach(this.unitAt(m.at)).includes(id)) { this.mode = { kind: 'unit', at: id }; return; }
      return this.move(id);
    }
    if (m.kind === 'support') {
      if (m.stage === 'target') { if (u && id !== m.at) this.mode = { ...m, stage: 'dest', target: id }; return; }
      if (id === m.target) return this.setOrder({ unit: m.at, type: 'support', target: m.target });
      if (this.supportDests(this.unitAt(m.at), this.unitAt(m.target)).includes(id)) this.setOrder({ unit: m.at, type: 'support', target: m.target, to: id });
      return;
    }
    if (m.kind === 'convoy') {
      if (m.stage === 'army') { if (u?.type === 'army' && isCoast(this.map, id)) this.mode = { ...m, stage: 'dest', army: id }; return; }
      if (this.convoyDests(this.unitAt(m.army)).includes(id) && id !== m.army) this.setOrder({ unit: m.at, type: 'convoy', target: m.army, to: id });
    }
  }

  hold() { const at = this.mode.at; if (at) this.setOrder({ unit: at, type: 'hold' }); }
  startSupport() { if (this.mode.at) this.mode = { kind: 'support', at: this.mode.at, stage: 'target' }; }
  startConvoy() {
    const u = this.unitAt(this.mode.at);
    if (u?.type === 'fleet' && isSea(this.map, u.at)) this.mode = { kind: 'convoy', at: u.at, stage: 'army' };
  }
  clear() { if (this.mode.at) this.orders.delete(this.mode.at); this.mode = { kind: 'idle' }; }
  clearOrder(at) { this.orders.delete(at); }
  cancel() { this.pendingCoast = null; this.mode = { kind: 'idle' }; }
  canConvoy() { const u = this.unitAt(this.mode.at); return !!u && u.type === 'fleet' && isSea(this.map, u.at); }

  move(to) {
    const u = this.unitAt(this.mode.at);
    if (u.type === 'army') {
      if (armyNeighbours(this.map, u.at).includes(to)) return this.setOrder({ unit: u.at, type: 'move', to });
      if (isCoast(this.map, u.at) && this.convoyDests(u).includes(to)) return this.setOrder({ unit: u.at, type: 'move', to, via: true });
      return;
    }
    const reachable = fleetNeighbourIds(this.map, u.at, u.coast).includes(to);
    if (!reachable) return;
    const e = fleetEntry(this.map, u, to);
    if (e.ok) return this.setOrder({ unit: u.at, type: 'move', to, ...(e.coast ? { toCoast: e.coast } : {}) });
    const coasts = [...new Set(this.reachCoasts(u, to))];
    this.pendingCoast = { unit: u.at, to, coasts };
  }
  reachCoasts(u, to) { return (this.map.territories[u.at].fleet?.[u.coast] ?? this.map.territories[u.at].fleet).map(splitRef).filter(r => r.id === to).map(r => r.coast); }
  chooseCoast(coast) {
    const p = this.pendingCoast; if (!p) return;
    this.pendingCoast = null;
    this.setOrder({ unit: p.unit, type: 'move', to: p.to, toCoast: coast });
  }

  setOrder(o) { this.orders.set(o.unit, o); this.mode = { kind: 'idle' }; this.pendingCoast = null; }

  toOrders() { return [...this.orders.values()]; }
  orderFor(at) { return this.orders.get(at) ?? null; }

  hint() {
    const m = this.mode;
    if (this.pendingCoast) return 'Which coast?';
    if (m.kind === 'idle') return 'Tap one of your units.';
    if (m.kind === 'unit') return 'Tap a lit province to move, the unit again to hold, or pick Support / Convoy.';
    if (m.kind === 'support') return m.stage === 'target' ? 'Tap the unit to support.' : 'Tap where it goes, or tap it again to support it holding.';
    return m.stage === 'army' ? 'Tap the army to convoy.' : 'Tap where the army lands.';
  }
}

// Orders as text. With `nm` (id -> place name) they read in full: "Army Paris → Burgundy".
export function describe(map, units, o, nm = null) {
  const u = units.find(x => x.at === o.unit); if (!u) return '';
  const place = nm ?? (id => id);
  const tag = x => `${nm ? (x.type === 'army' ? 'Army' : 'Fleet') : (x.type === 'army' ? 'A' : 'F')} ${place(x.at)}`;
  const t = o.target && units.find(x => x.at === o.target);
  const whom = t ? tag(t) : o.target && place(o.target);
  const coast = o.toCoast ? `/${o.toCoast}` : '';
  switch (o.type) {
    case 'hold': return `${tag(u)} holds`;
    case 'move': return `${tag(u)} → ${place(o.to)}${coast}${o.via ? ' (convoy)' : ''}`;
    case 'support': return o.to ? `${tag(u)} supports ${whom} → ${place(o.to)}` : `${tag(u)} supports ${whom} holding`;
    case 'convoy': return `${tag(u)} convoys ${whom} → ${place(o.to)}`;
  }
  return '';
}
