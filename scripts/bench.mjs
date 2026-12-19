// Runs the suite as 1, 2 and 4 shards, with fullyParallel off and on, REPS times each.
// Every shard runs with one worker, one after another on this machine, so each shard's
// time stands in for a separate CI machine. Raw Playwright JSON reports go to reports/raw/.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const REPS = Number(process.env.REPS || 3);
const modes = [{ name: 'file-level', env: '0' }, { name: 'test-level', env: '1' }];
const shardTotals = [1, 2, 4];
mkdirSync('reports/raw', { recursive: true });

const runs = [];
for (let rep = 1; rep <= REPS; rep++) {
  for (const mode of modes) {
    for (const total of shardTotals) {
      for (let index = 1; index <= total; index++) {
        const file = `reports/raw/${mode.name}-${index}of${total}-rep${rep}.json`;
        spawnSync('npx', ['playwright', 'test', `--shard=${index}/${total}`, '--workers=1', '--retries=0', '--reporter=json'], {
          stdio: ['ignore', 'ignore', 'inherit'], shell: true,
          env: { ...process.env, FULLY_PARALLEL: mode.env, PLAYWRIGHT_JSON_OUTPUT_NAME: file },
        });
        const r = JSON.parse(readFileSync(file, 'utf8'));
        const s = r.stats;
        let testMs = 0;
        const walk = (suite) => { for (const sp of suite.specs || []) for (const t of sp.tests) for (const res of t.results) testMs += res.duration; for (const c of suite.suites || []) walk(c); };
        r.suites.forEach(walk);
        const run = { rep, mode: mode.name, total, index, tests: s.expected + s.unexpected + s.flaky, failed: s.unexpected, durationMs: Math.round(s.duration), testMs, version: r.config.version };
        runs.push(run);
        console.log(`rep ${rep} ${mode.name} shard ${index}/${total}: ${run.tests} tests, ${(run.durationMs / 1000).toFixed(1)} s`);
      }
    }
  }
}
writeFileSync('reports/runs.json', JSON.stringify(runs, null, 2));

const median = (a) => { const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const rows = [];
for (const mode of modes) for (const total of shardTotals) {
  const per = [];
  for (let rep = 1; rep <= REPS; rep++) {
    const shards = runs.filter(r => r.rep === rep && r.mode === mode.name && r.total === total);
    per.push({ wall: Math.max(...shards.map(r => r.durationMs)), runner: shards.reduce((a, r) => a + r.durationMs, 0), fastest: Math.min(...shards.map(r => r.durationMs)), shards: shards.map(r => `${r.tests}t/${(r.durationMs / 1000).toFixed(1)}s`).join(', ') });
  }
  rows.push({ mode: mode.name, total, wall: median(per.map(p => p.wall)), runner: median(per.map(p => p.runner)), fastest: median(per.map(p => p.fastest)), example: per[0].shards });
}
for (const row of rows) {
  const base = rows.find(r => r.mode === row.mode && r.total === 1).wall;
  row.speedup = base / row.wall; row.efficiency = base / (row.total * row.wall);
}
const fmt = (ms) => (ms / 1000).toFixed(1);
const table = ['| Distribution | Shards | Wall-clock (s) | Total runner time (s) | Fastest shard (s) | Speedup | Efficiency | Shards in rep 1 (tests/time) |', '|---|---|---|---|---|---|---|---|',
  ...rows.map(r => `| ${r.mode} | ${r.total} | ${fmt(r.wall)} | ${fmt(r.runner)} | ${fmt(r.fastest)} | ${r.speedup.toFixed(2)}x | ${(r.efficiency * 100).toFixed(0)}% | ${r.example} |`)];
writeFileSync('reports/summary.md', `# Sharding demo results\n\nRun on ${new Date().toISOString().slice(0, 10)} with Playwright ${runs[0].version}. ${REPS} repetitions, medians shown. One worker per shard, retries off. Shards ran one after another on one machine, so each shard's time stands in for a separate CI machine. Wall-clock is the slowest shard. Total runner time is the sum of all shards. Times are Playwright's run duration from each JSON report and exclude CI provisioning, dependency install and browser install. Efficiency = one-shard time / (shards x slowest shard).\n\n${table.join('\n')}\n`);
console.log('\n' + table.join('\n'));
