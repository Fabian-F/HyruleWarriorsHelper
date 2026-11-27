import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import type { FairyFoodQuantity } from '../../../../domain/fairy/fairy-simulation';
import type { FairyFoodRequirementView } from './fairy-result.model';

@Component({
  selector: 'hwh-fairy-procurement',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-procurement.component.html',
  styleUrl: './fairy-procurement.component.scss',
})
export class FairyProcurementComponent {
  readonly requirements = input.required<readonly FairyFoodRequirementView[]>();
  readonly remainingInventory = input.required<readonly FairyFoodQuantity[] | null>();
  readonly requiredPieces = input.required<number>();
  readonly allowFarming = input(false);
  readonly showDownload = input(false);
  readonly downloadUrl = input.required<string>();
  readonly openFood = output<FairyFoodId>();

  foodRequirementLabel(food: FairyFoodRequirementView): string {
    return [
      food.name,
      food.quality,
      food.crystal ? food.element : '',
      food.currentStock === null ? '' : `${food.currentStock} in stock`,
      `${food.quantity} needed`,
      food.missing && (food.crystal || this.allowFarming())
        ? `${food.missing} to ${food.crystal ? 'obtain' : 'farm'}`
        : '',
    ]
      .filter(Boolean)
      .join(', ');
  }
}
