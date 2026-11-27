import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairyPresets } from '../../data/fairy/presets';
import { fairySkills } from '../../data/fairy/skills';
import {
  compareFairyPlanCosts,
  type FairySearchRequest,
  type FairySearchResult,
} from './fairy-planner';
import { createFairyAutomaticPlan } from './fairy-planning-profile';
import { generateSplitFairyPlan } from './fairy-split-goal-planner';

const catalog = { foods: fairyFoods, skills: fairySkills };
function solve(request: FairySearchRequest) {
  const search = generateSplitFairyPlan(request, catalog);
  let next = search.next();
  while (!next.done) next = search.next();
  return next.value;
}

describe('split goal search', () => {
  it('uses the last allowed refresh to train a skill and magic in the same phase', () => {
    const preset = fairyPresets.find(({ id }) => id === 'adventure-a3-fire');
    if (!preset) throw new Error('Missing Adventure A3 preset');
    const [request] = createFairyAutomaticPlan(
      {
        initialState: preset.state,
        goals: { skills: ['dream-sphere'], magic: ['bombos', 'bombos'], minimumLevel: 50 },
      },
      { food: 'ordinary', maximumRefreshes: 1 },
      fairyFoods,
    ).requests;
    const result = solve(request);
    expect(result.status).toBe('found');
    if (result.status !== 'found') return;
    expect(result.replay.cost.additionalRefreshes).toBe(1);
    expect(result.replay.finalState.knownSkills).toContain('dream-sphere');
    expect(result.replay.finalState.magic.effects).toEqual(['bombos', 'bombos']);
    expect(result.statistics.expandedNodes).toBeLessThanOrEqual(request.limits.maxExpansions);
  });

  it('preserves a learned build skill, refreshes and completes magic with the remaining stock', () => {
    const request: FairySearchRequest = {
      initialState: {
        ...fairyPresets[0].state,
        level: 99,
        knownSkills: ['magic-fountain-plus'],
        magic: { effects: ['ether', 'ether'], progress: { kind: 'complete' } },
      },
      goals: { skills: [], buildSkills: ['magic-fountain-plus'], magic: ['bombos', 'bombos'] },
      resources: {
        mode: 'inventory',
        allowedFoods: ['meat-gold'],
        allowGratitudeCrystals: false,
        inventory: [{ foodId: 'meat-gold', quantity: 17 }],
      },
      limits: { maxActions: 18, maxAdditionalRefreshes: 1, maxExpansions: 100 },
    };
    const result = solve(request);
    expect(result.status).toBe('found');
    if (result.status !== 'found') return;
    expect(result.actions[0]).toEqual({ type: 'refresh' });
    expect(result.replay.cost).toEqual({ additionalRefreshes: 1, foodPieces: 17 });
    expect(result.replay.remainingInventory).toEqual([{ foodId: 'meat-gold', quantity: 0 }]);
    expect(result.replay.finalState.knownSkills).toContain('magic-fountain-plus');
    expect(result.replay.finalState.magic.effects).toEqual(['bombos', 'bombos']);
    expect(result.optimality).toBe('not-proven');
    expect(solve({ ...request, limits: { ...request.limits, maxActions: 17 } }).status).toBe(
      'search-limit',
    );
  });

  it('finds Magic Fountain+ and Double Bombos on the fresh Adventure A3 fairy', () => {
    const preset = fairyPresets.find((entry) => entry.id === 'adventure-a3-fire');
    if (!preset) throw new Error('Missing Adventure A3 preset');
    const [request] = createFairyAutomaticPlan(
      {
        initialState: preset.state,
        goals: { skills: [], buildSkills: ['magic-fountain-plus'], magic: ['bombos', 'bombos'] },
      },
      { food: 'ordinary' },
      fairyFoods,
    ).requests;
    const candidates: Extract<FairySearchResult, { status: 'found' }>[] = [];
    const search = generateSplitFairyPlan(
      { ...request, limits: { ...request.limits, maxExpansions: 80 } },
      catalog,
      (candidate) => candidates.push(candidate),
    );
    let next = search.next();
    let continuedAfterCandidate = false;
    while (!next.done) {
      if (candidates.length && next.value.expandedNodes > candidates[0].statistics.expandedNodes)
        continuedAfterCandidate = true;
      next = search.next();
    }
    const result = next.value;
    expect(candidates).toHaveLength(1);
    const [firstPlan] = candidates;
    expect(firstPlan.statistics.expandedNodes).toBeLessThanOrEqual(10);
    const early = generateSplitFairyPlan(
      { ...request, limits: { ...request.limits, maxExpansions: 80 } },
      catalog,
      undefined,
      'early',
    );
    let preview = early.next();
    while (!preview.done) preview = early.next();
    expect(preview.value).toEqual({
      ...firstPlan,
      limits: { ...firstPlan.limits, maxExpansions: 10 },
    });
    expect(firstPlan.goals.status).toBe('satisfied');
    expect(continuedAfterCandidate).toBe(true);
    expect(result.status).toBe('found');
    if (result.status !== 'found') return;
    expect(compareFairyPlanCosts(result, firstPlan)).toBeLessThanOrEqual(0);
    expect(result.replay.cost.additionalRefreshes).toBeLessThanOrEqual(8);
    expect(result.replay.cost.foodPieces).toBeLessThanOrEqual(543);
    expect(result.statistics.expandedNodes).toBeLessThanOrEqual(80);
    expect(result.replay.finalState.knownSkills).toContain('magic-fountain-plus');
    expect(result.replay.finalState.magic.effects).toEqual(['bombos', 'bombos']);
  }, 30_000);
});
