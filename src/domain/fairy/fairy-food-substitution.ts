import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFeedingCatalog } from './fairy-feeding';
import { evaluateFairyGoals } from './fairy-goals';
import { countFairyFoodSwitches } from './fairy-plan-compaction';
import type { FairySearchRequest, FairySearchResult } from './fairy-planner';
import { simulateFairyActions, type FairyPlanAction } from './fairy-simulation';

const substituteQualities = ['bronze', 'silver'] as const;

type Found = Extract<FairySearchResult, { status: 'found' }>;
export interface FairyFoodSubstitution {
  readonly foodId: FairyFoodId;
  readonly index: number;
  readonly quality: 'bronze' | 'silver';
  readonly quantity: number;
  readonly levelAfter: number | null;
  readonly plan: Found;
}

/** Replace one future gold feeding while preserving the validated prefix and final goals. */
export function findFairyFoodSubstitutions(
  request: FairySearchRequest,
  baseline: Found,
  completed: number,
  index: number,
  catalog: FairyFeedingCatalog,
): readonly FairyFoodSubstitution[] {
  if (!Number.isSafeInteger(index) || index < completed) return [];
  const original = baseline.actions[index];
  if (original?.type !== 'feed') return [];
  const food = catalog.foods.find(({ id }) => id === original.foodId);
  if (food?.kind !== 'food' || food.quality !== 'gold') return [];

  const alternatives: FairyFoodSubstitution[] = [];
  const family = food.id.slice(0, -'-gold'.length);
  for (const quality of substituteQualities) {
    const substitute = catalog.foods.find(({ id }) => id === `${family}-${quality}`);
    if (!substitute || !request.resources.allowedFoods.includes(substitute.id)) continue;
    for (let quantity = 1; quantity <= 3; quantity++) {
      if (baseline.actions.length + quantity - 1 > baseline.limits.maxActions) break;
      const replacement = Array.from({ length: quantity }, (): FairyPlanAction => ({
        type: 'feed',
        foodId: substitute.id,
      }));
      const actions = [
        ...baseline.actions.slice(0, index),
        ...replacement,
        ...baseline.actions.slice(index + 1),
      ];
      const replay = simulateFairyActions({ ...request, actions }, catalog);
      if (replay.status !== 'simulated') continue;
      // Do not introduce feeding at level 99 where the original plan trained below it.
      if (
        replay.steps.slice(index).some((step, offset) => {
          const previous = baseline.replay.steps[index + Math.max(0, offset - quantity + 1)];
          return (
            step.action.type === 'feed' &&
            step.before.level === 99 &&
            (offset < quantity || previous.before.level !== 99)
          );
        })
      )
        continue;
      const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
      if (goals.status !== 'satisfied') continue;
      const { compaction: _compaction, refinement: _refinement, ...originalPlan } = baseline;
      alternatives.push({
        foodId: substitute.id,
        index,
        quality,
        quantity,
        levelAfter: replay.steps[index + quantity - 1].state.level,
        plan: {
          ...originalPlan,
          actions,
          replay,
          goals,
          foodSwitches: countFairyFoodSwitches(actions),
          optimality: 'not-proven',
        },
      });
      break;
    }
  }
  return alternatives;
}

/** Scan remaining occurrences and retain the smallest valid replacement of each quality. */
export function* scanFairyFoodSubstitutions(
  request: FairySearchRequest,
  baseline: Found,
  completed: number,
  goldId: FairyFoodId,
  catalog: FairyFeedingCatalog,
): Generator<void, readonly FairyFoodSubstitution[], void> {
  const family = goldId.slice(0, -'-gold'.length);
  const qualities = substituteQualities.filter((quality) =>
    request.resources.allowedFoods.some((id) => id === `${family}-${quality}`),
  );
  if (!qualities.length) return [];
  const best = new Map<FairyFoodSubstitution['quality'], FairyFoodSubstitution>();
  for (let index = completed; index < baseline.actions.length; index++) {
    const action = baseline.actions[index];
    if (action.type !== 'feed' || action.foodId !== goldId) continue;
    for (const option of findFairyFoodSubstitutions(request, baseline, completed, index, catalog)) {
      const previous = best.get(option.quality);
      if (!previous || option.quantity < previous.quantity) best.set(option.quality, option);
    }
    if (qualities.every((quality) => best.get(quality)?.quantity === 1)) break;
    yield;
  }
  return qualities.flatMap((quality) => {
    const option = best.get(quality);
    return option ? [option] : [];
  });
}
