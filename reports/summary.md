# Sharding demo results

Run on 2026-12-19 with Playwright 1.63.0. 3 repetitions, medians shown. One worker per shard, retries off. Shards ran one after another on one machine, so each shard's time stands in for a separate CI machine. Wall-clock is the slowest shard. Total runner time is the sum of all shards. Times are Playwright's run duration from each JSON report and exclude CI provisioning, dependency install and browser install. Efficiency = one-shard time / (shards x slowest shard).

| Distribution | Shards | Wall-clock (s) | Total runner time (s) | Fastest shard (s) | Speedup | Efficiency | Shards in rep 1 (tests/time) |
|---|---|---|---|---|---|---|---|
| file-level | 1 | 91.3 | 91.3 | 91.3 | 1.00x | 100% | 58t/99.6s |
| file-level | 2 | 51.2 | 95.8 | 44.6 | 1.78x | 89% | 30t/51.2s, 28t/44.6s |
| file-level | 4 | 37.9 | 93.1 | 11.2 | 2.41x | 60% | 18t/38.8s, 12t/11.6s, 15t/14.2s, 13t/30.8s |
| test-level | 1 | 91.2 | 91.2 | 91.2 | 1.00x | 100% | 58t/94.1s |
| test-level | 2 | 47.4 | 91.9 | 44.4 | 1.92x | 96% | 29t/48.3s, 29t/46.1s |
| test-level | 4 | 31.2 | 93.1 | 13.0 | 2.93x | 73% | 15t/25.0s, 15t/24.8s, 14t/13.2s, 14t/31.4s |
