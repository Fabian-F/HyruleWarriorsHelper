import { performance } from 'node:perf_hooks';
import { fairyFoods } from '../../src/data/fairy/foods';
import { fairySkills } from '../../src/data/fairy/skills';
import {
  fairyPracticalCases,
  verifyFairyStockWitness,
} from '../../src/domain/fairy/testing/fairy-practical-cases';
import {
  generateFairyFarmingPlan,
  generateFairyStockPlan,
} from '../../src/domain/fairy/fairy-farming-planner';
import {
  countFairyFoodFamilies,
  countUnconfirmedFairyFoodFamilies,
} from '../../src/domain/fairy/fairy-food-sources';
import {
  generateFairyTrainingPlan,
  compareFairyPlanCosts,
  type FairySearchRequest,
  type FairySearchResult,
} from '../../src/domain/fairy/fairy-planner';
import {
  createFairyRefreshSavingSearch,
  generateFairyRefreshSavingPlan,
} from '../../src/domain/fairy/fairy-planning-profile';
import { validateFairyActionPlan } from '../../src/domain/fairy/fairy-simulation';

const catalog = { foods: fairyFoods, skills: fairySkills };
type FoundPlan = Extract<FairySearchResult, { status: 'found' }>;
function run(request: FairySearchRequest, refreshSaving = false) {
  const started = performance.now();
  const candidates: FoundPlan[] = [];
  const search = refreshSaving
    ? generateFairyRefreshSavingPlan(request, catalog)
    : request.resources.mode === 'inventory'
      ? request.resources.allowFarming
        ? generateFairyFarmingPlan(request, catalog, (candidate) => candidates.push(candidate))
        : generateFairyStockPlan(request, catalog)
      : generateFairyTrainingPlan(
          request,
          catalog,
          request.resources.mode === 'unlimited' && request.resources.allowGratitudeCrystals
            ? { improvementBudget: 32 }
            : {},
        );
  let next = search.next();
  while (!next.done) next = search.next();
  let result = next.value;
  const unlocked = new Set(request.unlockedFoodFamilies);
  if (result.status === 'found' && unlocked.size) {
    const unconfirmed = (plan: FoundPlan) =>
      countUnconfirmedFairyFoodFamilies(plan.replay.foodToFarm ?? [], unlocked);
    result = [result, ...candidates].sort(
      (a, b) => unconfirmed(a) - unconfirmed(b) || compareFairyPlanCosts(a, b),
    )[0];
  }
  if (
    result.status === 'found' &&
    validateFairyActionPlan({ ...request, actions: result.actions }, result.replay, catalog)
      .status !== 'valid'
  )
    throw new Error('Invalid generated plan');
  return { result, elapsedMs: Math.round(performance.now() - started) };
}

const filters = process.argv.slice(2);
const cases = fairyPracticalCases.filter(
  (entry) => !filters.length || filters.some((filter) => entry.id.includes(filter)),
);
if (!cases.length) throw new Error('No matching practical cases');
for (const { id, plan, stockOnlyWitness } of cases) {
  const started = performance.now();
  for (let stage = 0; stage < plan.automaticStages; stage++) {
    const request = plan.requests[stage];
    const { result } = run(request);
    if (result.status === 'search-limit' && stage + 1 < plan.automaticStages) continue;
    const stockOnlyCost = stockOnlyWitness && verifyFairyStockWitness(request, stockOnlyWitness);
    const elapsedMs = Math.round(performance.now() - started);
    const refreshRequest =
      result.status === 'found' ? createFairyRefreshSavingSearch(request, result) : undefined;
    const refresh = refreshRequest && run(refreshRequest, true);
    console.log(
      JSON.stringify({
        id,
        stage: stage + 1,
        status: result.status,
        elapsedMs,
        ...result.statistics,
        ...(stockOnlyCost && { stockOnlyWitness: stockOnlyCost }),
        ...(result.status === 'found'
          ? {
              cost: {
                ...result.replay.cost,
                ...(result.replay.foodToFarm && {
                  farmedFamilies: countFairyFoodFamilies(result.replay.foodToFarm),
                  ...(request.unlockedFoodFamilies?.length && {
                    unconfirmedFamilies: countUnconfirmedFairyFoodFamilies(
                      result.replay.foodToFarm,
                      new Set(request.unlockedFoodFamilies),
                    ),
                  }),
                }),
              },
              foodSwitches: result.foodSwitches,
              quality: result.quality,
              ...(stockOnlyCost &&
                result.replay.foodToFarm?.length && {
                  foodToFarm: result.replay.foodToFarm,
                }),
            }
          : {}),
        ...(refresh && {
          refreshSaving: {
            status: refresh.result.status,
            elapsedMs: refresh.elapsedMs,
            expandedNodes: refresh.result.statistics.expandedNodes,
            ...(refresh.result.status === 'found' && {
              cost: refresh.result.replay.cost,
              foodSwitches: refresh.result.foodSwitches,
            }),
          },
        }),
      }),
    );
    break;
  }
}
