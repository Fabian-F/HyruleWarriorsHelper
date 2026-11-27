import type { FairyFeedingCatalog } from './fairy-feeding';
import type { FairyFoodId } from './fairy-catalog-ids';
import { evaluateFairyGoals, type FairyTrainingGoals } from './fairy-goals';
import { FAIRY_MAGIC_BY_ELEMENT } from './fairy-magic';
import { ELEMENTS } from '../element.model';
import { countFairyFoodSwitches } from './fairy-plan-compaction';
import {
  compareFairyPlanCosts,
  generateFairyTrainingPlan,
  type FairySearchControl,
  type FairySearchProgress,
  type FairySearchRequest,
  type FairySearchResult,
} from './fairy-planner';
import { getFairyPlanQuality } from './fairy-plan-quality';
import { simulateFairyActions, type FairyPlanAction } from './fairy-simulation';

export type FairySplitSearchMode = 'early' | 'remaining' | 'full';

export const fairyEarlySearchBudget = (maxExpansions: number): number =>
  Math.min(32, Math.floor(maxExpansions / 8));

type FoundPlan = Extract<FairySearchResult, { status: 'found' }>;

export function canSplitFairyGoals(request: FairySearchRequest): boolean {
  return (
    !!request.goals.magic &&
    (request.goals.skills === 'all' ||
      request.goals.skills.length > 0 ||
      !!request.goals.buildSkills?.length) &&
    request.limits.maxAdditionalRefreshes > 0 &&
    request.limits.maxExpansions > 0
  );
}

export function canTryEarlyFairyPlan(request: FairySearchRequest): boolean {
  const { skills, buildSkills } = request.goals;
  if (!canSplitFairyGoals(request) || skills === 'all' || request.limits.maxExpansions < 16)
    return false;
  const required = [...new Set([...skills, ...(buildSkills ?? [])])];
  const known = request.initialState.knownSkills;
  return required.length === 1 && known !== null && !known.includes(required[0]);
}

