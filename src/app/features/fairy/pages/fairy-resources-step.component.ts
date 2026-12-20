import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ElementTagComponent } from '../../../shared/components/element-tag/element-tag.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import { FairyScreenshotDialogComponent } from '../screenshot-import/fairy-screenshot-dialog.component';
import type { FairyPageComponent } from './fairy-page.component';

type StepModel = Pick<
  FairyPageComponent,
  | 'allowCrystals'
  | 'allowFarming'
  | 'allowedFoods'
  | 'applyScreenshotStock'
  | 'changed'
  | 'effectiveFoodExclusions'
  | 'foodExclusions'
  | 'foodFamilies'
  | 'foodQuery'
  | 'goToStep'
  | 'inventoryMode'
  | 'maxActions'
  | 'maxExpansions'
  | 'maxRefreshes'
  | 'personalRefreshes'
  | 'planner'
  | 'planningMode'
  | 'quantities'
  | 'setInventoryQuantity'
  | 'setManualPlanning'
  | 'step'
  | 'toggleExcluded'
  | 'toggleExcludedFoods'
  | 'toggleFood'
  | 'toggleFoodFamily'
>;

@Component({
  selector: 'hwh-fairy-resources-step',
  imports: [
    NgTemplateOutlet,
    FormsModule,
    ElementTagComponent,
    IconComponent,
    NumberInputComponent,
    FairyScreenshotDialogComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-resources-step.component.html',
  styleUrls: [
    '../fairy-controls.scss',
    './fairy-wizard-step.scss',
    './fairy-resources-step.component.scss',
  ],
})
export class FairyResourcesStepComponent {
  readonly model = input.required<StepModel>();

  readonly inStockOnly = signal(false);
  readonly unlockedOnly = signal(false);
  readonly inventoryFamilies = computed(() => {
    const page = this.model();
    const inStockOnly = this.inStockOnly();
    const unlockedOnly = this.unlockedOnly();
    const allowed = new Set(page.allowedFoods());
    return page
      .foodFamilies()
      .filter(
        (family) =>
          (!inStockOnly || family.stocked) &&
          (!unlockedOnly ||
            (family.crystal ? family.foodIds.some((id) => allowed.has(id)) : family.unlocked)),
      );
  });

  inventoryQuantity(foodId: FairyFoodId): number | null {
    return this.model().quantities()[foodId] ?? null;
  }
}
