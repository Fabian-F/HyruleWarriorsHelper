import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairyPresets } from '../../data/fairy/presets';
import { fairySkills } from '../../data/fairy/skills';
import { generateFairyFarmingPlan } from './fairy-farming-planner';
import { findFairyFoodRatioPlan } from './fairy-food-ratio';
import { evaluateFairyGoals, getFairySkillSlotCount, type FairyTrainingGoals } from './fairy-goals';
import {
  generateFairyTrainingPlan,
  type FairySearchRequest,
  type FairySearchResult,
} from './fairy-planner';
import {
  simulateFairyActions,
  type FairySimulationInput,
  type FairyPlanAction,
} from './fairy-simulation';
import { FAIRY_TRAITS } from './fairy-personality';
import { useOtherStockInsteadOfMissingFood } from './fairy-stock-substitution';

const catalog = { foods: fairyFoods, skills: fairySkills };
function input(): FairySimulationInput {
  return {
    level: 80,
    baseElement: 'water',
    refreshCount: 0,
    knownSkills: [],
    activeTraits: [
      { trait: 'valiant', value: 48 },
      { trait: 'smiley', value: 50 },
      { trait: 'friendly', value: 0 },
      { trait: 'dizzy', value: 0 },
      { trait: 'resolute', value: 0 },
    ],
    baseValues: {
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
    },
    magic: { effects: ['bombos', 'bombos'], progress: { kind: 'complete' } },
  };
}
function request(goals: FairyTrainingGoals = { skills: ['dream-sphere'] }): FairySearchRequest {
  return {
    initialState: input(),
    goals,
    resources: {
      mode: 'unlimited',
      allowedFoods: ['meat-gold', 'weird-egg-bronze'],
      allowGratitudeCrystals: false,
    },
    limits: { maxActions: 3, maxAdditionalRefreshes: 0, maxExpansions: 100 },
  };
}
function run(plan: FairySearchRequest, isCancelled?: () => boolean) {
  const generator = generateFairyTrainingPlan(plan, catalog, { isCancelled });
  let next = generator.next();
  const progress = [];
  while (!next.done) {
    progress.push(next.value);
    next = generator.next();
  }
  return { result: next.value, progress };
}
function found(result: FairySearchResult) {
  expect(result.status).toBe('found');
  if (result.status !== 'found') throw new Error(JSON.stringify(result));
  return result;
}

it.each(['exact', 'guided'] as const)(
  'plans an opening refresh with unknown magic in %s search',
  (strategy) => {
    const base = request({ skills: [], magic: ['bombos', 'bombos'] });
    const plan: FairySearchRequest = {
      ...base,
      strategy,
      initialState: {
        ...base.initialState,
        level: 99,
        magic: { effects: [null, null], progress: { kind: 'complete' } },
      },
      resources: { ...base.resources, allowedFoods: ['meat-gold'] },
      limits: { maxActions: 18, maxAdditionalRefreshes: 1, maxExpansions: 1000 },
    };
    const result = found(run(plan).result);
    expect(result.actions[0]?.type).toBe('refresh');
    expect(result.replay.cost).toEqual({ additionalRefreshes: 1, foodPieces: 17 });
    expect(result.replay.finalState.magic.effects).toEqual(['bombos', 'bombos']);
    expect(
      run({ ...plan, limits: { ...plan.limits, maxAdditionalRefreshes: 0 } }).result.status,
    ).toBe('incomplete');
    expect(run({ ...plan, limits: { ...plan.limits, maxExpansions: 0 } }).result.status).toBe(
      'search-limit',
    );
  },
);

it('spends farming-excluded food from inventory without farming another piece', () => {
  const current = request({ skills: [], minimumLevel: 82 });
  const resources = {
    mode: 'inventory',
    allowFarming: true,
    allowGratitudeCrystals: false,
    allowedFoods: ['meat-bronze'],
    stockOnlyFoods: ['meat-bronze'],
    inventory: [{ foodId: 'meat-bronze', quantity: 1 }],
  } as const;
  const feed = { type: 'feed', foodId: 'meat-bronze' } as const;
  expect(simulateFairyActions({ ...current, resources, actions: [feed] }, catalog))
    .toMatchObject({ status: 'simulated', cost: { farmedPieces: 0 } });
  expect(simulateFairyActions({ ...current, resources, actions: [feed, feed] }, catalog))
    .toMatchObject({ status: 'resource-unavailable', failedActionIndex: 1 });
  expect(run({ ...current, resources }).result.status).not.toBe('found');
});