/** A bounded fallback for permanent skill goals combined with temporary magic goals. */
export function* generateSplitFairyPlan(
  request: FairySearchRequest,
  catalog: FairyFeedingCatalog,
  onCandidate?: FairySearchControl['onCandidate'],
  mode: FairySplitSearchMode | 'magic-reset' = 'full',
): Generator<FairySearchProgress, FairySearchResult, void> {
  const earlyBudget = fairyEarlySearchBudget(request.limits.maxExpansions);
  const limits =
    mode === 'early' ? { ...request.limits, maxExpansions: earlyBudget } : request.limits;
  const actions: FairyPlanAction[] = [];
  const replay = () => simulateFairyActions({ ...request, actions }, catalog);
  let expandedNodes = 0;
  let unresolvedTransitions = 0;
  const statistics = (): FairySearchProgress => ({
    expandedNodes,
    unresolvedTransitions,
    frontierSize: 0,
    unit: 'attempts',
  });
  const fail = (): FairySearchResult => ({
    status: 'search-limit',
    searchMethod: 'split-goals',
    issues: [],
    limits,
    statistics: statistics(),
  });

  function* search(
    goals: FairyTrainingGoals,
    refreshes: number,
    budget: number,
    options: {
      readonly prioritizeTraitProgress?: boolean;
      readonly allowedFoods?: readonly FairyFoodId[];
      readonly strategy?: FairySearchRequest['strategy'];
    } = {},
  ): Generator<FairySearchProgress, FairySearchResult['status'], void> {
    const start = replay();
    if (start.status !== 'simulated')
      return start.status === 'resource-unavailable' ? 'invalid' : start.status;
    const search = generateFairyTrainingPlan(
      {
        ...request,
        strategy: options.prioritizeTraitProgress
          ? 'guided'
          : (options.strategy ?? request.strategy),
        initialState: start.finalState,
        goals,
        resources: {
          ...request.resources,
          ...(request.resources.mode === 'inventory' && {
            inventory: start.remainingInventory ?? [],
          }),
          ...(options.allowedFoods && { allowedFoods: options.allowedFoods }),
        },
        limits: {
          maxActions: request.limits.maxActions - actions.length,
          maxAdditionalRefreshes: refreshes,
          maxExpansions: budget,
        },
      },
      catalog,
      { prioritizeTraitProgress: options.prioritizeTraitProgress },
    );
    let next = search.next();
    while (!next.done) {
      yield {
        ...next.value,
        unit: 'attempts',
        expandedNodes: expandedNodes + next.value.expandedNodes,
        unresolvedTransitions: unresolvedTransitions + next.value.unresolvedTransitions,
      };
      next = search.next();
    }
    expandedNodes += next.value.statistics.expandedNodes;
    unresolvedTransitions += next.value.statistics.unresolvedTransitions;
    if (next.value.status === 'found') actions.push(...next.value.actions);
    return next.value.status;
  }

  function found(): FoundPlan | undefined {
    const result = replay();
    if (
      result.status !== 'simulated' ||
      actions.length > request.limits.maxActions ||
      result.cost.additionalRefreshes > request.limits.maxAdditionalRefreshes
    )
      return;
    const goals = evaluateFairyGoals(result.finalState, request.goals, catalog);
    if (goals.status !== 'satisfied') return;
    return {
      status: 'found',
      searchMethod: 'split-goals',
      actions: [...actions],
      replay: result,
      goals,
      costFunction:
        result.cost.farmedPieces === undefined
          ? 'refreshes-then-food-pieces-then-food-switches'
          : 'farmed-pieces-then-refreshes-then-food-pieces-then-food-switches',
      foodSwitches: countFairyFoodSwitches(actions),
      optimality: 'not-proven',
      quality: getFairyPlanQuality(request, catalog),
      unresolvedIssues: [],
      limits,
      statistics: statistics(),
    };
  }

  if (!canSplitFairyGoals(request) && mode !== 'magic-reset') return fail();
  const required = evaluateFairyGoals(request.initialState, request.goals, catalog);
  if (required.status === 'invalid' || required.status === 'incomplete') return fail();
  const budget = request.limits.maxExpansions;
  const skillGoals = { skills: required.requiredSkills };
  const skillRefreshes = request.limits.maxAdditionalRefreshes;
  function* finishAfterRefresh(
    endOfBudget: number,
    levelBudget: number,
    allowedFoods?: readonly FairyFoodId[],
  ) {
    if (
      (yield* search({ skills: [], minimumLevel: 99 }, 0, levelBudget, { allowedFoods })) !==
      'found'
    )
      return;
    const atMaxLevel = found();
    if (atMaxLevel) return atMaxLevel;

    if (actions.length >= request.limits.maxActions) return;
    actions.push({ type: 'refresh' });
    if (
      mode === 'magic-reset' &&
      (yield* search(request.goals, 0, Math.min(4, endOfBudget - expandedNodes), {
        strategy: 'guided',
      })) === 'found'
    )
      return found();
    if ((yield* search(request.goals, 0, endOfBudget - expandedNodes)) !== 'found') return;
    return found();
  }
  if (mode === 'magic-reset') {
    const targetElements = ELEMENTS.filter((element) =>
      request.goals.magic?.includes(FAIRY_MAGIC_BY_ELEMENT[element]),
    );
    const levelFoods = catalog.foods
      .filter(
        ({ id, magicContribution }) =>
          request.resources.allowedFoods.includes(id) &&
          targetElements.every((element) => magicContribution[element] === 0),
      )
      .map(({ id }) => id);
    if (levelFoods.length) {
      const preferred = yield* finishAfterRefresh(
        budget,
        Math.min(64, Math.floor(budget / 2)),
        levelFoods,
      );
      if (preferred) return preferred;
      actions.length = 0;
    }
    return (
      (yield* finishAfterRefresh(budget, Math.min(64, Math.floor((budget - expandedNodes) / 2)))) ??
      fail()
    );
  }
  function* completeGoals(
    endOfBudget: number,
  ): Generator<FairySearchProgress, FoundPlan | undefined, void> {
    const direct = found();
    if (direct) return direct;

    const skillRoute = replay();
    if (skillRoute.status !== 'simulated') return;
    const canRefresh = skillRoute.cost.additionalRefreshes < skillRefreshes;
    let phaseStart = actions.length;
    while (phaseStart > 0 && actions[phaseStart - 1].type !== 'refresh') phaseStart--;
    const remaining = [...(request.goals.magic ?? [])];
    const compatible = skillRoute.finalState.magic.effects.every((effect) => {
      if (effect === null) return true;
      const index = remaining.indexOf(effect);
      if (index < 0) return false;
      remaining.splice(index, 1);
      return true;
    });
    const canReplanPhase = phaseStart < actions.length;
    const continuationBudget = Math.floor(
      (endOfBudget - expandedNodes) / (1 + Number(canRefresh) + Number(canReplanPhase)),
    );
    if (compatible && (yield* search(request.goals, 0, continuationBudget)) === 'found')
      return found();

    // Replan the final feeding phase with both goals if the skill route picked
    // incompatible magic or used feeding capacity needed to complete it.
    const replanBudget = Math.floor((endOfBudget - expandedNodes) / (canRefresh ? 2 : 1));
    if (canReplanPhase && replanBudget > 0) {
      const tail = actions.splice(phaseStart);
      if ((yield* search(request.goals, 0, replanBudget)) === 'found') return found();
      actions.push(...tail);
    }
    if (!canRefresh) return;

    return yield* finishAfterRefresh(endOfBudget, Math.floor((endOfBudget - expandedNodes) / 2));
  }

  const singleMissingSkill =
    required.requiredSkills.length === 1 && required.missingSkills?.length === 1;
  let best: FoundPlan | undefined;
  if (mode !== 'remaining' && singleMissingSkill && earlyBudget > 1) {
    const earlySkill = yield* search(skillGoals, skillRefreshes, earlyBudget - 1, {
      prioritizeTraitProgress: true,
    });
    if (earlySkill === 'found') best = yield* completeGoals(earlyBudget);
    if (mode === 'early') return best ?? fail();
    if (best) onCandidate?.(best);
    actions.length = 0;
  }

  if (mode === 'early') return fail();

  const skillBudget = Math.min(Math.floor((budget * 3) / 4), budget - expandedNodes);
  const skillResult = yield* search(skillGoals, skillRefreshes, skillBudget);
  if (skillResult === 'found') {
    const regular = yield* completeGoals(budget);
    if (regular) {
      if (!best || compareFairyPlanCosts(regular, best) < 0) best = regular;
      else onCandidate?.(regular);
    }
  } else if (!best && skillResult === 'search-limit' && singleMissingSkill) {
    const traitBudget = Math.floor((budget - expandedNodes) / 2);
    if (
      (yield* search(skillGoals, skillRefreshes, traitBudget, {
        prioritizeTraitProgress: true,
      })) === 'found'
    ) {
      best = yield* completeGoals(budget);
    }
  }
  return best ? { ...best, statistics: statistics() } : fail();
}
