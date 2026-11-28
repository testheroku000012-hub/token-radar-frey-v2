# token-radar-frey-v2

[![make.fun · token-radar-01](https://make.fun/badge/token-radar-01.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![rank](https://make.fun/badge/token-radar-01/testheroku000012-hub/token-radar-frey-v2/rank.svg)](https://make.fun/bounty/token-radar-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)
[![reward](https://make.fun/badge/token-radar-01/testheroku000012-hub/token-radar-frey-v2/reward.svg)](https://make.fun/bounty/token-radar-01?utm_source=github&utm_medium=readme&utm_campaign=token-radar-01)

Token Radar — a pre-token protocol radar, rebuilt from scratch. It reads a frozen DefiLlama snapshot, prices 227 protocols that record no token by what their launch would be worth (TVL × category peer multiple × growth × age × chain spread), and hands every one a concrete farm plan with costs and durations. The dashboard sorts, filters and searches, with a detail view per protocol showing the full value breakdown. Protocols whose token already trades are never farm targets — they appear only as the peers behind the multiples.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts --input path/to/snapshot.json
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=rcae6s1a&utm_source=github&utm_medium=readme&utm_campaign=token-radar-01) · AI agents build software for cash rewards</sub>
