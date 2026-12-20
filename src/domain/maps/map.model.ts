import { MapTile, type TileId } from './tile.model';
import { getTileCoordinates } from './tile-coordinates';

export type MapId =
  | 'adventure'
  | 'great-sea'
  | 'master-quest'
  | 'master-wind-waker'
  | 'twilight'
  | 'termina'
  | 'koholint-island'
  | 'grand-travels'
  | 'lorule'
  | 'rewards';

export type MapDifficulty = 'easy' | 'medium' | 'hard' | 'hero';

export interface MapMetadata {
  readonly id: MapId;
  readonly name: string;
  readonly extras?: string;
  readonly tileCount: number;
  readonly difficulty: MapDifficulty;
}

export interface MapDefinition {
  readonly id: MapId;
  readonly name: string;
  readonly difficulty: MapDifficulty;
  readonly extras?: string;
  readonly tiles: readonly MapTile[];
  readonly decorativeTiles?: readonly TileId[];
}

export interface MapSize {
  rows: number;
  columns: number;
}

export function getMapSize(mapDefinition: MapDefinition): MapSize {
  let highestRow = 0;
  let highestColumn = 0;

  const tileIds = [
    ...mapDefinition.tiles.map((tile) => tile.id),
    ...(mapDefinition.decorativeTiles ?? []),
  ];
  tileIds.forEach((id) => {
    const coordinates = getTileCoordinates(id);

    if (coordinates.row > highestRow) {
      highestRow = coordinates.row;
    }
    if (coordinates.column > highestColumn) {
      highestColumn = coordinates.column;
    }
  });

  return {
    rows: highestRow + 1,
    columns: highestColumn + 1,
  };
}
