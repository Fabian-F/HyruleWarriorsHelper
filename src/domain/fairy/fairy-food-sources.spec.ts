import { describe, expect, it } from 'vitest';
import { fairyFoodSources } from '../../data/fairy/food-sources';
import { getFairyFoodSource, getFairyFoodDropEnemies } from './fairy-food-sources';

describe('quality-aware food sources', () => {
  it('shares unlock locations across qualities and keeps crystals separate', () => {
    const gold = getFairyFoodSource('hot-spring-water-gold', fairyFoodSources);
    expect(gold).toBeDefined();
    expect(getFairyFoodSource('hot-spring-water-bronze', fairyFoodSources)).toBe(gold);
    expect(getFairyFoodSource('hot-spring-water-silver', fairyFoodSources)).toBe(gold);
    expect(getFairyFoodSource('gratitude-crystal-water-gold', fairyFoodSources)).toBeUndefined();
    expect(fairyFoodSources).toHaveLength(39);
    expect(fairyFoodSources.reduce((sum, source) => sum + source.locations.length, 0)).toBe(190);
  });
  it('does not recommend captain monsters for gold or named warriors for bronze', () => {
    const source = getFairyFoodSource('hot-spring-water-gold', fairyFoodSources)!;
    const before = structuredClone(source);
    expect(getFairyFoodDropEnemies(source, 'gold')).toEqual(['tingle', 'toon-zelda']);
    expect(getFairyFoodDropEnemies(source, 'bronze')).toEqual(['big-poe']);
    expect(getFairyFoodDropEnemies(source, 'silver')).toEqual(['tingle', 'toon-zelda', 'big-poe']);
    expect(source).toEqual(before);
  });
});
