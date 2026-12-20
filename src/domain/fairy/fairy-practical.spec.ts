import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPracticalCases, verifyFairyStockWitness } from './testing/fairy-practical-cases';
import { generateFairyFarmingPlan, generateFairyStockPlan } from './fairy-farming-planner';
import { countFairyFoodFamilies, countUnconfirmedFairyFoodFamilies } from './fairy-food-sources';
import {
  generateFairyTrainingPlan,
  type FairySearchRequest,
  type FairySearchResult,
} from './fairy-planner';
import {
  createFairyRefreshSavingSearch,
  generateFairyRefreshSavingPlan,
} from './fairy-planning-profile';
import { evaluateFairyGoals } from './fairy-goals';
import { validateFairyActionPlan } from './fairy-simulation';

const catalog = { foods: fairyFoods, skills: fairySkills };
type Found = Extract<FairySearchResult, { status: 'found' }>;
function run(request: FairySearchRequest, onCandidate?: (plan: Found) => void) {
  const search =
    request.resources.mode === 'inventory'
      ? request.resources.allowFarming
        ? generateFairyFarmingPlan(request, catalog, onCandidate)
        : generateFairyStockPlan(request, catalog)
      : generateFairyTrainingPlan(
          request,
          catalog,
          request.resources.mode === 'unlimited' && request.resources.allowGratitudeCrystals
            ? { improvementBudget: 32 }
            : {},
        );
  let next = search.next();
  while (!next.done) {
    expect(next.value.expandedNodes).toBeLessThanOrEqual(request.limits.maxExpansions);
    next = search.next();
  }
  return next.value;
}

