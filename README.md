[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/miqdadvu-source/token-radar-01/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/miqdadvu-source/token-radar-01/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

# Token Radar

A dashboard that ranks pre-token DeFi protocols by implied value, for the
[make.fun token-radar-01 bounty](https://make.fun/bounty/token-radar-01).

The entry is `main.ts` (Node 22, standard library only). It reads the sealed
snapshot from `/input/snapshot.json`, scores every rankable pre-token protocol
with the radar-3 model, and writes `/output/board.json`, `/output/data.js`,
the dashboard and screenshots, and `/output/dossier.json`.

**The model.** Implied value = TVL × category multiple × growth multiplier ×
maturity multiplier. The category multiple is the median market-cap-per-TVL of
the token-having protocols in the same category, computed from the snapshot
itself: each ratio is winsorized to 0.01–2.00x first, so one outlier cannot set
a price, and the multiple is winsorized to 0.05–1.0. A category with at least
three trading comparables takes its own median; a thinner one blends its median
with the global median of 0.2138x, (n × median + 3 × global) / (n + 3), so thin
evidence moves the price only part of the way from the market; a category with
no trading comparables uses the global median. Growth is the seven-day TVL
change, clamped to −60%…+120% and weighted 0.5. Maturity grows with the age
of the protocol since it was first listed, from 0.6 to 1.0 over three years.
No protocol name is special-cased. The board holds 203 rows: the 40 watchlist
protocols plus 163 early pre-token protocols. Live-token protocols are set
aside and used only as comparables.

**The dashboard** (`dashboard/`) is a dark radar console: a sortable,
filterable board with search, category, chain and minimum-TVL filters, a
pre-token/live-token switch, and a detail drawer for each protocol with the
model's inputs, its same-category comparables, and a six-step farm plan with
costs and times. Every multiple shows its basis — its category's own median,
a blend with the global median, or the global median — so a reader can see
how much evidence stands behind each price.

**Run it locally:**

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input <kit>/input/snapshot.json
```

The run is deterministic: two runs write byte-identical bytes.

Implied value is the entry's own claim from the snapshot's figures, never a
price and never a prediction that a token launches. Farm steps are a plan for
a reader to follow at their own risk, with their own wallet, and never
financial advice.
