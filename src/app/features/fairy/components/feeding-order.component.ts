import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FairyTrainingSection } from './fairy-result.model';

@Component({
  selector: 'ol[hwhFeedingOrder]',
  templateUrl: './feeding-order.component.html',
  styleUrl: './feeding-order.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedingOrderComponent {
  readonly foods = input.required<FairyTrainingSection['foods']>();
}
