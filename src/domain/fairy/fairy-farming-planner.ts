import type { FairyFeedingCatalog } from './fairy-feeding';
import type { FairyFoodId } from './fairy-catalog-ids';
import { evaluateFairyGoals } from './fairy-goals';
import {
  countFairyFoodFamilies,
  countUnconfirmedFairyFoodFamilies,
  fairyFoodFamily,
} from './fairy-food-sources';
import { compactFairyPlan } from './fairy-plan-compaction';
import { useStockInsteadOfMissingFood } from './fairy-food-ratio';
import {
  compareFairyPlanCosts,
  generateFairyTrainingPlan,
  type FairySearchControl,
  type FairySearchProgress,
  type FairySearchRequest,
  type FairySearchResult,
} from './fairy-planner';
import { simulateFairyActions } from './fairy-simulation';
import { createFairyFoodSavingSearch } from './fairy-planning-profile';
import { trackFairySearch } from './fairy-search-progress';
import {
  fairyEarlySearchBudget,
  generateSplitFairyPlan,
  type FairySplitSearchMode,
} from './fairy-split-goal-planner';
import { useOtherStockInsteadOfMissingFood } from './fairy-stock-substitution';

type FoundPlan = Extract<FairySearchResult, { status: 'found' }>;

function useStock(
  request: FairySearchRequest,
  plan: FoundPlan,
  catalog: FairyFeedingCatalog,
): FoundPlan {
  return useOtherStockInsteadOfMissingFood(
    request,
    useStockInsteadOfMissingFood(request, plan, catalog),
    catalog,
  );
}

function withoutQuantities(request: FairySearchRequest): FairySearchRequest {
  const { allowedFoods, allowGratitudeCrystals } = request.resources;
  return { ...request, resources: { mode: 'unlimited', allowedFoods, allowGratitudeCrystals } };
}

function* searchFewerFarmFamilies(
  request: FairySearchRequest,
  original: FoundPlan,
  catalog: FairyFeedingCatalog,
): Generator<FairySearchProgress, FoundPlan | undefined, void> {
  const { resources } = request;
  const missing = original.replay.foodToFarm ?? [];
  if (resources.mode !== 'inventory' || resources.allowGratitudeCrystals) return;

  const demand = new Map<string, number>();
  for (const { foodId, quantity } of missing) {
    const family = fairyFoodFamily(foodId);
    demand.set(family, (demand.get(family) ?? 0) + quantity);
  }
  const maxExpansions = Math.min(32, request.limits.maxExpansions);
  if (demand.size < 2 || maxExpansions === 0) return;

  const stock = new Set(
    resources.inventory.filter(({ quantity }) => quantity > 0).map(({ foodId }) => foodId),
  );
  const exclusions = [...demand.keys()]
    .sort((a, b) => (demand.get(a) ?? 0) - (demand.get(b) ?? 0))
    .slice(0, 4);
  let best: FoundPlan | undefined;
  let bestFamilies = demand.size;
  for (const [index, excluded] of exclusions.entries()) {
    const restricted = resources.allowedFoods.filter((foodId) => {
      const family = fairyFoodFamily(foodId);
      return stock.has(foodId) || (family !== excluded && demand.has(family));
    });
    const result = yield* trackFairySearch(
      generateFairyTrainingPlan(
        {
          ...request,
          resources: { ...resources, allowedFoods: restricted },
          limits: { ...request.limits, maxExpansions },
        },
        catalog,
      ),
      `Fewer food families (${index + 1}/${exclusions.length})`,
      maxExpansions,
    );
    if (result.status !== 'found') continue;
    const replay = simulateFairyActions({ ...request, actions: result.actions }, catalog);
    if (replay.status !== 'simulated') continue;
    const toFarm = replay.foodToFarm ?? [];
    if (
      toFarm.some(({ foodId }) => {
        const family = fairyFoodFamily(foodId);
        return family === excluded || !demand.has(family);
      })
    )
      continue;
    const families = countFairyFoodFamilies(toFarm);
    if (families > bestFamilies || (families === bestFamilies && !best)) continue;
    const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
    if (goals.status !== 'satisfied') continue;
    const candidate = {
      ...result,
      replay,
      goals,
      limits: request.limits,
      optimality: 'not-proven',
    } as const;
    if (!best || families < bestFamilies || compareFairyPlanCosts(candidate, best) < 0) {
      best = candidate;
      bestFamilies = families;
    }
  }
  return best;
}

