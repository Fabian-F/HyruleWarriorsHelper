import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { fairyPresets } from '../../data/fairy/presets';
import { createFairyAutomaticPlan } from './fairy-planning-profile';
import {
  generateFairyTrainingPlan,
  type FairySearchRequest,
  type FairySearchResult,
  type FairySearchControl,
} from './fairy-planner';
import { refineFairyPlan } from './fairy-plan-refinement';
import { validateFairyActionPlan } from './fairy-simulation';
const catalog = { foods: fairyFoods, skills: fairySkills };
const preset = fairyPresets.find((entry) => entry.id === 'adventure-l8-darkness');
if (!preset) throw new Error('Missing Loyla');
const request = createFairyAutomaticPlan(
  { initialState: preset.state, goals: { skills: 'all' } },
  { food: 'include-crystals' },
  fairyFoods,
).requests[0];
function run(input: FairySearchRequest, control: FairySearchControl = {}) {
  const search = generateFairyTrainingPlan(input, catalog, control);
  let next = search.next();
  while (!next.done) next = search.next();
  if (next.value.status !== 'found') throw new Error(JSON.stringify(next.value));
  return next.value;
}
describe('bounded local refinement', () => {
  it('publishes the first validated plan before finding a cheaper plan without community routes', () => {
    const candidates: Extract<FairySearchResult, { status: 'found' }>[] = [];
    const before = structuredClone(request);
    const result = run(request, {
      improvementBudget: 32,
      onCandidate: (candidate) => candidates.push(candidate),
    });
    expect(candidates.map((candidate) => candidate.replay.cost.foodPieces)).toEqual([368, 364]);
    expect(result.refinement).toEqual({
      initialFoodPieces: 368,
      initialRefreshes: 11,
      attempts: 32,
    });
    expect(result.replay.cost.additionalRefreshes).toBe(11);
    expect(result.goals.status).toBe('satisfied');
    expect(result.actions.at(-1)?.type).toBe('feed');
    expect(result.replay.finalState.level).toBe(4);
    expect(result.optimality).toBe('not-proven');
    for (const candidate of [...candidates, result])
      expect(
        validateFairyActionPlan(
          { ...request, actions: candidate.actions },
          candidate.replay,
          catalog,
        ).status,
      ).toBe('valid');
    expect(request).toEqual(before);
    expect(candidates[0].replay.cost.foodPieces).toBe(368);
    expect(
      run(
        {
          ...request,
          resources: {
            ...request.resources,
            allowedFoods: [...request.resources.allowedFoods].reverse(),
          },
        },
        { improvementBudget: 32 },
      ),
    ).toEqual(result);
  });
  it('retains the incumbent when the budget ends early or refinement is cancelled', () => {
    const original = run(request);
    expect(refineFairyPlan(request, original, catalog, { improvementBudget: 0 })).toBe(original);
    const limited = refineFairyPlan(request, original, catalog, { improvementBudget: 1 });
    expect(limited.refinement?.attempts).toBe(1);
    expect(limited.replay.cost).toEqual(original.replay.cost);
    const cancelled = refineFairyPlan(request, original, catalog, {
      improvementBudget: 32,
      isCancelled: () => true,
    });
    expect(cancelled.refinement?.attempts).toBe(0);
    expect(cancelled.actions).toEqual(original.actions);
  });
});
