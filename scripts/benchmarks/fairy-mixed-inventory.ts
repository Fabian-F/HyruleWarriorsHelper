import { fairyPresets } from '../../src/data/fairy/presets';
import { fairyFoods } from '../../src/data/fairy/foods';
import { fairySkills } from '../../src/data/fairy/skills';
import {
  generateFairyTrainingPlan,
  type FairySearchRequest,
} from '../../src/domain/fairy/fairy-planner';

const preset = fairyPresets.find((preset) => preset.id === 'adventure-l8-darkness');
if (!preset) throw new Error('Missing Loyla');
const quantities = process.argv.slice(2).map(Number);
if (quantities.some((value) => !Number.isSafeInteger(value) || value < 0))
  throw new Error('Invalid crystal stock');
for (const crystals of quantities.length ? quantities : [250, 200, 150, 100]) {
  const request: FairySearchRequest = {
    initialState: preset.state,
    goals: { skills: 'all' },
    resources: {
      mode: 'inventory',
      allowGratitudeCrystals: true,
      allowedFoods: ['gratitude-crystal-darkness-gold', 'meat-gold'],
      inventory: [
        { foodId: 'gratitude-crystal-darkness-gold', quantity: crystals },
        { foodId: 'meat-gold', quantity: 300 },
      ],
    },
    limits: { maxActions: 407, maxAdditionalRefreshes: 11, maxExpansions: 1000 },
  };
  const generator = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
  let next = generator.next();
  while (!next.done) next = generator.next();
  console.log(
    JSON.stringify({
      crystals,
      status: next.value.status,
      ...next.value.statistics,
      ...(next.value.status === 'found'
        ? {
            cost: next.value.replay.cost,
            foodSwitches: next.value.foodSwitches,
            foodNeeded: next.value.replay.foodNeeded,
          }
        : {}),
    }),
  );
}
