import { inject } from '@angular/core';
import { convertToParamMap, Router, type RedirectFunction } from '@angular/router';
import { resolveLegacyLegendMission } from '../domain/legend/legend-routing';
import { getTileCoordinates } from '../domain/maps/tile-coordinates';
import { TILE_LETTERS, type TileId } from '../domain/maps/tile.model';
import {
  formatTileId,
  getUrlTileNotation,
  parseTileCoordinate,
} from '../domain/maps/tile-notation';
import { isMapId } from './features/maps/guards/valid-map.guard';

function legacyTileId(mapId: string, value: string): TileId | undefined {
  // V1 always stored column first, even when the displayed notation was reversed.
  const id = parseTileCoordinate(value, 'column-row');
  if (!id || mapId !== 'rewards') return id;

  // V2 trimmed the six empty columns preceding the illustration missions.
  const { column, row } = getTileCoordinates(id);
  if (column < 6 || column > 10) return undefined;
  return `${TILE_LETTERS[column - 6]}${row + 1}`;
}

export const redirectLegacyMap: RedirectFunction = ({ params, queryParams, fragment }) => {
  const router = inject(Router);
  const mapId = params['type'];
  const tile = params['tile'];
  const extras = { queryParams, fragment: fragment ?? undefined };

  if (mapId === 'legend') {
    const mission = tile && resolveLegacyLegendMission(tile);
    return router.createUrlTree(mission ? ['/legend', mission] : ['/legend'], extras);
  }
  if (!isMapId(mapId)) return router.createUrlTree(['/maps'], extras);

  const { search, hideBlockades, showPositions, altPositions, ...next } = queryParams;
  if (hideBlockades === 'true') next['blockades'] ??= 'false';
  if (showPositions === 'true') next['positions'] ??= 'true';
  if (altPositions === 'true') next['tileNotation'] ??= 'row-column';
  if (next['hideImages'] === 'true') next['difficulties'] ??= 'true';

  if (typeof search === 'string' && next['q'] === undefined) {
    const coordinate = legacyTileId(mapId, search);
    const notation = getUrlTileNotation(convertToParamMap(next));
    next['q'] = coordinate ? formatTileId(coordinate, notation ?? 'column-row') : search;
  }

  const id = tile && legacyTileId(mapId, tile);
  return router.createUrlTree(id ? ['/maps', mapId, id] : ['/maps', mapId], {
    ...extras,
    queryParams: next,
  });
};