/** Retry a limited ordinary-food search by adapting a route to the exact stock. */
export function* generateFairyStockPlan(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
): Generator<FairySearchProgress, FairySearchResult, void> {
  const reset = yield* searchStockMagicReset(request, catalog);
  if (reset) return reset;
  const direct = yield* trackFairySearch(
    generateFairyTrainingPlan(request, catalog),
    'Training plan search',
    request.limits.maxExpansions,
  );
  const resources = request.resources;
  if (
    direct.status !== 'search-limit' ||
    resources.mode !== 'inventory' ||
    resources.allowFarming ||
    resources.allowGratitudeCrystals ||
    request.strategy === 'exact' ||
    request.limits.maxExpansions === 0
  )
    return direct;

  const maxExpansions = Math.min(32, request.limits.maxExpansions);
  const inventoryResources = resources;
  function* fitSeed(allowedFoods: readonly FairyFoodId[], phase: string) {
    const draftRequest: FairySearchRequest = {
      ...request,
      resources: { ...inventoryResources, allowedFoods, allowFarming: true },
    };
    const seed = yield* trackFairySearch(
      generateFairyTrainingPlan(
        { ...withoutQuantities(draftRequest), limits: { ...request.limits, maxExpansions } },
        catalog,
      ),
      phase,
      maxExpansions,
    );
    if (seed.status !== 'found') return;

    // Only the original inventory constraints certify the adapted route.
    const draft = simulateFairyActions({ ...draftRequest, actions: seed.actions }, catalog);
    if (draft.status !== 'simulated') return;
    const adapted = useStock(draftRequest, { ...seed, replay: draft }, catalog);
    if (adapted.replay.cost.farmedPieces !== 0) return;
    const replay = simulateFairyActions({ ...request, actions: adapted.actions }, catalog);
    if (replay.status !== 'simulated') return;
    const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
    if (goals.status !== 'satisfied') return;
    return compactFairyPlan(
      request,
      { ...adapted, replay, goals, limits: request.limits, optimality: 'not-proven' },
      catalog,
    );
  }

  const fitted = yield* fitSeed(resources.allowedFoods, 'Stock substitution search');
  if (fitted) return fitted;

  const allowed = new Set(resources.allowedFoods);
  const stock = new Map<string, number>(
    resources.inventory
      .filter(({ foodId }) => allowed.has(foodId))
      .map(({ foodId, quantity }) => [foodId, quantity]),
  );
  const temporaryGold = catalog.foods
    .filter(({ id, kind, quality }) => {
      if (kind !== 'food' || quality !== 'gold' || allowed.has(id)) return false;
      const family = fairyFoodFamily(id);
      const bronze = stock.get(`${family}-bronze`) ?? 0;
      const silver = stock.get(`${family}-silver`) ?? 0;
      return bronze >= 3 || (bronze >= 1 && silver >= 1);
    })
    .map(({ id }) => id);
  if (!temporaryGold.length) return direct;

  // A seed may spend temporary gold. The final replay requires every piece to
  // be replaced with originally permitted stock.
  return (
    (yield* fitSeed(
      [...resources.allowedFoods, ...temporaryGold],
      'Stock substitution with lower grades',
    )) ?? direct
  );
}

