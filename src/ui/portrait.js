// Commander portraits: SVG busts drawn in code, 8 characters x 3 expressions. Pure strings, no DOM.
// Style: recruiting-poster rays in the power's colour, bold ink outline, flat colour with one shadow tone.
// Who wears what comes from data/commanders.json (`palette`, `portrait`).
export const EXPRESSIONS = ['neutral', 'smug', 'alarmed'];
const INK = '#1d130c';

const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const P = (d, fill = 'none', w = 4, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
const flat = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
const O = (x, y, rx, ry, fill, w = 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${INK}" stroke-width="${w}"/>`;
const mirror = s => `${s}<g transform="matrix(-1 0 0 1 200 0)">${s}</g>`;

const FACE = 'M64,82C63,112 72,136 100,149C128,136 137,112 136,82C136,56 64,56 64,82Z';

function backdrop(colour) {
  let rays = '';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, b = a + Math.PI / 12, r = 170; rays += `M100,104L${(100 + r * Math.cos(a)).toFixed(0)},${(104 + r * Math.sin(a)).toFixed(0)}L${(100 + r * Math.cos(b)).toFixed(0)},${(104 + r * Math.sin(b)).toFixed(0)}Z`; }
  return `<rect width="200" height="200" fill="${shade(colour, .92)}"/>${flat(rays, shade(colour, 1.14))}`;
}

const COATS = {
  uniform: (c, t) => P('M8,204C10,172 34,158 72,150L100,168L128,150C166,158 190,172 192,204Z', c) + flat('M128,150C166,158 190,172 192,204H150C152,184 146,164 128,150Z', shade(c, .78)) +
    P('M72,150L78,138H122L128,150L100,168Z', t) + mirror(P('M10,184C16,164 30,158 50,156L54,170C38,172 26,176 18,190Z', t, 3.5) + P('M20,190l-3,10M29,184l-3,14M38,180l-2,16', 'none', 3)) +
    [176, 192].map(y => O(100, y, 3.6, 3.6, t, 2.5)).join(''),
  suit: (c, t) => P('M12,204C14,174 38,160 76,150L100,176L124,150C162,160 186,174 188,204Z', c) + flat('M40,166l-6,38M56,160l-8,44M146,160l8,44M162,166l6,38', 'none', `stroke="${t}" stroke-width="1.5"`) +
    P('M78,146L100,182L122,146L114,138H86Z', '#f6f0e2') + P('M94,160L106,160L110,204H90Z', '#6b2430', 3) + mirror(P('M76,150L64,170L82,174L78,204L96,204L88,172Z', shade(c, 1.25), 3)),
  greatcoat: (c, t) => P('M0,204C2,168 30,152 70,146H130C170,152 198,168 200,204Z', c) + P('M50,152C66,140 134,140 150,152C146,176 124,184 100,186C76,184 54,176 50,152Z', t) + flat('M58,158q6,10 14,8M80,168q8,8 16,4M104,170q8,6 16,0M126,164q8,2 14,-6', 'none', `stroke="${INK}" stroke-width="2.5" stroke-linecap="round"`),
  robe: (c, t) => P('M8,204C12,170 40,156 74,148L100,186L126,148C160,156 188,170 192,204Z', c) + P('M74,148L100,190L126,148L134,152L104,204H96L66,152Z', t, 3.5) + flat('M150,160C172,168 186,180 188,204H160C160,184 158,172 150,160Z', shade(c, .78)),
};

const HATS = {
  parting: (c, t, hair) => P('M60,90C54,62 70,42 104,42C132,42 146,62 140,92C136,82 134,74 126,68C112,72 92,70 78,62C70,70 66,78 60,90Z', hair) + flat('M78,62C84,56 92,52 100,50', 'none', `stroke="${INK}" stroke-width="2.5"`),
  bicorne: (c, t, hair) => P('M64,88C60,66 76,58 100,58C124,58 140,66 136,88C128,76 116,72 100,72C84,72 72,76 64,88Z', hair, 3.5) + `<g transform="translate(0 8)">` + P('M22,74C34,26 66,12 100,12C134,12 166,26 178,74C152,58 128,54 100,54C72,54 48,58 22,74Z', c) + flat('M27,66C42,34 68,20 100,20C132,20 158,34 173,66', 'none', `stroke="${t}" stroke-width="5" stroke-linecap="round"`) + O(100, 36, 10, 10, t, 3) + O(100, 36, 4, 4, '#a63a32', 2) + '</g>',
  spiked: (c, t) => P('M96,20L100,-2L104,20Z', '#d9b75a', 3) + O(100, 23, 9, 5, '#d9b75a', 3) + P('M60,72C56,38 76,24 100,24C124,24 144,38 140,72Z', '#33353a') + flat('M124,32C136,42 140,56 138,70H126C128,56 128,44 124,32Z', '#1f2024') + P('M52,76C62,64 138,64 148,76C140,84 122,80 100,80C78,80 60,84 52,76Z', '#26272b') + P('M100,36L106,46L122,42L114,54L108,62H92L86,54L78,42L94,46Z', '#d9b75a', 2.5),
  kepi: (c, t) => P('M64,66L70,28C86,20 118,20 132,30L136,66Z', t) + P('M62,70L65,50C86,44 116,44 135,50L138,70Z', c, 3.5) + O(101, 28, 31, 9, shade(t, 1.2), 3.5) + P('M58,74C72,62 128,62 142,74C146,82 136,86 128,80C112,74 88,74 72,80C64,86 54,82 58,74Z', '#241c18') + flat('M66,58C86,52 116,52 134,58', 'none', 'stroke="#d3ab4a" stroke-width="3"'),
  plumed: (c, t) => P('M130,52C150,20 178,16 190,34C196,54 184,66 176,72C182,84 172,98 160,96C152,88 146,74 138,66Z', '#23483a') + flat('M142,54C156,38 170,32 182,40M144,62C158,54 168,54 176,60M150,72C158,70 164,74 166,84', 'none', 'stroke="#5f9a7c" stroke-width="3" stroke-linecap="round"') + P('M66,64C64,34 82,22 102,22C124,22 138,36 134,64Z', '#23201d') + P('M40,66C62,54 138,54 160,64C156,80 126,78 100,78C72,78 44,82 40,66Z', '#23201d') + P('M66,58C84,50 116,50 134,58V66C116,60 84,60 66,66Z', t, 3),
  shako: (c, t) => P('M62,72L66,18C78,10 100,10 100,10V72Z', '#e8e1cf') + P('M138,72L134,18C122,10 100,10 100,10V72Z', '#2b2c33') + P('M56,76C70,64 130,64 144,76C138,84 122,80 100,80C78,80 62,84 56,76Z', '#241c18') + P('M88,30L100,22L112,30V48L100,56L88,48Z', '#d3ab4a', 3) + flat('M100,24V54', 'none', `stroke="${INK}" stroke-width="2.5"`) + P('M96,10C88,-6 112,-6 104,10Z', t, 3),
  fur: (c, t, hair) => { const f = '#6a5442'; let tufts = ''; for (let x = 52; x <= 148; x += 12) tufts += `M${x},${26 + (x % 24 ? 4 : 0)}l4,-9l5,8`; return P('M50,80C40,60 44,30 60,22C78,10 122,10 140,22C156,30 160,60 150,80C140,70 60,70 50,80Z', f) + flat('M56,72C80,62 120,62 144,72L148,58C120,48 80,48 52,58Z', shade(f, .74)) + P(tufts, f, 3) + O(100, 42, 8, 8, '#d3ab4a', 3); },
  turban: (c, t) => P('M46,72C28,34 60,4 100,4C140,4 172,34 154,72C140,84 60,84 46,72Z', '#f3ead4') + P('M50,68C70,30 120,14 156,40M44,48C70,14 110,6 140,16M62,76C90,48 130,40 158,56', 'none', 3) + P('M92,10C90,-6 110,-6 108,10L106,22H94Z', '#a63a32', 3) + O(100, 48, 7, 9, t, 3),
};

// Facial hair sits over the mouth line; `m` is the mouth drawn just under a moustache.
const HAIR = {
  none: () => '',
  whiskers: h => mirror(P('M64,84C52,96 52,122 66,136C76,142 84,138 82,128C74,120 72,104 70,88Z', h)) + P('M82,122C88,114 96,116 100,120C104,116 112,114 118,122C110,128 104,126 100,124C96,126 90,128 82,122Z', h, 3),
  kaiser: h => P('M100,117C92,112 80,118 70,120C62,120 60,112 62,104C52,114 58,130 72,130C86,130 94,126 100,122C106,126 114,130 128,130C142,130 148,114 138,104C140,112 138,120 130,120C120,118 108,112 100,117Z', h, 3.5),
  droop: h => P('M100,116C88,110 74,120 72,144C72,150 80,148 82,142C86,130 94,126 100,124C106,126 114,130 118,142C120,148 128,150 128,144C126,120 112,110 100,116Z', h, 3.5),
  waxed: h => P('M100,117C92,112 84,118 74,116C66,114 64,106 68,102C58,104 58,118 70,122C84,126 94,124 100,121C106,124 116,126 130,122C142,118 142,104 132,102C136,106 134,114 126,116C116,118 108,112 100,117Z', h, 3) + P('M96,138C98,134 102,134 104,138L100,150Z', h, 3),
  split: h => P('M100,117C92,112 84,116 72,114C66,108 66,104 66,104C58,112 62,124 74,126C86,126 94,124 100,121Z', '#c9a16a', 3) + P('M100,117C110,112 124,120 128,142C124,148 120,146 118,140C114,130 106,126 100,121Z', '#4b443f', 3) + P('M65,84C56,98 56,122 70,134L78,126C72,114 70,100 70,88Z', '#c9a16a', 3.5) + P('M135,84C144,98 144,122 130,134L122,126C128,114 130,100 130,88Z', '#4b443f', 3.5),
  beard: h => P('M62,88C50,120 58,170 100,190C142,170 150,120 138,88C134,104 128,112 118,112C110,108 104,110 100,114C96,110 90,108 82,112C72,112 66,104 62,88Z', h) + flat('M76,130C78,146 84,158 92,168M100,140V176M124,130C122,146 116,158 108,168', 'none', `stroke="${shade(h, .68)}" stroke-width="3.5" stroke-linecap="round"`),
  sage: h => P('M64,92C58,122 68,158 100,184C132,158 142,122 136,92C132,108 126,114 118,114C110,110 104,112 100,116C96,112 90,110 82,114C74,114 68,108 64,92Z', h) + flat('M80,132C84,146 90,154 96,162M120,132C116,146 110,154 104,162', 'none', `stroke="${shade(h, .75)}" stroke-width="3" stroke-linecap="round"`),
};

const EXTRAS = {
  spectacles: () => mirror(P('M72,98H94C94,110 72,110 72,98Z', '#ffffff40', 3)) + P('M94,99C98,96 102,96 106,99', 'none', 3),
  teacup: () => P('M146,166H182C182,186 174,192 164,192C154,192 146,186 146,166Z', '#f6f0e2', 3.5) + P('M181,170C194,168 194,184 179,184', 'none', 3.5) + P('M154,158q-5,-7 0,-13M166,158q-5,-7 0,-13', 'none', 2.5),
  monocle: () => O(116, 95, 13, 13, '#ffffff38', 3.5) + P('M127,103C136,120 134,140 128,156', 'none', 2),
  scarf: () => P('M66,146C84,158 116,158 134,146L138,160C116,174 84,174 62,160Z', '#b83a34') + P('M118,164L134,160L142,198H124Z', '#b83a34') + flat('M125,186H141', 'none', 'stroke="#f6f0e2" stroke-width="4"'),
  medals: () => P('M64,160L142,204H118L52,166Z', '#a63a32', 3.5) + [[132, 172], [148, 174], [164, 180], [140, 190], [157, 193]].map(([x, y]) => P(`M${x - 4},${y - 9}h8v8h-8Z`, '#3f7d5a', 2) + O(x, y + 3, 5, 5, '#d3ab4a', 2.5)).join(''),
  orders: () => P('M84,158L100,176L116,158', 'none', 5) + O(100, 184, 9, 9, '#d3ab4a', 3),
  snow: () => mirror(P('M12,176C22,160 38,154 52,152C54,162 40,166 32,170C26,178 18,180 12,176Z', '#f7f7f2', 3)),
  donkey: () => P('M150,206C148,180 150,162 158,150L146,120C156,118 166,130 168,142L172,140L170,112C181,116 184,130 181,142C188,150 192,160 197,172C201,184 190,192 180,186C176,184 174,182 172,180L176,206Z', '#8d7f74', 3.5) + O(174, 156, 3, 4, INK, 1) + P('M186,186C192,190 200,182 196,172L188,170C182,174 182,182 186,186Z', '#d9cfc0', 3) + P('M154,154L148,170M151,166L146,182', 'none', 4),
};

function eyes(x, mood) { // x: -1 left, 1 right (as seen)
  const cx = 100 + 16 * x, cy = 95;
  if (mood === 'alarmed') return O(cx, cy, 11, 12.5, '#fffdf4', 3.5) + `<circle cx="${cx}" cy="${cy}" r="3.4" fill="${INK}"/>`;
  if (mood === 'smug') return flat(`M${cx - 10},${cy + 1}Q${cx},${cy + 11} ${cx + 10},${cy + 1}Z`, '#fffdf4') + `<circle cx="${cx + 2}" cy="${cy + 3.4}" r="4" fill="${INK}"/>` + P(`M${cx - 11},${cy + 1}Q${cx},${cy - 4} ${cx + 11},${cy + 1}`, 'none', 4.5) + P(`M${cx - 7},${cy + 9}Q${cx},${cy + 12} ${cx + 7},${cy + 8}`, 'none', 2);
  return flat(`M${cx - 10},${cy + 1}Q${cx},${cy - 11} ${cx + 10},${cy + 1}Q${cx},${cy + 9} ${cx - 10},${cy + 1}Z`, '#fffdf4') + `<circle cx="${cx}" cy="${cy}" r="5" fill="${INK}"/><circle cx="${cx - 1.8}" cy="${cy - 2}" r="1.6" fill="#fff"/>` + P(`M${cx - 11},${cy + 1}Q${cx},${cy - 12} ${cx + 11},${cy + 1}`, 'none', 4);
}
function brow(x, mood, fill) {
  const o = 100 + 28 * x, i = 100 + 7 * x;
  const [yo, yi, lift] = { neutral: [85, 82, 6], smug: x < 0 ? [86, 90, 3] : [76, 82, 8], alarmed: [82, 72, 5] }[mood];
  return P(`M${o},${yo}Q${(o + i) / 2},${Math.min(yo, yi) - lift} ${i},${yi}L${i},${yi + 5}Q${(o + i) / 2},${Math.min(yo, yi) + 1} ${o},${yo}Z`, fill, 2.5);
}
function mouth(mood, y) {
  if (mood === 'alarmed') return P(`M92,${y - 1}Q100,${y - 7} 108,${y - 1}Q110,${y + 11} 100,${y + 12}Q90,${y + 11} 92,${y - 1}Z`, '#5e1a17', 3);
  if (mood === 'smug') return P(`M89,${y + 2}Q102,${y + 7} 113,${y - 4}`, 'none', 4) + P(`M111,${y - 7}q4,1 4,5`, 'none', 2.5);
  return P(`M91,${y + 1}Q100,${y + 3} 109,${y + 1}`, 'none', 4);
}

export function portrait(c, mood = 'neutral', colour = '#5c5648') {
  const { coat, trim, skin, hair } = c.palette, L = c.portrait, dark = shade(skin, .84);
  const moods = L.two_faced ? [mood === 'alarmed' ? 'alarmed' : 'smug', mood === 'smug' ? 'neutral' : 'alarmed'] : [mood, mood];
  if (L.two_faced && mood === 'neutral') moods[1] = 'neutral';
  const covered = L.hair !== 'none', bearded = L.hair === 'beard' || L.hair === 'sage';
  const sweat = mood === 'alarmed' ? P('M150,88C156,98 156,104 150,104C144,104 144,98 150,88Z', '#d8ecf2', 2.5) : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" role="img" aria-label="${c.name}, ${mood}">` + backdrop(colour) +
    (L.behind ?? []).map(k => EXTRAS[k]()).join('') +
    P('M82,130V158Q100,170 118,158V130Z', dark) + COATS[L.coat](coat, trim) +
    mirror(P('M66,92C54,86 52,108 66,112Z', skin, 3.5)) + P(FACE, skin) + flat('M112,64C134,70 136,112 104,146C128,134 135,112 134,84C133,72 124,66 112,64Z', dark) +
    (mood === 'smug' ? '' : flat('M74,112h9M117,112h9', 'none', `stroke="#c9705a" stroke-width="5" stroke-linecap="round" opacity=".5"`)) +
    eyes(-1, moods[0]) + eyes(1, moods[1]) + P('M99,98C97,106 94,110 98,113H104', 'none', 3) +
    (bearded ? HAIR[L.hair](hair) + (mood === 'neutral' ? '' : mouth(mood, 124)) : mouth(mood, covered ? 130 : 128) + HAIR[L.hair](hair)) + brow(-1, moods[0], L.brows ?? hair) + brow(1, moods[1], L.brows ?? hair) +
    HATS[L.hat](coat, trim, hair) + (L.front ?? []).map(k => EXTRAS[k]()).join('') + sweat +
    `<rect x="3" y="3" width="194" height="194" fill="none" stroke="${INK}" stroke-width="6"/></svg>`;
}
