import type { FairyFoodDefinition } from './fairy-catalog.model';
import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFeedingCatalog } from './fairy-feeding';
import { evaluateFairyGoals } from './fairy-goals';
import { countFairyFoodSwitches, reduceFairyFeedings } from './fairy-plan-compaction';
import { simulateFairyActions } from './fairy-simulation';
import {
  generateFairyTrainingPlan,
  type FairySearchControl,
  type FairySearchProgress,
  type FairySearchRequest,
  type FairySearchResult,
} from './fairy-planner';

export interface FairyPlanningProfile {
  readonly food: 'ordinary' | 'include-crystals' | 'inventory';
  readonly allowInventoryCrystals?: boolean;
  readonly allowFarming?: boolean;
  readonly excludedFoods?: readonly FairyFoodId[];
  readonly inventory?: Extract<FairySearchRequest['resources'], { mode: 'inventory' }>['inventory'];
  /** A personal hard limit, preserved across all automatic stages. */
  readonly maximumRefreshes?: number;
}
export interface FairyAutomaticPlan {
  readonly requests: readonly FairySearchRequest[];
  /** Remaining stages require an explicit continuation. */
  readonly automaticStages: number;
}

export interface FairyRefreshSearchRequest extends FairySearchRequest {
  readonly routeExplorationBudget?: number;
}

export function createFairyInventoryResources(
  inventory: Extract<FairySearchRequest['resources'], { mode: 'inventory' }>['inventory'],
  excludedFoods: readonly FairyFoodId[],
  allowFarming: boolean,
  allowGratitudeCrystals: boolean,
  foods: readonly FairyFoodDefinition[],
): Extract<FairySearchRequest['resources'], { mode: 'inventory' }> {
  const excluded = new Set(excludedFoods);
  const stocked = new Set(
    inventory.filter(({ quantity }) => quantity > 0).map(({ foodId }) => foodId),
  );
  const allowedFoods = foods
    .filter(
      (food) =>
        (allowGratitudeCrystals || food.kind === 'food') &&
        (stocked.has(food.id) || (allowFarming && !excluded.has(food.id))),
    )
    .map(({ id }) => id)
    .sort();
  const stockOnlyFoods = allowFarming ? allowedFoods.filter((id) => excluded.has(id)) : [];
  return {
    mode: 'inventory',
    ...(allowFarming ? { allowFarming: true } : {}),
    ...(stockOnlyFoods.length ? { stockOnlyFoods } : {}),
    inventory,
    allowedFoods,
    allowGratitudeCrystals,
  };
}

/** Fixed expansion stages keep results reproducible; these are not game limits. */
export function createFairyAutomaticPlan(
  input: Pick<FairySearchRequest, 'initialState' | 'goals' | 'unlockedFoodFamilies'>,
  profile: FairyPlanningProfile,
  foods: readonly FairyFoodDefinition[],
): FairyAutomaticPlan {
  if (
    profile.maximumRefreshes !== undefined &&
    (!Number.isSafeInteger(profile.maximumRefreshes) || profile.maximumRefreshes < 0)
  ) {
    throw new Error('Maximum refreshes must be a nonnegative safe integer');
  }
  if (profile.food === 'inventory' && !profile.inventory) {
    throw new Error('Inventory mode requires inventory quantities');
  }
  const crystals =
    profile.food === 'include-crystals' ||
    (profile.food === 'inventory' && profile.allowInventoryCrystals === true);
  const excluded = new Set(profile.excludedFoods ?? []);
  const inventory = profile.inventory ?? [];
  const resources: FairySearchRequest['resources'] =
    profile.food === 'inventory'
      ? createFairyInventoryResources(
          [...inventory].sort((a, b) => (a.foodId < b.foodId ? -1 : a.foodId > b.foodId ? 1 : 0)),
          profile.excludedFoods ?? [],
          profile.allowFarming === true,
          crystals,
          foods,
        )
      : {
          mode: 'unlimited',
          allowedFoods: foods
            .filter((food) => !excluded.has(food.id) && (crystals || food.kind === 'food'))
            .map(({ id }) => id)
            .sort(),
          allowGratitudeCrystals: crystals,
        };
  const expansions = profile.food === 'inventory' ? [500, 2000, 6000] : [250, 1000, 3000];
  const requests = [30, 30, 40].map((refreshes, stage): FairySearchRequest => {
    const maximum = Math.min(refreshes, profile.maximumRefreshes ?? refreshes);
    return {
      ...input,
      resources,
      // At most 98 single-level feeds per complete phase and one refresh.
      limits: {
        maxAdditionalRefreshes: maximum,
        maxActions: (maximum + 1) * 98 + maximum,
        maxExpansions: expansions[stage],
      },
    };
  });
  return { requests, automaticStages: 2 };
}

