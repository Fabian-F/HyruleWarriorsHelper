import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPresets } from '../../data/fairy/presets';
import { createFairyAutomaticPlan } from './fairy-planning-profile';
import { getFairyPlanQuality } from './fairy-plan-quality';

const preset = fairyPresets.find((entry) => entry.id === 'adventure-l8-darkness');
if (!preset) throw new Error('Missing preset');
const request = createFairyAutomaticPlan(
  { initialState: preset.state, goals: { skills: 'all' } },
  { food: 'include-crystals' },
  fairyFoods,
).requests[0];
const catalog = { foods: fairyFoods, skills: fairySkills };
describe('rule-model quality bounds', () => {
  it('derives eleven refreshes and 363 foods from the actual request without a plan or guide', () => {
    expect(getFairyPlanQuality(request, catalog)).toEqual({
      minimumRefreshes: 11,
      minimumFoodPieces: 363,
      maximumLevelsPerFood: 3,
      startingLevel: 1,
    });
  });
  it('accounts for a partly trained start and lower level gains in allowed foods', () => {
    const bronze = fairyFoods.filter((food) => food.levelGain === 1);
    expect(
      getFairyPlanQuality(
        {
          ...request,
          initialState: {
            ...request.initialState,
            level: 99,
            magic: { effects: ['bombos', 'bombos'], progress: { kind: 'complete' } },
          },
          resources: { ...request.resources, allowedFoods: bronze.map((food) => food.id) },
        },
        catalog,
      ),
    ).toMatchObject({
      minimumRefreshes: 11,
      minimumFoodPieces: 980,
      maximumLevelsPerFood: 1,
      startingLevel: 99,
    });
  });
  it('respects learned skills and declines unknown starting data', () => {
    expect(
      getFairyPlanQuality(
        {
          ...request,
          initialState: {
            ...request.initialState,
            knownSkills: fairySkills.map((skill) => skill.id),
          },
        },
        catalog,
      ),
    ).toMatchObject({ minimumRefreshes: 0, minimumFoodPieces: 0 });
    expect(
      getFairyPlanQuality(
        { ...request, initialState: { ...request.initialState, level: null } },
        catalog,
      ),
    ).toBeUndefined();
  });
});