it('keeps looking for fewer feedings after finding a route without farming or refreshes', () => {
  const preset = fairyPresets.find(({ id }) => id === 'adventure-a3-fire');
  if (!preset) throw new Error('Missing Adventure A3 preset');
  const search = generateFairyFarmingPlan(
    {
      ...request({ skills: [], minimumLevel: 20 }),
      initialState: preset.state,
      resources: {
        mode: 'inventory',
        allowFarming: true,
        allowGratitudeCrystals: false,
        allowedFoods: ['meat-bronze', 'meat-silver', 'meat-gold'],
        inventory: [
          { foodId: 'meat-bronze', quantity: 30 },
          { foodId: 'meat-silver', quantity: 20 },
        ],
      },
      limits: { maxActions: 98, maxAdditionalRefreshes: 0, maxExpansions: 250 },
    },
    catalog,
  );
  let next = search.next();
  while (!next.done) next = search.next();
  const result = found(next.value);
  expect(result.replay.cost).toEqual({ additionalRefreshes: 0, foodPieces: 10, farmedPieces: 0 });
  expect(result.replay.foodNeeded).toEqual([{ foodId: 'meat-silver', quantity: 10 }]);
});

it.each([25, 50])('skips tied feedings when planning across level %i', (threshold) => {
  const base = request({ skills: [], minimumLevel: threshold });
  const plan: FairySearchRequest = {
    ...base,
    initialState: {
      ...base.initialState,
      level: threshold - 1,
      magic: {
        effects: [threshold === 25 ? null : 'bombos', null],
        progress: {
          kind: 'developing',
          points: { fire: 2, water: 0, lightning: 0, light: 0, darkness: 0 },
        },
      },
    },
    resources: { ...base.resources, allowedFoods: ['weird-egg-silver'] },
    limits: { ...base.limits, maxActions: 1 },
  };
  expect(run(plan).result).toMatchObject({
    status: 'incomplete',
    issues: [{ kind: 'unverified', field: 'magic.tie' }],
  });
  const alternative = found(
    run({
      ...plan,
      resources: { ...plan.resources, allowedFoods: ['weird-egg-silver', 'weird-egg-gold'] },
    }).result,
  );
  expect(alternative.actions).toEqual([{ type: 'feed', foodId: 'weird-egg-gold' }]);
  expect(alternative.replay.finalState.magic.effects[threshold === 25 ? 0 : 1]).toBe('shine');
});

it('honors the food limit and stock in exact food-first search', () => {
  const base = request({ skills: [], minimumLevel: 83 });
  const amount = (quantity: number, foodLimit: number) => {
    const search = generateFairyTrainingPlan(
      {
        ...base,
        resources: {
          mode: 'inventory',
          allowedFoods: ['meat-gold'],
          allowGratitudeCrystals: false,
          inventory: [{ foodId: 'meat-gold', quantity }],
        },
      },
      catalog,
      { foodLimit },
    );
    let next = search.next();
    while (!next.done) next = search.next();
    return next.value;
  };
  const plan = found(amount(1, 1));
  expect(plan.costFunction).toBe('food-pieces-then-refreshes-then-food-switches');
  expect(plan.replay.cost.foodPieces).toBe(1);
  expect(amount(1, 0).status).toBe('unreachable-within-limits');
  expect(amount(0, 1).status).toBe('unreachable-within-limits');
});

it.each(['exact', 'guided'] as const)('uses stock before farming in %s search', (strategy) => {
  const base = request({ skills: [], minimumLevel: 84 });
  const resources = {
    ...base.resources,
    mode: 'inventory',
    inventory: [{ foodId: 'weird-egg-bronze', quantity: 1 }],
  } as const;
  expect(run({ ...base, resources, strategy: 'exact' }).result.status).toBe(
    'unreachable-within-limits',
  );

  const result = found(
    run({
      ...base,
      resources: { ...resources, allowFarming: true },
      strategy,
    }).result,
  );
  expect(result.replay.cost).toMatchObject({ foodPieces: 2, farmedPieces: 1 });
  expect(result.replay.foodToFarm).toEqual([{ foodId: 'meat-gold', quantity: 1 }]);
  expect(result.replay.foodNeeded).toEqual([
    { foodId: 'meat-gold', quantity: 1 },
    { foodId: 'weird-egg-bronze', quantity: 1 },
  ]);
  expect(result.replay.remainingInventory).toEqual([{ foodId: 'weird-egg-bronze', quantity: 0 }]);
});

