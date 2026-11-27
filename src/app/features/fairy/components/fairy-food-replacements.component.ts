import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import type { FairyFoodSubstitution } from '../../../../domain/fairy/fairy-food-substitution';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import { foodName } from '../fairy-labels';

interface ReplacementCandidate {
  readonly option: FairyFoodSubstitution;
  readonly available: number | null;
  readonly additionalMissing: number | null;
  readonly savesMissingGold: boolean;
  readonly stepLabel?: string;
}

@Component({
  selector: 'hwh-fairy-food-replacements',
  imports: [FormsModule, NumberInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-food-replacements.component.html',
  styleUrl: './fairy-food-replacements.component.scss',
})
export class FairyFoodReplacementsComponent {
  readonly candidates = input.required<readonly ReplacementCandidate[]>();
  readonly showStep = input(false);
  readonly editStock = input(false);
  readonly updateEnteredStock = output<{ id: FairyFoodId; quantity: number | null }>();
  readonly applyFoodAlternative = output<FairyFoodSubstitution>();
  readonly foodName = foodName;
}
