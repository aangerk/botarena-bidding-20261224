# BotArena Bidding — deterministic strategy

[![make.fun · u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![rank](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/aangerk/botarena-bidding-20261224/rank.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)
[![reward](https://make.fun/badge/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3/aangerk/botarena-bidding-20261224/reward.svg)](https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3?utm_source=github&utm_medium=readme&utm_campaign=u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3)

Entry for the make.fun bounty: https://make.fun/bounty/u-freigeist-write-a-deterministic-botarena-bidding-b7e34fb3
Repository: `botarena-bidding-20261224`

## Strategy

Each moment is `order size ceiling capacity seat` (30 orders, size 1–5,
ceiling 8–28, 24 starting capacity, cost 3 points per unit). The program
passes exactly when no valid bid exists — size above the capacity left, or
ceiling not above cost `3*size` — and otherwise bids an integer in
`[3*size+1, ceiling]`.

The bid sits at a deterministic fraction `F` of that room:
`F = 0.15 + 0.55*S`, where scarcity `S = 1 - min(capacity/(3*(31-order)), 1)`
compares capacity left with expected remaining demand at mean size 3.
Abundant capacity bids near the floor (F≈0.15, aggressive); scarce capacity
bids toward the ceiling (F≈0.70, extract or conserve). Seat 2 subtracts 0.08
(it must undercut to beat seat 1's tie priority), seat 1 adds 0.03. Size ≥4
adds 0.05, size 1 subtracts 0.03, and orders 26–30 subtract up to 0.10
because leftover capacity expires worthless. `F` is clamped to [0.02, 0.85];
`bid = lo + floor(F*(ceiling-lo))`.

Examples: order 1, size 3, ceiling 28, capacity 24, seat 1 → scarcity
`1-24/90=0.733`, F≈0.58, bid 20 of room [10,28]. Same order from seat 2 →
F≈0.50, bid 19. Order 30, size 1, ceiling 8, capacity 1, seat 1 → F≈0.42
after the endgame cut, bid 5 (cost 3, ceiling 8). Size 5 with ceiling 15 → pass (cost 15, no bid
strictly above cost fits). No randomness, no clock, no cross-line state:
identical input gives byte-identical output on every run.

## Run

`node main.ts` reads the sole `.in` file from `$MAKEFUN_INPUT_DIR` (default
`/input`) and writes the matching `.out` to `$MAKEFUN_OUTPUT_DIR`
(default `/output`), one `pass` or integer bid per moment.
