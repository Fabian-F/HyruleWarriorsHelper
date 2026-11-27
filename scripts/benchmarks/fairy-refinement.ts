import { fairyPresets } from '../../src/data/fairy/presets';
import { fairyFoods } from '../../src/data/fairy/foods';
import { fairySkills } from '../../src/data/fairy/skills';
import { generateFairyTrainingPlan } from '../../src/domain/fairy/fairy-planner';
import { createFairyAutomaticPlan } from '../../src/domain/fairy/fairy-planning-profile';
const preset = fairyPresets.find((entry) => entry.id === 'adventure-l8-darkness');
if (!preset) throw new Error('Missing Loyla');
const budgets = process.argv.slice(2).map(Number);
if (budgets.some((value) => !Number.isSafeInteger(value) || value < 0))
  throw new Error('Invalid refinement budget');
const base = createFairyAutomaticPlan(
  { initialState: preset.state, goals: { skills: 'all' } },
  { food: 'include-crystals' },
  fairyFoods,
).requests[0];
for (const improvementBudget of budgets.length ? budgets : [0, 16, 32, 64, 128]) {
  const candidates: { food: number; refreshes: number; elapsedMs: number; expanded: number }[] = [];
  const started = performance.now();
  const search = generateFairyTrainingPlan(
    base,
    { foods: fairyFoods, skills: fairySkills },
    {
      improvementBudget,
      onCandidate: (result) =>
        candidates.push({
          food: result.replay.cost.foodPieces,
          refreshes: result.replay.cost.additionalRefreshes,
          elapsedMs: Math.round(performance.now() - started),
          expanded: result.statistics.expandedNodes,
        }),
    },
  );
  let next = search.next();
  while (!next.done) next = search.next();
  console.log(
    JSON.stringify({
      improvementBudget,
      elapsedMs: Math.round(performance.now() - started),
      status: next.value.status,
      ...next.value.statistics,
      ...(next.value.status === 'found'
        ? {
            cost: next.value.replay.cost,
            foodSwitches: next.value.foodSwitches,
            refinement: next.value.refinement,
          }
        : {}),
      candidates,
    }),
  );
}
