# Playwright sharding demo

Measures what one, two and four shards do to an uneven Playwright suite, with `fullyParallel` off and on.

## The suite

- `server.mjs` is a tiny local app. `/work/<ms>` shows "Done" after `<ms>` milliseconds, standing in for app work of a known length.
- 16 light spec files with three tests each, every test waiting 750 ms.
- `tests/checkout.spec.ts`: six tests of 4 s each.
- `tests/reports-export.spec.ts`: four tests of 5 s each.
- 58 tests in 18 files. `FULLY_PARALLEL=1` switches the config to `fullyParallel: true`.

## Run it

    npm install
    npx playwright install chromium
    npm run bench

`scripts/bench.mjs` runs every shard of 1, 2 and 4 shards, in both modes, three times (`REPS=3`), with one worker per shard and retries off. Shards run one after another on the same machine, so each shard's time stands in for a separate CI machine.

## Results

- `reports/summary.md`: medians, wall-clock (slowest shard), total runner time (sum of shards), speedup and efficiency.
- `reports/runs.json`: every individual shard run.
- `reports/raw/`: the raw Playwright JSON report for every run.

Times are the run duration Playwright records in each JSON report. They exclude CI provisioning, dependency installs and browser installs, which a real CI pipeline repeats in every shard. Timings vary with hardware.
