import { fairyFoodSources } from '../../src/data/fairy/food-sources';
import { fairyFoods } from '../../src/data/fairy/foods';
import { enemies } from '../../src/data/enemies';
import { loadMap, mapLoaders } from '../../src/domain/maps/map-loader';
import type { FairyFoodSource } from '../../src/domain/fairy/fairy-food-sources';
import type { ValidationIssue } from './validation';

type FoodSourceValidationIssue = ValidationIssue & { readonly area: 'fairy' };
export async function validateFairyFoodSources(): Promise<FoodSourceValidationIssue[]> {
  const issues: FoodSourceValidationIssue[] = [];
  const report = (message: string) => issues.push({ severity: 'error', area: 'fairy', message });
  const sources: readonly FairyFoodSource[] = fairyFoodSources;
  const maps = await Promise.all(
    (Object.keys(mapLoaders) as (keyof typeof mapLoaders)[]).map(loadMap),
  );
  const ids = new Set<string>();
  for (const source of sources) {
    const food = fairyFoods.find((entry) => entry.id === source.goldFoodId);
    if (!food || food.kind !== 'food' || food.quality !== 'gold' || ids.has(source.goldFoodId))
      report(`Invalid or duplicate food source ${source.goldFoodId}`);
    ids.add(source.goldFoodId);
    if (!source.locations.length) report(`Missing unlock locations: ${source.goldFoodId}`);
    const seen = new Set<string>();
    for (const location of source.locations) {
      const key = `${location.mapId}/${location.tileId}`;
      if (seen.has(key)) report(`Duplicate food location: ${source.goldFoodId} ${key}`);
      seen.add(key);
      const tile = maps
        .find((map) => map.id === location.mapId)
        ?.tiles.find((tile) => tile.id === location.tileId);
      if (
        !tile?.rewards?.treasure?.some(
          (reward) =>
            reward.type === 'fairy' &&
            reward.content.kind === 'fairy-food' &&
            reward.content.foodId === source.goldFoodId.replace(/-gold$/, '') &&
            reward.location === location.location,
        )
      )
        report(`Food source does not match map reward: ${source.goldFoodId} ${key}`);
    }
    for (const [type, enemyIds] of [
      ['high', source.silverGoldEnemies],
      ['low', source.bronzeSilverEnemies],
    ] as const) {
      if (!enemyIds.length || new Set(enemyIds).size !== enemyIds.length)
        report(`Invalid enemy list: ${source.goldFoodId}/${type}`);
      for (const id of enemyIds) {
        const enemy = enemies.find((enemy) => enemy.id === id);
        if (!enemy || (type === 'low' ? enemy.type !== 'troop' : enemy.type === 'troop'))
          report(`Invalid enemy quality group: ${source.goldFoodId}/${id}`);
      }
    }
  }
  for (const food of fairyFoods)
    if (food.kind === 'food' && food.quality === 'gold' && !ids.has(food.id))
      report(`Missing food family source: ${food.id}`);
  for (const map of maps)
    for (const tile of map.tiles)
      for (const reward of tile.rewards?.treasure ?? []) {
        if (reward.type !== 'fairy' || reward.content.kind !== 'fairy-food') continue;
        if (
          !sources.some((source) =>
            source.locations.some(
              (spot) =>
                spot.mapId === map.id &&
                spot.tileId === tile.id &&
                spot.location === reward.location,
            ),
          )
        )
          report(`Unindexed food reward: ${map.id}/${tile.id}`);
      }
  return issues;
}