/** Try a stricter refresh limit after finding a long route with ordinary food. */
export function createFairyRefreshSavingSearch(
  request: FairySearchRequest,
  current: Extract<FairySearchResult, { status: 'found' }>,
): FairyRefreshSearchRequest | undefined {
  const maxAdditionalRefreshes = current.replay.cost.additionalRefreshes - 1;
  const maxExpansions = Math.min(150, request.limits.maxExpansions);
  if (
    request.resources.mode !== 'unlimited' ||
    request.resources.allowGratitudeCrystals ||
    request.goals.skills !== 'all' ||
    request.goals.magic ||
    current.searchMethod !== 'guided-phases' ||
    maxAdditionalRefreshes < (current.quality?.minimumRefreshes ?? 0) ||
    maxExpansions < 1
  )
    return;
  // Long routes still far from the trait-only bound can use unspent work from
  // the first search without taking budget away from the standard refinement.
  const routeExplorationBudget =
    current.quality && maxAdditionalRefreshes - current.quality.minimumRefreshes >= 10
      ? Math.min(120, Math.max(0, request.limits.maxExpansions - current.statistics.expandedNodes))
      : 0;
  return {
    ...request,
    ...(routeExplorationBudget > 0 && { routeExplorationBudget }),
    limits: {
      ...request.limits,
      maxAdditionalRefreshes,
      maxExpansions: maxExpansions + routeExplorationBudget,
    },
  };
}

export function* generateFairyRefreshSavingPlan(
  input: FairyRefreshSearchRequest,
  catalog: FairyFeedingCatalog,
  onCandidate?: FairySearchControl['onCandidate'],
): Generator<FairySearchProgress, FairySearchResult, void> {
  const { routeExplorationBudget: extra = 0, ...request } = input;
  const standard = yield* refineFairyRefreshes(
    {
      ...request,
      limits: { ...request.limits, maxExpansions: request.limits.maxExpansions - extra },
    },
    catalog,
    onCandidate,
  );
  if (extra === 0) return standard;

  const cap =
    standard.status === 'found'
      ? standard.replay.cost.additionalRefreshes - 1
      : request.limits.maxAdditionalRefreshes;
  if (cap < (standard.status === 'found' ? (standard.quality?.minimumRefreshes ?? 0) : 0))
    return { ...standard, limits: request.limits };
  if (standard.status === 'found') onCandidate?.(standard);
  const combined = (progress: FairySearchProgress): FairySearchProgress => ({
    ...progress,
    expandedNodes: standard.statistics.expandedNodes + progress.expandedNodes,
    unresolvedTransitions:
      standard.statistics.unresolvedTransitions + progress.unresolvedTransitions,
  });
  const search = generateFairyTrainingPlan(
    {
      ...request,
      limits: { ...request.limits, maxAdditionalRefreshes: cap, maxExpansions: extra },
    },
    catalog,
    { prioritizeConstrainedRoute: true },
  );
  let next = search.next();
  while (!next.done) {
    yield combined(next.value);
    next = search.next();
  }
  let best = standard;
  if (next.value.status === 'found') {
    best = reduceFairyFeedings(request, next.value, catalog);
    if (best !== next.value) onCandidate?.(next.value);
  }
  return { ...best, limits: request.limits, statistics: combined(next.value.statistics) };
}

