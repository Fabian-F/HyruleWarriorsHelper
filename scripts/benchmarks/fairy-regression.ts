import { spawnSync } from 'node:child_process';
import {
  closeSync,
  existsSync,
  mkdtempSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

type Status =
  'found' | 'search-limit' | 'unreachable-within-limits' | 'incomplete' | 'invalid' | 'cancelled';
interface Cost {
  readonly additionalRefreshes: number;
  readonly foodPieces: number;
  readonly farmedPieces?: number;
  readonly farmedFamilies?: number;
  readonly unconfirmedFamilies?: number;
  readonly foodSwitches?: number;
}
type Outcome =
  { readonly status: 'found'; readonly cost: Cost } | { readonly status: Exclude<Status, 'found'> };
type Results = Record<string, Outcome>;
interface Baseline {
  readonly version: 1;
  readonly reference: Results;
  readonly best: Results;
}
interface BenchmarkRow {
  readonly status: Status;
  readonly cost?: Cost;
  readonly foodSwitches?: number;
  readonly refreshSaving?: BenchmarkRow;
}
type Identifier = 'id' | 'group' | 'crystals' | 'refreshes' | 'improvementBudget';

const suites: readonly {
  readonly name: string;
  readonly script: string;
  readonly key: Identifier;
  readonly args?: readonly string[];
}[] = [
  { name: 'planner', script: 'fairy-planner', key: 'id' },
  { name: 'reference', script: 'fairy-refresh-reference', key: 'group' },
  { name: 'inventory', script: 'fairy-mixed-inventory', key: 'crystals' },
  { name: 'demand/ordinary', script: 'fairy-food-demand', key: 'refreshes' },
  { name: 'demand/crystals', script: 'fairy-food-demand', key: 'refreshes', args: ['--crystals'] },
  { name: 'refinement', script: 'fairy-refinement', key: 'improvementBudget' },
  { name: 'practical', script: 'fairy-practical', key: 'id' },
];

const file = new URL('./fairy-benchmark-results.json', import.meta.url);
const root = fileURLToPath(new URL('../../', import.meta.url));

function outcome(row: BenchmarkRow): Outcome {
  switch (row.status) {
    case 'found': {
      const cost = row.cost && {
        ...row.cost,
        ...(row.foodSwitches !== undefined && { foodSwitches: row.foodSwitches }),
      };
      if (
        !cost ||
        !Number.isSafeInteger(cost.additionalRefreshes) ||
        !Number.isSafeInteger(cost.foodPieces) ||
        Object.values(cost).some((value) => !Number.isSafeInteger(value) || value < 0)
      )
        throw new Error('Invalid benchmark cost');
      return { status: 'found', cost };
    }
    case 'search-limit':
    case 'unreachable-within-limits':
    case 'incomplete':
      return { status: row.status };
    default:
      throw new Error(`Unexpected benchmark status: ${row.status}`);
  }
}

function compareCosts(a: Cost, b: Cost): number {
  return (
    (a.unconfirmedFamilies ?? 0) - (b.unconfirmedFamilies ?? 0) ||
    (a.farmedPieces ?? 0) - (b.farmedPieces ?? 0) ||
    a.additionalRefreshes - b.additionalRefreshes ||
    a.foodPieces - b.foodPieces ||
    (a.farmedFamilies ?? 0) - (b.farmedFamilies ?? 0) ||
    (a.foodSwitches ?? 0) - (b.foodSwitches ?? 0)
  );
}

// The score includes a separate cost for resetting the fairy and for acquiring missing food.
function effort(cost: Cost): number {
  return (
    cost.foodPieces +
    33 * cost.additionalRefreshes +
    (cost.farmedPieces ?? 0) +
    (cost.farmedFamilies ?? 0) +
    (cost.unconfirmedFamilies ?? 0)
  );
}

function change(previous: Outcome, current: Outcome): number {
  if (previous.status !== 'found') return current.status === 'found' ? 1 : 0;
  if (current.status !== 'found') return -1;
  const before = effort(previous.cost);
  const after = effort(current.cost);
  if (before === after) {
    const oldSwitches = previous.cost.foodSwitches;
    const newSwitches = current.cost.foodSwitches;
    if (oldSwitches !== undefined && newSwitches !== undefined)
      return (oldSwitches - newSwitches) / (100 * Math.max(1, oldSwitches, newSwitches));
  }
  return (before - after) / Math.max(1, before, after);
}

function describe(result: Outcome): string {
  if (result.status !== 'found') return result.status;
  const {
    additionalRefreshes,
    foodPieces,
    farmedPieces,
    farmedFamilies,
    unconfirmedFamilies,
    foodSwitches,
  } = result.cost;
  return [
    `${additionalRefreshes} refreshes`,
    `${foodPieces} food`,
    ...(farmedPieces === undefined ? [] : [`${farmedPieces} farmed`]),
    ...(farmedFamilies === undefined ? [] : [`${farmedFamilies} farm families`]),
    ...(unconfirmedFamilies === undefined ? [] : [`${unconfirmedFamilies} unconfirmed unlocks`]),
    ...(foodSwitches === undefined ? [] : [`${foodSwitches} switches`]),
  ].join(', ');
}

function runScript(script: string, args: readonly string[]): string {
  const directory = mkdtempSync(join(tmpdir(), 'fairy-benchmark-'));
  const output = join(directory, 'output.jsonl');
  try {
    const stdout = openSync(output, 'w');
    try {
      const result = spawnSync(process.execPath, ['--import', 'tsx', script, ...args], {
        cwd: root,
        stdio: ['ignore', stdout, 'inherit'],
      });
      if (result.error) throw result.error;
      if (result.status !== 0) throw new Error(`Benchmark failed: ${script}`);
    } finally {
      closeSync(stdout);
    }
    return readFileSync(output, 'utf8');
  } finally {
    rmSync(directory, { recursive: true });
  }
}

function runBenchmarks(): Results {
  const results: Results = {};
  for (const suite of suites) {
    console.log(`Running ${suite.name}...`);
    const script = fileURLToPath(new URL(`./${suite.script}.ts`, import.meta.url));
    const lines = runScript(script, suite.args ?? [])
      .trim()
      .split('\n');
    for (const line of lines) {
      const row = JSON.parse(line) as BenchmarkRow & Partial<Record<Identifier, string | number>>;
      const key = row[suite.key];
      if (key === undefined) throw new Error(`Missing case ID in ${suite.name}`);
      const id = `${suite.name}/${key}`;
      if (Object.hasOwn(results, id)) throw new Error(`Duplicate benchmark case: ${id}`);
      const initial = outcome(row);
      const refined = row.refreshSaving && outcome(row.refreshSaving);
      results[id] =
        refined?.status === 'found' &&
        (initial.status !== 'found' || compareCosts(refined.cost, initial.cost) < 0)
          ? refined
          : initial;
    }
  }
  return results;
}

function main(): boolean {
  const args = process.argv.slice(2);
  if (
    args.length > 1 ||
    (args.length === 1 && !['--record', '--verify-recorded'].includes(args[0]))
  )
    throw new Error('Usage: npm run benchmark:fairy:check [-- --record|--verify-recorded]');
  const record = args[0] === '--record';
  const comparisonFile = process.env['FAIRY_BENCHMARK_BASELINE'] || file;
  if (record && comparisonFile !== file) throw new Error('--record requires the local reference');
  const baseline = existsSync(comparisonFile)
    ? (JSON.parse(readFileSync(comparisonFile, 'utf8')) as Baseline)
    : null;
  if (!baseline && !record) throw new Error('Missing benchmark results. Initialize with --record.');
  if (baseline && baseline.version !== 1) throw new Error('Unsupported benchmark results version');
  const current = runBenchmarks();
  const historicalBest: Results = { ...baseline?.best };
  let total = 0;
  let compared = 0;
  let losses = 0;
  let gains = 0;
  let lostPlans = 0;
  const missing = Object.keys(baseline?.reference ?? {}).filter(
    (id) => !Object.hasOwn(current, id),
  );
  if (missing.length) throw new Error(`Benchmark cases missing: ${missing.join(', ')}`);
  for (const [id, result] of Object.entries(current)) {
    const before = baseline?.reference[id];
    const best = historicalBest[id];
    if (
      !best ||
      (result.status === 'found' &&
        (best.status !== 'found' || compareCosts(result.cost, best.cost) < 0))
    )
      historicalBest[id] = result;
    if (!before) {
      console.log(`NEW  ${id}: ${describe(result)}`);
      continue;
    }
    const delta = change(before, result);
    total += delta;
    compared++;
    if (delta < 0) losses++;
    if (delta > 0) gains++;
    if (before.status === 'found' && result.status !== 'found') lostPlans++;
    if (JSON.stringify(before) !== JSON.stringify(result)) {
      const sign = delta > 0 ? '+' : delta < 0 ? '-' : '=';
      console.log(`${sign}    ${id}: ${describe(before)} -> ${describe(result)}`);
    }
    if (
      best?.status === 'found' &&
      result.status === 'found' &&
      compareCosts(result.cost, best.cost) > 0
    )
      console.log(`BEST ${id}: ${describe(best)}`);
  }
  const average = compared ? (100 * total) / compared : 0;
  console.log(
    `${Object.keys(current).length} cases, ${gains} improved, ${losses} regressed, average change ${average.toFixed(2)}%`,
  );
  if (lostPlans || (losses && total <= 1e-10)) {
    console.error(
      lostPlans
        ? 'A previously solvable case lost its plan.'
        : 'Regressions were not offset by larger gains.',
    );
    return false;
  }
  const results: Baseline = { version: 1, reference: current, best: historicalBest };
  if (record) {
    writeFileSync(file, JSON.stringify(results, null, 2) + '\n');
    console.log('Recorded reference and per-case best results.');
  }
  if (args[0] === '--verify-recorded') {
    const recorded = JSON.parse(readFileSync(file, 'utf8')) as Baseline;
    if (JSON.stringify(recorded) !== JSON.stringify(results)) {
      console.error('Benchmark results need to be recorded with --record.');
      return false;
    }
  }
  return true;
}

if (!main()) process.exitCode = 1;
