import { readFileSync } from 'node:fs';
import { fairyPresets } from '../../src/data/fairy/presets';
import { fairyFoods } from '../../src/data/fairy/foods';
import { fairySkills } from '../../src/data/fairy/skills';
import {
  generateFairyTrainingPlan,
  type FairySearchRequest,
} from '../../src/domain/fairy/fairy-planner';

// Read only identities from the checked fixture; no source-provided plan is given to the search.
const reference: unknown = JSON.parse(
  readFileSync(
    new URL('../../src/domain/fairy/testing/pastebin/refresh-paths.json', import.meta.url),
    'utf8',
  ),
);
if (
  !reference ||
  typeof reference !== 'object' ||
  !('groups' in reference) ||
  !Array.isArray(reference.groups)
)
  throw new Error('Invalid reference fixture');
const groupIndex = process.argv.indexOf('--group');
const selectedGroup = groupIndex >= 0 ? process.argv[groupIndex + 1] : undefined;
const budgetIndex = process.argv.indexOf('--max-expansions');
const budget = budgetIndex >= 0 ? Number(process.argv[budgetIndex + 1]) : 1000;
if (!Number.isSafeInteger(budget) || budget < 0) throw new Error('Invalid expansion budget');
for (const group of reference.groups) {
  if (selectedGroup !== undefined && group.id !== selectedGroup) continue;
  const preset = fairyPresets.find((preset) => preset.id === group.presetId);
  if (!preset) throw new Error('Missing reference preset');
  const crystal = fairyFoods.find(
    (food) =>
      food.kind === 'gratitude-crystal' &&
      food.quality === 'gold' &&
      food.personalityElement === preset.state.baseElement,
  );
  if (!crystal) throw new Error('Missing crystal');
  const quantity = 33 * (group.refreshes + 1);
  const request: FairySearchRequest = {
    initialState: preset.state,
    goals: { skills: 'all' },
    resources: {
      mode: 'inventory',
      allowedFoods: [crystal.id],
      allowGratitudeCrystals: true,
      inventory: [{ foodId: crystal.id, quantity }],
    },
    limits: {
      maxActions: quantity + group.refreshes,
      maxAdditionalRefreshes: group.refreshes,
      maxExpansions: budget,
    },
  };
  const generator = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
  let next = generator.next();
  while (!next.done) next = generator.next();
  console.log(
    JSON.stringify({
      group: group.id,
      sourceRefreshes: group.refreshes,
      status: next.value.status,
      ...next.value.statistics,
      ...(next.value.status === 'found'
        ? { cost: next.value.replay.cost, foodSwitches: next.value.foodSwitches }
        : {}),
    }),
  );
}