it.each([
  {
    scenario: 'replaces a missing gold feeding before publishing the first route',
    goals: { skills: [], minimumLevel: 86 },
    goldStock: 1,
    foodPieces: 3,
    farmedPieces: 0,
  },
  {
    scenario: 'retains gold when the replacement would miss a skill goal',
    goals: { skills: ['dream-sphere'], minimumLevel: 83 },
    goldStock: 0,
    foodPieces: 1,
    farmedPieces: 1,
  },
] as const)('$scenario', ({ goals, goldStock, foodPieces, farmedPieces }) => {
  const base = request(goals);
  let publishedBeforeReplacement = false;
  const search = generateFairyFarmingPlan(
    {
      ...base,
      strategy: 'exact',
      resources: {
        mode: 'inventory',
        allowFarming: true,
        allowGratitudeCrystals: false,
        allowedFoods: ['all-purpose-bait-gold', 'all-purpose-bait-silver', 'all-purpose-bait-bronze'],
        inventory: [
          { foodId: 'all-purpose-bait-gold', quantity: goldStock },
          { foodId: 'all-purpose-bait-silver', quantity: 1 },
          { foodId: 'all-purpose-bait-bronze', quantity: 1 },
        ],
      },
    },
    catalog,
    () => {
      publishedBeforeReplacement = true;
    },
  );
  let next = search.next();
  while (!next.done) next = search.next();
  const result = found(next.value);
  expect(publishedBeforeReplacement).toBe(farmedPieces > 0);
  expect(result.replay.cost).toMatchObject({ foodPieces, farmedPieces });
  expect(result.replay.foodNeeded).toHaveLength(foodPieces);
});

it.each([1, 2])('replaces missing silver only when two bronze are in stock (stock: %i)', (quantity) => {
  const base = request({ skills: [], minimumLevel: 82 });
  let publishedWithMissingSilver = false;
  const search = generateFairyFarmingPlan(
    {
      ...base,
      strategy: 'exact',
      resources: {
        mode: 'inventory',
        allowFarming: true,
        allowGratitudeCrystals: false,
        allowedFoods: ['all-purpose-bait-silver', 'all-purpose-bait-bronze'],
        inventory: [{ foodId: 'all-purpose-bait-bronze', quantity }],
      },
    },
    catalog,
    () => {
      publishedWithMissingSilver = true;
    },
  );
  let next = search.next();
  while (!next.done) next = search.next();
  const result = found(next.value);
  expect(publishedWithMissingSilver).toBe(quantity === 1);
  expect(result.replay.foodNeeded).toEqual(
    quantity === 2
      ? [{ foodId: 'all-purpose-bait-bronze', quantity: 2 }]
      : [{ foodId: 'all-purpose-bait-silver', quantity: 1 }],
  );
  expect(result.replay.cost.farmedPieces).toBe(quantity === 2 ? 0 : 1);
});

