import { describe, expect, it } from 'vitest';
import { fairyFoods } from '../../data/fairy/foods';
import { fairySkills } from '../../data/fairy/skills';
import {
  refreshFairySimulation,
  simulateFairyActions,
  validateFairyActionPlan,
  type FairySimulationInput,
  type FairyReplayRequest,
  type FairyReplayResult,
  type FairyReplaySummary,
  type FairyPlanAction,
} from './fairy-simulation';
import { createRefreshedFairyMagic } from './fairy-magic';

const catalog = { foods: fairyFoods, skills: fairySkills };
function input(): FairySimulationInput {
  return {
    level: 99,
    baseElement: 'water',
    refreshCount: 3,
    knownSkills: ['dream-sphere'],
    activeTraits: [
      { trait: 'smiley', value: 125 },
      { trait: 'sparkly', value: 119 },
      { trait: 'valiant', value: 18 },
      { trait: 'friendly', value: 92 },
      { trait: 'shrewd', value: 180 },
    ],
    baseValues: {
      aspiring: 0,
      dizzy: 0,
      eager: 0,
      friendly: 40,
      relaxed: 0,
      resolute: 0,
      shrewd: 40,
      smiley: 60,
      sparkly: 60,
      valiant: 40,
    },
    magic: { effects: ['bombos', 'bombos'], progress: { kind: 'complete' } },
  };
}
function request(actions: readonly FairyPlanAction[] = []): FairyReplayRequest {
  return {
    initialState: input(),
    actions,
    resources: {
      mode: 'unlimited',
      allowedFoods: ['meat-bronze', 'weird-egg-bronze', 'meat-gold', 'gratitude-crystal-fire-gold'],
      allowGratitudeCrystals: false,
    },
  };
}
function simulated(result: FairyReplayResult) {
  expect(result.status).toBe('simulated');
  if (result.status !== 'simulated') throw new Error(JSON.stringify(result));
  return result;
}

describe('combined refresh', () => {
  it('combines the documented personality reference with magic reset and permanent skills', () => {
    const state = input();
    const snapshot = structuredClone(state);
    const result = refreshFairySimulation(state, catalog, { remove: 'valiant', add: 'relaxed' });
    expect(result.status).toBe('simulated');
    if (result.status !== 'simulated') throw new Error('Expected refresh');
    expect(result.state.level).toBe(1);
    expect(result.state.activeTraits).toEqual([
      { trait: 'friendly', value: 49 },
      { trait: 'relaxed', value: 0 },
      { trait: 'shrewd', value: 58 },
      { trait: 'smiley', value: 72 },
      { trait: 'sparkly', value: 71 },
    ]);
    expect(result.state.baseValues.valiant).toBe(41);
    expect(result.state.baseElement).toBe('water');
    expect(result.state.refreshCount).toBe(4);
    expect(result.state.knownSkills).toContain('dream-sphere');
    expect(result.state.magic).toEqual(createRefreshedFairyMagic());
    expect(state).toEqual(snapshot);
  });

  it('learns eligible skills before losing traits and can learn new skills after the swap', () => {
    const state: FairySimulationInput = {
      ...input(),
      knownSkills: [],
      activeTraits: [
        { trait: 'valiant', value: 50 },
        { trait: 'smiley', value: 50 },
        { trait: 'sparkly', value: 10 },
        { trait: 'friendly', value: 10 },
        { trait: 'shrewd', value: 10 },
      ],
    };
    const result = refreshFairySimulation(state, catalog, { remove: 'valiant', add: 'dizzy' });
    expect(result.status).toBe('simulated');
    if (result.status === 'simulated') {
      expect(result.state.knownSkills).toContain('dream-sphere');
      expect(result.skillUnlocks).toContainEqual({
        skillId: 'dream-sphere',
        when: 'before-refresh',
        level: 99,
      });
    }
    const afterState: FairySimulationInput = {
      ...input(),
      knownSkills: [],
      activeTraits: [
        { trait: 'valiant', value: 0 },
        { trait: 'sparkly', value: 0 },
        { trait: 'friendly', value: 0 },
        { trait: 'shrewd', value: 0 },
        { trait: 'resolute', value: 0 },
      ],
      baseValues: { ...input().baseValues, valiant: 50, smiley: 50 },
    };
    const after = refreshFairySimulation(afterState, catalog, {
      remove: 'resolute',
      add: 'smiley',
    });
    expect(after.status).toBe('simulated');
    if (after.status === 'simulated') {
      expect(after.skillUnlocks).toContainEqual({
        skillId: 'dream-sphere',
        when: 'after-refresh',
        level: 1,
      });
    }
  });

  it('rejects early refreshes and illegal swaps', () => {
    expect(refreshFairySimulation({ ...input(), level: 98 }, catalog).status).toBe('invalid');
    expect(
      refreshFairySimulation(input(), catalog, { remove: 'valiant', add: 'smiley' }).status,
    ).toBe('invalid');
  });

  it('requires stored bases and skill history, but can erase unknown old magic', () => {
    expect(
      refreshFairySimulation(
        { ...input(), baseValues: { ...input().baseValues, dizzy: null } },
        catalog,
      ).status,
    ).toBe('incomplete');
    expect(refreshFairySimulation({ ...input(), knownSkills: null }, catalog).status).toBe(
      'incomplete',
    );
    const result = refreshFairySimulation(
      {
        ...input(),
        magic: {
          effects: [null, null],
          progress: { kind: 'complete' },
        },
      },
      catalog,
    );
    expect(result.status).toBe('simulated');
    expect(
      refreshFairySimulation({ ...input(), magic: createRefreshedFairyMagic() }, catalog).status,
    ).toBe('invalid');
  });

  it('preserves unknown refresh history and refuses to invent counter-overflow behavior', () => {
    const result = refreshFairySimulation({ ...input(), refreshCount: null }, catalog);
    expect(result.status).toBe('simulated');
    if (result.status === 'simulated') expect(result.state.refreshCount).toBeNull();
    expect(refreshFairySimulation({ ...input(), refreshCount: -1 }, catalog).status).toBe(
      'invalid',
    );
    expect(refreshFairySimulation({ ...input(), refreshCount: 65535 }, catalog).status).toBe(
      'incomplete',
    );
  });
});

