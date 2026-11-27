import { getFairyPlanQuality, type FairyPlanQuality } from './fairy-plan-quality';
import { refineFairyPlan } from './fairy-plan-refinement';
import { createFairyTraitRouteBound } from './fairy-trait-route-bound';
import { compactFairyPlan } from './fairy-plan-compaction';
import { FairyPriorityQueue } from './fairy-priority-queue';
import { generateGuidedFairyPlan } from './fairy-guided-planner';
import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFeedingCatalog, FairyFeedingIssue } from './fairy-feeding';
import {
  evaluateFairyGoals,
  type FairyTrainingGoals,
  type FairyGoalEvaluation,
} from './fairy-goals';
import { FAIRY_TRAITS } from './fairy-personality';
import {
  simulateFairyActions,
  validateFairyActionPlan,
  type FairyReplayRequest,
  type FairyReplayResult,
  type FairyPlanAction,
  type FairyFoodResources,
} from './fairy-simulation';

export interface FairySearchLimits {
  readonly maxActions: number;
  readonly maxAdditionalRefreshes: number;
  /** Expanded states, phase candidates, or a mix of both, never elapsed time. */
  readonly maxExpansions: number;
}
export interface FairySearchRequest extends Omit<FairyReplayRequest, 'actions'> {
  readonly unlockedFoodFamilies?: readonly string[];
  /** Omit for automatic selection: broad unlimited food choices or large skill goals use phase search. */
  readonly strategy?: 'exact' | 'guided';
  readonly goals: FairyTrainingGoals;
  readonly limits: FairySearchLimits;
}
export interface FairySearchControl {
  readonly isCancelled?: () => boolean;
  /** Explore feeding that develops base values for skills in future phases. */
  readonly prioritizeCarryOver?: boolean;
  /** Favor difficult skills and promising refresh limits in an alternate guided search. */
  readonly prioritizeConstrainedRoute?: boolean;
  /** Alternate guided feeding policy for retrying a single skill goal. */
  readonly prioritizeTraitProgress?: boolean;
  /** Enable a food-first search with an upper bound on consumed pieces. */
  readonly foodLimit?: number;
  /** Bounded local candidate attempts after a found plan; not search expansions. */
  readonly improvementBudget?: number;
  readonly onCandidate?: (result: Extract<FairySearchResult, { status: 'found' }>) => void;
}
export interface FairySearchProgress {
  readonly unit?: 'phases' | 'attempts';
  readonly phase?: string;
  readonly budget?: number;
  readonly expandedNodes: number;
  readonly frontierSize: number;
  readonly unresolvedTransitions: number;
}
type Replay = Extract<FairyReplayResult, { status: 'simulated' }>;
export type FairySearchResult =
  | {
      readonly searchMethod?: 'guided-phases' | 'split-goals' | 'food-ratio';
      readonly quality?: FairyPlanQuality;
      readonly refinement?: {
        readonly initialFoodPieces: number;
        readonly initialRefreshes: number;
        readonly attempts: number;
      };
      readonly compaction?: {
        readonly originalFoodSwitches: number;
        readonly removedFoodSwitches: number;
      };
      readonly status: 'found';
      readonly actions: readonly FairyPlanAction[];
      readonly replay: Replay;
      readonly goals: FairyGoalEvaluation;
      readonly costFunction:
        | 'refreshes-then-food-pieces-then-food-switches'
        | 'food-pieces-then-refreshes-then-food-switches'
        | 'farmed-pieces-then-refreshes-then-food-pieces-then-food-switches';
      readonly foodSwitches: number;
      readonly optimality: 'proven-within-limits' | 'not-proven';
      readonly unresolvedIssues: readonly FairyFeedingIssue[];
      readonly limits: FairySearchLimits;
      readonly statistics: FairySearchProgress;
    }
  | {
      readonly searchMethod?: 'guided-phases' | 'split-goals';
      readonly status:
        'invalid' | 'incomplete' | 'search-limit' | 'unreachable-within-limits' | 'cancelled';
      readonly issues: readonly FairyFeedingIssue[];
      readonly limits: FairySearchLimits;
      readonly statistics: FairySearchProgress;
    };
