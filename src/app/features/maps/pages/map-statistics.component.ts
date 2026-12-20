import { getCharacter } from '../../../../data/characters';
import type { SearchKind } from '../../../../domain/maps/map-search';
import type { MapStatistics, MapOverview } from '../../../../domain/maps/map-overview';
import { Component, ChangeDetectionStrategy, computed, input, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TileNotationService } from '../../../core/tile-notation.service';

@Component({
  selector: 'dl[hwhMapStatistics]',
  imports: [RouterLink],
  templateUrl: './map-statistics.component.html',
  styleUrl: './map-statistics.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapStatisticsComponent {
  readonly overview = input.required<MapOverview & { name: string }>();
  protected readonly notation = inject(TileNotationService);
  protected readonly characterPortraits = computed(() =>
    this.overview().characterUnlocks.map((id) => ({
      id,
      name: getCharacter(id).name,
      src: `map-previews/portraits/${id}.webp`,
    })),
  );
  protected readonly characterNames = computed(() =>
    this.characterPortraits()
      .map((character) => character.name)
      .join(', '),
  );
  protected readonly statistics = [
    {
      key: 'weapons',
      filter: 'weapon',
      image: 'reward-seals/weapon.webp',
      label: 'Weapons',
    },
    {
      key: 'characters',
      filter: 'character',
      label: 'Characters',
    },
    {
      key: 'heartContainers',
      filter: 'heart-container',
      image: 'hearts/heart-container.webp',
      label: 'Heart Containers',
    },
    {
      key: 'heartPieces',
      filter: 'heart-piece',
      image: 'hearts/heart-piece.webp',
      label: 'Heart Pieces',
    },
    {
      key: 'skulltulas',
      filter: 'skulltula',
      image: 'statistics/golden-skulltula.webp',
      label: 'Skulltulas',
    },
    {
      key: 'outfits',
      filter: 'outfit',
      image: 'reward-seals/outfit.webp',
      label: 'Outfits',
    },
    {
      key: 'fairies',
      filter: 'fairy',
      image: 'statistics/fairy-bottle.webp',
      label: 'Fairies',
    },
    {
      key: 'fairyClothes',
      filter: 'fairy-clothes',
      image: 'statistics/fairy-clothes.webp',
      label: 'Fairy Clothes',
    },
  ] as const satisfies readonly {
    key: Exclude<keyof MapStatistics, 'tiles'>;
    label: string;
    image?: string;
    filter: SearchKind;
  }[];
}
