// Portrait sheet for looking at all 24 busts at once: node scripts/portraits.mjs > sheet.html
import { readFileSync } from 'node:fs';
import { EXPRESSIONS, portrait } from '../src/ui/portrait.js';
const json = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const powers = json('powers.json');
const row = c => EXPRESSIONS.map(m => `<i>${portrait(c, m, powers.find(p => p.id === c.power)?.colour)}</i>`).join('');
console.log(`<style>body{background:#ecdfc0;display:grid;grid-template-columns:repeat(6,200px);gap:8px;margin:8px}i{display:block}</style>${json('commanders.json').map(row).join('')}`);
