import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPresets } from '../../data/fairy/presets';
import { generateFairyTrainingPlan, type FairySearchRequest } from './fairy-planner';
import { simulateFairyActions, validateFairyActionPlan } from './fairy-simulation';
import { evaluateFairyGoals } from './fairy-goals';

const catalog = { foods: fairyFoods, skills: fairySkills };
function run(request: FairySearchRequest) {
  const search = generateFairyTrainingPlan(request, catalog);
  let next = search.next();
  while (!next.done) next = search.next();
  return next.value;
}
function latePhase(): FairySearchRequest {
  const preset = fairyPresets.find((preset) => preset.id === 'adventure-a3-fire');
  if (!preset) throw new Error('Missing preset');
  // Synthetic observed training state, not a claimed fresh-fairy preset.
  return {
    strategy: 'guided',
    initialState: {
      ...structuredClone(preset.state),
      level: 97,
      baseElement: 'water',
      knownSkills: [],
      activeTraits: [
        { trait: 'smiley', value: 48 },
        { trait: 'valiant', value: 48 },
        { trait: 'dizzy', value: 73 },
        { trait: 'sparkly', value: 48 },
        { trait: 'friendly', value: 10 },
      ],
      magic: { effects: ['bombos', 'bombos'], progress: { kind: 'complete' } },
    },
    goals: { skills: ['dream-sphere', 'fill-magic'] },
    resources: {
      mode: 'inventory',
      allowedFoods: [
        'carrot-bronze',
        'mushroom-spores-bronze',
        'mushroom-spores-silver',
        'gratitude-crystal-water-gold',
      ],
      allowGratitudeCrystals: false,
      inventory: [
        { foodId: 'carrot-bronze', quantity: 1 },
        { foodId: 'mushroom-spores-bronze', quantity: 1 },
        { foodId: 'mushroom-spores-silver', quantity: 1 },
        { foodId: 'gratitude-crystal-water-gold', quantity: 1 },
      ],
    },
    limits: { maxActions: 2, maxAdditionalRefreshes: 0, maxExpansions: 3 },
  };
}
function loylaMixed(): FairySearchRequest {
  const preset = fairyPresets.find((preset) => preset.id === 'adventure-l8-darkness');
  if (!preset) throw new Error('Missing Loyla');
  return {
    initialState: structuredClone(preset.state),
    goals: { skills: 'all' },
    resources: {
      mode: 'inventory',
      allowedFoods: ['gratitude-crystal-darkness-gold', 'meat-gold'],
      allowGratitudeCrystals: true,
      inventory: [
        { foodId: 'gratitude-crystal-darkness-gold', quantity: 250 },
        { foodId: 'meat-gold', quantity: 300 },
      ],
    },
    limits: { maxActions: 407, maxAdditionalRefreshes: 11, maxExpansions: 1000 },
  };
}

