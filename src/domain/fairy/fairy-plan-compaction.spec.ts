import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairyPresets } from '../../data/fairy/presets';
import type { FairyFeedingCatalog } from './fairy-feeding';
import type { FairySearchRequest, FairySearchResult } from './fairy-planner';
import type { FairyPlanAction } from './fairy-simulation';
import { simulateFairyActions, validateFairyActionPlan } from './fairy-simulation';
import { evaluateFairyGoals } from './fairy-goals';
import { compactFairyPlan, countFairyFoodSwitches, reduceFairyFeedings } from './fairy-plan-compaction';
import { groupFairyPlanSteps } from './fairy-plan-sections';

const a = { type: 'feed', foodId: 'meat-gold' } as const;
const b = { type: 'feed', foodId: 'carrot-bronze' } as const;
const actions = [a, a, b, a];
const zero = {
  aspiring: 0,
  dizzy: 0,
  eager: 0,
  friendly: 0,
  relaxed: 0,
  resolute: 0,
  shrewd: 0,
  smiley: 0,
  sparkly: 0,
  valiant: 0,
} as const;
const foods = [a, b].map((action) => {
  const food = fairyFoods.find((food) => food.id === action.foodId);
  if (!food) throw new Error('Missing food');
  return {
    ...food,
    levelGain: 1 as const,
    personalityElement: 'lightning' as const,
    effects: zero,
  };
});

describe('same-family feeding replacement', () => {
  const bronze = { type: 'feed', foodId: 'meat-bronze' } as const;
  const route = [bronze, bronze, bronze];
  const input: FairySearchRequest = {
    ...request,
    goals: { skills: [], minimumLevel: 63 },
    resources: {
      mode: 'unlimited',
      allowedFoods: [bronze.foodId, a.foodId],
      allowGratitudeCrystals: false,
    },
  };
  const data: FairyFeedingCatalog = {
    foods: [
      { ...foods[0], levelGain: 3 },
      { ...foods[0], id: bronze.foodId, quality: 'bronze', effects: { ...zero, valiant: 5 } },
    ],
    skills: [
      {
        id: 'fill-magic',
        name: 'Synthetic threshold',
        description: '',
        usage: '',
        requirements: [{ trait: 'valiant', minimum: 25 }],
        source: { sheet: 'Fairy Skills', row: 1 },
      },
    ],
  };

  it('replaces three bronze pieces with one allowed gold piece', () => {
    const original = found(input, data, route);
    const shorter = reduceFairyFeedings(input, original, data);
    expect(shorter.actions).toEqual([a]);
    expect(shorter.replay.cost).toEqual({ additionalRefreshes: 0, foodPieces: 1 });
    expect(
      validateFairyActionPlan({ ...input, actions: shorter.actions }, shorter.replay, data).status,
    ).toBe('valid');
    expect(original.actions).toEqual(route);
  });

  it('keeps the route when the gold replacement would lose a requested skill', () => {
    const withSkill: FairySearchRequest = { ...input, goals: { ...input.goals, skills: ['fill-magic'] } };
    const original = found(withSkill, data, route);
    expect(original.goals.status).toBe('satisfied');
    expect(reduceFairyFeedings(withSkill, original, data)).toBe(original);
  });
});
const catalog: FairyFeedingCatalog = { foods, skills: [] };
const request: FairySearchRequest = {
  initialState: {
    ...fairyPresets[0].state,
    level: 60,
    knownSkills: [],
    magic: { effects: ['bombos', 'bombos'], progress: { kind: 'complete' } },
  },
  goals: { skills: [], minimumLevel: 64 },
  resources: {
    mode: 'inventory',
    allowedFoods: [a.foodId, b.foodId],
    allowGratitudeCrystals: false,
    inventory: [
      { foodId: a.foodId, quantity: 5 },
      { foodId: b.foodId, quantity: 2 },
    ],
  },
  limits: { maxActions: 4, maxAdditionalRefreshes: 0, maxExpansions: 100 },
};
function found(
  input = request,
  data = catalog,
  route: readonly FairyPlanAction[] = actions,
): Extract<FairySearchResult, { status: 'found' }> {
  const replay = simulateFairyActions({ ...input, actions: route }, data);
  if (replay.status !== 'simulated') throw new Error(JSON.stringify(replay));
  return {
    status: 'found',
    actions: route,
    replay,
    goals: evaluateFairyGoals(replay.finalState, input.goals, data),
    foodSwitches: countFairyFoodSwitches(route),
    costFunction: 'refreshes-then-food-pieces-then-food-switches',
    optimality: 'not-proven',
    unresolvedIssues: [],
    limits: input.limits,
    statistics: { expandedNodes: 0, frontierSize: 0, unresolvedTransitions: 0 },
  };
}
describe('validated food order compaction', () => {
  it('turns A A B A into A A A B only when the actual route remains equivalent', () => {
    const original = found();
    const before = structuredClone(original);
    const compact = compactFairyPlan(request, original, catalog);
    expect(compact.actions).toEqual([a, a, a, b]);
    expect(compact.foodSwitches).toBe(1);
    expect(compact.compaction?.removedFoodSwitches).toBe(1);
    expect(compact.replay.finalState).toEqual(original.replay.finalState);
    expect(compact.replay.remainingInventory).toEqual(original.replay.remainingInventory);
    expect(compact.replay.foodNeeded).toEqual(original.replay.foodNeeded);
    expect(
      validateFairyActionPlan({ ...request, actions: compact.actions }, original.replay, catalog)
        .status,
    ).toBe('valid');
    expect(
      compactFairyPlan(request, original, { ...catalog, foods: [...foods].reverse() }),
    ).toEqual(compact);
    expect(original).toEqual(before);
    expect(compactFairyPlan(request, original, catalog, () => true)).toBe(original);
  });
  it('rejects merging when both block orders change capped personality values', () => {
    const capped = {
      ...request,
      initialState: {
        ...request.initialState,
        activeTraits: [
          { trait: 'smiley' as const, value: 5 },
          { trait: 'valiant' as const, value: 250 },
          { trait: 'dizzy' as const, value: 0 },
          { trait: 'sparkly' as const, value: 0 },
          { trait: 'friendly' as const, value: 0 },
        ],
      },
    };
    const data: FairyFeedingCatalog = {
      ...catalog,
      foods: [
        { ...foods[0], effects: { ...zero, valiant: 5, smiley: -5 } },
        { ...foods[1], effects: { ...zero, valiant: -5, smiley: 10 } },
      ],
    };
    const original = found(capped, data);
    expect(compactFairyPlan(capped, original, data)).toBe(original);
  });
  it('keeps learned skill milestones and their endpoints intact', () => {
    const data: FairyFeedingCatalog = {
      foods: [
        { ...foods[0], effects: { ...zero, valiant: 5 } },
        { ...foods[1], effects: { ...zero, valiant: -5 } },
      ],
      skills: [
        {
          id: 'fill-magic',
          name: 'Synthetic threshold',
          description: '',
          usage: '',
          requirements: [{ trait: 'valiant', minimum: 20 }],
          source: { sheet: 'Fairy Skills', row: 1 },
        },
      ],
    };
    const input = { ...request, goals: { skills: ['fill-magic' as const], minimumLevel: 64 } };
    const original = found(input, data);
    const compact = compactFairyPlan(input, original, data);
    const before = groupFairyPlanSteps(original.replay.steps);
    const after = groupFairyPlanSteps(compact.replay.steps);
    expect(after.map((section) => [section.end, section.last.state])).toEqual(
      before.map((section) => [section.end, section.last.state]),
    );
    expect(compact.goals.status).toBe('satisfied');
  });
});
