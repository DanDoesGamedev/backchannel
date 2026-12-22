# Decisions (append-only)

Newest at the bottom. Never edit an old entry; add a new one that supersedes it.

| Date | Decision | Why | Supersedes |
|---|---|---|---|
| 2026-12-10 | Straight Diplomacy clone on the classic Europe map; own name and art | Interregnum ideas split into their own game in the hub repo | |
| 2026-12-10 | Dry British political humour; jokes come from each nation's self-mockery; stereotype characters, no real people | Tone for names, commanders and banter | |
| 2026-12-10 | Rules engine first (headless, DATC tests), then local hotseat, then server | Hardest and riskiest part first | |
| 2026-12-10 | Stack proposed as vanilla JS + SVG with Cloudflare Worker + Durable Objects; not final until issue #2 | One JS rules module runs in browser and Worker | |
| 2026-12-15 | Power names: Brexited Isles, Underprussia, Gall, Roaming Empire, Habsbourgeois, The Everwinter, Sublime Port Authority | Dan's picks from the naming brainstorm (`specs/naming.md`, `specs/naming.pdf`) | |
| 2026-12-15 | One single-word leader title per power: The Minister, The Bureaucrat, The Grumbler, The Elector, The Aristocrat, The Pessimist, The Vizier | Short, dry, and one per power; The Mandarin dropped as not British enough | |
| 2026-12-15 | 21 map territories get joke names tied to the locked powers (`data/territories.json`) | Names should echo the final power names | |
| 2026-12-17 | Stack locked (issue #2): vanilla JS + SVG client on GitHub Pages; Cloudflare Worker + one Durable Object per match; the same ES-module rules engine (`src/engine/`) runs in both. Godot dropped | Cheapest path to phone and desktop; one rules module, tested headless | 2026-12-10 stack row |
| 2026-12-17 | MVP login (issue #2): secret seat links (one private URL per seat, no accounts). Cloudflare Access PIN and accounts only if playtest shows a need | Simplest thing that works for a 7-friend playtest | |
| 2026-12-17 | Movement adjudication follows Kruijswijk's published algorithm; convoy paradoxes use the Szykman rule, circular movement succeeds | Issue #6: do not invent a resolution algorithm | |
| 2026-12-17 | Map data: each territory lists `army` and `fleet` neighbours; split coasts key `fleet` by coast and refer to neighbours as `id/coast`. Each map carries `expect` counts and `win_centres`; start units live in `start` (test map) or `data/start.json` (classic) | One format for the validator, engine and later renderer | |
| 2026-12-17 | Illegal orders become holds with a `note`; an army move to a non-adjacent coast is treated as a convoy attempt; fleet to a split coast with two reachable coasts and none named is illegal | Matches DATC behaviour and keeps order entry forgiving | |
| 2026-12-17 | Missing disbands (civil disorder): remove units furthest from a home centre by their own movement graph, fleets before armies on ties, then alphabetical by province id | DATC rule; alphabetical uses ids as the stand-in for province names | |
| 2026-12-17 | Full DATC suite is not yet run: movement cases are written on the 14-territory test map (named by DATC section). The real DATC cases need the classic map (issue #8) | The suite is written for the classic map | |
| 2026-12-21 | 1.0 scope: local pass-and-play only (issues #8 to #11). Online play (#12 to #15), commanders and banter (#18 to #21) and the playtest (#16) are not in 1.0 | Fastest path to something playable; server needs Cloudflare setup | |
| 2026-12-21 | Territory outlines are generated: each province is the Voronoi cell of a hand-placed `pos` point, clipped to `view`. Borders are schematic and adjacency comes from data, not from the drawn shapes | Satisfies "no traced board art" without hand-drawing 75 paths | |
| 2026-12-21 | Hotseat saves to localStorage (`backchannel.save.v1`); each power's orders are held out of view until the season resolves | Issue #11 | |
| 2026-12-21 | Mobile: board is 52dvh on top, panel below; pinch, drag, wheel and +/- buttons zoom. Checked at 390x844 (touch) and 1440x900. Desktop-only limitation: none known | Per repo rule | |
| 2026-12-22 | Commander cast lives in `data/commanders.json` (look, voice, idea, palette, five sample lines); `powers.json` points to it with `commander`. Names follow the design table, with the locked power names | Issues #3, #17, #18 | |
| 2026-12-22 | Interface theme: war-office desk of 1901 (parchment map, engraved coasts, mahogany frame, brass, sealing wax, newspaper title page, telegram-type orders). Fonts are self-hosted: Old Standard TT, Special Elite, UnifrakturCook | Dan asked for a WW1 / old-war-nobility interface; replaces the dark navy and cyan default | |
| 2026-12-22 | Province borders are bent with seeded noise so they look hand-drawn; the tiling and adjacency data do not change | Straight Voronoi edges looked like a tech demo | 2026-12-21 outline row (look only) |
| 2026-12-22 | Counters differ by shape as well as colour: shield with swords = army, lozenge with anchor = fleet | Readable without relying on colour or a letter | |
| 2026-12-22 | On a phone the board closes in on the acting power's units; full place names appear once zoomed in | 75 labels are unreadable at 390 px | |
| 2026-12-22 | Joke place names stay a setting ("Place names: as gossiped") and show on the place card; proper names are the default | Newcomers need the real names to learn the map | |
| 2026-12-22 | The template's art modules (`stack/art`) are not used: they draw canvas sprites, and this game is SVG and DOM | Nothing for them to draw | |
| 2026-12-22 | Commander portraits are SVG strings drawn in code (`src/ui/portrait.js`); each commander's hat, hair, coat and props are data. `node scripts/portraits.mjs` prints a contact sheet. Hand-drawn final art can replace them behind the same `portrait(commander, mood, colour)` call | Issue #19 asks for a placeholder first and no paid generator | |
| 2026-12-22 | Banter: `src/engine/banter.js` reads events from the resolved season; `data/lines.json` holds commander × event lines. Supporting or convoying someone makes you friends for 3 seasons, and attacking a friend counts as betrayal | Issue #20 defines betrayal as attacking a letter-friend; pass-and-play has no letters, so help given stands in | |
| 2026-12-22 | Solo mode: any seat can be a person or a computer at Easy, Normal or Hard. Bots (`src/bots/bot.js`, knobs in `data/bots.json`) follow the published DumbBot idea; Hard also tests its plans against guesses at everyone else's orders. Seeded, so a saved game replays the same | Dan chose "Solo mode + sims" | |
| 2026-12-22 | The 14-province map is now for rules tests and the tutorial only. Quick games use a new symmetric map, "The Black Sea Question" (`data/maps/blacksea.json`) | In sims Gall won 58 to 91% on the old map with bold bots; no bot setting fixed it | 2026-12-21 1.0 scope row (map choice only) |
| 2026-12-22 | Default game length: until 1907, most centres wins, a tie is a draw. "To the bitter end" keeps the classic rule | Bots alone never reached 18 centres in the sims; a finishing line makes a solo evening fit | |
| 2026-12-22 | Classic Europe keeps its uneven 1901 start. The setup screen marks seats strong, fair or hard, taken from `specs/balance.md` | Straight clone (10 Dec); the sims show the unevenness, so tell the player | |
| 2026-12-22 | Balance is a test: seeded sims in CI fail if a power runs away with a map or the difficulty order breaks. `node scripts/sim.mjs` writes the full report | Dan asked for difficulty sims | |