/** Once magic is fixed and conflicts with the target, buy the required refresh with stock. */
function* searchStockMagicReset(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
): Generator<FairySearchProgress, FoundPlan | undefined, void> {
  const { initialState, goals, limits, resources } = request;
  if (
    resources.mode !== 'inventory' ||
    resources.allowGratitudeCrystals ||
    request.strategy === 'exact' ||
    !goals.magic ||
    (initialState.level ?? 0) < 50 ||
    initialState.magic.effects.some((effect) => effect === null) ||
    limits.maxAdditionalRefreshes === 0 ||
    limits.maxActions === 0 ||
    limits.maxExpansions === 0
  )
    return;
  const evaluated = evaluateFairyGoals(initialState, goals, catalog);
  if (
    evaluated.status !== 'unmet' ||
    evaluated.magicSatisfied !== false ||
    evaluated.missingSkills?.length !== 0
  )
    return;

  const result = yield* trackFairySearch(
    generateSplitFairyPlan(
      { ...request, resources: { ...resources, allowFarming: false } },
      catalog,
      undefined,
      'magic-reset',
    ),
    'Magic refresh from stock',
    limits.maxExpansions,
  );
  if (result.status !== 'found') return;
  if (!resources.allowFarming) return result;
  const replay = simulateFairyActions({ ...request, actions: result.actions }, catalog);
  if (replay.status !== 'simulated' || replay.cost.farmedPieces !== 0) return;
  return {
    ...result,
    replay,
    costFunction: 'farmed-pieces-then-refreshes-then-food-pieces-then-food-switches',
  };
}

