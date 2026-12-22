# Balance report: The Black Sea Question

150 games per row, 7 game-years at most, bots only. Rerun: `node scripts/sim.mjs --map blacksea --games 150 --years 7`

## Which power does the map favour? (all Normal)

| Power | Wins | Average centres | Still alive at the end |
|---|---|---|---|
| austria-hungary | 36% | 3.2 | 97% |
| turkey | 34% | 3.0 | 96% |
| russia | 30% | 2.8 | 95% |

Won outright (5 centres): 54%. Average length: 5.6 years.

## Do the difficulty levels work? (one seat against a field, seats rotate)

| Seat | Field | Wins | Average centres |
|---|---|---|---|
| easy | normal | 16% | 2.3 |
| normal | normal | 28% | 2.9 |
| hard | normal | 71% | 4.2 |
| normal | easy | 63% | 4.1 |
| normal | hard | 10% | 2.0 |

An even split would be 33% wins per seat.

# Balance report: Classic Europe

49 games per row, 7 game-years at most, bots only. Rerun: `node scripts/sim.mjs --map classic --games 49 --years 7`

## Which power does the map favour? (all Normal)

| Power | Wins | Average centres | Still alive at the end |
|---|---|---|---|
| france | 31% | 5.7 | 100% |
| britain | 24% | 5.5 | 100% |
| turkey | 23% | 6.1 | 100% |
| italy | 15% | 5.2 | 100% |
| austria-hungary | 5% | 4.1 | 100% |
| germany | 2% | 4.2 | 98% |
| russia | 1% | 3.2 | 94% |

Won outright (18 centres): 0%. Average length: 7.0 years.

## Do the difficulty levels work? (one seat against a field, seats rotate)

| Seat | Field | Wins | Average centres |
|---|---|---|---|
| easy | normal | 6% | 4.2 |
| normal | normal | 12% | 4.6 |
| hard | normal | 42% | 6.6 |
| normal | easy | 32% | 6.6 |
| normal | hard | 5% | 3.8 |

An even split would be 14% wins per seat.