export function compareFairyPlanCosts(
  a: Extract<FairySearchResult, { status: 'found' }>,
  b: Extract<FairySearchResult, { status: 'found' }>,
): number {
  return (
    (a.replay.cost.farmedPieces ?? 0) - (b.replay.cost.farmedPieces ?? 0) ||
    a.replay.cost.additionalRefreshes - b.replay.cost.additionalRefreshes ||
    a.replay.cost.foodPieces - b.replay.cost.foodPieces ||
    a.foodSwitches - b.foodSwitches
  );
}

interface Node {
  readonly state: Replay['finalState'];
  readonly actions: readonly FairyPlanAction[];
  readonly resources: FairyFoodResources;
  readonly refreshes: number;
  readonly pieces: number;
  readonly farmedPieces: number;
  readonly switches: number;
  readonly lastFood: FairyFoodId | null;
  readonly path: string;
}

/**
 * Uniform-cost search for explicitly bounded cases. Each yield ends one expansion,
 * so a worker/async driver can report activity and allow cancellation between nodes.
 * The generator alone does not schedule tasks or start a browser worker.
 */
export function* generateFairyTrainingPlan(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
  control: FairySearchControl = {},
): Generator<FairySearchProgress, FairySearchResult, void> {
  const result = yield* searchFairyTrainingPlan(request, catalog, control);
  if (result.status !== 'found') return result;
  const compacted = compactFairyPlan(request, result, catalog, control.isCancelled);
  if (control.isCancelled?.())
    return {
      status: 'cancelled',
      issues: [],
      limits: result.limits,
      statistics: result.statistics,
    };
  const quality = getFairyPlanQuality(request, catalog);
  const annotated = { ...compacted, quality };
  control.onCandidate?.(annotated);
  if (control.foodLimit !== undefined) return annotated;
  const refined = refineFairyPlan(request, annotated, catalog, {
    ...control,
    onCandidate: (candidate) => control.onCandidate?.({ ...candidate, quality }),
  });
  return { ...refined, quality };
}

