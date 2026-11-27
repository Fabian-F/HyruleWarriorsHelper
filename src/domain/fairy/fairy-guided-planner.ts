import { FAIRY_MAGIC_BY_ELEMENT } from './fairy-magic';
import { ELEMENTS } from '../element.model';
import { createFairyTraitRouteBound } from './fairy-trait-route-bound';
import type {
  FairySearchRequest,
  FairySearchResult,
  FairySearchProgress,
  FairySearchControl,
} from './fairy-planner';
import type { FairyFeedingCatalog, FairyFeedingIssue } from './fairy-feeding';
import type { FairyFoodId } from './fairy-catalog-ids';
import { evaluateFairyGoals } from './fairy-goals';
import { FAIRY_TRAITS } from './fairy-personality';
import { FairyPriorityQueue } from './fairy-priority-queue';
import {
  simulateFairyActions,
  validateFairyActionPlan,
  type FairyReplayResult,
  type FairyFoodResources,
  type FairyPlanAction,
} from './fairy-simulation';

type FeedingPolicy =
  | 'targets'
  | 'growth'
  | 'ordinary'
  | 'focused'
  | 'magic'
  | 'trait-progress'
  | 'food-efficiency'
  | 'carry-over';
type Replay = Extract<FairyReplayResult, { status: 'simulated' }>;
interface Phase {
  readonly state: Replay['finalState'];
  readonly resources: FairyFoodResources;
  readonly actions: readonly FairyPlanAction[];
  readonly refreshes: number;
  readonly learned: number;
  readonly productive: number;
  readonly score: number;
  readonly estimate: number;
  readonly missingTraits: number;
  readonly traitDeficit: number;
  readonly path: string;
  readonly farmedPieces: number;
}
const traitMask = (traits: readonly string[]) =>
  traits.reduce((mask, trait) => mask | (1 << FAIRY_TRAITS.findIndex((id) => id === trait)), 0);
function higherScore(a: readonly number[], b: readonly number[]): boolean {
  for (let index = 0; index < a.length; index++)
    if (a[index] !== b[index]) return a[index] > b[index];
  return false;
}
const remainingResources = (resources: FairyFoodResources, replay: Replay): FairyFoodResources =>
  resources.mode === 'inventory'
    ? { ...resources, inventory: replay.remainingInventory ?? [] }
    : resources;