describe('ordered action replay and resources', () => {
  it('counts actual refreshes, consumes inventory and retains skills while removing magic', () => {
    const plan: FairyReplayRequest = {
      ...request([
        { type: 'refresh', swap: { remove: 'valiant', add: 'relaxed' } },
        { type: 'feed', foodId: 'meat-bronze' },
        { type: 'feed', foodId: 'meat-bronze' },
      ]),
      resources: {
        mode: 'inventory',
        allowedFoods: ['meat-bronze'],
        allowGratitudeCrystals: false,
        inventory: [
          { foodId: 'weird-egg-bronze', quantity: 7 },
          { foodId: 'meat-bronze', quantity: 2 },
        ],
      },
    };
    const snapshot = structuredClone(plan);
    const result = simulated(simulateFairyActions(plan, catalog));
    expect(result.cost).toEqual({ additionalRefreshes: 1, foodPieces: 2 });
    expect(result.foodNeeded).toEqual([{ foodId: 'meat-bronze', quantity: 2 }]);
    expect(result.remainingInventory).toEqual([
      { foodId: 'meat-bronze', quantity: 0 },
      { foodId: 'weird-egg-bronze', quantity: 7 },
    ]);
    expect(result.finalState.level).toBe(3);
    expect(result.finalState.refreshCount).toBe(4);
    expect(result.finalState.knownSkills).toContain('dream-sphere');
    expect(result.finalState.magic.effects).toEqual([null, null]);
    expect(result.steps[1]?.before).toEqual(result.steps[0]?.state);
    expect(result.steps[2]?.before).toEqual(result.steps[1]?.state);
    expect(plan).toEqual(snapshot);
  });

  it('counts new refreshes even if the historical count is unknown', () => {
    const result = simulated(
      simulateFairyActions(
        { ...request([{ type: 'refresh' }]), initialState: { ...input(), refreshCount: null } },
        catalog,
      ),
    );
    expect(result.finalState.refreshCount).toBeNull();
    expect(result.cost.additionalRefreshes).toBe(1);
  });

  it('keeps unlimited food as required food and counts a partial starting cycle correctly', () => {
    const result = simulated(
      simulateFairyActions(
        {
          ...request([{ type: 'feed', foodId: 'meat-gold' }]),
          initialState: { ...input(), level: 98 },
        },
        catalog,
      ),
    );
    expect(result.cost).toEqual({ additionalRefreshes: 0, foodPieces: 1 });
    expect(result.finalState.level).toBe(99);
    expect(result.remainingInventory).toBeNull();
    expect(result.foodNeeded).toEqual([{ foodId: 'meat-gold', quantity: 1 }]);
  });

  it('stops at depleted or absent inventory without a fake end state or negative stock', () => {
    const plan: FairyReplayRequest = {
      ...request([
        { type: 'feed', foodId: 'meat-gold' },
        { type: 'feed', foodId: 'meat-gold' },
      ]),
      resources: {
        mode: 'inventory',
        allowedFoods: ['meat-gold'],
        allowGratitudeCrystals: false,
        inventory: [{ foodId: 'meat-gold', quantity: 1 }],
      },
    };
    const snapshot = structuredClone(plan);
    const result = simulateFairyActions(plan, catalog);
    expect(result.status).toBe('resource-unavailable');
    expect(result).toMatchObject({
      failedActionIndex: 1,
      resource: { foodId: 'meat-gold', reason: 'out-of-stock' },
    });
    expect(result).not.toHaveProperty('finalState');
    expect(result).not.toHaveProperty('remainingInventory');
    expect(plan).toEqual(snapshot);
    expect(
      simulateFairyActions(
        { ...plan, resources: { ...plan.resources, mode: 'inventory', inventory: [] } },
        catalog,
      ),
    ).toMatchObject({ status: 'resource-unavailable', failedActionIndex: 0 });
  });

  it('enforces food exclusions and the crystal permission independently of stock', () => {
    const base = request([{ type: 'feed', foodId: 'gratitude-crystal-fire-gold' }]);
    expect(simulateFairyActions(base, catalog)).toMatchObject({
      status: 'resource-unavailable',
      resource: { reason: 'crystals-disabled' },
    });
    expect(
      simulateFairyActions(
        {
          ...base,
          resources: { ...base.resources, allowGratitudeCrystals: true, allowedFoods: [] },
        },
        catalog,
      ).status,
    ).toBe('resource-unavailable');
    const result = simulated(
      simulateFairyActions(
        { ...base, resources: { ...base.resources, allowGratitudeCrystals: true } },
        catalog,
      ),
    );
    expect(result.foodNeeded).toEqual([{ foodId: 'gratitude-crystal-fire-gold', quantity: 1 }]);
  });

  it.each([-1, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1])(
    'rejects invalid stock %s',
    (quantity) => {
      expect(
        simulateFairyActions(
          {
            ...request(),
            resources: {
              mode: 'inventory',
              allowedFoods: ['meat-bronze'],
              allowGratitudeCrystals: false,
              inventory: [{ foodId: 'meat-bronze', quantity }],
            },
          },
          catalog,
        ).status,
      ).toBe('invalid');
    },
  );

  it('rejects duplicate stock rows instead of silently adding or overwriting quantities', () => {
    expect(
      simulateFairyActions(
        {
          ...request(),
          resources: {
            mode: 'inventory',
            allowedFoods: ['meat-bronze'],
            allowGratitudeCrystals: false,
            inventory: [
              { foodId: 'meat-bronze', quantity: 1 },
              { foodId: 'meat-bronze', quantity: 2 },
            ],
          },
        },
        catalog,
      ).status,
    ).toBe('invalid');
  });

  it('validates empty routes and preserves already finished states without invented steps', () => {
    const result = simulated(simulateFairyActions(request(), catalog));
    expect(result.cost).toEqual({ additionalRefreshes: 0, foodPieces: 0 });
    expect(result.foodNeeded).toEqual([]);
    expect(result.steps).toEqual([]);
    expect(result.finalState.magic.effects).toEqual(['bombos', 'bombos']);
    expect(
      simulateFairyActions({ ...request(), initialState: { ...input(), level: null } }, catalog)
        .status,
    ).toBe('incomplete');
  });

  it('reports refresh failure at the actual action and allows unknown magic to be cleared first', () => {
    expect(
      simulateFairyActions(request([{ type: 'refresh' }, { type: 'refresh' }]), catalog),
    ).toMatchObject({ status: 'invalid', failedActionIndex: 1 });
    const result = simulated(
      simulateFairyActions(
        {
          ...request([{ type: 'refresh' }]),
          initialState: {
            ...input(),
            magic: { effects: [null, null], progress: { kind: 'complete' } },
          },
        },
        catalog,
      ),
    );
    expect(result.finalState.magic.effects).toEqual([null, null]);
  });

  it('preserves learned magic across the route until the next refresh', () => {
    const actions: FairyPlanAction[] = [
      { type: 'refresh' },
      ...Array.from({ length: 98 }, (): FairyPlanAction => ({
        type: 'feed',
        foodId: 'meat-bronze',
      })),
    ];
    const result = simulated(simulateFairyActions(request(actions), catalog));
    expect(result.finalState.magic.effects).toEqual(['bombos', 'bombos']);
    expect(result.cost).toEqual({ additionalRefreshes: 1, foodPieces: 98 });
    const refreshed = simulated(
      simulateFairyActions(request([...actions, { type: 'refresh' }]), catalog),
    );
    expect(refreshed.finalState.magic.effects).toEqual([null, null]);
    expect(refreshed.cost.additionalRefreshes).toBe(2);
  });

  it('fails unresolved magic decisions at the action without consuming caller inventory', () => {
    const plan: FairyReplayRequest = {
      ...request([{ type: 'feed', foodId: 'meat-bronze' }]),
      initialState: {
        ...input(),
        level: 24,
        magic: {
          effects: [null, null],
          progress: {
            kind: 'developing',
            points: { fire: 0, water: 1, lightning: 0, light: 0, darkness: 0 },
          },
        },
      },
      resources: {
        mode: 'inventory',
        allowedFoods: ['meat-bronze'],
        allowGratitudeCrystals: false,
        inventory: [{ foodId: 'meat-bronze', quantity: 1 }],
      },
    };
    const snapshot = structuredClone(plan);
    expect(simulateFairyActions(plan, catalog)).toMatchObject({
      status: 'incomplete',
      failedActionIndex: 0,
    });
    expect(plan).toEqual(snapshot);
  });

  it('is independent of trait, stock, permission and catalog order', () => {
    const plan: FairyReplayRequest = {
      ...request([{ type: 'feed', foodId: 'meat-gold' }]),
      resources: {
        mode: 'inventory',
        allowedFoods: ['meat-gold', 'weird-egg-bronze'],
        allowGratitudeCrystals: false,
        inventory: [
          { foodId: 'meat-gold', quantity: 1 },
          { foodId: 'weird-egg-bronze', quantity: 5 },
        ],
      },
    };
    const result = simulateFairyActions(plan, catalog);
    expect(
      simulateFairyActions(
        {
          ...plan,
          initialState: { ...input(), activeTraits: [...input().activeTraits].reverse() },
          resources: {
            mode: 'inventory',
            allowedFoods: ['weird-egg-bronze', 'meat-gold', 'meat-gold'],
            allowGratitudeCrystals: false,
            inventory: [
              { foodId: 'weird-egg-bronze', quantity: 5 },
              { foodId: 'meat-gold', quantity: 1 },
            ],
          },
        },
        { foods: [...fairyFoods].reverse(), skills: [...fairySkills].reverse() },
      ),
    ).toEqual(result);
  });
});