function* searchFairyTrainingPlan(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
  control: FairySearchControl = {},
): Generator<FairySearchProgress, FairySearchResult, void> {
  let expandedNodes = 0;
  let unresolvedTransitions = 0;
  const foodLimit = control.foodLimit;
  const allowFarming = request.resources.mode === 'inventory' && request.resources.allowFarming;
  const order = (a: Node, b: Node) =>
    a.farmedPieces - b.farmedPieces ||
    (foodLimit === undefined || allowFarming ? 0 : a.pieces - b.pieces) ||
    compareNodes(a, b);
  const frontier = new FairyPriorityQueue<Node>(order);
  const statistics = (): FairySearchProgress => ({
    expandedNodes,
    unresolvedTransitions,
    frontierSize: frontier.length,
  });
  const finish = (
    status: Exclude<FairySearchResult['status'], 'found'>,
    issues: readonly FairyFeedingIssue[] = [],
  ): FairySearchResult => ({
    status,
    issues,
    limits: { ...request.limits },
    statistics: statistics(),
  });
  const limitIssues: FairyFeedingIssue[] = [];
  for (const [key, value] of Object.entries(request.limits)) {
    if (!Number.isSafeInteger(value) || value < 0)
      limitIssues.push({ kind: 'invalid', field: `limits.${key}` });
  }
  if (foodLimit !== undefined && (!Number.isSafeInteger(foodLimit) || foodLimit < 0))
    limitIssues.push({ kind: 'invalid', field: 'foodLimit' });
  const initialGoal = evaluateFairyGoals(request.initialState, request.goals, catalog);
  if (initialGoal.status === 'invalid' || limitIssues.length)
    return finish('invalid', [...initialGoal.issues, ...limitIssues]);
  const initial = simulateFairyActions({ ...request, actions: [] }, catalog);
  if (initial.status === 'invalid') return finish('invalid', initial.issues);
  const unresolvedIssues = new Map<string, FairyFeedingIssue>();
  const roots: Replay[] = [];
  if (initial.status === 'simulated') {
    if (initialGoal.status === 'incomplete') return finish('incomplete', initialGoal.issues);
    roots.push(initial);
  } else {
    if (
      request.initialState.level !== 99 ||
      request.limits.maxActions === 0 ||
      request.limits.maxAdditionalRefreshes === 0
    )
      return finish('incomplete', initial.issues);
    // A refresh can erase unknown magic. Replay each possible first refresh to
    // check which routes are valid without the missing information.
    for (const action of refreshActions(request.initialState)) {
      if (control.isCancelled?.()) return finish('cancelled');
      const replay = simulateFairyActions({ ...request, actions: [action] }, catalog);
      if (replay.status === 'simulated') roots.push(replay);
      else if (replay.status === 'incomplete') {
        unresolvedTransitions++;
        for (const issue of replay.issues)
          unresolvedIssues.set(`${issue.kind}/${issue.field}`, issue);
      }
    }
    if (!roots.length) return finish('incomplete', initial.issues);
    if (request.limits.maxExpansions === 0) return finish('search-limit');
    expandedNodes++;
  }
  if (
    request.strategy !== undefined &&
    request.strategy !== 'exact' &&
    request.strategy !== 'guided'
  )
    return finish('invalid', [{ kind: 'invalid', field: 'strategy' }]);
  const useGuided =
    request.strategy === 'guided' ||
    (request.strategy !== 'exact' &&
      (((request.resources.mode === 'unlimited' || allowFarming) &&
        request.resources.allowedFoods.length > 2) ||
        (initialGoal.requiredSkills.length >= 6 &&
          request.limits.maxAdditionalRefreshes > 0 &&
          request.limits.maxActions >= 34 &&
          request.goals.magic === undefined)));
  if (useGuided && (initialGoal.status !== 'satisfied' || initial.status !== 'simulated')) {
    let spent = expandedNodes;
    let unresolved = unresolvedTransitions;
    const start = roots[0].finalState;
    const crystals = catalog.foods
      .filter(
        (food) =>
          food.kind === 'gratitude-crystal' &&
          food.quality === 'gold' &&
          food.personalityElement === start.baseElement &&
          request.resources.allowedFoods.includes(food.id),
      )
      .map((food) => food.id)
      .sort();
    const crystalBudget = Math.min(64, Math.floor(request.limits.maxExpansions / 4));
    // A wider selection must not crowd the known crystal strategy out of the queue.
    // Reserve a bounded part of the SAME budget, then fall back to all allowed foods.
    if (
      initial.status === 'simulated' &&
      foodLimit === undefined &&
      request.resources.mode === 'unlimited' &&
      request.goals.magic === undefined &&
      request.resources.allowGratitudeCrystals &&
      crystals.length &&
      request.resources.allowedFoods.length > crystals.length &&
      crystalBudget > 0
    ) {
      const mask = (traits: readonly string[]) =>
        traits.reduce(
          (value, trait) => value | (1 << FAIRY_TRAITS.findIndex((entry) => entry === trait)),
          0,
        );
      const activeMask = mask(start.activeTraits.map((entry) => entry.trait));
      const requirements = catalog.skills
        .filter(
          (skill) =>
            initialGoal.requiredSkills.includes(skill.id) && !start.knownSkills?.includes(skill.id),
        )
        .map((skill) => mask(skill.requirements.map((entry) => entry.trait)));
      const traitHorizon = createFairyTraitRouteBound(requirements)(
        activeMask,
        requirements.filter((entry) => (entry & activeMask) !== entry),
      );
      const candidate = yield* generateGuidedFairyPlan(
        {
          ...request,
          resources: { ...request.resources, allowedFoods: crystals },
          limits: {
            ...request.limits,
            maxAdditionalRefreshes: Math.min(request.limits.maxAdditionalRefreshes, traitHorizon),
            maxExpansions: crystalBudget,
          },
        },
        catalog,
        roots,
        control,
      );
      if (candidate.status === 'found' || candidate.status === 'cancelled')
        return { ...candidate, limits: request.limits };
      spent = candidate.statistics.expandedNodes;
      unresolved = candidate.statistics.unresolvedTransitions;
    }
    const search = generateGuidedFairyPlan(
      {
        ...request,
        limits: { ...request.limits, maxExpansions: request.limits.maxExpansions - spent },
      },
      catalog,
      roots,
      control,
      unresolvedIssues,
    );
    const withOffset = (progress: FairySearchProgress): FairySearchProgress => ({
      ...progress,
      expandedNodes: progress.expandedNodes + spent,
      unresolvedTransitions: progress.unresolvedTransitions + unresolved,
    });
    let next = search.next();
    while (!next.done) {
      yield withOffset(next.value);
      next = search.next();
    }
    return { ...next.value, limits: request.limits, statistics: withOffset(next.value.statistics) };
  }
  const best = new Map<string, Node>();
  for (const replay of roots) {
    const actions = replay.steps.map((step) => step.action);
    const root: Node = {
      state: replay.finalState,
      actions,
      resources: withRemaining(request.resources, replay.remainingInventory),
      refreshes: replay.cost.additionalRefreshes,
      pieces: 0,
      farmedPieces: 0,
      switches: 0,
      lastFood: null,
      path: actions.map((action) => `/${actionKey(action)}`).join(''),
    };
    const key = nodeKey(root);
    if (best.has(key)) continue;
    best.set(key, root);
    frontier.push(root);
  }
  while (frontier.length) {
    if (control.isCancelled?.()) return finish('cancelled');
    const node = frontier.pop();
    if (!node) break;
    if (best.get(nodeKey(node)) !== node) continue;
    const goal = evaluateFairyGoals(node.state, request.goals, catalog);
    if (goal.status === 'satisfied') {
      const quantities = new Map<FairyFoodId, number>();
      for (const action of node.actions)
        if (action.type === 'feed')
          quantities.set(action.foodId, (quantities.get(action.foodId) ?? 0) + 1);
      const validated = validateFairyActionPlan(
        { ...request, actions: node.actions },
        {
          finalState: node.state,
          cost: {
            additionalRefreshes: node.refreshes,
            foodPieces: node.pieces,
            ...(allowFarming ? { farmedPieces: node.farmedPieces } : {}),
          },
          foodNeeded: [...quantities].map(([foodId, quantity]) => ({ foodId, quantity })),
          remainingInventory: node.resources.mode === 'inventory' ? node.resources.inventory : null,
        },
        catalog,
      );
      if (validated.status !== 'valid')
        return finish('invalid', [{ kind: 'invalid', field: 'search.replay' }]);
      const verifiedGoals = evaluateFairyGoals(validated.replay.finalState, request.goals, catalog);
      if (verifiedGoals.status !== 'satisfied')
        return finish('invalid', [{ kind: 'invalid', field: 'search.goals' }]);
      return {
        status: 'found',
        actions: node.actions,
        replay: validated.replay,
        goals: verifiedGoals,
        costFunction: allowFarming
          ? 'farmed-pieces-then-refreshes-then-food-pieces-then-food-switches'
          : foodLimit === undefined
            ? 'refreshes-then-food-pieces-then-food-switches'
            : 'food-pieces-then-refreshes-then-food-switches',
        foodSwitches: node.switches,
        optimality: unresolvedTransitions ? 'not-proven' : 'proven-within-limits',
        unresolvedIssues: [...unresolvedIssues.values()].sort(compareIssues),
        limits: { ...request.limits },
        statistics: statistics(),
      };
    }
    if (expandedNodes >= request.limits.maxExpansions) return finish('search-limit');
    expandedNodes++;
    if (node.actions.length < request.limits.maxActions) {
      const actions = candidates(node, request.limits, catalog);
      for (const action of actions) {
        if (action.type === 'feed' && foodLimit !== undefined && node.pieces >= foodLimit) continue;
        if (control.isCancelled?.()) return finish('cancelled');
        const replay = simulateFairyActions(
          {
            initialState: node.state,
            actions: [action],
            resources: node.resources,
          },
          catalog,
        );
        if (replay.status !== 'simulated') {
          if (replay.status === 'incomplete') {
            unresolvedTransitions++;
            for (const issue of replay.issues)
              unresolvedIssues.set(`${issue.kind}/${issue.field}`, issue);
          }
          continue;
        }
        const child: Node = {
          state: replay.finalState,
          actions: [...node.actions, action],
          resources: withRemaining(node.resources, replay.remainingInventory),
          refreshes: node.refreshes + replay.cost.additionalRefreshes,
          pieces: node.pieces + replay.cost.foodPieces,
          farmedPieces: node.farmedPieces + (replay.cost.farmedPieces ?? 0),
          switches:
            node.switches +
            Number(
              action.type === 'feed' && node.lastFood !== null && node.lastFood !== action.foodId,
            ),
          lastFood: action.type === 'feed' ? action.foodId : node.lastFood,
          path: `${node.path}/${actionKey(action)}`,
        };
        const key = nodeKey(child);
        const previous = best.get(key);
        if (!previous || order(child, previous) < 0) {
          best.set(key, child);
          frontier.push(child);
        }
      }
    }
    yield statistics();
  }
  return unresolvedTransitions
    ? finish('incomplete', [...unresolvedIssues.values()].sort(compareIssues))
    : finish('unreachable-within-limits');
}