it('combines two stocked foods from other families when either swap alone misses the goal', () => {
  const missing = 'all-purpose-bait-bronze';
  const smiley = 'meat-bronze';
  const valiant = 'weird-egg-bronze';
  const effects = {
    [missing]: { smiley: 2, valiant: 2 },
    [smiley]: { smiley: 5, valiant: 0 },
    [valiant]: { smiley: 0, valiant: 5 },
  } as const;
  const foods = catalog.foods.flatMap((food) => {
    const effect = effects[food.id as keyof typeof effects];
    return effect ? [{ ...food, effects: { ...food.effects, ...effect } }] : [];
  });
  const customCatalog = { ...catalog, foods };
  const initialState = input();
  const base: FairySearchRequest = {
    ...request({ skills: ['dream-sphere'], minimumLevel: 82 }),
    initialState: {
      ...initialState,
      activeTraits: initialState.activeTraits.map((trait) =>
        trait.trait === 'smiley' || trait.trait === 'valiant' ? { ...trait, value: 46 } : trait,
      ),
    },
    resources: {
      mode: 'inventory',
      allowFarming: true,
      allowGratitudeCrystals: false,
      allowedFoods: [missing],
      inventory: [{ foodId: smiley, quantity: 1 }, { foodId: valiant, quantity: 1 }],
    },
  };
  const search = generateFairyTrainingPlan(base, customCatalog);
  let next = search.next();
  while (!next.done) next = search.next();
  const baseline = found(next.value);
  expect(baseline.replay.foodToFarm).toEqual([{ foodId: missing, quantity: 2 }]);

  const oneKind = useOtherStockInsteadOfMissingFood(
    { ...base, resources: { ...base.resources, allowedFoods: [missing, smiley] } },
    baseline,
    customCatalog,
  );
  expect(oneKind).toBe(baseline);
  const improved = useOtherStockInsteadOfMissingFood(
    { ...base, resources: { ...base.resources, allowedFoods: [missing, smiley, valiant] } },
    baseline,
    customCatalog,
  );
  expect(improved.replay.cost.farmedPieces).toBe(0);
  expect(improved.replay.foodNeeded).toEqual([
    { foodId: smiley, quantity: 1 },
    { foodId: valiant, quantity: 1 },
  ]);
});

it.each([1, 2])('does not spend gold reserved for a later feeding (stock: %i)', (quantity) => {
  const base: FairySearchRequest = {
    ...request({ skills: [], minimumLevel: 86 }),
    strategy: 'exact',
    resources: {
      mode: 'inventory',
      allowFarming: true,
      allowGratitudeCrystals: false,
      allowedFoods: ['pegasus-seeds-bronze', 'pegasus-seeds-silver', 'pegasus-seeds-gold'],
      inventory: [{ foodId: 'pegasus-seeds-gold', quantity }],
    },
  };
  const plan = found(run(base).result);
  const actions: FairyPlanAction[] = [
    { type: 'feed', foodId: 'pegasus-seeds-bronze' },
    { type: 'feed', foodId: 'pegasus-seeds-silver' },
    { type: 'feed', foodId: 'pegasus-seeds-gold' },
  ];
  const replay = simulateFairyActions({ ...base, actions }, catalog);
  if (replay.status !== 'simulated') throw new Error('Expected a valid feeding route');
  const result = findFairyFoodRatioPlan(
    base,
    { baseline: { ...plan, actions, replay }, completed: 0, target: { bronze: 0, silver: 0, gold: 1 } },
    catalog,
  );
  if (quantity === 1) {
    expect(result).toBeNull();
  } else {
    expect(result?.replay.cost).toMatchObject({ foodPieces: 2, farmedPieces: 0 });
    expect(result?.actions.at(-1)).toEqual(actions.at(-1));
  }
});

