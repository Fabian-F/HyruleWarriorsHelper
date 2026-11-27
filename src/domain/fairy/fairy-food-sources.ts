import type { FairyFoodId } from './fairy-catalog-ids';
import type { FairyFoodQuality } from './fairy-catalog.model';
import type { EnemyId } from '../enemy.model';
import type { MapId } from '../maps/map.model';
import type { TileId } from '../maps/tile.model';

export interface FairyFoodSource {
  /** One unlock per family, shared by all three qualities. */
  readonly goldFoodId: FairyFoodId;
  readonly locations: readonly {
    readonly mapId: MapId;
    readonly tileId: TileId;
    readonly location: string;
  }[];
  readonly silverGoldEnemies: readonly EnemyId[];
  readonly bronzeSilverEnemies: readonly EnemyId[];
}
export function fairyFoodFamily(foodId: FairyFoodId): string {
  return foodId.replace(/-(bronze|silver|gold)$/, '');
}
export function countFairyFoodFamilies(foods: readonly { readonly foodId: FairyFoodId }[]): number {
  return new Set(foods.map(({ foodId }) => fairyFoodFamily(foodId))).size;
}
export function countUnconfirmedFairyFoodFamilies(
  foods: readonly { readonly foodId: FairyFoodId }[],
  unlocked: ReadonlySet<string>,
): number {
  return countFairyFoodFamilies(
    foods.filter(({ foodId }) =>
      !foodId.startsWith('gratitude-crystal-') && !unlocked.has(fairyFoodFamily(foodId)),
    ),
  );
}
export function getFairyFoodSource(foodId: FairyFoodId, sources: readonly FairyFoodSource[]) {
  return sources.find((source) => source.goldFoodId === `${fairyFoodFamily(foodId)}-gold`);
}
export function getFairyFoodDropEnemies(source: FairyFoodSource, quality: FairyFoodQuality) {
  return quality === 'gold'
    ? source.silverGoldEnemies
    : quality === 'bronze'
      ? source.bronzeSilverEnemies
      : [...new Set([...source.silverGoldEnemies, ...source.bronzeSilverEnemies])];
}
