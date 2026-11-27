import { fairyPresets } from '../../src/data/fairy/presets';
import { fairyFoods } from '../../src/data/fairy/foods';
import { resolveFairyPreset } from '../../src/domain/fairy/fairy-presets';
import type { FairySearchRequest } from '../../src/domain/fairy/fairy-planner';
import { loylaCrystalRoute } from '../../src/domain/fairy/testing/fairy-reference-routes';

const preset = fairyPresets.find((preset) => preset.id === 'adventure-a3-fire');
if (!preset) throw new Error('Missing benchmark preset');
const base: FairySearchRequest = {
  initialState: resolveFairyPreset(preset),
  goals: { skills: [], minimumLevel: 99 },
  resources: {
    mode: 'unlimited',
    allowedFoods: ['weird-egg-bronze'],
    allowGratitudeCrystals: false,
  },
  limits: { maxActions: 100, maxAdditionalRefreshes: 1, maxExpansions: 1000 },
};
const route = loylaCrystalRoute();
export const fairyBenchmarkCases: readonly {
  readonly id: string;
  readonly request: FairySearchRequest;
}[] = [
  { id: 'one-food-level-99', request: base },
  {
    id: 'six-foods-level-50',
    request: {
      ...base,
      goals: { skills: [], minimumLevel: 50 },
      resources: {
        ...base.resources,
        allowedFoods: [
          'meat-bronze',
          'meat-silver',
          'meat-gold',
          'weird-egg-bronze',
          'weird-egg-silver',
          'weird-egg-gold',
        ],
      },
    },
  },
  {
    id: 'loyla-crystal-build',
    request: {
      ...base,
      initialState: route.initialState,
      resources: route.resources,
      goals: {
        skills: ['magic-fountain-plus'],
        buildSkills: ['magic-fountain-plus'],
        magic: ['bombos', 'bombos'],
      },
      limits: { maxActions: 153, maxAdditionalRefreshes: 4, maxExpansions: 2000 },
    },
  },
  {
    id: 'all-foods-level-50',
    request: {
      ...base,
      goals: { skills: [], minimumLevel: 50 },
      resources: {
        mode: 'unlimited',
        allowedFoods: fairyFoods.map((food) => food.id),
        allowGratitudeCrystals: true,
      },
      limits: { maxActions: 100, maxAdditionalRefreshes: 1, maxExpansions: 250 },
    },
  },
];