describe('practical automatic planning with the real catalog', () => {
  for (const { id, plan, stockOnlyWitness } of fairyPracticalCases) {
    const adventureA3 = id === 'all-skills-ordinary/adventure-a3-fire';
    const dreamSphereWithFiveGold = id === 'ordinary-stock/fire-dream-sphere-five-gold';
    const stockMagicReset = id.startsWith('ordinary-stock/fire-level-94-reset-magic');
    it(
      id,
      () => {
        const before = structuredClone(plan);
        let request = plan.requests[0];
        const proposed: Found[] = [];
        let result = run(request, (plan) => proposed.push(plan));
        for (
          let stage = 1;
          result.status === 'search-limit' && stage < plan.automaticStages;
          stage++
        ) {
          request = plan.requests[stage];
          result = run(request, (plan) => proposed.push(plan));
        }
        expect(plan).toEqual(before);
        if (stockOnlyWitness) {
          verifyFairyStockWitness(request, stockOnlyWitness);
          // A witnessed route rules out a proof of impossibility, even if the search exhausts its budget.
          if (result.status === 'search-limit' && !dreamSphereWithFiveGold && !stockMagicReset)
            return;
        }
        if (id === 'inventory/untrainable-skill' || id === 'inventory/insufficient-level') {
          expect(result.status).toBe('unreachable-within-limits');
          return;
        }
        if (id === 'constraint/no-refreshes-all-skills') {
          // Exhausting heuristic policies never proves impossibility.
          expect(result.status).toBe('search-limit');
          expect(result.searchMethod).toBe('guided-phases');
          expect(request.limits.maxAdditionalRefreshes).toBe(0);
          return;
        }
        expect(result.status).toBe('found');
        if (result.status !== 'found') throw new Error(JSON.stringify(result));
        expect(evaluateFairyGoals(result.replay.finalState, request.goals, catalog).status).toBe(
          'satisfied',
        );
        expect(
          validateFairyActionPlan({ ...request, actions: result.actions }, result.replay, catalog)
            .status,
        ).toBe('valid');
        expect(result.replay.cost.additionalRefreshes).toBeLessThanOrEqual(
          request.limits.maxAdditionalRefreshes,
        );
        expect(result.actions.length).toBeLessThanOrEqual(request.limits.maxActions);
        expect(result.quality?.minimumRefreshes).toBeLessThanOrEqual(
          result.replay.cost.additionalRefreshes,
        );
        expect(result.quality?.minimumFoodPieces).toBeLessThanOrEqual(
          result.replay.cost.foodPieces,
        );
        if (result.searchMethod === 'guided-phases') expect(result.optimality).toBe('not-proven');
        if (dreamSphereWithFiveGold) {
          expect(result.replay.cost.foodPieces).toBeLessThanOrEqual(72);
          expect(result.replay.foodNeeded.map(({ foodId }) => foodId)).not.toContain('bee-larvae-gold');
          expect(result.replay.foodToFarm).toBeUndefined();
        }
        if (stockMagicReset) {
          expect(result.replay.cost.additionalRefreshes).toBe(1);
          expect(result.replay.cost.foodPieces).toBeLessThanOrEqual(32);
          expect(result.replay.cost.farmedPieces ?? 0).toBe(0);
          expect(result.replay.finalState.magic.effects).toEqual(['bombos', 'bombos']);
        }
        if (id.startsWith('all-skills-crystals/')) {
          expect(result.replay.cost.additionalRefreshes).toBe(result.quality?.minimumRefreshes);
          expect(result.replay.finalState.knownSkills).toHaveLength(fairySkills.length);
        }
        const replanCase =
          adventureA3 ||
          id === 'all-skills-ordinary/koholint-island-g6-light' ||
          id === 'all-skills-ordinary/grand-travels-i7-water';
        if (replanCase) {
          const refreshRequest = createFairyRefreshSavingSearch(request, result);
          if (!refreshRequest) throw new Error('Expected a refresh-saving search');
          const candidates: Extract<FairySearchResult, { status: 'found' }>[] = [];
          const search = generateFairyRefreshSavingPlan(refreshRequest, catalog, (candidate) =>
            candidates.push(candidate),
          );
          let next = search.next();
          while (!next.done) {
            expect(next.value.expandedNodes).toBeLessThanOrEqual(refreshRequest.limits.maxExpansions);
            next = search.next();
          }
          const shorter = next.value;
          expect(shorter.status).toBe('found');
          if (shorter.status !== 'found') throw new Error(JSON.stringify(shorter));
          expect(shorter.replay.cost.additionalRefreshes).toBeLessThan(
            result.replay.cost.additionalRefreshes,
          );
          expect(shorter.replay.cost.foodPieces).toBeLessThan(result.replay.cost.foodPieces);
          expect(shorter.goals.status).toBe('satisfied');
          expect(candidates.map((candidate) => candidate.replay.cost.additionalRefreshes)).toContain(
            adventureA3 ? 22 : 15,
          );
          expect(shorter.replay.cost.additionalRefreshes).toBeLessThanOrEqual(adventureA3 ? 21 : 14);
          expect(result.statistics.expandedNodes + shorter.statistics.expandedNodes).toBeLessThanOrEqual(
            request.limits.maxExpansions + 150,
          );
          if (id === 'all-skills-ordinary/koholint-island-g6-light')
            expect(shorter.actions.slice(0, 213)).toEqual(candidates[0].actions.slice(0, 213));
          expect(
            validateFairyActionPlan(
              { ...request, actions: shorter.actions },
              shorter.replay,
              catalog,
            ).status,
          ).toBe('valid');
        }
        if (request.resources.mode === 'unlimited' && !request.resources.allowGratitudeCrystals) {
          expect(
            result.replay.foodNeeded.every(
              (entry) => fairyFoods.find((food) => food.id === entry.foodId)?.kind === 'food',
            ),
          ).toBe(true);
        }
        if (id === 'farming/fire-dream-sphere-food-families') {
          expect(countFairyFoodFamilies(result.replay.foodToFarm ?? [])).toBeLessThanOrEqual(2);
          expect(result.replay.cost.foodPieces).toBeLessThanOrEqual(38);
          expect(result.replay.cost.additionalRefreshes).toBeLessThanOrEqual(1);
        } else if (id === 'farming/fire-dream-sphere-unlocked-families') {
          const unlocked = new Set(request.unlockedFoodFamilies);
          const fromKnown = [result, ...proposed].find(
            (plan) => countUnconfirmedFairyFoodFamilies(plan.replay.foodToFarm ?? [], unlocked) === 0,
          );
          expect(fromKnown?.replay.cost).toEqual({
            additionalRefreshes: 1, foodPieces: 40, farmedPieces: 40,
          });
          if (!fromKnown) throw new Error('Expected an unlocked-families alternative');
          expect(validateFairyActionPlan({ ...request, actions: fromKnown.actions }, fromKnown.replay, catalog).status).toBe('valid');
        } else if (id === 'inventory/fire-dream-sphere-mixed-food') {
          expect(result.replay.cost).toEqual({ additionalRefreshes: 1, foodPieces: 52 });
          expect(result.foodSwitches).toBeLessThanOrEqual(5);
          expect(result.replay.remainingInventory?.every(({ quantity }) => quantity === 0)).toBe(
            true,
          );
        } else if (request.resources.mode === 'inventory' && !stockOnlyWitness) {
          expect(result.replay.remainingInventory).toEqual([{ foodId: 'meat-gold', quantity: 23 }]);
        }
      },
      // The A3 case runs both the initial search and a full refresh-saving search on CI.
      adventureA3 ? 120_000 : 30_000,
    );
  }
  it('retains explicit exact search for small goals and a broad catalog', () => {
    const base = fairyPracticalCases.find((entry) => entry.id === 'level/fire-50')!.plan
      .requests[0];
    const result = run({ ...base, strategy: 'exact', goals: { skills: [], minimumLevel: 4 } });
    expect(result.status).toBe('found');
    if (result.status !== 'found') throw new Error(JSON.stringify(result));
    expect(result.searchMethod).toBeUndefined();
    expect(result.optimality).toBe('proven-within-limits');
    expect(result.replay.cost.foodPieces).toBe(1);
  });
});
