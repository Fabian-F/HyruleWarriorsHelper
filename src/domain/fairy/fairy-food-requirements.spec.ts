import { describe, expect, it } from 'vitest';
import { getFairyFoodRequirements } from './fairy-food-requirements';
import type { FairyPlanAction } from './fairy-simulation';

const actions: readonly FairyPlanAction[] = [
  { type: 'feed', foodId: 'meat-gold' },
  { type: 'refresh' },
  { type: 'feed', foodId: 'meat-gold' },
  { type: 'feed', foodId: 'gratitude-crystal-darkness-gold' },
];
describe('food requirements for the remaining route', () => {
  it('counts remaining food only and keeps unlimited availability distinct from stock', () => {
    const before = structuredClone(actions);
    expect(getFairyFoodRequirements(actions, 0, null)).toEqual([
      {
        foodId: 'gratitude-crystal-darkness-gold',
        quantity: 1,
        currentStock: null,
        afterPlan: null,
      },
      { foodId: 'meat-gold', quantity: 2, currentStock: null, afterPlan: null },
    ]);
    expect(getFairyFoodRequirements(actions, 1, null)).toEqual(
      getFairyFoodRequirements(actions, 2, null),
    );
    expect(getFairyFoodRequirements(actions, 4, null)).toEqual([]);
    expect(actions).toEqual(before);
  });
  it('reconstructs current stock from final stock plus remaining consumption without double deduction', () => {
    const stock = [
      { foodId: 'meat-gold' as const, quantity: 3 },
      { foodId: 'gratitude-crystal-darkness-gold' as const, quantity: 0 },
    ];
    expect(getFairyFoodRequirements(actions, 1, stock)).toEqual([
      { foodId: 'gratitude-crystal-darkness-gold', quantity: 1, currentStock: 1, afterPlan: 0 },
      { foodId: 'meat-gold', quantity: 1, currentStock: 4, afterPlan: 3 },
    ]);
    expect(getFairyFoodRequirements(actions, 1, [...stock].reverse())).toEqual(
      getFairyFoodRequirements(actions, 1, stock),
    );
    for (const count of [-1, 5, 0.5, NaN])
      expect(() => getFairyFoodRequirements(actions, count, stock)).toThrow();
  });
});