/** Give the user a playable route while the stock-aware search looks for a cheaper one. */
export function* generateFairyFarmingPlan(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
  onCandidate?: FairySearchControl['onCandidate'],
  splitMode?: FairySplitSearchMode,
): Generator<FairySearchProgress, FairySearchResult, void> {
  // A conflicting fixed effect requires a refresh. If that refresh can be
  // funded entirely from stock, the first two farming costs are already minimal.
  if (splitMode !== 'early') {
    const reset = yield* searchStockMagicReset(request, catalog);
    if (reset) return reset;
  }
  const search = (input: FairySearchRequest, phase: string) =>
    trackFairySearch(
      splitMode
        ? generateSplitFairyPlan(input, catalog, undefined, splitMode)
        : generateFairyTrainingPlan(input, catalog),
      phase,
      splitMode === 'early'
        ? fairyEarlySearchBudget(input.limits.maxExpansions)
        : input.limits.maxExpansions,
    );
  function* finish(best: FoundPlan): Generator<FairySearchProgress, FoundPlan, void> {
    if (splitMode === 'early') return best;
    const { resources } = request;
    const unlocked = new Set(request.unlockedFoodFamilies);
    if (
      resources.mode === 'inventory' &&
      unlocked.size > 0 &&
      countUnconfirmedFairyFoodFamilies(best.replay.foodToFarm ?? [], unlocked) > 0
    ) {
      const stocked = new Set(
        resources.inventory.filter(({ quantity }) => quantity > 0).map(({ foodId }) => foodId),
      );
      const allowedFoods = resources.allowedFoods.filter(
        (foodId) =>
          stocked.has(foodId) ||
          foodId.startsWith('gratitude-crystal-') ||
          unlocked.has(fairyFoodFamily(foodId)),
      );
      const maxExpansions = Math.min(32, request.limits.maxExpansions);
      if (allowedFoods.length && maxExpansions > 0) {
        const known = yield* search(
          {
            ...request,
            resources: { ...resources, allowedFoods },
            limits: { ...request.limits, maxExpansions },
          },
          'Known food families',
        );
        if (
          known.status === 'found' &&
          countUnconfirmedFairyFoodFamilies(known.replay.foodToFarm ?? [], unlocked) === 0
        ) {
          const replay = simulateFairyActions({ ...request, actions: known.actions }, catalog);
          if (replay.status === 'simulated') {
            const alternative = {
              ...known,
              replay,
              limits: request.limits,
              optimality: 'not-proven',
            } as const;
            if (compareFairyPlanCosts(alternative, best) <= 0) {
              onCandidate?.(best);
              best = alternative;
            } else onCandidate?.(alternative);
          }
        }
      }
    }
    const fewerFamilies = yield* searchFewerFarmFamilies(request, best, catalog);
    if (!fewerFamilies) return best;
    if (compareFairyPlanCosts(fewerFamilies, best) <= 0) return fewerFamilies;
    onCandidate?.(fewerFamilies);
    return best;
  }
  const unlimitedRequest = withoutQuantities(request);
  const baseline = yield* search(
    unlimitedRequest,
    splitMode === 'early' ? 'Early route' : 'Initial route',
  );
  if (baseline.status !== 'found') {
    const result = yield* search(request, 'Inventory search');
    if (result.status !== 'found') return result;
    const stocked = useStock(request, result, catalog);
    onCandidate?.(stocked);
    return yield* finish(stocked);
  }

  const applyInventory = (plan: Extract<FairySearchResult, { status: 'found' }>) => {
    const replay = simulateFairyActions({ ...request, actions: plan.actions }, catalog);
    if (replay.status !== 'simulated') return null;
    const candidate = {
      ...plan,
      replay,
      costFunction: 'farmed-pieces-then-refreshes-then-food-pieces-then-food-switches',
      optimality: 'not-proven',
    } as const;
    return replay.cost.farmedPieces === 0 ? candidate : useStock(request, candidate, catalog);
  };
  const initial = applyInventory(baseline);
  if (!initial) return yield* search(request, 'Inventory search');
  const cost = initial.replay.cost;
  if (
    cost.farmedPieces === 0 &&
    cost.additionalRefreshes === 0 &&
    request.resources.mode === 'inventory'
  ) {
    const stock = new Map(
      request.resources.inventory.map(({ foodId, quantity }) => [foodId, quantity]),
    );
    const allowedFoods = request.resources.allowedFoods.filter(
      (foodId) => (stock.get(foodId) ?? 0) > 0,
    );
    const levelsNeeded = Math.max(
      0,
      (request.goals.minimumLevel ?? 1) - (request.initialState.level ?? 1),
    );
    const foodLimit = cost.foodPieces - 1;
    if (foodLimit < 0) return initial;
    const stockedFoods = catalog.foods
      .filter(({ id }) => allowedFoods.includes(id))
      .sort((a, b) => b.levelGain - a.levelGain);
    let foodLeft = foodLimit;
    let possibleLevels = 0;
    for (const { id, levelGain } of stockedFoods) {
      const quantity = Math.min(foodLeft, stock.get(id) ?? 0);
      possibleLevels += quantity * levelGain;
      foodLeft -= quantity;
    }
    if (possibleLevels < levelsNeeded) return initial;

    onCandidate?.(initial);
    const maxExpansions =
      splitMode === 'early'
        ? fairyEarlySearchBudget(request.limits.maxExpansions)
        : request.limits.maxExpansions;
    const stockRequest: FairySearchRequest = {
      ...request,
      resources: { ...request.resources, allowFarming: false, allowedFoods },
      limits: {
        maxActions: foodLimit,
        maxAdditionalRefreshes: 0,
        maxExpansions,
      },
    };
    const shorter = yield* trackFairySearch(
      generateFairyTrainingPlan(stockRequest, catalog, { foodLimit }),
      'Food-saving search',
      maxExpansions,
    );
    if (shorter.status !== 'found') return initial;
    return applyInventory({ ...shorter, limits: request.limits }) ?? initial;
  }
  onCandidate?.(initial);
  let best = initial;

  // The ordinary planner also looks for a shorter route using a different feeding policy.
  const foodSaving = createFairyFoodSavingSearch(unlimitedRequest, baseline.replay.cost.foodPieces);
  if (foodSaving) {
    const shorter = yield* trackFairySearch(
      generateFairyTrainingPlan(foodSaving.request, catalog, { foodLimit: foodSaving.foodLimit }),
      'Food-saving search',
      foodSaving.request.limits.maxExpansions,
    );
    if (shorter.status === 'found') {
      const alternative = applyInventory(shorter);
      if (alternative) {
        onCandidate?.(alternative);
        if (compareFairyPlanCosts(alternative, best) < 0) best = alternative;
      }
    }
  }
  // Automatic planning can continue with the full inventory search after this preview.
  if (splitMode === 'early') return best;

  const optimized = yield* search(request, 'Inventory optimization');
  if (optimized.status === 'found') {
    const stockedOptimized = useStock(request, optimized, catalog);
    onCandidate?.(stockedOptimized);
    if (compareFairyPlanCosts(stockedOptimized, best) < 0) best = stockedOptimized;
  }
  return yield* finish(best);
}
