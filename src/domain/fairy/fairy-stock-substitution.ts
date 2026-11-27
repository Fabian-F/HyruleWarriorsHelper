import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFoodDefinition } from './fairy-catalog.model';
import type { FairyFeedingCatalog } from './fairy-feeding';
import { evaluateFairyGoals } from './fairy-goals';
import { countFairyFoodSwitches } from './fairy-plan-compaction';
import type { FairySearchRequest, FairySearchResult } from './fairy-planner';
import { simulateFairyActions, type FairyPlanAction } from './fairy-simulation';

type Found = Extract<FairySearchResult, { status: 'found' }>;
type Feed = Extract<FairyPlanAction, { type: 'feed' }>;
type Stock = ReadonlyMap<FairyFoodId, number>;

interface Substitution {
  readonly index: number;
  readonly replacement: readonly Feed[];
}

function fitsStock(stock: Stock, actions: readonly Feed[]): boolean {
  const needs = new Map<FairyFoodId, number>();
  for (const { foodId } of actions) {
    const quantity = (needs.get(foodId) ?? 0) + 1;
    if (quantity > (stock.get(foodId) ?? 0)) return false;
    needs.set(foodId, quantity);
  }
  return true;
}

function* levelMatches(
  foods: readonly FairyFoodDefinition[],
  levels: number,
  stock: Stock,
  prefix: readonly Feed[] = [],
): Generator<readonly Feed[], void, void> {
  if (levels === 0) {
    yield prefix;
    return;
  }
  for (const food of foods) {
    if (food.levelGain > levels) continue;
    const next = [...prefix, { type: 'feed', foodId: food.id } as const];
    if (fitsStock(stock, next)) yield* levelMatches(foods, levels - food.levelGain, stock, next);
  }
}

function substitute(
  request: FairySearchRequest,
  plan: Found,
  edits: readonly Substitution[],
  catalog: FairyFeedingCatalog,
): Found | undefined {
  const actions = [...plan.actions];
  let extra = 0;
  for (const { index, replacement } of edits) {
    actions.splice(index + extra, 1, ...replacement);
    extra += replacement.length - 1;
  }
  if (actions.length > request.limits.maxActions) return;
  const replay = simulateFairyActions({ ...request, actions }, catalog);
  if (
    replay.status !== 'simulated' ||
    (replay.cost.farmedPieces ?? 0) >= (plan.replay.cost.farmedPieces ?? 0)
  )
    return;

  extra = 0;
  for (const { index, replacement } of edits) {
    const start = index + extra;
    const steps = replay.steps.slice(start, start + replacement.length);
    if (
      steps.some((step) => step.before.level === 99) ||
      steps.at(-1)?.state.level !== plan.replay.steps[index].state.level
    )
      return;
    extra += replacement.length - 1;
  }
  const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
  if (goals.status !== 'satisfied') return;
  const { compaction: _compaction, refinement: _refinement, ...original } = plan;
  return {
    ...original,
    actions,
    replay,
    goals,
    foodSwitches: countFairyFoodSwitches(actions),
    optimality: 'not-proven',
  };
}

/** Try stocked food across families, including pairs of changes that only work together. */
export function useOtherStockInsteadOfMissingFood(
  request: FairySearchRequest,
  baseline: Found,
  catalog: FairyFeedingCatalog,
): Found {
  if (request.resources.mode !== 'inventory' || !request.resources.allowFarming) return baseline;
  const allowed = new Set(request.resources.allowedFoods);
  const foods = catalog.foods.filter((food) => food.kind === 'food' && allowed.has(food.id));
  const byId = new Map(foods.map((food) => [food.id, food]));
  let plan = baseline;
  // Full replays are the expensive part. Reserve work for pairs even if individual swaps fail.
  let singleBudget = 36;
  let pairBudget = 48;
  while (singleBudget > 0 && plan.replay.foodToFarm?.length) {
    const stock = new Map(
      plan.replay.remainingInventory?.map(({ foodId, quantity }) => [foodId, quantity]),
    );
    const stocked = foods.filter(({ id }) => (stock.get(id) ?? 0) > 0);
    if (!stocked.length) break;
    const missing = new Set(plan.replay.foodToFarm.map(({ foodId }) => foodId));
    const rejected: Substitution[] = [];
    let improved: Found | undefined;
    for (
      let index = plan.actions.length - 1;
      index >= 0 && singleBudget > 0 && !improved;
      index--
    ) {
      const action = plan.actions[index];
      if (action.type !== 'feed' || !missing.has(action.foodId)) continue;
      const food = byId.get(action.foodId);
      if (!food || plan.replay.steps[index].before.level === 99) continue;
      const candidates = stocked.filter((candidate) => candidate.levelGain <= food.levelGain);
      // Try equivalent levels with the same element first, while leaving room for other sorts.
      candidates.sort(
        (a, b) =>
          b.levelGain - a.levelGain ||
          Number(b.personalityElement === food.personalityElement) -
            Number(a.personalityElement === food.personalityElement),
      );
      let tried = 0;
      for (const replacement of levelMatches(candidates, food.levelGain, stock)) {
        if (singleBudget <= 0 || tried++ >= 6) break;
        const edit = { index, replacement };
        singleBudget--;
        improved = substitute(request, plan, [edit], catalog);
        if (improved) break;
        rejected.push(edit);
      }
    }
    for (let first = 0; !improved && first < rejected.length && pairBudget > 0; first++) {
      for (let second = first + 1; second < rejected.length && pairBudget > 0; second++) {
        const later = rejected[first];
        const earlier = rejected[second];
        if (earlier.index === later.index) continue;
        if (!fitsStock(stock, [...earlier.replacement, ...later.replacement])) continue;
        pairBudget--;
        improved = substitute(request, plan, [earlier, later], catalog);
        if (improved) break;
      }
    }
    if (!improved) break;
    plan = improved;
  }
  return plan;
}
