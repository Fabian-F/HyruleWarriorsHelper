import { existsSync, readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { getBlockadeSrc, getItemCardSrc, getMapTileSrc } from '../../src/app/shared/assets';
import { fairyFoods } from '../../src/data/fairy/foods';
import { itemCards } from '../../src/data/item-cards';
import { fairyFoodFamily } from '../../src/domain/fairy/fairy-food-sources';
import type { MapDefinition } from '../../src/domain/maps/map.model';
import type { ItemCardId } from '../../src/domain/maps/item-card.model';
import type { ValidationIssue } from './validation';

export function validateMapAssets(maps: readonly MapDefinition[]): ValidationIssue[] {
  const issues: (ValidationIssue & { area: string })[] = [];
  const report = (message: string, severity: ValidationIssue['severity'] = 'error') =>
    issues.push({ area: 'assets', severity, message });
  const expected = new Set<string>();
  const cards = new Set<string>();
  const used = new Set<ItemCardId>();
  for (const card of itemCards) {
    if (cards.has(card.id)) report(`Duplicate item card: ${card.id}`);
    cards.add(card.id);
  }
  for (const map of maps) {
    for (const id of map.decorativeTiles ?? []) expected.add(getMapTileSrc(map.id, id));
    for (const tile of map.tiles) {
      expected.add(getMapTileSrc(map.id, tile.id));
      for (const side of tile.blockades ?? []) expected.add(getBlockadeSrc(side));
      const reference = (id: ItemCardId) => {
        if (!cards.has(id)) report(`${map.id}/${tile.id}: Unknown item card: ${id}`);
        used.add(id);
      };
      // Item card rewards are text-only. Only searches require an icon.
      for (const search of tile.search ?? []) {
        reference(search.itemCardId);
        expected.add(getItemCardSrc(search.itemCardId));
      }
      const full = tile.fullTileSearch;
      if (full && 'itemCardId' in full) {
        reference(full.itemCardId);
        expected.add(getItemCardSrc(full.itemCardId));
      }
      if (full && 'itemCardGroupId' in full) expected.add(getItemCardSrc(full.itemCardGroupId));
      const rewards = tile.rewards;
      for (const reward of [
        rewards?.aRank,
        ...(rewards?.clear ?? []),
        ...(rewards?.treasure ?? []),
      ]) {
        if (reward?.type === 'item-card') reference(reward.itemCardId);
      }
    }
  }
  for (const card of itemCards) {
    if (!used.has(card.id)) report(`Unused item card: ${card.id}`, 'warning');
  }
  for (const { id } of fairyFoods) {
    const image = id.startsWith('chu-jelly-') ? id : fairyFoodFamily(id);
    expected.add(`assets/fairy-food/${image}.webp`);
  }

  // Compare exact filenames even on case-insensitive file systems.
  for (const folder of ['map-tiles', 'blockades', 'item-cards', 'assets/fairy-food']) {
    const root = join('public', folder);
    if (!existsSync(root)) {
      report(`Missing image directory: ${folder}`);
      continue;
    }
    for (const file of readdirSync(root, { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue;
      const path = relative('public', join(file.parentPath, file.name)).split(sep).join('/');
      if (expected.delete(path)) continue;
      if (folder === 'item-cards' && itemCards.some((card) => getItemCardSrc(card.id) === path))
        continue;
      report(`Unreferenced file: ${path}`, 'warning');
    }
  }
  for (const path of expected) report(`Missing image: ${path}`);
  return issues;
}
