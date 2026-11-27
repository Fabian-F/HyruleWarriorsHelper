import type { FairyFeedingCatalog } from './fairy-feeding';
import { evaluateFairyGoals } from './fairy-goals';
import { FAIRY_TRAITS } from './fairy-personality';
import type { FairySearchRequest } from './fairy-planner';
import { createFairyTraitRouteBound } from './fairy-trait-route-bound';

export interface FairyPlanQuality {
  readonly minimumRefreshes: number;
  readonly minimumFoodPieces: number;
  readonly maximumLevelsPerFood: number;
  readonly startingLevel: number;
}

/** Optimistic bounds derived from the rule model and search inputs.
 * Ignores trait values, stock, magic and final-level goals, which can only add cost.
 */
export function getFairyPlanQuality(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
): FairyPlanQuality | undefined {
  const state = request.initialState;
  if (state.level === null || state.knownSkills === null || state.activeTraits.length !== 5)
    return undefined;
  const mask = (traits: readonly (typeof FAIRY_TRAITS)[number][]) =>
    traits.reduce((value, trait) => value | (1 << FAIRY_TRAITS.indexOf(trait)), 0);
  const active = mask(state.activeTraits.map((entry) => entry.trait));
  const goals = evaluateFairyGoals(state, request.goals, catalog);
  if (goals.status === 'invalid' || goals.missingSkills === null) return undefined;
  const required = catalog.skills
    .filter((skill) => goals.missingSkills?.includes(skill.id))
    .map((skill) => mask(skill.requirements.map((entry) => entry.trait)));
  const minimumRefreshes = createFairyTraitRouteBound(required)(
    active,
    required.filter((entry) => (entry & active) !== entry),
  );
  const maximumLevelsPerFood = Math.max(
    0,
    ...catalog.foods
      .filter(
        (food) =>
          request.resources.allowedFoods.includes(food.id) &&
          (food.kind !== 'gratitude-crystal' || request.resources.allowGratitudeCrystals),
      )
      .map((food) => food.levelGain),
  );
  if (!Number.isFinite(minimumRefreshes) || maximumLevelsPerFood <= 0) return undefined;
  const minimumFoodPieces =
    minimumRefreshes === 0
      ? 0
      : Math.ceil((99 - state.level) / maximumLevelsPerFood) +
        (minimumRefreshes - 1) * Math.ceil(98 / maximumLevelsPerFood);
  return { minimumRefreshes, minimumFoodPieces, maximumLevelsPerFood, startingLevel: state.level };
}