describe('goal evaluation', () => {
  it.each([
    [1, 1],
    [9, 1],
    [10, 2],
    [39, 2],
    [40, 3],
    [69, 3],
    [70, 4],
    [99, 4],
  ])('has %s level mapped to %s slots', (level, slots) =>
    expect(getFairySkillSlotCount(level)).toBe(slots),
  );
  it('distinguishes permanent learning from four equipped build slots', () => {
    const ids = fairySkills.slice(0, 5).map((skill) => skill.id);
    const state = { ...input(), knownSkills: ids };
    expect(evaluateFairyGoals(state, { skills: ids }, catalog).status).toBe('satisfied');
    expect(evaluateFairyGoals(state, { skills: [], buildSkills: ids }, catalog).status).toBe(
      'invalid',
    );
    const goals: FairyTrainingGoals = { skills: [], buildSkills: ids.slice(0, 4) };
    expect(evaluateFairyGoals({ ...state, level: 69 }, goals, catalog).status).toBe('unmet');
    expect(evaluateFairyGoals({ ...state, level: 70 }, goals, catalog).status).toBe('satisfied');
  });
  it('derives all skills from the actual catalog including Food Master', () => {
    const evaluation = evaluateFairyGoals(input(), { skills: 'all' }, catalog);
    expect(evaluation.requiredSkills).toHaveLength(39);
    expect(evaluation.missingSkills).toContain('food-master');
    expect(
      evaluateFairyGoals(
        { ...input(), knownSkills: fairySkills.map((skill) => skill.id) },
        { skills: 'all' },
        catalog,
      ).status,
    ).toBe('satisfied');
  });
  it('treats magic as a pair and checks it at the actual final state', () => {
    expect(
      evaluateFairyGoals(input(), { skills: [], magic: ['bombos', 'bombos'] }, catalog).status,
    ).toBe('satisfied');
    const state: FairySimulationInput = {
      ...input(),
      magic: { effects: ['ether', 'bombos'], progress: { kind: 'complete' } },
    };
    expect(
      evaluateFairyGoals(state, { skills: [], magic: ['bombos', 'ether'] }, catalog).status,
    ).toBe('satisfied');
    expect(
      evaluateFairyGoals(state, { skills: [], magic: ['bombos', 'bombos'] }, catalog).status,
    ).toBe('unmet');
    const refreshed: FairySimulationInput = {
      ...input(),
      level: 1,
      magic: {
        effects: [null, null],
        progress: {
          kind: 'developing',
          points: {
            fire: 0,
            water: 0,
            lightning: 0,
            light: 0,
            darkness: 0,
          },
        },
      },
    };
    expect(
      evaluateFairyGoals(refreshed, { skills: [], magic: ['bombos', 'bombos'] }, catalog).status,
    ).toBe('unmet');
  });
  it('keeps unknown knowledge and already passed magic effects distinct from missing goals', () => {
    expect(
      evaluateFairyGoals({ ...input(), knownSkills: null }, { skills: ['dream-sphere'] }, catalog)
        .status,
    ).toBe('incomplete');
    expect(
      evaluateFairyGoals(
        { ...input(), magic: { effects: [null, 'bombos'], progress: { kind: 'complete' } } },
        { skills: [], magic: ['bombos', 'bombos'] },
        catalog,
      ).status,
    ).toBe('incomplete');
    expect(evaluateFairyGoals(input(), { skills: [], minimumLevel: 100 }, catalog).status).toBe(
      'invalid',
    );
  });
});

