import { NgTemplateOutlet } from '@angular/common';
import { TileNotationService } from '../../../core/tile-notation.service';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  InjectionToken,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FARMING_LOCATIONS_LOADER } from '../../../core/farming-loader.token';
import { getEnemy } from '../../../../data/enemies';
import { mapMetadata } from '../../../../data/maps/map-metadata';
import { isFarmingTileAvailable } from '../../../../domain/enemies/enemies-page';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import type { FairyFoodQuality } from '../../../../domain/fairy/fairy-catalog.model';
import {
  getFairyFoodSource,
  getFairyFoodDropEnemies,
  type FairyFoodSource,
} from '../../../../domain/fairy/fairy-food-sources';
import type { FarmingLocation } from '../../../../domain/farming-location.model';
import type { MapId } from '../../../../domain/maps/map.model';

export const FAIRY_FOOD_SOURCES_LOADER = new InjectionToken<
  () => Promise<readonly FairyFoodSource[]>
>('Fairy food sources loader', {
  providedIn: 'root',
  factory: () => async () => (await import('../../../../data/fairy/food-sources')).fairyFoodSources,
});

@Component({
  selector: 'hwh-fairy-food-sources',
  imports: [RouterLink, NgTemplateOutlet],
  templateUrl: './fairy-food-sources.component.html',
  styleUrl: './fairy-food-sources.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FairyFoodSourcesComponent {
  readonly notation = inject(TileNotationService);
  private readonly loadFarming = inject(FARMING_LOCATIONS_LOADER);
  private readonly loadSources = inject(FAIRY_FOOD_SOURCES_LOADER);
  readonly foodId = input.required<FairyFoodId>();
  readonly name = input.required<string>();
  readonly qualities = input.required<readonly FairyFoodQuality[]>();
  readonly inline = input(false);

  constructor() {
    effect(() => {
      if (this.inline()) untracked(() => void this.load(true));
    });
  }

  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly loaded = signal(false);
  readonly sources = signal<readonly FairyFoodSource[]>([]);
  readonly farming = signal<readonly FarmingLocation[]>([]);
  readonly source = computed(() => getFairyFoodSource(this.foodId(), this.sources()));
  readonly drops = computed(() => {
    const source = this.source();
    if (!source) return [];
    return this.qualities().map((quality) => ({
      quality,
      enemies: getFairyFoodDropEnemies(source, quality).map((id) => ({
        id,
        name: getEnemy(id).name,
        locations: this.farming()
          .filter(
            (spot) =>
              spot.enemyId === id && (spot.type !== 'adventure' || isFarmingTileAvailable(spot)),
          )
          .slice(0, 3),
      })),
    }));
  });
  mapName(id: MapId): string {
    return mapMetadata.find((map) => map.id === id)?.name ?? id;
  }
  async load(open: boolean): Promise<void> {
    if (!open || this.loaded() || this.loading()) return;
    this.loading.set(true);
    this.failed.set(false);
    try {
      const [sources, farming] = await Promise.all([this.loadSources(), this.loadFarming()]);
      this.sources.set(sources);
      this.farming.set(farming);
      this.loaded.set(true);
    } catch {
      this.failed.set(true);
    } finally {
      this.loading.set(false);
    }
  }
}