/** Bounded best-first phase search over simulated training actions. */
export function* generateGuidedFairyPlan(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
  roots: readonly Replay[],
  control: FairySearchControl,
  rootIssues: ReadonlyMap<string, FairyFeedingIssue> = new Map(),
): Generator<FairySearchProgress, FairySearchResult, void> {
  const targetIds = new Set(
    evaluateFairyGoals(request.initialState, request.goals, catalog).requiredSkills,
  );
  const targets = catalog.skills
    .filter((skill) => targetIds.has(skill.id))
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const requirements = targets.map((skill) => ({
    id: skill.id,
    mask: traitMask(skill.requirements.map((entry) => entry.trait)),
  }));
  const allowFarming = request.resources.mode === 'inventory' && request.resources.allowFarming;
  const foods = catalog.foods
    .filter(
      (food) =>
        request.resources.allowedFoods.includes(food.id) &&
        (food.kind !== 'gratitude-crystal' || request.resources.allowGratitudeCrystals) &&
        (request.resources.mode !== 'inventory' ||
          allowFarming ||
          request.resources.inventory.some(
            (entry) => entry.foodId === food.id && entry.quantity > 0,
          )),
    )
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const focusedFeeding = request.resources.mode === 'unlimited' && foods.length > 2;
  const foodLimit = control.foodLimit;
  const prioritySkill =
    (control.prioritizeTraitProgress || foodLimit !== undefined) && targets.length === 1
      ? targets[0]
      : undefined;
  const issues = new Map(rootIssues);
  const prioritizeConstrainedRoute = control.prioritizeConstrainedRoute;
  let expandedNodes = 0;
  let unresolvedTransitions = 0;
  const queue = new FairyPriorityQueue<Phase>(
    (a, b) =>
      a.farmedPieces - b.farmedPieces ||
      (focusedFeeding ? b.learned - a.learned : 0) +
        (prioritizeConstrainedRoute ? a.estimate - b.estimate : 0) ||
      b.productive - a.productive ||
      b.score - a.score ||
      a.missingTraits - b.missingTraits ||
      (foodLimit === undefined
        ? 0
        : a.actions.length - a.refreshes - b.actions.length + b.refreshes) ||
      a.traitDeficit - b.traitDeficit ||
      a.estimate - b.estimate ||
      a.refreshes - b.refreshes ||
      a.actions.length - b.actions.length ||
      (a.path < b.path ? -1 : a.path > b.path ? 1 : 0),
  );
  const statistics = (): FairySearchProgress => ({
    expandedNodes,
    unresolvedTransitions,
    frontierSize: queue.length,
    unit: 'phases',
  });
  const failure = (
    status: 'search-limit' | 'incomplete' | 'cancelled' | 'invalid',
  ): FairySearchResult => ({
    status,
    searchMethod: 'guided-phases',
    issues: [...issues.values()].sort((a, b) =>
      `${a.kind}/${a.field}` < `${b.kind}/${b.field}` ? -1 : 1,
    ),
    limits: { ...request.limits },
    statistics: statistics(),
  });
  const remember = (replay: Exclude<FairyReplayResult, Replay>) => {
    if (replay.status !== 'incomplete') return;
    unresolvedTransitions++;
    for (const issue of replay.issues) issues.set(`${issue.kind}/${issue.field}`, issue);
  };
  const boundCache = new Map<string, number>();
  const swapBound = createFairyTraitRouteBound(requirements.map((skill) => skill.mask));
  function rank(state: Phase['state'], refreshes: number) {
    const mask = traitMask(state.activeTraits.map((entry) => entry.trait));
    const known = new Set(state.knownSkills ?? []);
    const productive = Number(
      requirements.some((skill) => !known.has(skill.id) && (skill.mask & mask) === skill.mask),
    );
    // Optimistic availability ranks trait combinations; it NEVER grants real skills.
    for (const skill of requirements) if ((skill.mask & mask) === skill.mask) known.add(skill.id);
    const missing = requirements.filter((skill) => !known.has(skill.id));
    const key = `${mask}/${missing.map((skill) => skill.id).join(',')}`;
    let lower = boundCache.get(key);
    if (lower === undefined) {
      lower = swapBound(
        mask,
        missing.map((skill) => skill.mask),
      );
      boundCache.set(key, lower);
    }
    return {
      learned: targets.filter((skill) => state.knownSkills?.includes(skill.id)).length,
      productive,
      score: targets.length - missing.length,
      estimate: refreshes + lower,
      missingTraits:
        prioritySkill?.requirements.filter(
          (entry) => !state.activeTraits.some((trait) => trait.trait === entry.trait),
        ).length ?? 0,
      traitDeficit:
        prioritySkill?.requirements.reduce((sum, entry) => {
          const active = state.activeTraits.find((trait) => trait.trait === entry.trait);
          const value = active ? active.value : state.baseValues[entry.trait];
          return sum + Math.max(0, entry.minimum - (value ?? 0));
        }, 0) ?? 0,
    };
  }
  const seen = new Set<string>();
  const keyFor = (node: Phase) =>
    JSON.stringify([node.state, node.resources, node.actions.length, node.refreshes]);
  for (const replay of roots) {
    if (control.isCancelled?.()) return failure('cancelled');
    const root: Phase = {
      state: replay.finalState,
      resources: remainingResources(request.resources, replay),
      actions: replay.steps.map((step) => step.action),
      refreshes: replay.cost.additionalRefreshes,
      path: '',
      farmedPieces: 0,
      ...rank(replay.finalState, replay.cost.additionalRefreshes),
    };
    // The opening refresh can itself unlock the last skill.
    if (
      root.refreshes &&
      evaluateFairyGoals(root.state, request.goals, catalog).status === 'satisfied'
    )
      return finish(root);
    const key = keyFor(root);
    if (seen.has(key)) continue;
    seen.add(key);
    queue.push(root);
  }
  const ordinaryAllSkills =
    request.goals.skills === 'all' && focusedFeeding && foods.every((food) => food.kind === 'food');
  // With only ordinary food, the ordinary preference ties on every food and
  // produces the same sequence as the targets policy.
  const feedingPolicies: readonly FeedingPolicy[] = control.prioritizeCarryOver
    ? ['carry-over', 'focused', 'targets', 'growth']
    : ordinaryAllSkills
      ? ['focused', 'targets', 'growth']
      : focusedFeeding
        ? ['focused', 'targets', 'growth', 'ordinary']
        : foods.length > 1
          ? ['targets', 'growth', 'ordinary']
          : ['targets'];

  const standardPolicies: readonly FeedingPolicy[] =
    foodLimit !== undefined
      ? request.goals.magic
        ? ['magic', 'food-efficiency']
        : ['food-efficiency']
      : prioritySkill
        ? ['trait-progress']
        : request.goals.magic
          ? ['magic', ...feedingPolicies]
          : feedingPolicies;
  const policies: readonly FeedingPolicy[] =
    allowFarming && foodLimit === undefined
      ? [...standardPolicies, 'food-efficiency']
      : standardPolicies;

  function advance(node: Phase, action: FairyPlanAction, replay: Replay): Phase {
    return {
      ...node,
      state: replay.finalState,
      resources: remainingResources(node.resources, replay),
      actions: [...node.actions, action],
      refreshes: node.refreshes + replay.cost.additionalRefreshes,
      farmedPieces: node.farmedPieces + (replay.cost.farmedPieces ?? 0),
      path: `${node.path}/${action.type === 'feed' ? `feed:${action.foodId}` : action.swap ? `refresh:${action.swap.remove}:${action.swap.add}` : 'refresh'}`,
      ...rank(replay.finalState, node.refreshes + replay.cost.additionalRefreshes),
    };
  }
  function finish(node: Phase): FairySearchResult {
    const foodNeeded = new Map<FairyFoodId, number>();
    let lastFood: FairyFoodId | null = null;
    let foodSwitches = 0;
    for (const action of node.actions)
      if (action.type === 'feed') {
        foodNeeded.set(action.foodId, (foodNeeded.get(action.foodId) ?? 0) + 1);
        if (lastFood !== null && lastFood !== action.foodId) foodSwitches++;
        lastFood = action.foodId;
      }
    const validated = validateFairyActionPlan(
      { ...request, actions: node.actions },
      {
        finalState: node.state,
        cost: {
          additionalRefreshes: node.refreshes,
          foodPieces: node.actions.length - node.refreshes,
          ...(allowFarming ? { farmedPieces: node.farmedPieces } : {}),
        },
        foodNeeded: [...foodNeeded].map(([foodId, quantity]) => ({ foodId, quantity })),
        remainingInventory: node.resources.mode === 'inventory' ? node.resources.inventory : null,
      },
      catalog,
    );
    if (validated.status !== 'valid') {
      issues.set('search.replay', { kind: 'invalid', field: 'search.replay' });
      return failure('invalid');
    }
    const goals = evaluateFairyGoals(validated.replay.finalState, request.goals, catalog);
    if (goals.status !== 'satisfied') {
      issues.set('search.goals', { kind: 'invalid', field: 'search.goals' });
      return failure('invalid');
    }
    return {
      status: 'found',
      searchMethod: 'guided-phases',
      actions: node.actions,
      replay: validated.replay,
      goals,
      costFunction: allowFarming
        ? 'farmed-pieces-then-refreshes-then-food-pieces-then-food-switches'
        : foodLimit === undefined
          ? 'refreshes-then-food-pieces-then-food-switches'
          : 'food-pieces-then-refreshes-then-food-switches',
      foodSwitches,
      optimality: 'not-proven',
      unresolvedIssues: [...issues.values()],
      limits: { ...request.limits },
      statistics: statistics(),
    };
  }
  let bestGoal: Phase | undefined;
  while (queue.length) {
    if (control.isCancelled?.()) return failure('cancelled');
    if (expandedNodes >= request.limits.maxExpansions)
      return bestGoal ? finish(bestGoal) : failure('search-limit');
    const popped = queue.pop();
    if (!popped) break;
    if (bestGoal && popped.farmedPieces >= bestGoal.farmedPieces) return finish(bestGoal);
    for (const policy of policies) {
      if (control.isCancelled?.()) return failure('cancelled');
      if (expandedNodes >= request.limits.maxExpansions)
        return bestGoal ? finish(bestGoal) : failure('search-limit');
      expandedNodes++;
      let node = popped;
      // Try alternative concrete feeding strategies from the same unconsumed stock.
      // This is bounded policy search, not exhaustive enumeration of food orders.
      while (
        evaluateFairyGoals(node.state, request.goals, catalog).status !== 'satisfied' &&
        node.state.level !== 99 &&
        node.actions.length < request.limits.maxActions &&
        (foodLimit === undefined || node.actions.length - node.refreshes < foodLimit)
      ) {
        if (control.isCancelled?.()) return failure('cancelled');
        const currentMask = traitMask(node.state.activeTraits.map((entry) => entry.trait));
        const desired = new Map<string, number>();
        const pending = targets.filter(
          (skill) =>
            !node.state.knownSkills?.includes(skill.id) &&
            skill.requirements.every((entry) => (currentMask & traitMask([entry.trait])) !== 0),
        );
        // Train one reachable skill at a time to avoid competing threshold sums
        // oscillating between foods. The constrained route targets the largest
        // deficit first to use the current trait combination while it is active.
        const deficit = (skill: (typeof pending)[number]) =>
          skill.requirements.reduce(
            (sum, entry) =>
              sum +
              Math.max(
                0,
                entry.minimum -
                  (node.state.activeTraits.find((trait) => trait.trait === entry.trait)?.value ??
                    0),
              ),
            0,
          );
        const feedingTargets =
          policy === 'focused'
            ? [...pending]
                .sort(
                  (a, b) =>
                    (prioritizeConstrainedRoute
                      ? deficit(b) - deficit(a)
                      : deficit(a) - deficit(b)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
                )
                .slice(0, 1)
            : (policy === 'trait-progress' || foodLimit !== undefined) && prioritySkill
              ? [prioritySkill]
              : pending;
        for (const skill of feedingTargets)
          for (const entry of skill.requirements)
            desired.set(entry.trait, Math.max(desired.get(entry.trait) ?? 0, entry.minimum));
        const future = policy === 'carry-over' ? new Map<string, number>() : undefined;
        if (future) {
          for (const skill of targets) {
            if (node.state.knownSkills?.includes(skill.id) || pending.includes(skill)) continue;
            for (const { trait, minimum } of skill.requirements) {
              const base = node.state.baseValues[trait];
              if (base !== null && minimum > base)
                future.set(trait, Math.max(future.get(trait) ?? 0, 10 * (minimum - base)));
            }
          }
        }
        let best: { action: FairyPlanAction; replay: Replay; score: readonly number[] } | null =
          null;
        for (const food of foods) {
          if (control.isCancelled?.()) return failure('cancelled');
          const action: FairyPlanAction = { type: 'feed', foodId: food.id };
          const replay = simulateFairyActions(
            {
              initialState: node.state,
              resources: node.resources,
              actions: [action],
            },
            catalog,
          );
          if (replay.status !== 'simulated') {
            remember(replay);
            continue;
          }
          if (
            policy === 'growth' &&
            node.state.activeTraits.some((entry) => {
              const value = replay.finalState.activeTraits.find(
                (next) => next.trait === entry.trait,
              )?.value;
              return (
                entry.value === null || value === undefined || value === null || value < entry.value
              );
            })
          )
            continue;
          let gain = 0;
          let retainedGain = 0;
          for (const entry of node.state.activeTraits) {
            const after =
              replay.finalState.activeTraits.find((next) => next.trait === entry.trait)?.value ?? 0;
            const before = entry.value ?? 0;
            const target = desired.get(entry.trait) ?? before;
            gain += Math.max(0, target - before) - Math.max(0, target - after);
            if (future) {
              const carryTarget = future.get(entry.trait) ?? 0;
              retainedGain += Math.min(after, carryTarget) - Math.min(before, carryTarget);
            }
          }
          const learned = targets.filter(
            (skill) =>
              replay.finalState.knownSkills?.includes(skill.id) &&
              !node.state.knownSkills?.includes(skill.id),
          ).length;
          const levels = (replay.finalState.level ?? 0) - (node.state.level ?? 0);
          const ordinary = Number(food.kind !== 'gratitude-crystal');
          // Prefer keeping feeding capacity when level 99 would strand another
          // currently trainable goal. This can make bronze preferable to silver.
          const capacity = Number(
            replay.finalState.level !== 99 ||
              pending.every((skill) => replay.finalState.knownSkills?.includes(skill.id)),
          );
          const score =
            foodLimit !== undefined
              ? [capacity, learned, gain, levels]
              : policy === 'food-efficiency'
                ? [capacity, levels, learned, gain]
                : policy === 'focused' || policy === 'trait-progress'
                  ? [capacity, learned, gain / Math.max(1, levels), gain, levels]
                  : policy === 'growth'
                    ? [capacity, learned, gain, levels]
                    : policy === 'ordinary'
                      ? [capacity, learned, ordinary, gain, levels]
                      : [capacity, learned, gain, ordinary, levels];
          // The magic policy steers real elemental contributions, while the simulator
          // still decides thresholds/ties and validates every actual unlock.
          let rankedScore: readonly number[] = score;
          // Smooth the ten-point steps in base growth so the search rewards
          // progress toward a threshold even before a single feeding crosses it.
          if (policy === 'carry-over')
            rankedScore = [
              capacity,
              learned,
              (gain + retainedGain * 0.6) / Math.max(1, levels),
              gain,
              levels,
            ];
          if (policy === 'magic' && request.goals.magic) {
            const remaining = [...request.goals.magic];
            for (const effect of node.state.magic.effects) {
              if (effect === null) continue;
              const index = remaining.indexOf(effect);
              if (index >= 0) remaining.splice(index, 1);
            }
            const desiredElement = ELEMENTS.find(
              (element) => FAIRY_MAGIC_BY_ELEMENT[element] === remaining[0],
            );
            const available = [...request.goals.magic];
            let compatible = 1;
            for (const effect of replay.finalState.magic.effects) {
              if (effect === null) continue;
              const index = available.indexOf(effect);
              if (index < 0) compatible = 0;
              else available.splice(index, 1);
            }
            const magicGain = desiredElement ? food.magicContribution[desiredElement] : 0;
            rankedScore = [compatible, magicGain, ...score];
          }
          if (allowFarming && policy !== 'growth') {
            rankedScore = [-(replay.cost.farmedPieces ?? 0), ...rankedScore];
          }
          if (!best || higherScore(rankedScore, best.score))
            best = { action, replay, score: rankedScore };
        }
        if (!best) break;
        node = advance(node, best.action, best.replay);
      }
      if (evaluateFairyGoals(node.state, request.goals, catalog).status === 'satisfied') {
        if (!allowFarming || node.farmedPieces === 0) return finish(node);
        if (
          !bestGoal ||
          (node.farmedPieces - bestGoal.farmedPieces ||
            node.refreshes - bestGoal.refreshes ||
            node.actions.length - bestGoal.actions.length) < 0
        ) {
          bestGoal = node;
        }
        continue;
      }
      if (
        node.state.level === 99 &&
        node.refreshes < request.limits.maxAdditionalRefreshes &&
        node.actions.length < request.limits.maxActions
      ) {
        const active = FAIRY_TRAITS.filter((trait) =>
          node.state.activeTraits.some((entry) => entry.trait === trait),
        );
        const inactive = FAIRY_TRAITS.filter((trait) => !active.includes(trait));
        const actions: FairyPlanAction[] = [{ type: 'refresh' }];
        for (const remove of active)
          for (const add of inactive) actions.push({ type: 'refresh', swap: { remove, add } });
        for (const action of actions) {
          if (control.isCancelled?.()) return failure('cancelled');
          const replay = simulateFairyActions(
            {
              initialState: node.state,
              resources: node.resources,
              actions: [action],
            },
            catalog,
          );
          if (replay.status !== 'simulated') {
            remember(replay);
            continue;
          }
          const child = advance(node, action, replay);
          if (child.estimate > request.limits.maxAdditionalRefreshes) continue;
          const key = keyFor(child);
          if (!seen.has(key)) {
            seen.add(key);
            queue.push(child);
          }
        }
      }
      yield statistics();
    }
  }
  if (bestGoal) return finish(bestGoal);
  // Exhausting this restricted policy says nothing about all legal feeding orders.
  return failure(unresolvedTransitions ? 'incomplete' : 'search-limit');
}
