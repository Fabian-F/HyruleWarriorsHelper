import type { FairySearchRequest, FairySearchResult } from './fairy-planner';
import type { FairyFeedingCatalog } from './fairy-feeding';
import type { FairyPlanAction, FairyFoodResources } from './fairy-simulation';
import { simulateFairyActions, validateFairyActionPlan } from './fairy-simulation';
import { evaluateFairyGoals } from './fairy-goals';
import { groupFairyPlanSteps } from './fairy-plan-sections';
import { fairyFoodFamily } from './fairy-food-sources';

type Found = Extract<FairySearchResult, { status: 'found' }>;
export function countFairyFoodSwitches(actions: readonly FairyPlanAction[]): number {
  let last: string | null = null;
  let switches = 0;
  for (const action of actions)
    if (action.type === 'feed') {
      if (last !== null && last !== action.foodId) switches++;
      last = action.foodId;
    }
  return switches;
}

/** Try same-family replacements that advance the same number of levels. */
export function reduceFairyFeedings(
  request: FairySearchRequest,
  original: Found,
  catalog: FairyFeedingCatalog,
): Found {
  if (
    request.resources.mode !== 'unlimited' ||
    request.resources.allowGratitudeCrystals ||
    original.optimality === 'proven-within-limits'
  )
    return original;

  const allowed = new Set(request.resources.allowedFoods);
  const foods = catalog.foods.filter(({ id, kind }) => kind === 'food' && allowed.has(id));
  const byId = new Map(foods.map((food) => [food.id, food]));
  const byFamilyAndGain = new Map(
    foods.map((food) => [`${fairyFoodFamily(food.id)}/${food.levelGain}`, food]),
  );
  let best = original;
  let attempts = 0;
  const maxAttempts = 120;
  // Later substitutions preserve more of the validated prefix.
  for (let index = best.actions.length - 2; index >= 0 && attempts < maxAttempts; index--) {
    for (const count of [3, 2]) {
      const group = best.actions.slice(index, index + count);
      if (group.length !== count) continue;
      const feeding = group.flatMap((action) =>
        action.type === 'feed' ? (byId.get(action.foodId) ?? []) : [],
      );
      if (feeding.length !== count) continue;
      const family = fairyFoodFamily(feeding[0].id);
      if (feeding.some(({ id }) => fairyFoodFamily(id) !== family)) continue;
      const levelGain = feeding.reduce((sum, food) => sum + food.levelGain, 0);
      const replacement = byFamilyAndGain.get(`${family}/${levelGain}`);
      if (!replacement) continue;

      attempts++;
      const actions: FairyPlanAction[] = [
        ...best.actions.slice(0, index),
        { type: 'feed', foodId: replacement.id },
        ...best.actions.slice(index + count),
      ];
      const replay = simulateFairyActions({ ...request, actions }, catalog);
      if (replay.status === 'simulated') {
        const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
        if (goals.status === 'satisfied') {
          const { compaction: _compaction, refinement: _refinement, ...base } = best;
          best = { ...base, actions, replay, goals, foodSwitches: countFairyFoodSwitches(actions) };
          break;
        }
      }
      if (attempts >= maxAttempts) break;
    }
  }
  return best === original ? best : compactFairyPlan(request, best, catalog);
}

/** Bounded deterministic reorder attempts. Every accepted milestone retains its exact state. */
export function compactFairyPlan(
  request: FairySearchRequest,
  result: Found,
  catalog: FairyFeedingCatalog,
  isCancelled?: () => boolean,
): Found {
  let actions = [...result.actions];
  let switches = countFairyFoodSwitches(actions);
  let resources: FairyFoodResources = request.resources;
  for (const section of groupFairyPlanSteps(result.replay.steps)) {
    if (isCancelled?.()) return result;
    const original = actions.slice(section.start, section.end);
    if (original.every((action) => action.type === 'feed') && original.length > 2) {
      const ids = original.flatMap((action) => (action.type === 'feed' ? [action.foodId] : []));
      const first = [...new Set(ids)];
      const last = [...new Set([...ids].reverse())].reverse();
      const sorted = [...first].sort();
      let best = original;
      for (const order of [first, last, sorted, [...sorted].reverse()]) {
        for (const pinLast of [false, true]) {
          if (isCancelled?.()) return result;
          const source = pinLast ? original.slice(0, -1) : original;
          const candidate = order.flatMap((id) =>
            source.filter((action) => action.type === 'feed' && action.foodId === id),
          );
          if (pinLast) candidate.push(original[original.length - 1]);
          const proposed = [
            ...actions.slice(0, section.start),
            ...candidate,
            ...actions.slice(section.end),
          ];
          const nextSwitches = countFairyFoodSwitches(proposed);
          if (nextSwitches >= switches) continue;
          const replay = simulateFairyActions(
            {
              initialState: section.before,
              resources,
              actions: candidate,
            },
            catalog,
          );
          if (
            replay.status !== 'simulated' ||
            JSON.stringify(replay.finalState) !== JSON.stringify(section.last.state)
          )
            continue;
          // Preserve the original milestone boundaries rather than introducing earlier ones.
          if (
            replay.steps
              .slice(0, -1)
              .some(
                (step) =>
                  step.skillUnlocks.length || step.magicDecisions.length || step.state.level === 99,
              )
          )
            continue;
          best = candidate;
          switches = nextSwitches;
        }
      }
      actions.splice(section.start, original.length, ...best);
    }
    // Candidate multisets never change. Advance stock using the original validated actions.
    if (resources.mode === 'inventory') {
      const used = new Map<string, number>();
      for (const action of original)
        if (action.type === 'feed') used.set(action.foodId, (used.get(action.foodId) ?? 0) + 1);
      resources = {
        ...resources,
        inventory: resources.inventory.map((entry) => ({
          ...entry,
          quantity: Math.max(0, entry.quantity - (used.get(entry.foodId) ?? 0)),
        })),
      };
    }
  }
  if (switches >= result.foodSwitches) return result;
  const validated = validateFairyActionPlan({ ...request, actions }, result.replay, catalog);
  if (validated.status !== 'valid') return result;
  const goals = evaluateFairyGoals(validated.replay.finalState, request.goals, catalog);
  if (goals.status !== 'satisfied') return result;
  return {
    ...result,
    actions,
    replay: validated.replay,
    goals,
    foodSwitches: switches,
    optimality: 'not-proven',
    compaction: {
      originalFoodSwitches: result.foodSwitches,
      removedFoodSwitches: result.foodSwitches - switches,
    },
  };
}
