import { fairyPresets } from '../../src/data/fairy/presets';
import { fairyFoods } from '../../src/data/fairy/foods';
import { fairySkills } from '../../src/data/fairy/skills';
import { generateFairyTrainingPlan } from '../../src/domain/fairy/fairy-planner';
import { createFairyAutomaticPlan } from '../../src/domain/fairy/fairy-planning-profile';

const preset = fairyPresets.find((preset) => preset.id === 'adventure-l8-darkness');
if (!preset) throw new Error('Missing Loyla');
const includeCrystals = process.argv.includes('--crystals');
const horizons = process.argv
  .slice(2)
  .filter((value) => value !== '--crystals')
  .map(Number);
if (horizons.some((value) => !Number.isSafeInteger(value) || value < 0)) {
  throw new Error('Refresh horizons must be nonnegative safe integers');
}
for (const refreshes of horizons.length ? horizons : [30]) {
  const request = createFairyAutomaticPlan(
    { initialState: preset.state, goals: { skills: 'all' } },
    {
      food: includeCrystals ? 'include-crystals' : 'ordinary',
      maximumRefreshes: refreshes,
    },
    fairyFoods,
  ).requests[0];
  const started = performance.now();
  const generator = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
  let next = generator.next();
  while (!next.done) next = generator.next();
  console.log(
    JSON.stringify({
      refreshes,
      foodCandidates: request.resources.allowedFoods.length,
      elapsedMs: Math.round(performance.now() - started),
      status: next.value.status,
      ...next.value.statistics,
      ...(next.value.status === 'found'
        ? {
            cost: next.value.replay.cost,
            foodSwitches: next.value.foodSwitches,
            compaction: next.value.compaction,
            foodNeeded: next.value.replay.foodNeeded,
          }
        : {}),
    }),
  );
}