function candidates(
  node: Node,
  limits: FairySearchLimits,
  catalog: FairyFeedingCatalog,
): readonly FairyPlanAction[] {
  const { resources } = node;
  const allowed = new Set(resources.allowedFoods);
  const stockOnly = resources.mode === 'inventory' ? resources.stockOnlyFoods : undefined;
  const inventory =
    resources.mode === 'inventory' && (!resources.allowFarming || stockOnly?.length)
      ? new Map(resources.inventory.map((entry) => [entry.foodId, entry.quantity]))
      : null;
  const actions: FairyPlanAction[] = catalog.foods
    .filter(
      (food) =>
        allowed.has(food.id) &&
        (food.kind !== 'gratitude-crystal' || node.resources.allowGratitudeCrystals) &&
        (inventory === null ||
          (resources.mode === 'inventory' &&
            resources.allowFarming &&
            !stockOnly?.includes(food.id)) ||
          (inventory.get(food.id) ?? 0) > 0),
    )
    .map((food) => ({ type: 'feed', foodId: food.id }));
  if (node.state.level === 99 && node.refreshes < limits.maxAdditionalRefreshes) {
    actions.push(...refreshActions(node.state));
  }
  return actions.sort((a, b) =>
    actionKey(a) < actionKey(b) ? -1 : actionKey(a) > actionKey(b) ? 1 : 0,
  );
}
function refreshActions(state: Replay['finalState']): FairyPlanAction[] {
  const actions: FairyPlanAction[] = [{ type: 'refresh' }];
  const active = new Set(state.activeTraits.map((entry) => entry.trait));
  for (const remove of FAIRY_TRAITS.filter((trait) => active.has(trait))) {
    for (const add of FAIRY_TRAITS.filter((trait) => !active.has(trait))) {
      actions.push({ type: 'refresh', swap: { remove, add } });
    }
  }
  return actions;
}
function actionKey(action: FairyPlanAction): string {
  return action.type === 'feed'
    ? `feed:${action.foodId}`
    : action.swap
      ? `refresh:${action.swap.remove}:${action.swap.add}`
      : 'refresh';
}
function compareNodes(a: Node, b: Node): number {
  return (
    a.refreshes - b.refreshes ||
    a.pieces - b.pieces ||
    a.switches - b.switches ||
    (a.path < b.path ? -1 : a.path > b.path ? 1 : 0)
  );
}
function withRemaining(
  resources: FairyFoodResources,
  remaining: Replay['remainingInventory'],
): FairyFoodResources {
  return resources.mode === 'inventory' ? { ...resources, inventory: remaining ?? [] } : resources;
}
function nodeKey(node: Node): string {
  // No trait/value dominance pruning: only identical future states are combined.
  // Depth is part of the key because the action horizon is a constraint. Last food
  // is part of it because future switch cost depends on it. Inventory is also exact.
  return JSON.stringify([
    node.state,
    node.actions.length,
    node.lastFood,
    node.resources.mode === 'inventory' ? node.resources.inventory : null,
  ]);
}

function compareIssues(a: FairyFeedingIssue, b: FairyFeedingIssue): number {
  const left = `${a.kind}/${a.field}`;
  const right = `${b.kind}/${b.field}`;
  return left < right ? -1 : left > right ? 1 : 0;
}
