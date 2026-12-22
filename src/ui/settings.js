// Player settings: one row per setting, saved on this device. The pause menu and the title screen both list them.
const KEY = 'backchannel.settings.v1';
export const ROWS = [
  { id: 'sound', label: 'Sound', options: [['on', 'on'], ['quiet', 'quiet'], ['off', 'off']] },
  { id: 'banter', label: 'Commanders talk', options: [['on', 'on'], ['off', 'off']] },
  { id: 'names', label: 'Place names', options: [['proper', 'on the map'], ['satire', 'as gossiped']] },
  { id: 'confirm', label: 'Ask before sealing', options: [['missing', 'if orders are missing'], ['always', 'always'], ['never', 'never']] },
  { id: 'text', label: 'Text size', options: [['normal', 'normal'], ['large', 'large']] },
];

const stored = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };
const values = Object.fromEntries(ROWS.map(r => [r.id, r.options[0][0]]));
for (const r of ROWS) { const v = stored()[r.id]; if (r.options.some(o => o[0] === v)) values[r.id] = v; }

const listeners = new Set();
export const onChange = f => { listeners.add(f); f(values); };
export const get = id => values[id];
export const text = r => `${r.label}: ${r.options.find(o => o[0] === values[r.id])[1]}`;
export function next(r) {
  const i = r.options.findIndex(o => o[0] === values[r.id]);
  values[r.id] = r.options[(i + 1) % r.options.length][0];
  try { localStorage.setItem(KEY, JSON.stringify(values)); } catch { /* private mode: keep for this visit */ }
  for (const f of listeners) f(values);
}
