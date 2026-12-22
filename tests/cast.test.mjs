import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const powers = json('powers.json'), cast = json('commanders.json'), start = json('start.json');

test('seven powers, each with a name, colour and commander', () => {
  assert.deepEqual(powers.map(p => p.id).sort(), Object.keys(start.home_centres).sort());
  for (const p of powers) {
    assert.ok(p.name && p.leader_title && /^#[0-9a-f]{6}$/.test(p.colour), p.id);
    assert.equal(cast.find(c => c.id === p.commander)?.power, p.id);
  }
});

test('eight commanders: seven powers plus one tutorial host', () => {
  assert.equal(cast.length, 8);
  assert.equal(cast.filter(c => c.power === null).length, 1);
  for (const c of cast) {
    for (const k of ['id', 'name', 'title', 'idea', 'look', 'voice']) assert.ok(c[k], `${c.id}.${k}`);
    for (const k of ['coat', 'trim', 'skin', 'hair']) assert.match(c.palette[k], /^#[0-9a-f]{6}$/);
    assert.equal(c.sample_lines.length, 5, c.id);
  }
});