describe('bounded deterministic planner', () => {
  it('returns an already satisfied zero-action plan even with a zero expansion budget', () => {
    const plan = request({ skills: [] });
    const result = found(run({ ...plan, limits: { ...plan.limits, maxExpansions: 0 } }).result);
    expect(result.actions).toEqual([]);
    expect(result.replay.cost).toEqual({ additionalRefreshes: 0, foodPieces: 0 });
    expect(result.optimality).toBe('proven-within-limits');
  });
  it('finds and replays the order-sensitive feeding route', () => {
    const plan = request({ skills: ['dream-sphere'], minimumLevel: 84 });
    const result = found(run(plan).result);
    expect(result.actions).toEqual([
      { type: 'feed', foodId: 'weird-egg-bronze' },
      { type: 'feed', foodId: 'meat-gold' },
    ]);
    expect(result.replay.cost).toEqual({ additionalRefreshes: 0, foodPieces: 2 });
    expect(result.foodSwitches).toBe(1);
    expect(result.goals.status).toBe('satisfied');
    expect(result.optimality).toBe('proven-within-limits');
  });
  it('respects stock and cannot use an excluded or disabled resource', () => {
    const plan: FairySearchRequest = {
      ...request({ skills: [], minimumLevel: 84 }),
      resources: {
        mode: 'inventory',
        allowedFoods: ['meat-gold'],
        allowGratitudeCrystals: false,
        inventory: [{ foodId: 'meat-gold', quantity: 1 }],
      },
    };
    expect(run(plan).result.status).toBe('unreachable-within-limits');
    expect(
      run({ ...plan, resources: { ...plan.resources, mode: 'unlimited' } }).result.status,
    ).toBe('found');
    expect(
      run({
        ...plan,
        resources: {
          mode: 'unlimited',
          allowedFoods: ['gratitude-crystal-fire-gold'],
          allowGratitudeCrystals: false,
        },
      }).result.status,
    ).toBe('unreachable-within-limits');
  });
  it('reports a fixed expansion budget and exposes honest progress', () => {
    const plan = request({ skills: 'all' });
    const limited = { ...plan, limits: { ...plan.limits, maxExpansions: 1 } };
    const first = run(limited);
    expect(first.result.status).toBe('search-limit');
    expect(first.result.statistics.expandedNodes).toBe(1);
    expect(first.progress).toHaveLength(1);
    expect(run(limited)).toEqual(first);
  });
  it('supports cancellation at a yielded expansion boundary', () => {
    let cancelled = false;
    const generator = generateFairyTrainingPlan(request({ skills: 'all' }), catalog, {
      isCancelled: () => cancelled,
    });
    expect(generator.next().done).toBe(false);
    cancelled = true;
    const result = generator.next();
    expect(result.done).toBe(true);
    if (result.done) expect(result.value.status).toBe('cancelled');
  });
  it('distinguishes incomplete transitions from exhaustion and weakens proof honestly', () => {
    const state: FairySimulationInput = {
      ...input(),
      level: 23,
      magic: {
        effects: [null, null],
        progress: {
          kind: 'developing',
          points: {
            fire: 3,
            water: 0,
            lightning: 0,
            light: 0,
            darkness: 0,
          },
        },
      },
    };
    const plan: FairySearchRequest = {
      ...request({ skills: [], minimumLevel: 24 }),
      initialState: state,
      resources: {
        mode: 'unlimited',
        allowedFoods: ['meat-bronze', 'weird-egg-gold'],
        allowGratitudeCrystals: false,
      },
    };
    const result = found(run(plan).result);
    expect(result.optimality).toBe('not-proven');
    expect(result.statistics.unresolvedTransitions).toBeGreaterThan(0);
    expect(
      run({
        ...plan,
        goals: { skills: [], minimumLevel: 25 },
        limits: { ...plan.limits, maxActions: 1 },
        resources: { ...plan.resources, allowedFoods: ['weird-egg-gold'] },
      }).result.status,
    ).toBe('incomplete');
  });
  it('rejects invalid goals and limits before searching', () => {
    expect(
      run({
        ...request(),
        limits: { maxActions: -1, maxAdditionalRefreshes: 0, maxExpansions: 10 },
      }).result.status,
    ).toBe('invalid');
    expect(run(request({ skills: [], minimumLevel: 0 })).result.status).toBe('invalid');
  });
  it('is canonical across all 120 trait orders and reordered goals/resources/catalogs', () => {
    const plan: FairySearchRequest = {
      ...request({ skills: ['dream-sphere', 'dream-sphere'], minimumLevel: 84 }),
      resources: {
        mode: 'inventory',
        allowedFoods: ['weird-egg-bronze', 'meat-gold', 'meat-gold'],
        allowGratitudeCrystals: false,
        inventory: [
          { foodId: 'meat-gold', quantity: 1 },
          { foodId: 'weird-egg-bronze', quantity: 1 },
        ],
      },
    };
    const snapshot = structuredClone(plan);
    const expected = run(plan).result;
    function permutations<T>(items: readonly T[]): T[][] {
      return items.length
        ? items.flatMap((item, i) =>
            permutations(items.filter((_, j) => i !== j)).map((rest) => [item, ...rest]),
          )
        : [[]];
    }
    const orders = permutations(plan.initialState.activeTraits);
    expect(orders).toHaveLength(120);
    for (const activeTraits of orders) {
      expect(
        run({
          ...plan,
          initialState: { ...plan.initialState, activeTraits },
          goals: { skills: ['dream-sphere'], minimumLevel: 84 },
          resources: {
            mode: 'inventory',
            allowGratitudeCrystals: false,
            allowedFoods: ['meat-gold', 'weird-egg-bronze'],
            inventory: [
              { foodId: 'weird-egg-bronze', quantity: 1 },
              { foodId: 'meat-gold', quantity: 1 },
            ],
          },
        }).result,
      ).toEqual(expected);
    }
    const generator = generateFairyTrainingPlan(plan, {
      foods: [...fairyFoods].reverse(),
      skills: [...fairySkills].reverse(),
    });
    let next = generator.next();
    while (!next.done) next = generator.next();
    expect(next.value).toEqual(expected);
    expect(plan).toEqual(snapshot);
  });
});

