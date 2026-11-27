import type { FairySearchControl, FairySearchRequest, FairySearchResult } from './fairy-planner';
import type { FairyFeedingCatalog } from './fairy-feeding';
import type { FairyPlanAction } from './fairy-simulation';
import { simulateFairyActions, validateFairyActionPlan } from './fairy-simulation';
import { evaluateFairyGoals } from './fairy-goals';
import { FAIRY_TRAITS } from './fairy-personality';
import { countFairyFoodSwitches } from './fairy-plan-compaction';
type Found = Extract<FairySearchResult, { status: 'found' }>;

/** Derive local alternatives from the current candidate plan. */
export function refineFairyPlan(
  request: FairySearchRequest,
  original: Found,
  catalog: FairyFeedingCatalog,
  control: FairySearchControl,
): Found {
  const limit = Math.min(256, Math.max(0, Math.floor(control.improvementBudget ?? 0)));
  const refreshes = original.actions.flatMap((action, index) =>
    action.type === 'refresh' ? [index] : [],
  );
  if (!limit || refreshes.length < 2 || original.optimality === 'proven-within-limits')
    return original;
  const finalRefresh = refreshes[refreshes.length - 1];
  let best = original;
  let attempts = 0;
  const seen = new Set<string>();
  outer: for (let pair = 0; pair < refreshes.length - 1; pair++) {
    if (attempts >= limit || control.isCancelled?.()) break;
    const base = [...original.actions];
    const first = base[refreshes[pair]];
    const second = base[refreshes[pair + 1]];
    if (first.type !== 'refresh' || second.type !== 'refresh' || !first.swap || !second.swap)
      continue;
    base[refreshes[pair]] = {
      type: 'refresh',
      swap: { remove: first.swap.remove, add: second.swap.add },
    };
    base[refreshes[pair + 1]] = {
      type: 'refresh',
      swap: { remove: second.swap.remove, add: first.swap.add },
    };
    const prefix = simulateFairyActions(
      { ...request, actions: base.slice(0, finalRefresh) },
      catalog,
    );
    if (prefix.status !== 'simulated') continue;
    const active = FAIRY_TRAITS.filter((trait) =>
      prefix.finalState.activeTraits.some((entry) => entry.trait === trait),
    );
    const inactive = FAIRY_TRAITS.filter((trait) => !active.includes(trait));
    const endings: FairyPlanAction[] = [{ type: 'refresh' }];
    for (const remove of active)
      for (const add of inactive) endings.push({ type: 'refresh', swap: { remove, add } });
    for (const ending of endings) {
      if (attempts >= limit || control.isCancelled?.()) break outer;
      const actions = [...base.slice(0, finalRefresh), ending, ...base.slice(finalRefresh + 1)];
      const key = JSON.stringify(actions.filter((action) => action.type === 'refresh'));
      if (seen.has(key)) continue;
      seen.add(key);
      attempts++;
      const replay = simulateFairyActions({ ...request, actions }, catalog);
      if (replay.status !== 'simulated') continue;
      const finish = replay.steps.findIndex(
        // Do not exploit the still-unverified unlock timing directly after refresh.
        (step) =>
          step.action.type === 'feed' &&
          evaluateFairyGoals(step.state, request.goals, catalog).status === 'satisfied',
      );
      if (finish < 0) continue;
      const route = actions.slice(0, finish + 1);
      const candidateReplay = simulateFairyActions({ ...request, actions: route }, catalog);
      if (candidateReplay.status !== 'simulated') continue;
      const cost = candidateReplay.cost;
      const bestCost = best.replay.cost;
      const switches = countFairyFoodSwitches(route);
      if (
        cost.additionalRefreshes > bestCost.additionalRefreshes ||
        (cost.additionalRefreshes === bestCost.additionalRefreshes &&
          (cost.foodPieces > bestCost.foodPieces ||
            (cost.foodPieces === bestCost.foodPieces && switches >= best.foodSwitches)))
      )
        continue;
      if (
        route.length > request.limits.maxActions ||
        cost.additionalRefreshes > request.limits.maxAdditionalRefreshes
      )
        continue;
      const validated = validateFairyActionPlan(
        { ...request, actions: route },
        candidateReplay,
        catalog,
      );
      if (validated.status !== 'valid') continue;
      best = {
        ...original,
        actions: route,
        replay: validated.replay,
        goals: evaluateFairyGoals(validated.replay.finalState, request.goals, catalog),
        foodSwitches: switches,
        optimality: 'not-proven',
      };
      // Original compaction metadata describes a different route.
      const { compaction: _compaction, ...clean } = best;
      best = clean;
      control.onCandidate?.(best);
    }
  }
  return {
    ...best,
    refinement: {
      initialFoodPieces: original.replay.cost.foodPieces,
      initialRefreshes: original.replay.cost.additionalRefreshes,
      attempts,
    },
  };
}
