// Discord messages, one per opened season. Never contains orders in waiting, letters or seat links.
import powers from '../data/powers.json' with { type: 'json' };
import tunables from '../data/tunables.json' with { type: 'json' };
import { isOver } from '../src/season.js';
import { waitingOn } from './match.js';

const name = id => powers.find(p => p.id === id)?.name ?? id;
const names = ids => ids.map(name).join(', ');
const cap = s => s[0].toUpperCase() + s.slice(1);

export function message(kind, m, map) {
  const by = m.deadline && `Next deadline: <t:${Math.floor(m.deadline / 1000)}:F> (<t:${Math.floor(m.deadline / 1000)}:R>).`;
  const site = `<${tunables.online.site}>`;
  if (kind === 'created') return `**War has been declared, regrettably.** ${map.name}, ${m.hours} hours a season. The clock starts once every ministry has opened its private link.`;
  if (kind === 'reminder') return `**The envelopes are still open.** Waiting on: ${names(waitingOn(m))}. ${by}`;
  if (isOver(m.state)) return `**The war is over.** ${m.state.winner ? `${name(m.state.winner)} wins.` : `A draw between ${names(m.state.draw)}.`} ${m.letters} letters were sent, some of them sincere. ${site}`;
  const n = {}; for (const p of Object.values(m.state.centres)) n[p] = (n[p] ?? 0) + 1;
  const table = Object.entries(n).sort((a, b) => b[1] - a[1]).map(([p, c]) => `${name(p)} ${c}`).join(', ');
  const next = { orders: `${cap(m.state.season)} ${m.state.year} begins.`, retreats: `Retreats needed from ${names(waitingOn(m))}.`, builds: `Builds and disbands needed from ${names(waitingOn(m))}.` }[m.state.phase];
  return `**Orders opened for ${m.last.season}.** Letters sent that season: ${m.sent[m.turn] ?? 0}. ${next}\nSupply centres: ${table}.\n${m.asleep ? 'Nobody has sealed anything for three deadlines, so the clock has stopped until somebody does.' : by ?? ''} Open your private link, or ${site}`;
}

export async function announce(kind, m, map, env) {
  if (!m.webhook) return;
  try {
    const r = await (env.DISCORD_FETCH ?? fetch)(m.webhook, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ username: 'Backchannel', content: message(kind, m, map), allowed_mentions: { parse: [] } }) });
    if (!r.ok) console.warn('discord said', r.status);
  } catch (e) { console.warn('discord unreachable', e.message); }
}
