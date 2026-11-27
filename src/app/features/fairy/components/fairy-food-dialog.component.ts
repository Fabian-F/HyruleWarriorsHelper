import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import { FairyFoodSourcesComponent } from './fairy-food-sources.component';
import type { FairyFoodRequirementView } from './fairy-result.model';

@Component({
  selector: 'hwh-fairy-food-dialog',
  imports: [FormsModule, IconComponent, NumberInputComponent, FairyFoodSourcesComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-food-dialog.component.html',
  styleUrl: './fairy-food-dialog.component.scss',
})
export class FairyFoodDialogComponent {
  readonly selectedFood = input<FairyFoodRequirementView>();
  readonly canEditStock = input(false);
  readonly closed = output<void>();
  readonly updateEnteredStock = output<{ id: FairyFoodId; quantity: number | null }>();
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('foodDialog');

  open(): void {
    const dialog = this.dialog().nativeElement;
    if (!dialog.open) dialog.showModal();
  }

  close(): void {
    const dialog = this.dialog().nativeElement;
    if (dialog.open) dialog.close();
  }
}
