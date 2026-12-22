# Backchannel: Design

> **One line:** seven great powers bargain by letter, then every order resolves at once each season; played by post, for dry political laughs.

| Status | Size | Players | Stack | Based on |
|---|---|---|---|---|
| Live (1.1); by post built, not switched on | multi-week (about 8 to 12 weekends) | 1 to 7: alone, one device, or by post | Vanilla JS + SVG; Cloudflare Worker + Durable Objects | Diplomacy (board game), clone |

**Kill if:** players stop sending letters by turn 3.

Full plan: [`Backchannel_Development_Plan.pdf`](Backchannel_Development_Plan.pdf). Tone and cast: [`Backchannel_Tone_and_Cast.pdf`](Backchannel_Tone_and_Cast.pdf). Naming prompt: [`Backchannel_Naming_Prompt.md`](Backchannel_Naming_Prompt.md).

---

## 1. Core loop
- **Hook:** all orders resolve at once, so you must trust (or betray) people you only talk to by letter.
- **Season:** letters, then secret orders, then resolution, then retreats, then (autumn) builds.
- **Win state:** hold 18 of the 34 supply centres (classic rule).
- **Fail state:** lose all your units and centres.

## 2. Decisions made
- Straight clone: classic Europe map, seven classic powers, standard rules.
- Own name and own drawn art: no board-game art, no trademarked name.
- Rules engine is a pure JS module with no UI and no network, tested headless against DATC cases. The same module runs in the browser and in the Worker.
- Local hotseat build first; server last.
- Interregnum (economy and politics variant) is a separate game in the hub repo (dandoesgamedev.github.io#214) that will reuse this engine after the first playtest.

## 3. Tone and cast
- **Vibe:** dark political humour, dry British sarcasm (Yes Minister). Gentlemanly warfare with an almost Cold War feel. 1901 kept.
- **Rule:** each power's jokes come from how that nation mocks itself, not outsider stereotypes. Stereotype characters only; no real people.
- **Power names (locked 2026-12-15, issue #17):** Brexited Isles, Underprussia, Gall, Roaming Empire, Habsbourgeois, The Everwinter, Sublime Port Authority. See `specs/naming.md` and `data/powers.json`.

| Power | Commander | Self-mockery it draws on |
|---|---|---|
| Tutorial host | The Permanent Secretary | Yes Minister civil service |
| Brexited Isles | The Apologising Admiral | Understatement, self-deprecation |
| Underprussia | Colonel Verspätung | Late trains, forms in triplicate (Loriot) |
| Gall | Général Grognon | Complaining as national sport (râler) |
| Roaming Empire | Il Commendatore | Art of getting by; short-lived cabinets |
| Habsbourgeois | The Duel Monarchs | Viennese grumbling charm plus a gloomy co-monarch; double paperwork |
| The Everwinter | The Fatalist Marshal | "Avos": hope it works out |
| Sublime Port Authority | The Backwards Hodja | Nasreddin Hodja, fine mockery |

Commanders are Advance Wars-like anime portraits (our own designs). They represent players and banter during turn resolution (issues #18 to #21).

## 4. Content as data

| File | One row is | Key fields |
|---|---|---|
| `data/powers.json` | one power | `id`, `power`, `name`, `leader_title` (add `colour`, `commander`) |
| `data/maps/*.json` | one map | territories, adjacency, coasts, supply and home centres |
| `data/commanders.json` | one commander | `id`, `power`, `name`, `title`, `palette`, voice notes |
| `data/lines.json` | one event | commander x event, several lines each |

## 5. Phases (issue numbers)

| Phase | Goal | Issues |
|---|---|---|
| 0 Decide | Stack, login, classic start data | #2, #3 |
| 1 Rules | Adjudicator on a 12-territory test map | #4 to #7 |
| 2 Local play | Classic map, SVG, tap orders, hotseat | #8 to #11 |
| 3 Online | Matches, hidden orders, deadlines, letters, alerts | #12 to #15 |
| 3b Tone | Names, cast, portraits, banter, tutorial | #17 to #21 |
| 4 Test | Seven-player playtest | #16 |
