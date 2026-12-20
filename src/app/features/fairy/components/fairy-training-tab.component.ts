import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, signal, type TemplateRef } from '@angular/core';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import type { FairySearchResult } from '../../../../domain/fairy/fairy-planner';
import type { FairyResultComponent } from './fairy-result.component';
import { FairyTrainingStepComponent } from './fairy-training-step.component';

type TabModel = Pick<
  FairyResultComponent,
  | 'allowFoodAlternatives'
  | 'busy'
  | 'checkFoodAlternatives'
  | 'completed'
  | 'completedSections'
  | 'correctFeeding'
  | 'currentSection'
  | 'cycles'
  | 'goalLabel'
  | 'lastCompletionStart'
  | 'markIndividualAction'
  | 'markSection'
  | 'ratioSearch'
  | 'sections'
  | 'stale'
  | 'undoTrainingStep'
  | 'upcomingCycles'
>;

@Component({
  selector: 'hwh-fairy-training-tab',
  imports: [NgTemplateOutlet, IconComponent, FairyTrainingStepComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-training-tab.component.html',
  styleUrls: ['./fairy-details-motion.scss', './fairy-training-tab.component.scss'],
})
export class FairyTrainingTabComponent {
  readonly training = input.required<TabModel>();
  readonly result = input.required<Extract<FairySearchResult, { status: 'found' }>>();
  readonly alternativesPreview = input.required<TemplateRef<{ $implicit: number }>>();
  readonly completedHistory = input<TemplateRef<unknown> | null>(null);
  readonly active = input(false);
  readonly renderUpcomingOverview = signal(false);
  readonly openUpcomingStep = signal<number | null>(null);
  readonly renderedUpcomingSteps = signal<ReadonlySet<number>>(new Set());
  setUpcomingStep(start: number, open: boolean): void {
    if (open) {
      if (!this.renderedUpcomingSteps().has(start))
        this.renderedUpcomingSteps.update((rendered) => new Set([...rendered, start]));
      this.openUpcomingStep.set(start);
    } else if (this.openUpcomingStep() === start) {
      this.openUpcomingStep.set(null);
    }
  }
}
