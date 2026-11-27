import { createHash } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { fairyFoods } from '../../src/data/fairy/foods';
import { fairySkills } from '../../src/data/fairy/skills';
import { generateFairyTrainingPlan } from '../../src/domain/fairy/fairy-planner';
import { fairyBenchmarkCases } from './fairy-cases';

// Timings are observations only, never a stopping condition or a route tie-breaker.
for (const { id, request } of fairyBenchmarkCases) {
  const start = performance.now();
  const generator = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
  let next = generator.next();
  while (!next.done) next = generator.next();
  const result = next.value;
  console.log(
    JSON.stringify({
      id,
      status: result.status,
      resultSha256: createHash('sha256').update(JSON.stringify(result)).digest('hex'),
      ...result.statistics,
      elapsedMs: Math.round(performance.now() - start),
      heapUsedMiB: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
      ...(result.status === 'found'
        ? {
            cost: result.replay.cost,
            foodSwitches: result.foodSwitches,
            optimality: result.optimality,
          }
        : {}),
    }),
  );
}
