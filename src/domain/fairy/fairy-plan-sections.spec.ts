import { expect, it } from 'vitest';
import { fairyPresets } from '../../data/fairy/presets';
import { groupFairyPlanSteps } from './fairy-plan-sections';
import type { FairySimulationStep, FairyPlanAction } from './fairy-simulation';

const state = fairyPresets[0].state;
function step(
  action: FairyPlanAction,
  extra: Partial<FairySimulationStep> = {},
): FairySimulationStep {
  return {
    action,
    before: state,
    state,
    skillUnlocks: [],
    magicDecisions: [],
    ...extra,
  };
}
const a = { type: 'feed', foodId: 'meat-gold' } as const;
const b = { type: 'feed', foodId: 'carrot-bronze' } as const;
it('preserves A A B A order, ends at actual events and isolates refreshes', () => {
  const steps = [
    step(a),
    step(a),
    step(b),
    step(a, { skillUnlocks: [{ skillId: 'fill-magic', when: 'after-feeding', level: 10 }] }),
    step(b),
    step(a, { magicDecisions: [{ threshold: 25, level: 26, effect: 'bombos' }] }),
    step(a, { state: { ...state, level: 99 } }),
    step({ type: 'refresh', swap: { remove: 'smiley', add: 'shrewd' } }),
    step(b),
  ];
  const before = structuredClone(steps);
  const groups = groupFairyPlanSteps(steps);
  expect(groups.map((group) => [group.start, group.end])).toEqual([
    [0, 4],
    [4, 6],
    [6, 7],
    [7, 8],
    [8, 9],
  ]);
  expect(groups[0].foods).toEqual([
    { foodId: 'meat-gold', quantity: 2 },
    { foodId: 'carrot-bronze', quantity: 1 },
    { foodId: 'meat-gold', quantity: 1 },
  ]);
  expect(groups[3].foods).toEqual([]);
  expect(groups.flatMap((group) => steps.slice(group.start, group.end))).toEqual(steps);
  expect(steps).toEqual(before);
});
it('keeps a training tail before a refresh separate and handles completed goals', () => {
  expect(groupFairyPlanSteps([])).toEqual([]);
  const groups = groupFairyPlanSteps([step(a), step(b), step({ type: 'refresh' }), step(a)]);
  expect(groups.map((group) => [group.start, group.end])).toEqual([
    [0, 2],
    [2, 3],
    [3, 4],
  ]);
});
