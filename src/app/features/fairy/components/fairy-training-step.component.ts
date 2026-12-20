import { FeedingOrderComponent } from './feeding-order.component';
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  type TemplateRef,
} from '@angular/core';
import { fairyFoods } from '../../../../data/fairy/foods';
import type {
  FairySimulationInput,
  FairySimulationStep,
} from '../../../../domain/fairy/fairy-simulation';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { foodName } from '../fairy-labels';
import type { FairyTrainingSection } from './fairy-result.model';

@Component({
  selector: 'hwh-fairy-training-step',
  imports: [FeedingOrderComponent, NgTemplateOutlet, IconComponent],
  host: { '[class.current]': 'current()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-training-step.component.html',
  styleUrls: ['./fairy-details-motion.scss', './fairy-training-step.component.scss'],
})
export class FairyTrainingStepComponent {
  readonly trainingSection = input.required<FairyTrainingSection>();
  readonly steps = input.required<readonly FairySimulationStep[]>();
  readonly current = input(false);
  readonly busy = input(false);
  readonly stale = input(false);
  readonly completed = input(0);
  readonly lastCompletionStart = input<number | null>(null);
  readonly allowFoodAlternatives = input(false);
  readonly foodAlternativePreview = input<TemplateRef<{ $implicit: number }> | null>(null);
  readonly completeStep = output<number>();
  readonly completeSection = output<number>();
  readonly undoStep = output<number>();
  readonly correctFeeding = output<void>();
  readonly checkFoodAlternatives = output<number>();
  readonly foodName = foodName;
  readonly renderActionDetails = signal(false);

  isGoldFeeding(index: number): boolean {
    const action = this.steps()[index]?.action;
    return (
      action?.type === 'feed' &&
      fairyFoods.some(
        (food) => food.id === action.foodId && food.kind === 'food' && food.quality === 'gold',
      )
    );
  }

  comparisonRows(before: FairySimulationInput, after: FairySimulationInput, stored = false) {
    const previous = stored
      ? new Map(Object.entries(before.baseValues))
      : new Map(before.activeTraits.map(({ trait, value }) => [trait, value]));
    const next = stored
      ? new Map(Object.entries(after.baseValues))
      : new Map(after.activeTraits.map(({ trait, value }) => [trait, value]));
    const display = (values: ReadonlyMap<string, number | null>, trait: string) =>
      values.has(trait) ? (values.get(trait) ?? '?') : '-';
    const rows = [...new Set([...previous.keys(), ...next.keys()])].sort().map((trait) => ({
      label: trait,
      before: display(previous, trait),
      after: display(next, trait),
    }));
    return stored
      ? rows
      : [{ label: 'Level', before: before.level ?? '?', after: after.level ?? '?' }, ...rows];
  }
}
