import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import { loylaCrystalRoute } from './testing/fairy-reference-routes';
import { simulateFairyActions, validateFairyActionPlan } from './fairy-simulation';
import { evaluateFairyGoals } from './fairy-goals';

const catalog = { foods: fairyFoods, skills: fairySkills };
describe('complete reconstructed Loyla crystal route', () => {
  it('replays all 153 actions, preserves the learned skill through the last refresh and ends with Double Bombos', () => {
    const request = loylaCrystalRoute();
    const original = structuredClone(request);
    const result = simulateFairyActions(request, catalog);
    expect(result.status).toBe('simulated');
    if (result.status !== 'simulated') throw new Error(JSON.stringify(result));
    expect(result.steps).toHaveLength(153);
    expect(result.cost).toEqual({ additionalRefreshes: 4, foodPieces: 149 });
    expect(result.foodNeeded).toEqual([
      { foodId: 'gratitude-crystal-darkness-gold', quantity: 132 },
      { foodId: 'meat-gold', quantity: 17 },
    ]);
    expect(result.remainingInventory?.every((food) => food.quantity === 0)).toBe(true);
    const refreshes = result.steps.filter((step) => step.action.type === 'refresh');
    expect(refreshes).toHaveLength(4);
    expect(refreshes[2].state.activeTraits.map((entry) => entry.trait)).toEqual([
      'aspiring',
      'eager',
      'relaxed',
      'shrewd',
      'valiant',
    ]);
    expect(refreshes[3].before.knownSkills).toContain('magic-fountain-plus');
    expect(refreshes[3].state.knownSkills).toContain('magic-fountain-plus');
    expect(refreshes[3].state.magic.effects).toEqual([null, null]);
    expect(result.finalState.level).toBe(52);
    expect(result.finalState.refreshCount).toBe(4);
    expect(result.finalState.magic.effects).toEqual(['bombos', 'bombos']);
    expect(
      evaluateFairyGoals(
        result.finalState,
        {
          skills: ['magic-fountain-plus'],
          buildSkills: ['magic-fountain-plus'],
          magic: ['bombos', 'bombos'],
        },
        catalog,
      ).status,
    ).toBe('satisfied');
    expect(validateFairyActionPlan(request, result, catalog).status).toBe('valid');
    expect(request).toEqual(original);
  });

  it('requires the actual stock and crystal permission', () => {
    const request = loylaCrystalRoute();
    expect(
      simulateFairyActions(
        { ...request, resources: { ...request.resources, allowGratitudeCrystals: false } },
        catalog,
      ).status,
    ).toBe('resource-unavailable');
    expect(
      simulateFairyActions(
        {
          ...request,
          resources: {
            ...request.resources,
            mode: 'inventory',
            inventory: [
              { foodId: 'gratitude-crystal-darkness-gold', quantity: 131 },
              { foodId: 'meat-gold', quantity: 17 },
            ],
          },
        },
        catalog,
      ).status,
    ).toBe('resource-unavailable');
  });
});
