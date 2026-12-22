# Backchannel

Seven great powers bargain, promise, and open every order at once. A Diplomacy clone with dry political humour, for the browser.

**Play:** <https://dandoesgamedev.github.io/backchannel.io/>

| Way to play | State |
|---|---|
| Alone, against Easy, Normal or Hard computers | Live |
| Pass one device round the table | Live |
| By post: own devices, private letters, deadlines | Built and tested. Needs a Cloudflare account: [`specs/online-setup.md`](specs/online-setup.md) |

New players start with the Permanent Secretary: seven short lessons on the title page.

## Commands

| Command | Does |
|---|---|
| `npm test` | Rules, computers, balance sims, tutorial, server |
| `npm run validate` | Checks `ddgd.json` and the maps |
| `node scripts/sim.mjs --map classic --games 49 --years 7 --out report.md` | Full balance report. Last one: [`specs/balance.md`](specs/balance.md) |
| `node scripts/itch.mjs` | Builds the itch.io package in `_itch/` |
| `npx wrangler dev --config server/wrangler.jsonc` | Runs the match server locally. Then open the game on localhost with `?server=http://localhost:8787` |

## Releasing

1. Change `version` in `ddgd.json` and merge to `main`
2. `deploy.yml` publishes to GitHub Pages
3. `itch.yml` pushes to itch.io, if the secret `BUTLER_API_KEY` is available and the itch page exists
4. `server.yml` updates the match server, if the Cloudflare secrets are set

## How the hub finds games

The hub scans every **public, non-archived, non-template** DanDoesGamedev repo for a `ddgd.json` at the root.

| `status` | On the hub |
|---|---|
| `live` | Card shown |
| `wip` | Card shown, tagged *in development* |
| `hidden` | Not shown |

## `ddgd.json`

| Field | Required | Meaning |
|---|---|---|
| `title` | yes | Card title |
| `tag` | yes | Short line under the card, e.g. `Walker puzzle · browser` |
| `detail` | yes | One sentence, max 140 characters |
| `status` | yes | `live`, `wip` or `hidden` |
| `version` | yes | e.g. `"1.0"` (no leading v). Shown as tiny `Title v1.0` text bottom-right while playing. Convention: `0.1` new, `0.2` in development, `1.0` live |
| `order` | no | Lower numbers come first (default 100) |
| `url` | no | Play link if not this repo's Pages URL (e.g. itch.io) |

## Version badge

`index.html` loads `/ddgd-version.js` from the hub. It reads `title` and `version` from this game's `ddgd.json` and shows them in very small text at the bottom right. Bump `version` when you ship a notable update.

If it covers something of yours:

- **Fixed element in the corner** (e.g. a Quit button): `:root { --ddgd-version-bottom: 40px; }`
- **Bottom bar that changes height**: add `data-ddgd-bottom-bar` to it; the badge stays above it

## Layout

| Path | What |
|---|---|
| `index.html`, `game.js`, `style.css` | The page and its screens |
| `specs/design.md` | Design plan: loop, rules, data schemas, MVP, roadmap (template to fill in) |
| `specs/decisions.md` | Append-only decisions log |
| `.github/ISSUE_TEMPLATE/` | **Epic** (one per game) and **Feature** (one thing per issue) |
| `data/` | Content as JSON (cards, units, levels) and `tunables.json` for feel constants |
| `scripts/validate-manifest.mjs` | Manifest check, run in CI |
| `scripts/validate-map.mjs` | Map and start-position check, run in CI (`npm run validate`) |
| `src/engine/` | Rules engine: adjudicator, retreats, builds, banter events. Pure JS, no UI |
| `src/season.js` | Resolves one season, for the page and for the server |
| `src/bots/` | Computer players. Their knobs are in `data/bots.json` |
| `src/ui/` | Board, order entry, portraits, dialogue, sound, settings, tutorial helpers, by-post screens |
| `server/` | Match server for play by post (Cloudflare Worker) |
| `data/maps/` | Classic Europe (75 provinces), The Black Sea Question (15), and the 14-province training map |
| `data/tutorial.json`, `data/lines.json`, `data/commanders.json` | Lessons, banter, cast |
| `.github/workflows/deploy.yml` | Check on PRs; check and deploy on `main` |

## Gameplay screenshots

The hub carousel shows 2-3 gameplay frames per live game, crossfading while its card is focused. They are captured by the hub's **Capture gameplay shots** workflow from the deployed game, using the `shots` block in `ddgd.json`. It re-captures whenever this repo gets a new commit (about 10 minutes later, once Pages has deployed).

```json
"shots": {
  "steps":   [ { "click": "#btnPlay" }, { "text": "Level 1" }, { "wait": 3000 } ],
  "count":   3,
  "every":   2500,
  "between": [ { "down": "KeyD" } ],
  "clip":    "canvas"
}
```

| Field | Meaning |
|---|---|
| `steps` | Run once after load to get into gameplay: `click` (CSS selector), `text` (click visible text), `wait` (ms), `down` / `up` / `press` (key), `mouse` ([x, y]) |
| `count` | Frames to save (default 3) |
| `every` | Ms between frames (default 2500) |
| `between` | Steps run between frames, e.g. move the player |
| `clip` | Capture only this element (usually `canvas`) instead of the whole page |

Without a `shots` block a live game falls back to a single `assets/games/<slug>.jpg` on the hub, or a plain colour.
