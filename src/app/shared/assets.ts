import type { CharacterId } from '../../domain/character.model';
import type { OutfitId } from '../../domain/characters/outfit.model';
import { getMaterial } from '../../data/materials';
import type { WeaponId } from '../../domain/weapon.model';
import type { EnemyId } from '../../domain/enemy.model';
import type { MaterialId } from '../../domain/material.model';
import type { MapId } from '../../domain/maps/map.model';
import type { Blockade, TileId } from '../../domain/maps/tile.model';
import type { ItemCardId, ItemCardGroupId } from '../../domain/maps/item-card.model';

export function getMapTileSrc(mapId: MapId, tileId: TileId): string {
  return `map-tiles/${mapId}/${tileId}.webp`;
}

export function getItemCardSrc(itemCardId: ItemCardId | ItemCardGroupId): string {
  return `item-cards/${itemCardId}.webp`;
}

export function getIconSrc(iconId: string): string {
  return `icons/${iconId}`;
}

export function getBlockadeSrc(blockade: Blockade): string {
  return `blockades/${blockade}.webp`;
}

export function getEnemySrc(enemyId: EnemyId): string {
  return `enemies/${enemyId}.webp`;
}

export function getMaterialSrc(materialId: MaterialId): string {
  const material = getMaterial(materialId);
  return `materials/${material.imageAvailable === false ? material.tier : material.id}.webp`;
}

export function getWeaponSrc(weaponId: WeaponId): string {
  return `weapons/${weaponId}.webp`;
}

export function getOutfitSrc(characterId: CharacterId, outfitId: OutfitId): string {
  return `outfits/${characterId}/${outfitId}.webp`;
}
