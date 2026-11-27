import { fairyFoods } from '../../../../data/fairy/foods';
import { fairySkills } from '../../../../data/fairy/skills';
import { generateFairyTrainingPlan } from '../../../../domain/fairy/fairy-planner';
import {
  generateFairyFarmingPlan,
  generateFairyStockPlan,
} from '../../../../domain/fairy/fairy-farming-planner';
import { generateFairyRefreshSavingPlan } from '../../../../domain/fairy/fairy-planning-profile';
import {
  fairyEarlySearchBudget,
  generateSplitFairyPlan,
} from '../../../../domain/fairy/fairy-split-goal-planner';
import {
  FAIRY_FOOD_RATIO_BUDGET,
  findFairyFoodRatioPlan,
} from '../../../../domain/fairy/fairy-food-ratio';
import { trackFairySearch } from '../../../../domain/fairy/fairy-search-progress';
import type { FairyWorkerMessage, FairyWorkerRequest } from './fairy-worker.model';

addEventListener('message', ({ data }: MessageEvent<FairyWorkerRequest>) => {
  const plannerBuild = globalThis.location.pathname.split('/').at(-1);
  const send = (message: FairyWorkerMessage) => postMessage({ ...message, plannerBuild });
  try {
    const improve = data.resources.mode === 'unlimited' && data.resources.allowGratitudeCrystals;
    const catalog = { foods: fairyFoods, skills: fairySkills };
    if (data.foodRatioSearch) {
      const report = (attempts: number) =>
        send({
          type: 'progress',
          progress: {
            phase: 'Food-ratio search',
            budget: FAIRY_FOOD_RATIO_BUDGET,
            unit: 'attempts',
            expandedNodes: attempts,
            unresolvedTransitions: 0,
            frontierSize: 0,
          },
        });
      report(0);
      send({
        type: 'food-ratio-result',
        result: findFairyFoodRatioPlan(data, data.foodRatioSearch, catalog, report),
      });
      return;
    }
    const onCandidate = (result: Extract<FairyWorkerMessage, { type: 'candidate' }>['result']) =>
      send({ type: 'candidate', result });
    const farming = data.resources.mode === 'inventory' && data.resources.allowFarming;
    const stockOnly = data.resources.mode === 'inventory' && !data.resources.allowGratitudeCrystals;
    const search =
      farming && data.foodLimit === undefined
        ? generateFairyFarmingPlan(data, catalog, onCandidate, data.splitGoals)
        : stockOnly && data.foodLimit === undefined && !data.splitGoals
          ? generateFairyStockPlan(data, catalog)
          : trackFairySearch(
              data.splitGoals
                ? generateSplitFairyPlan(data, catalog, onCandidate, data.splitGoals)
                : data.refreshSaving
                  ? generateFairyRefreshSavingPlan(data, catalog, onCandidate)
                  : generateFairyTrainingPlan(
                      data,
                      catalog,
                      data.foodLimit !== undefined
                        ? { foodLimit: data.foodLimit }
                        : improve
                          ? { improvementBudget: 32, onCandidate }
                          : {},
                    ),
              data.splitGoals === 'early'
                ? 'Early route'
                : data.splitGoals
                  ? 'Skill and magic search'
                  : data.foodLimit !== undefined
                    ? 'Food-saving search'
                    : data.refreshSaving
                      ? 'Refresh-saving search'
                      : 'Training plan search',
              data.splitGoals === 'early'
                ? fairyEarlySearchBudget(data.limits.maxExpansions)
                : data.limits.maxExpansions,
            );
    let next = search.next();
    let count = 0;
    let latestProgress;
    let reportedProgress;
    while (!next.done) {
      latestProgress = next.value;
      if (count++ % 25 === 0 || latestProgress.phase !== reportedProgress?.phase) {
        send({ type: 'progress', progress: latestProgress });
        reportedProgress = latestProgress;
      }
      next = search.next();
    }
    if (latestProgress && latestProgress !== reportedProgress)
      send({ type: 'progress', progress: latestProgress });
    send({ type: 'result', result: next.value });
  } catch {
    send({
      type: 'error',
      message: 'The calculation failed. Reduce the search limits and try again.',
    });
  }
});
