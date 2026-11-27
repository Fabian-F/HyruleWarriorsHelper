import { expect, it } from 'vitest';
import { fairyChartPoint, moveFairyTrait, orderFairyTraits } from './fairy-chart';
import type { ActiveFairyTrait } from './fairy-personality';

it('reorders only presentation and retains newly active traits', () => {
  const traits: readonly ActiveFairyTrait[] = [
    { trait: 'friendly', value: 50 },
    { trait: 'sparkly', value: null, minimum: 75 },
  ];
  const snapshot = structuredClone(traits);
  expect(orderFairyTraits(['sparkly'], traits).map((entry) => entry.trait)).toEqual([
    'sparkly',
    'friendly',
  ]);
  expect(moveFairyTrait(['friendly', 'sparkly'], 0, 1)).toEqual(['sparkly', 'friendly']);
  expect(traits).toEqual(snapshot);
  expect(moveFairyTrait(['friendly'], -1, 0)).toEqual(['friendly']);
});
it('uses a fixed cap and top-first clockwise geometry', () => {
  expect(fairyChartPoint(0, 0)).toEqual({ x: 240, y: 240 });
  expect(fairyChartPoint(0, 255).y).toBe(98);
  expect(fairyChartPoint(0, 255).x).toBeCloseTo(240);
  expect(fairyChartPoint(1, 255).x).toBeGreaterThan(240);
  expect(fairyChartPoint(3, 255).x).toBeLessThan(240);
});