describe('fresh validation of claimed plan summaries', () => {
  it('accepts a freshly reproduced summary and catches each tampered field', () => {
    const plan = request([{ type: 'refresh' }, { type: 'feed', foodId: 'meat-bronze' }]);
    const result = simulated(simulateFairyActions(plan, catalog));
    expect(validateFairyActionPlan(plan, result, catalog).status).toBe('valid');
    const claims: readonly [string, FairyReplaySummary][] = [
      ['expected.finalState', { ...result, finalState: { ...result.finalState, level: 9 } }],
      ['expected.cost', { ...result, cost: { ...result.cost, additionalRefreshes: 0 } }],
      ['expected.foodNeeded', { ...result, foodNeeded: [{ foodId: 'meat-bronze', quantity: 2 }] }],
      ['expected.remainingInventory', { ...result, remainingInventory: [] }],
    ];
    for (const [field, claim] of claims) {
      const validation = validateFairyActionPlan(plan, claim, catalog);
      expect(validation.status).toBe('invalid');
      if (validation.status === 'invalid')
        expect(validation.issues).toContainEqual({ kind: 'invalid', field });
    }
  });

  it('does not let NaN masquerade as unknown through JSON serialization', () => {
    const plan = { ...request(), initialState: { ...input(), refreshCount: null } };
    const result = simulated(simulateFairyActions(plan, catalog));
    expect(
      validateFairyActionPlan(
        plan,
        { ...result, finalState: { ...result.finalState, refreshCount: NaN } },
        catalog,
      ).status,
    ).toBe('invalid');
  });

  it('replays with the actual constraints rather than trusting an earlier success', () => {
    const plan = request([{ type: 'feed', foodId: 'meat-gold' }]);
    const result = simulated(simulateFairyActions(plan, catalog));
    expect(
      validateFairyActionPlan(
        { ...plan, resources: { ...plan.resources, allowedFoods: [] } },
        result,
        catalog,
      ).status,
    ).toBe('resource-unavailable');
  });
});
