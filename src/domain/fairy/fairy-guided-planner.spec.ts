import { describe, expect, it } from 'vitest';
import type { FairyFeedingCatalog } from './fairy-feeding';
import { fairyPresets } from '../../data/fairy/presets';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { generateFairyTrainingPlan, type FairySearchRequest } from './fairy-planner';
import { simulateFairyActions, validateFairyActionPlan } from './fairy-simulation';
import reference from './testing/pastebin/refresh-paths.json';

const catalog: FairyFeedingCatalog = { foods: fairyFoods, skills: fairySkills };
function requestFor(presetId = 'adventure-l8-darkness', refreshes = 11): FairySearchRequest {
  const preset = fairyPresets.find((preset) => preset.id === presetId);
  if (!preset) throw new Error('Missing preset');
  const crystal = fairyFoods.find(
    (food) =>
      food.kind === 'gratitude-crystal' &&
      food.quality === 'gold' &&
      food.personalityElement === preset.state.baseElement,
  );
  if (!crystal) throw new Error('Missing crystal');
  return {
    initialState: structuredClone(preset.state),
    goals: { skills: 'all' },
    resources: {
      mode: 'inventory',
      allowedFoods: [crystal.id],
      allowGratitudeCrystals: true,
      inventory: [{ foodId: crystal.id, quantity: 33 * (refreshes + 1) }],
    },
    limits: {
      maxActions: 33 * (refreshes + 1) + refreshes,
      maxAdditionalRefreshes: refreshes,
      maxExpansions: 1000,
    },
  };
}
function run(request: FairySearchRequest, alternate: FairyFeedingCatalog = catalog) {
  const generator = generateFairyTrainingPlan(request, alternate);
  let next = generator.next();
  while (!next.done) next = generator.next();
  return next.value;
}

