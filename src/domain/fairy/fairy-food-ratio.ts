import { FAIRY_FOOD_QUALITIES, type FairyFoodQuality } from './fairy-catalog.model';
import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFeedingCatalog } from './fairy-feeding';
import { evaluateFairyGoals } from './fairy-goals';
import { countFairyFoodSwitches } from './fairy-plan-compaction';
import type { FairySearchRequest, FairySearchResult } from './fairy-planner';
import {
  simulateFairyActions,
  type FairyFoodQuantity,
  type FairyPlanAction,
} from './fairy-simulation';

export type FairyFoodRatio = Readonly<Record<FairyFoodQuality, number>>;
type Found = Extract<FairySearchResult, { status: 'found' }>;

export interface FairyFoodRatioSearch {
  readonly target: FairyFoodRatio;
  readonly baseline: Found;
  readonly completed: number;
}

const levelMatches = {
  1: [],
  2: [['silver'], ['bronze', 'bronze']],
  3: [['gold'], ['silver', 'bronze'], ['bronze', 'silver'], ['bronze', 'bronze', 'bronze']],
} as const;
export const FAIRY_FOOD_RATIO_BUDGET = 600;

function allocateRatioStock(
  actions: readonly FairyPlanAction[],
  inventory: readonly FairyFoodQuantity[],
) {
  const remaining = new Map(inventory.map(({ foodId, quantity }) => [foodId, quantity]));
  const fixed = new Set<number>();
  const lastStockedFeeding = new Map<FairyFoodId, number>();
  actions.forEach((action, index) => {
    if (action.type !== 'feed') return;
    const quantity = remaining.get(action.foodId) ?? 0;
    if (quantity <= 0) return;
    remaining.set(action.foodId, quantity - 1);
    fixed.add(index);
    lastStockedFeeding.set(action.foodId, index);
  });
  return { remaining, fixed, lastStockedFeeding };
}

/** Replace missing silver or gold in an existing route using unspent stock. */
export function useStockInsteadOfMissingFood(
  request: FairySearchRequest,
  baseline: Found,
  catalog: FairyFeedingCatalog,
): Found {
  const replaceableFoods = new Map(
    catalog.foods
      .filter((food) => food.kind === 'food' && food.quality !== 'bronze')
      .map((food) => [food.id, food]),
  );
  const allowed = new Set(request.resources.allowedFoods);
  let plan = baseline;
  let attempts = 0;
  const maxStockAttempts = 80;
  for (let index = plan.actions.length - 1; index >= 0 && attempts < maxStockAttempts; index--) {
    const action = plan.actions[index];
    if (action.type !== 'feed') continue;
    const food = replaceableFoods.get(action.foodId);
    if (!food) continue;
    if (!plan.replay.foodToFarm?.some(({ foodId }) => foodId === action.foodId)) continue;
    const family = food.id.slice(0, -food.quality.length);
    const patterns = levelMatches[food.quality === 'gold' ? 3 : 2];
    const stock = new Map(
      plan.replay.remainingInventory?.map(({ foodId, quantity }) => [foodId, quantity]),
    );
    for (const pattern of patterns.slice(1)) {
      if (attempts >= maxStockAttempts) break;
      if (plan.actions.length + pattern.length - 1 > request.limits.maxActions) continue;
      const replacement = pattern.map((quality) => ({
        type: 'feed' as const,
        foodId: `${family}${quality}` as typeof action.foodId,
      }));
      if (
        replacement.some(
          ({ foodId }) =>
            !allowed.has(foodId) ||
            (stock.get(foodId) ?? 0) < replacement.filter((feed) => feed.foodId === foodId).length,
        )
      )
        continue;
      attempts++;
      const actions = [
        ...plan.actions.slice(0, index),
        ...replacement,
        ...plan.actions.slice(index + 1),
      ];
      const replay = simulateFairyActions({ ...request, actions }, catalog);
      if (
        replay.status !== 'simulated' ||
        (replay.cost.farmedPieces ?? 0) >= (plan.replay.cost.farmedPieces ?? 0)
      )
        continue;
      const steps = replay.steps.slice(index, index + replacement.length);
      if (
        steps.some((step) => step.before.level === 99) ||
        steps.at(-1)?.state.level !== plan.replay.steps[index].state.level
      )
        continue;
      const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
      if (goals.status !== 'satisfied') continue;
      const { compaction: _compaction, refinement: _refinement, ...original } = plan;
      plan = {
        ...original,
        actions,
        replay,
        goals,
        foodSwitches: countFairyFoodSwitches(actions),
        optimality: 'not-proven',
      };
      break;
    }
  }
  return plan;
}

