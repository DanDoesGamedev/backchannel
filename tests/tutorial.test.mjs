import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { advance, buildSites } from '../src/engine/index.js';
import { OrderEntry } from '../src/ui/entry.js';
import { firstUnmet, lessonState } from '../src/ui/lessons.js';
import { map } from './helpers.mjs';

const course = JSON.parse(readFileSync(new URL('../data/tutorial.json', import.meta.url), 'utf8'));

test('the seven lessons of issue #21, in order', () => {
  assert.deepEqual(course.lessons.map(l => l.id), ['hold', 'move', 'bounce', 'support', 'convoy', 'retreat', 'build']);
});

for (const L of course.lessons) test(`lesson "${L.id}": can be tapped in, and ends as the Secretary says`, () => {
  const s = lessonState(map, course, L);
  let orders;
  if (s.phase === 'orders') {
    const e = new OrderEntry(map, s.units, course.power);
    for (const { order: o } of L.tasks) { // the taps the text asks for
      assert.equal(firstUnmet(L, e.toOrders()).order, o);
      e.tap(o.unit);
      if (o.type === 'hold') e.tap(o.unit);
      if (o.type === 'move') e.tap(o.to);
      if (o.type === 'support') { e.startSupport(); e.tap(o.target); e.tap(o.to); }
      if (o.type === 'convoy') { e.startConvoy(); e.tap(o.target); e.tap(o.to); }
    }
    orders = e.toOrders();
  } else if (s.phase === 'retreats') {
    assert.ok(firstUnmet(L, [{ unit: 'bur', type: 'retreat', to: null }]), 'disbanding is not accepted');
    orders = [{ unit: 'bur', type: 'retreat', to: L.dislodged.options[0] }];
  } else {
    assert.deepEqual(buildSites(map, s, course.power).sort(), ['bre', 'par']);
    assert.equal(s.adjust[course.power], 1);
    orders = [{ type: 'build', power: course.power, at: 'par', unitType: 'army' }];
  }
  assert.equal(firstUnmet(L, orders), null);
  const next = advance(map, s, [...orders, ...(L.others ?? [])]);
  for (const [id, p] of Object.entries(L.expect)) assert.equal(next.units.find(u => u.at === id)?.power ?? null, p, id);
  if (s.phase === 'orders') assert.equal(next.units.filter(u => u.power === course.power).length, s.units.filter(u => u.power === course.power).length);
});

test('no walls of text', () => {
  for (const L of course.lessons) for (const t of [L.intro, L.after, ...L.tasks.map(x => x.text)]) assert.ok(t.length <= 140, `${t.length}: ${t}`);
});