describe('guided training phases', () => {
  for (const group of reference.groups)
    it(`${group.id}: searches from data without receiving a Community route`, () => {
      const request = requestFor(group.presetId, group.refreshes);
      const before = structuredClone(request);
      const result = run(request);
      expect(result.searchMethod).toBe('guided-phases');
      expect(result.statistics.unit).toBe('phases');
      expect(result.status).toBe('found');
      if (result.status !== 'found') throw new Error(JSON.stringify(result));
      expect(result.optimality).toBe('not-proven');
      expect(result.replay.cost.additionalRefreshes).toBeLessThanOrEqual(group.refreshes);
      expect(result.actions.length).toBeLessThanOrEqual(request.limits.maxActions);
      expect(result.goals.status).toBe('satisfied');
      expect(result.replay.finalState.knownSkills).toEqual(
        fairySkills.map((skill) => skill.id).sort(),
      );
      expect(
        validateFairyActionPlan({ ...request, actions: result.actions }, result.replay, catalog)
          .status,
      ).toBe('valid');
      if (group.id === 'loyla') {
        expect(result.replay.cost.additionalRefreshes).toBe(11);
        expect(result.replay.cost.foodPieces).toBeLessThan(396);
        expect(result.statistics.expandedNodes).toBeLessThan(100);
      }
      if (group.id === 'neris') {
        expect(result.replay.cost.additionalRefreshes).toBe(11);
        expect(result.statistics.expandedNodes).toBeLessThan(100);
      }
      expect(request).toEqual(before);
    });

  it.each(['adventure-l8-darkness', 'koholint-island-g6-light'])(
    'keeps %s deterministic across input and catalog order',
    (presetId) => {
      const request = requestFor(presetId);
      const expected = run(request);
      const resources = request.resources;
      const reordered: FairySearchRequest = {
        ...request,
        initialState: {
          ...request.initialState,
          activeTraits: [...request.initialState.activeTraits].reverse(),
          baseValues: Object.fromEntries(
            Object.entries(request.initialState.baseValues).reverse(),
          ) as typeof request.initialState.baseValues,
          knownSkills: [...(request.initialState.knownSkills ?? [])].reverse(),
        },
        goals: { skills: fairySkills.map((skill) => skill.id).reverse() },
        resources:
          resources.mode === 'inventory'
            ? {
                ...resources,
                allowedFoods: [...resources.allowedFoods].reverse(),
                inventory: [...resources.inventory].reverse(),
              }
            : resources,
      };
      expect(
        run(reordered, { foods: [...fairyFoods].reverse(), skills: [...fairySkills].reverse() }),
      ).toEqual(expected);
    },
  );

  it('finds Neris within a fixed twelve-candidate budget and respects a smaller cutoff', () => {
    const request = requestFor('koholint-island-g6-light');
    const result = run({ ...request, limits: { ...request.limits, maxExpansions: 12 } });
    expect(result).toMatchObject({
      status: 'found',
      optimality: 'not-proven',
      statistics: { expandedNodes: 12 },
    });
    expect(run({ ...request, limits: { ...request.limits, maxExpansions: 11 } })).toMatchObject({
      status: 'search-limit',
      statistics: { expandedNodes: 11 },
    });
  });

  it('respects stock and action/refresh limits without claiming impossibility', () => {
    const request = requestFor();
    const limited = run({
      ...request,
      resources: {
        ...request.resources,
        mode: 'inventory',
        inventory: [{ foodId: request.resources.allowedFoods[0], quantity: 2 }],
      },
    });
    expect(limited.status).toBe('search-limit');
    expect(run({ ...request, limits: { ...request.limits, maxExpansions: 1 } })).toMatchObject({
      status: 'search-limit',
      statistics: { expandedNodes: 1 },
    });
    expect(
      run({ ...request, strategy: 'guided', limits: { ...request.limits, maxActions: 2 } }).status,
    ).toBe('search-limit');
    expect(
      run({
        ...request,
        strategy: 'guided',
        limits: { ...request.limits, maxAdditionalRefreshes: 0 },
      }).status,
    ).toBe('search-limit');
  });

  it('can cancel inside feeding and observes a zero expansion budget', () => {
    const request = requestFor();
    const search = generateFairyTrainingPlan(request, catalog, { isCancelled: () => true });
    expect(search.next()).toMatchObject({
      done: true,
      value: { status: 'cancelled', statistics: { expandedNodes: 0 } },
    });
    let checks = 0;
    const feeding = generateFairyTrainingPlan(request, catalog, {
      isCancelled: () => ++checks > 10,
    });
    expect(feeding.next()).toMatchObject({ done: true, value: { status: 'cancelled' } });
    expect(run({ ...request, limits: { ...request.limits, maxExpansions: 0 } })).toMatchObject({
      status: 'search-limit',
      statistics: { expandedNodes: 0 },
    });
  });

  it('preserves exact small searches and also permits stat reductions in guided routes', () => {
    const request = requestFor('adventure-a3-fire');
    const small: FairySearchRequest = {
      ...request,
      goals: { skills: [], minimumLevel: 2 },
      resources: {
        mode: 'unlimited',
        allowedFoods: ['weird-egg-bronze'],
        allowGratitudeCrystals: false,
      },
      limits: { maxActions: 1, maxAdditionalRefreshes: 0, maxExpansions: 10 },
    };
    expect(run(small)).toMatchObject({ status: 'found', optimality: 'proven-within-limits' });
    // This legal food lowers Friendly; both searches must keep the step executable.
    expect(run({ ...small, strategy: 'guided' })).toMatchObject({
      status: 'found',
      optimality: 'not-proven',
      searchMethod: 'guided-phases',
    });
    const initial = simulateFairyActions({ ...small, actions: [] }, catalog);
    if (initial.status !== 'simulated') throw new Error('Invalid fixture');
    expect(run({ ...small, strategy: 'guided', goals: { skills: [] } })).toMatchObject({
      status: 'found',
      actions: [],
    });
  });
});
