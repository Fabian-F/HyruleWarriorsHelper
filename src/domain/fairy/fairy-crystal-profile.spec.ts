import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPresets } from '../../data/fairy/presets';
import { createFairyAutomaticPlan } from './fairy-planning-profile';
import { generateFairyTrainingPlan, type FairySearchRequest } from './fairy-planner';
import { validateFairyActionPlan } from './fairy-simulation';

const catalog = { foods: fairyFoods, skills: fairySkills };
function run(request: FairySearchRequest) {
  const progress: number[] = [];
  const search = generateFairyTrainingPlan(request, catalog);
  let next = search.next();
  while (!next.done) {
    progress.push(next.value.expandedNodes);
    next = search.next();
  }
  expect(progress).toEqual([...progress].sort((a, b) => a - b));
  expect(next.value.statistics.expandedNodes).toBeLessThanOrEqual(request.limits.maxExpansions);
  expect(next.value.limits).toEqual(request.limits);
  return next.value;
}
const loyla = fairyPresets.find((preset) => preset.id === 'adventure-l8-darkness');
if (!loyla) throw new Error('Missing Loyla');
const request = createFairyAutomaticPlan(
  { initialState: loyla.state, goals: { skills: 'all' } },
  { food: 'include-crystals' },
  fairyFoods,
).requests[0];
describe('automatic crystal profile', () => {
  it('finds the 11-refresh Loyla route with all 127 foods allowed in the first automatic stage', () => {
    expect(request.resources.allowedFoods).toHaveLength(127);
    const before = structuredClone(request);
    const result = run(request);
    expect(result.status).toBe('found');
    if (result.status !== 'found') throw new Error(JSON.stringify(result));
    expect(result.replay.cost).toEqual({ additionalRefreshes: 11, foodPieces: 368 });
    expect(result.replay.foodNeeded).toEqual([
      { foodId: 'gratitude-crystal-darkness-gold', quantity: 368 },
    ]);
    expect(result.replay.finalState.knownSkills).toHaveLength(39);
    expect(
      validateFairyActionPlan({ ...request, actions: result.actions }, result.replay, catalog)
        .status,
    ).toBe('valid');
    expect(request).toEqual(before);
    expect(
      run({
        ...request,
        resources: {
          ...request.resources,
          allowedFoods: [...request.resources.allowedFoods].reverse(),
        },
      }),
    ).toEqual(result);
  });
  it('does not exceed a small shared budget or a personal refresh limit', () => {
    for (const maxExpansions of [0, 1, 4]) {
      const result = run({
        ...request,
        limits: { ...request.limits, maxExpansions, maxAdditionalRefreshes: 0 },
      });
      expect(result.status).toBe('search-limit');
    }
  });
  it('uses ordinary food directly when crystals cannot meet the magic goal', () => {
    const input: FairySearchRequest = {
      ...request,
      strategy: 'guided',
      initialState: {
        ...fairyPresets[0].state,
        level: 49,
        magic: {
          effects: ['ether', null],
          progress: {
            kind: 'developing',
            points: { fire: 0, water: 0, lightning: 0, light: 0, darkness: 0 },
          },
        },
      },
      goals: { skills: [], magic: ['ether', 'ether'] },
      resources: {
        mode: 'unlimited',
        allowGratitudeCrystals: true,
        allowedFoods: ['gratitude-crystal-fire-gold', 'bottled-water-gold'],
      },
      limits: { maxActions: 1, maxAdditionalRefreshes: 0, maxExpansions: 8 },
    };
    const result = run(input);
    expect(result.status).toBe('found');
    if (result.status !== 'found') throw new Error(JSON.stringify(result));
    expect(result.actions).toEqual([{ type: 'feed', foodId: 'bottled-water-gold' }]);
    expect(result.statistics.expandedNodes).toBe(1);
  });
});
