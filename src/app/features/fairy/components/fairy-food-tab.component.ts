import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  signal,
  viewChild,
  type TemplateRef,
} from '@angular/core';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import type { FairySearchResult } from '../../../../domain/fairy/fairy-planner';
import { FairyFoodDialogComponent } from './fairy-food-dialog.component';
import { FairyFoodReplacementsComponent } from './fairy-food-replacements.component';
import { FairyProcurementComponent } from './fairy-procurement.component';
import type { FairyResultComponent } from './fairy-result.component';

type TabModel = Pick<
  FairyResultComponent,
  | 'allowFoodAlternatives'
  | 'applyFoodAlternative'
  | 'busy'
  | 'checkFoodAlternatives'
  | 'checkMissingFoodAlternatives'
  | 'missingFoodAlternatives'
  | 'missingFoodOptions'
  | 'procurementDownload'
  | 'requiredPieces'
  | 'requirements'
  | 'stale'
  | 'trainingStepLabel'
  | 'updateEnteredStock'
>;

@Component({
  selector: 'hwh-fairy-food-tab',
  imports: [
    NgTemplateOutlet,
    FairyFoodDialogComponent,
    FairyFoodReplacementsComponent,
    FairyProcurementComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-food-tab.component.html',
  styleUrl: './fairy-food-tab.component.scss',
})
export class FairyFoodTabComponent {
  readonly food = input.required<TabModel>();
  readonly result = input.required<Extract<FairySearchResult, { status: 'found' }>>();
  readonly alternativesPreview = input.required<TemplateRef<{ $implicit: number }>>();
  readonly active = input(false);
  readonly selectedFoodId = signal<FairyFoodId | null>(null);
  readonly selectedFood = computed(() =>
    this.food()
      .requirements()
      .find(({ foodId }) => foodId === this.selectedFoodId()),
  );
  private readonly foodDialog = viewChild('foodDialog', { read: FairyFoodDialogComponent });

  constructor() {
    effect(() => {
      if (this.selectedFoodId() !== null && !this.selectedFood()) {
        this.foodDialog()?.close();
        this.selectedFoodId.set(null);
      }
    });
  }

  openFoodDialog(id: FairyFoodId, dialog: FairyFoodDialogComponent): void {
    this.selectedFoodId.set(id);
    dialog.open();
  }
}