/** Search adjacent portions of a validated route for level-equivalent feeding alternatives. */
export function findFairyFoodRatioPlan(
  request: FairySearchRequest,
  { target, baseline, completed }: FairyFoodRatioSearch,
  catalog: FairyFeedingCatalog,
  onProgress?: (attempts: number) => void,
): Found | null {
  const totalWeight = target.bronze + target.silver + target.gold;
  if (!totalWeight || baseline.actions.length <= completed) return null;
  const allowed = new Set(request.resources.allowedFoods);
  const foods = new Map(
    catalog.foods.filter(({ kind }) => kind === 'food').map((food) => [food.id, food]),
  );
  const quality = (action: FairyPlanAction) =>
    action.type === 'feed' ? foods.get(action.foodId)?.quality : undefined;
  const inventory = request.resources.mode === 'inventory' ? request.resources.inventory : null;
  let stock = inventory && allocateRatioStock(baseline.actions, inventory);
  const counts = { bronze: 0, silver: 0, gold: 0 };
  for (let index = completed; index < baseline.actions.length; index++) {
    if (stock?.fixed.has(index)) continue;
    const kind = quality(baseline.actions[index]);
    if (kind) counts[kind]++;
  }
  const distance = (mix: FairyFoodRatio) => {
    const total = mix.bronze + mix.silver + mix.gold;
    return total
      ? FAIRY_FOOD_QUALITIES.reduce(
          (sum, kind) => sum + Math.abs(mix[kind] / total - target[kind] / totalWeight),
          0,
        )
      : 0;
  };
  const { compaction: _compaction, refinement: _refinement, ...original } = baseline;
  let plan = baseline;
  let error = distance(counts);
  let attempts = 0;
  // Walk backward so earlier indices still refer to the original actions after a replacement.
  for (
    let start = plan.actions.length - 1;
    start >= completed && attempts < FAIRY_FOOD_RATIO_BUDGET && error > 1e-9;
    start--
  ) {
    if (stock?.fixed.has(start)) continue;
    const action = plan.actions[start];
    if (action.type !== 'feed') continue;
    const first = foods.get(action.foodId);
    if (!first) continue;
    const family = first.id.slice(0, -first.quality.length);
    const candidates: {
      end: number;
      replacement: FairyPlanAction[];
      mix: typeof counts;
      error: number;
    }[] = [];
    const mix = { ...counts };
    let levels = 0;
    for (let end = start; end < plan.actions.length; end++) {
      if (stock?.fixed.has(end)) break;
      const next = plan.actions[end];
      const food = next.type === 'feed' ? foods.get(next.foodId) : undefined;
      if (!food || food.id !== family + food.quality || levels + food.levelGain > 3) break;
      levels += food.levelGain;
      mix[food.quality]--;
      for (const pattern of levelMatches[levels as keyof typeof levelMatches]) {
        const replacement: FairyPlanAction[] = [];
        const candidateMix = { ...mix };
        const inserted = new Map<FairyFoodId, number>();
        for (const kind of pattern) {
          const id = `${family}${kind}` as typeof food.id;
          if (!allowed.has(id)) break;
          const quantity = (inserted.get(id) ?? 0) + 1;
          const spare = stock?.remaining.get(id) ?? 0;
          // Keep stock reserved for later feedings in the original route.
          if (quantity > spare && (stock?.lastStockedFeeding.get(id) ?? -1) > end) break;
          inserted.set(id, quantity);
          replacement.push({ type: 'feed', foodId: id });
          if (quantity > spare) candidateMix[kind]++;
        }
        if (replacement.length !== pattern.length) continue;
        const candidateError = distance(candidateMix);
        if (candidateError < error - 1e-9)
          candidates.push({ end, replacement, mix: candidateMix, error: candidateError });
      }
    }
    candidates.sort(
      (a, b) => a.error - b.error || a.replacement.length - a.end - (b.replacement.length - b.end),
    );
    for (const candidate of candidates) {
      const actions = [
        ...plan.actions.slice(0, start),
        ...candidate.replacement,
        ...plan.actions.slice(candidate.end + 1),
      ];
      if (actions.length > baseline.limits.maxActions) continue;
      if (attempts >= FAIRY_FOOD_RATIO_BUDGET) break;
      attempts++;
      if (attempts % 25 === 0) onProgress?.(attempts);
      const replay = simulateFairyActions({ ...request, actions }, catalog);
      if (replay.status !== 'simulated') continue;
      if (
        replay.steps
          .slice(start, start + candidate.replacement.length)
          .some((step) => step.before.level === 99)
      )
        continue;
      const goals = evaluateFairyGoals(replay.finalState, request.goals, catalog);
      if (goals.status !== 'satisfied') continue;
      plan = {
        ...original,
        actions,
        replay,
        goals,
        foodSwitches: countFairyFoodSwitches(actions),
        optimality: 'not-proven',
      };
      if (inventory) stock = allocateRatioStock(actions, inventory);
      Object.assign(counts, candidate.mix);
      error = candidate.error;
      break;
    }
  }
  onProgress?.(attempts);
  return plan === baseline
    ? null
    : {
        ...plan,
        searchMethod: 'food-ratio',
        limits: { ...plan.limits, maxExpansions: FAIRY_FOOD_RATIO_BUDGET },
        statistics: {
          unit: 'attempts',
          expandedNodes: attempts,
          frontierSize: 0,
          unresolvedTransitions: 0,
        },
      };
}
