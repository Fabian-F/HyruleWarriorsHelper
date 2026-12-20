import { mapTileIds } from '../../src/data/maps/map-tile-ids';
import { mapMetadata } from '../../src/data/maps/map-metadata';
import { validateMapAssets } from './validate-map-assets';
import type { ValidationIssue } from './validation';
import { mapLoaders } from '../../src/domain/maps/map-loader';
import { type MapValidationIssue, validateMap } from './validate-map';

export async function validateMaps(): Promise<ValidationIssue[]> {
  const issues: MapValidationIssue[] = [];

  const maps = await Promise.all(Object.values(mapLoaders).map((load) => load()));
  for (const map of maps) {
    const mapId = map.id;
    const metadata = mapMetadata.find((entry) => entry.id === mapId);
    if (metadata?.tileCount !== map.tiles.length) {
      issues.push({
        severity: 'error',
        mapId,
        message: 'Map metadata has an incorrect tile count.',
      });
    }
    issues.push(...validateMap(map));
    const expected = new Set(map.tiles.map((tile) => tile.id));
    const actual = new Set<string>(mapTileIds[mapId]);
    if (
      actual.size !== mapTileIds[mapId].length ||
      expected.size !== actual.size ||
      [...expected].some((id) => !actual.has(id))
    ) {
      issues.push({
        severity: 'error',
        mapId,
        message: 'Tile ID catalogue is stale. Run npm run generate:tile-ids.',
      });
    }
  }

  return [...issues, ...validateMapAssets(maps)];
}