/** Independent complete enumeration: no visited-state pruning, priority queue or planner candidates. */
function bruteForce(plan: FairySearchRequest) {
  const scores: number[][] = [];
  function visit(actions: readonly FairyPlanAction[]) {
    const replay = simulateFairyActions({ ...plan, actions }, catalog);
    if (
      replay.status !== 'simulated' ||
      replay.cost.additionalRefreshes > plan.limits.maxAdditionalRefreshes
    )
      return;
    if (evaluateFairyGoals(replay.finalState, plan.goals, catalog).status === 'satisfied') {
      let last = '';
      let switches = 0;
      for (const action of actions)
        if (action.type === 'feed') {
          if (last && last !== action.foodId) switches++;
          last = action.foodId;
        }
      scores.push([replay.cost.additionalRefreshes, replay.cost.foodPieces, switches]);
    }
    if (actions.length >= plan.limits.maxActions) return;
    for (const foodId of new Set(plan.resources.allowedFoods))
      visit([...actions, { type: 'feed', foodId }]);
    if (
      replay.finalState.level === 99 &&
      replay.cost.additionalRefreshes < plan.limits.maxAdditionalRefreshes
    ) {
      visit([...actions, { type: 'refresh' }]);
      for (const remove of replay.finalState.activeTraits) {
        for (const add of FAIRY_TRAITS) {
          if (!replay.finalState.activeTraits.some((entry) => entry.trait === add)) {
            visit([...actions, { type: 'refresh', swap: { remove: remove.trait, add } }]);
          }
        }
      }
    }
  }
  visit([]);
  return scores.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0];
}

describe('comparison with independent exhaustive enumeration', () => {
  it('matches every route up to depth two in an order-sensitive feeding case', () => {
    const plan: FairySearchRequest = {
      ...request({ skills: ['dream-sphere'], minimumLevel: 84 }),
      limits: { maxActions: 2, maxAdditionalRefreshes: 0, maxExpansions: 1000 },
    };
    const result = found(run(plan).result);
    expect([
      result.replay.cost.additionalRefreshes,
      result.replay.cost.foodPieces,
      result.foodSwitches,
    ]).toEqual(bruteForce(plan));
  });
  it('minimizes switches among equally short feeding routes', () => {
    const plan: FairySearchRequest = {
      ...request({ skills: ['dream-sphere', 'extreme-gusts'] }),
      initialState: {
        ...input(),
        activeTraits: input().activeTraits.map((entry) =>
          entry.trait === 'friendly' ? { ...entry, value: 73 } : entry,
        ),
      },
      resources: {
        mode: 'unlimited',
        allowGratitudeCrystals: false,
        allowedFoods: ['all-purpose-bait-bronze', 'meat-bronze'],
      },
      limits: { maxActions: 3, maxAdditionalRefreshes: 0, maxExpansions: 1000 },
    };
    const result = found(run(plan).result);
    expect(result.foodSwitches).toBe(1);
    expect(result.actions).toEqual([
      { type: 'feed', foodId: 'all-purpose-bait-bronze' },
      { type: 'feed', foodId: 'meat-bronze' },
      { type: 'feed', foodId: 'meat-bronze' },
    ]);
    expect([
      result.replay.cost.additionalRefreshes,
      result.replay.cost.foodPieces,
      result.foodSwitches,
    ]).toEqual(bruteForce(plan));
  });
  it('matches every route up to depth two including all 25 swaps and a refresh without swapping', () => {
    const state: FairySimulationInput = {
      ...input(),
      level: 99,
      activeTraits: [
        { trait: 'valiant', value: 0 },
        { trait: 'friendly', value: 0 },
        { trait: 'sparkly', value: 0 },
        { trait: 'shrewd', value: 0 },
        { trait: 'resolute', value: 0 },
      ],
      baseValues: { ...input().baseValues, valiant: 50, smiley: 50 },
    };
    const plan: FairySearchRequest = {
      ...request({ skills: ['dream-sphere'], minimumLevel: 2 }),
      initialState: state,
      limits: { maxActions: 2, maxAdditionalRefreshes: 1, maxExpansions: 1000 },
    };
    const result = found(run(plan).result);
    expect(result.replay.cost).toEqual({ additionalRefreshes: 1, foodPieces: 1 });
    expect([
      result.replay.cost.additionalRefreshes,
      result.replay.cost.foodPieces,
      result.foodSwitches,
    ]).toEqual(bruteForce(plan));
  });
});
