import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairyPresets } from '../../data/fairy/presets';
import { createFairyAutomaticPlan } from './fairy-planning-profile';

const input = { initialState: fairyPresets[0].state, goals: { skills: 'all' as const } };
describe('automatic planning profiles', () => {
  it('plans the entire ordinary catalog and derives action limits from finite horizons', () => {
    const plan = createFairyAutomaticPlan(
      input,
      { food: 'ordinary' },
      fairyFoods,
    );
    expect(plan.automaticStages).toBe(2);
    expect(plan.requests.map((entry) => entry.limits)).toEqual([
      { maxAdditionalRefreshes: 30, maxActions: 3068, maxExpansions: 250 },
      { maxAdditionalRefreshes: 30, maxActions: 3068, maxExpansions: 1000 },
      { maxAdditionalRefreshes: 40, maxActions: 4058, maxExpansions: 3000 },
    ]);
    for (const request of plan.requests) {
      expect(request.resources.allowedFoods).toEqual(
        fairyFoods
          .filter((food) => food.kind === 'food')
          .map((food) => food.id)
          .sort(),
      );
      expect(request.resources.allowGratitudeCrystals).toBe(false);
    }
    expect(
      createFairyAutomaticPlan(
        input,
        { food: 'ordinary' },
        [...fairyFoods].reverse(),
      ),
    ).toEqual(plan);
  });
  it('preserves personal limits and exclusions in every stage including zero refreshes', () => {
    for (const maximumRefreshes of [0, 3, 11]) {
      const plan = createFairyAutomaticPlan(
        input,
        {
          food: 'ordinary',
          maximumRefreshes,
          excludedFoods: ['meat-gold'],
        },
        fairyFoods,
      );
      for (const request of plan.requests) {
        expect(request.limits.maxAdditionalRefreshes).toBe(maximumRefreshes);
        expect(request.limits.maxActions).toBe((maximumRefreshes + 1) * 98 + maximumRefreshes);
        expect(request.resources.allowedFoods).not.toContain('meat-gold');
      }
    }
    expect(() =>
      createFairyAutomaticPlan(
        input,
        { food: 'ordinary', maximumRefreshes: -1 },
        fairyFoods,
      ),
    ).toThrow();
  });
  it('retains stock, requires explicit crystal permission, and never turns inventory into free food', () => {
    const inventory = [
      { foodId: 'meat-gold' as const, quantity: 140 },
      { foodId: 'gratitude-crystal-darkness-gold' as const, quantity: 239 },
    ];
    const profile = { food: 'inventory' as const, inventory };
    const ordinary = createFairyAutomaticPlan(input, profile, fairyFoods);
    expect(ordinary.requests.map(({ limits }) => limits.maxExpansions)).toEqual([500, 2000, 6000]);
    expect(ordinary.requests[0].resources.allowedFoods).toEqual(['meat-gold']);
    const withCrystals = createFairyAutomaticPlan(
      input,
      { ...profile, allowInventoryCrystals: true },
      fairyFoods,
    );
    for (const request of withCrystals.requests) {
      expect(request.resources.mode).toBe('inventory');
      if (request.resources.mode !== 'inventory') throw new Error('Expected stock');
      expect(request.resources.inventory).toEqual([...inventory].reverse());
      expect(request.resources.allowedFoods).toEqual(inventory.map((entry) => entry.foodId).sort());
    }
    expect(
      createFairyAutomaticPlan(
        input,
        { ...profile, inventory: [...inventory].reverse(), allowInventoryCrystals: true },
        [...fairyFoods].reverse(),
      ),
    ).toEqual(withCrystals);
    expect(() =>
      createFairyAutomaticPlan(input, { food: 'inventory' }, fairyFoods),
    ).toThrow();
  });
});
