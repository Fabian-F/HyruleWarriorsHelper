import type { MapId } from '../maps/map.model';
import type { TileId } from '../maps/tile.model';
import type { FairyPresetId } from './fairy-catalog-ids';
import type { FairySimulationInput } from './fairy-simulation';

export interface FairyPresetDefinition {
  readonly id: FairyPresetId;
  readonly name: string;
  readonly mapId: MapId;
  readonly tileId: TileId;
  readonly keep: string;
  readonly sourceCoordinates: string;
  readonly verification: 'community-documented';
  readonly source: { readonly sheet: 'Fairy Stats'; readonly row: number };
  readonly state: FairySimulationInput;
}
/** The default of zero for inactive bases applies only to fresh fairies. */
export function resolveFairyPreset(preset: FairyPresetDefinition): FairySimulationInput {
  return structuredClone(preset.state);
}