describe('guided feeding with mixed finite stock', () => {
  it('preserves a learned skill through a stat decrease and avoids silver reaching level 99 too early', () => {
    const request = latePhase();
    const before = structuredClone(request);
    const result = run(request);
    expect(result.status).toBe('found');
    if (result.status !== 'found') throw new Error(JSON.stringify(result));
    expect(result.actions).toEqual([
      { type: 'feed', foodId: 'mushroom-spores-bronze' },
      { type: 'feed', foodId: 'carrot-bronze' },
    ]);
    expect(result.replay.steps[0].skillUnlocks.map((unlock) => unlock.skillId)).toContain(
      'fill-magic',
    );
    expect(
      result.replay.steps[1].state.activeTraits.find((entry) => entry.trait === 'sparkly')?.value,
    ).toBe(49);
    expect(result.replay.finalState.knownSkills).toEqual(
      expect.arrayContaining(['fill-magic', 'dream-sphere']),
    );
    expect(result.replay.finalState.level).toBe(99);
    expect(result.replay.cost).toEqual({ additionalRefreshes: 0, foodPieces: 2 });
    expect(result.replay.remainingInventory).toContainEqual({
      foodId: 'mushroom-spores-silver',
      quantity: 1,
    });
    expect(result.replay.remainingInventory).toContainEqual({
      foodId: 'gratitude-crystal-water-gold',
      quantity: 1,
    });
    expect(result.optimality).toBe('not-proven');
    expect(
      validateFairyActionPlan({ ...request, actions: result.actions }, result.replay, catalog)
        .status,
    ).toBe('valid');
    expect(
      run({ ...request, strategy: 'exact', limits: { ...request.limits, maxExpansions: 100 } }),
    ).toMatchObject({
      status: 'found',
      optimality: 'proven-within-limits',
      replay: { cost: result.replay.cost },
    });
    const reverse = simulateFairyActions(
      { ...request, actions: [...result.actions].reverse() },
      catalog,
    );
    if (reverse.status !== 'simulated') throw new Error('Invalid reference replay');
    expect(evaluateFairyGoals(reverse.finalState, request.goals, catalog).status).toBe('unmet');
    expect(request).toEqual(before);
  });

  it('finds all 39 skills for Loyla with limited crystals and ordinary food', () => {
    const request = loylaMixed();
    const result = run(request);
    expect(result.status).toBe('found');
    if (result.status !== 'found') throw new Error(JSON.stringify(result));
    expect(result.replay.cost.additionalRefreshes).toBeLessThanOrEqual(11);
    expect(result.replay.cost.foodPieces).toBeLessThanOrEqual(396);
    expect(result.replay.foodNeeded).toContainEqual({
      foodId: 'gratitude-crystal-darkness-gold',
      quantity: 239,
    });
    expect(result.replay.foodNeeded).toContainEqual({ foodId: 'meat-gold', quantity: 140 });
    expect(result.replay.remainingInventory).toEqual([
      { foodId: 'gratitude-crystal-darkness-gold', quantity: 11 },
      { foodId: 'meat-gold', quantity: 160 },
    ]);
    expect(result.replay.finalState.knownSkills).toEqual(
      fairySkills.map((skill) => skill.id).sort(),
    );
    expect(result.optimality).toBe('not-proven');
    expect(
      validateFairyActionPlan({ ...request, actions: result.actions }, result.replay, catalog)
        .status,
    ).toBe('valid');
  });

  it('keeps mixed-stock routes deterministic across food, skill, trait and stock order', () => {
    const request = latePhase();
    if (request.resources.mode !== 'inventory') throw new Error('Wrong fixture');
    const expected = run(request);
    const search = generateFairyTrainingPlan(
      {
        ...request,
        initialState: {
          ...request.initialState,
          activeTraits: [...request.initialState.activeTraits].reverse(),
        },
        goals: { skills: ['fill-magic', 'dream-sphere'] },
        resources: {
          ...request.resources,
          allowedFoods: [...request.resources.allowedFoods].reverse(),
          inventory: [...request.resources.inventory].reverse(),
        },
      },
      { foods: [...fairyFoods].reverse(), skills: [...fairySkills].reverse() },
    );
    let next = search.next();
    while (!next.done) next = search.next();
    expect(next.value).toEqual(expected);
  });

  it('honors stock, exclusions and a shared budget across alternative strategies', () => {
    const request = latePhase();
    if (request.resources.mode !== 'inventory') throw new Error('Wrong fixture');
    expect(
      run({
        ...request,
        resources: {
          ...request.resources,
          inventory: request.resources.inventory.map((food) =>
            food.foodId === 'carrot-bronze' ? { ...food, quantity: 0 } : food,
          ),
        },
      }).status,
    ).toBe('search-limit');
    expect(
      run({ ...request, resources: { ...request.resources, allowedFoods: ['carrot-bronze'] } })
        .status,
    ).toBe('search-limit');
    const limited = {
      ...request,
      goals: { ...request.goals, minimumLevel: 99 },
      limits: { ...request.limits, maxActions: 1, maxExpansions: 2 },
    };
    expect(run(limited)).toMatchObject({
      status: 'search-limit',
      statistics: { expandedNodes: 2 },
    });
  });
});
