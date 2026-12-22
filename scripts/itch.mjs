// Build the itch.io package into _itch/:  node scripts/itch.mjs
// itch serves the game from its own address, so the hub's shared scripts are copied in and Quit points at the hub.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const OUT = '_itch', HUB = 'https://dandoesgamedev.github.io';
rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);
for (const f of ['index.html', 'game.js', 'style.css', 'ddgd.json', 'og.jpg', 'src', 'data', 'assets']) cpSync(f, `${OUT}/${f}`, { recursive: true });

function swap(file, from, to) {
  const s = readFileSync(`${OUT}/${file}`, 'utf8');
  if (!s.includes(from)) throw new Error(`${file} no longer contains ${from}: update scripts/itch.mjs`);
  writeFileSync(`${OUT}/${file}`, s.replaceAll(from, to));
}
for (const f of ['ddgd-menu.js', 'ddgd-version.js']) {
  const r = await fetch(`${HUB}/${f}`);
  if (!r.ok) throw new Error(`${HUB}/${f}: ${r.status}`);
  writeFileSync(`${OUT}/${f}`, await r.text());
  swap('index.html', `src="/${f}"`, `src="${f}"`);
}
swap('ddgd-menu.js', "a.href = '/';", `a.href = '${HUB}/'; a.target = '_blank'; a.rel = 'noopener';`);
swap('game.js', "class: 'ddgd-quit', href: '/'", `class: 'ddgd-quit', target: '_blank', rel: 'noopener', href: '${HUB}/'`);
console.log(`${OUT}/ ready: ${JSON.parse(readFileSync('ddgd.json', 'utf8')).version}`);
