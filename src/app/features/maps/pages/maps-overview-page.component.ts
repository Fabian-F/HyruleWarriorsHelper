import { MapStatisticsComponent } from './map-statistics.component';
import { ProgressService } from '../../../core/progress.service';
import { ProgressSummaryComponent } from '../../../shared/components/progress-summary/progress-summary.component';
import { TileNotationService } from '../../../core/tile-notation.service';
import { TitleCasePipe } from '@angular/common';
import { inject, ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { countProgress } from '../../../../domain/progress/progress-statistics';
import { formatProgressPercentage } from '../../../shared/progress-percentage';
import { RouterLink } from '@angular/router';
import { mapMetadata } from '../../../../data/maps/map-metadata';
import { mapOverviews } from '../../../../data/maps/map-overviews';
import { getMapDescription } from '../../../../data/maps/map-descriptions';
import type { MapId } from '../../../../domain/maps/map.model';
import { IconComponent } from '../../../shared/components/icon/icon.component';

const previewColors: Record<MapId, string> = {
  adventure: '#71603b',
  'great-sea': '#245d77',
  'master-quest': '#62533a',
  'master-wind-waker': '#2b5965',
  twilight: '#655372',
  termina: '#53664b',
  'koholint-island': '#39706a',
  'grand-travels': '#666241',
  lorule: '#655477',
  rewards: '#75613b',
};

@Component({
  selector: 'hwh-maps-overview-page',
  imports: [
    MapStatisticsComponent,
    ProgressSummaryComponent,
    RouterLink,
    TitleCasePipe,
    IconComponent,
  ],
  templateUrl: './maps-overview-page.component.html',
  styleUrl: './maps-overview-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapsOverviewPageComponent {
  protected readonly progress = inject(ProgressService);
  protected readonly totalProgress = computed(() => {
    const index = this.progress.statisticsIndex();
    if (!index) return null;
    const keys = new Set(mapMetadata.flatMap((map) => [...(index.maps.get(map.id)?.keys ?? [])]));
    const count = countProgress(keys, this.progress.completed());
    return { ...count, percentage: formatProgressPercentage(count) };
  });
  readonly notation = inject(TileNotationService);
  protected readonly maps = mapOverviews.map((overview) => {
    const metadata = mapMetadata.find((map) => map.id === overview.id)!;
    return {
      ...metadata,
      ...overview,
      description: getMapDescription(overview.id),
      previewColor: previewColors[overview.id],
    };
  });
  protected readonly totalTiles = this.maps.reduce((sum, map) => sum + map.statistics.tiles, 0);
}