/** Replan the remaining phases from a trained checkpoint under a stricter refresh limit. */
function* refineFairyRefreshes(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
  onCandidate?: FairySearchControl['onCandidate'],
): Generator<FairySearchProgress, FairySearchResult, void> {
  type Found = Extract<FairySearchResult, { status: 'found' }>;
  function finish(plan: Found): Found {
    const shorter = reduceFairyFeedings(request, plan, catalog);
    if (shorter !== plan) onCandidate?.(plan);
    return shorter;
  }

  const first = yield* generateFairyTrainingPlan(request, catalog);
  if (first.status !== 'found') return first;
  let statistics = first.statistics;
  const remainingBudget = () => request.limits.maxExpansions - statistics.expandedNodes;
  const retry = createFairyRefreshSavingSearch(
    { ...request, limits: { ...request.limits, maxExpansions: remainingBudget() } },
    first,
  );
  if (!retry) return finish(first);

  onCandidate?.(first);
  function* search(input: FairySearchRequest, prioritizeCarryOver = false) {
    const cumulative = (progress: FairySearchProgress): FairySearchProgress => ({
      ...progress,
      expandedNodes: statistics.expandedNodes + progress.expandedNodes,
      unresolvedTransitions: statistics.unresolvedTransitions + progress.unresolvedTransitions,
    });
    const generator = generateFairyTrainingPlan(input, catalog, { prioritizeCarryOver });
    let next = generator.next();
    while (!next.done) {
      yield cumulative(next.value);
      next = generator.next();
    }
    statistics = cumulative(next.value.statistics);
    return next.value;
  }

  function* replanSuffix(plan: Found, phases: number, prioritizeCarryOver = false) {
    const refreshes = plan.actions.flatMap((action, index) =>
      action.type === 'refresh' ? [index] : [],
    );
    const boundary = refreshes.at(-phases);
    if (boundary === undefined || remainingBudget() <= 0) return;
    const start = boundary + 1;
    const initialState = plan.replay.steps[start]?.before;
    if (!initialState?.knownSkills) return;
    const remainingGoals = evaluateFairyGoals(initialState, request.goals, catalog);
    if (!remainingGoals.missingSkills) return;
    const suffix = yield* search(
      {
        ...request,
        strategy: 'guided',
        initialState,
        goals: { ...request.goals, skills: remainingGoals.missingSkills },
        limits: {
          maxActions: request.limits.maxActions - start,
          maxAdditionalRefreshes: phases - 2,
          maxExpansions: Math.min((phases - 1) * 5, remainingBudget()),
        },
      },
      prioritizeCarryOver,
    );
    if (suffix.status !== 'found') return;
    const actions = [...plan.actions.slice(0, start), ...suffix.actions];
    const replay = simulateFairyActions({ ...request, actions }, catalog);
    if (replay.status !== 'simulated') return;
    const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
    if (goals.status !== 'satisfied') return;
    const { compaction: _compaction, refinement: _refinement, ...base } = plan;
    return {
      ...base,
      actions,
      replay,
      goals,
      foodSwitches: countFairyFoodSwitches(actions),
      optimality: 'not-proven' as const,
      statistics,
    };
  }

  let best = first;
  for (const phases of [6, 9, 12]) {
    const suffix = yield* replanSuffix(first, phases);
    if (suffix) {
      best = suffix;
      break;
    }
  }
  if (best === first && remainingBudget() > 0) {
    // A route may need different choices near the beginning as well.
    const alternative = yield* search({
      ...retry,
      limits: { ...retry.limits, maxExpansions: remainingBudget() },
    });
    if (alternative.status === 'found') best = alternative;
  }
  if (best !== first && best.replay.cost.additionalRefreshes >= 12 && remainingBudget() > 0) {
    onCandidate?.(best);
    best = (yield* replanSuffix(best, 12, true)) ?? best;
  }
  return finish({ ...best, limits: request.limits, statistics });
}

/** Independent, bounded search for a route using strictly fewer food pieces. */
export function createFairyFoodSavingSearch(
  request: FairySearchRequest,
  currentFoodPieces: number,
): { request: FairySearchRequest; foodLimit: number } | undefined {
  const maxExpansions = Math.min(32, request.limits.maxExpansions);
  if (currentFoodPieces <= 0 || maxExpansions < 1) return;
  return {
    request: { ...request, limits: { ...request.limits, maxExpansions } },
    foodLimit: currentFoodPieces - 1,
  };
}
