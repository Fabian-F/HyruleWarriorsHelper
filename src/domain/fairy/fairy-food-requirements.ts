import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFoodQuantity, FairyPlanAction } from './fairy-simulation';

export interface FairyFoodRequirement {
  readonly foodId: FairyFoodId;
  readonly quantity: number;
  /** Stock at the current action, not the original calculation. */
  readonly currentStock: number | null;
  readonly afterPlan: number | null;
}
/** Summarize a validated route; never reorder or replace its feeding actions. */
export function getFairyFoodRequirements(
  actions: readonly FairyPlanAction[],
  completed: number,
  finalInventory: readonly FairyFoodQuantity[] | null,
  foodToFarm: readonly FairyFoodQuantity[] = [],
): readonly FairyFoodRequirement[] {
  if (!Number.isSafeInteger(completed) || completed < 0 || completed > actions.length) {
    throw new Error('Completed prefix is outside the plan');
  }
  const needed = new Map<FairyFoodId, number>();
  for (const action of actions.slice(completed)) {
    if (action.type === 'feed') needed.set(action.foodId, (needed.get(action.foodId) ?? 0) + 1);
  }
  return [...needed]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([foodId, quantity]) => {
      const afterPlan =
        finalInventory === null
          ? null
          : (finalInventory.find((food) => food.foodId === foodId)?.quantity ?? 0);
      // Stock is used first, so farmed pieces are the last feedings of this variant.
      const farmed = foodToFarm.find((food) => food.foodId === foodId)?.quantity ?? 0;
      return {
        foodId,
        quantity,
        afterPlan,
        currentStock: afterPlan === null ? null : afterPlan + Math.max(0, quantity - farmed),
      };
    });
}
