import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { FairyPlanSearchComponent } from '../components/fairy-plan-search.component';
import { FairyResultComponent } from '../components/fairy-result.component';
import type { FairyPageComponent } from './fairy-page.component';

type StepModel = Pick<
  FairyPageComponent,
  | 'allowCrystals'
  | 'applyFoodAlternative'
  | 'autoSaveFailure'
  | 'calculate'
  | 'canSearchFoodRatio'
  | 'checkFoodAlternatives'
  | 'checkMissingFoodAlternatives'
  | 'completeSection'
  | 'completeStep'
  | 'completed'
  | 'error'
  | 'foodAlternatives'
  | 'foodName'
  | 'foodRatio'
  | 'foodRatioTarget'
  | 'generateFoodRatioPlan'
  | 'goToStep'
  | 'goalSummary'
  | 'history'
  | 'historySteps'
  | 'historyUndoStarts'
  | 'inventoryMode'
  | 'lastCompletionStart'
  | 'missingFoodAlternatives'
  | 'planContext'
  | 'planSummaries'
  | 'planner'
  | 'quantities'
  | 'restoredPlan'
  | 'setEnteredStock'
  | 'setFoodRatio'
  | 'stale'
  | 'step'
  | 'undoCompletion'
  | 'unlockedFoodFamilies'
>;

@Component({
  selector: 'hwh-fairy-plan-step',
  imports: [NgTemplateOutlet, IconComponent, FairyPlanSearchComponent, FairyResultComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-plan-step.component.html',
  styleUrls: [
    '../fairy-controls.scss',
    './fairy-wizard-step.scss',
    './fairy-plan-step.component.scss',
  ],
})
export class FairyPlanStepComponent {
  readonly renderCompletedHistory = signal(false);
  readonly model = input.required<StepModel>();
  readonly feedingCorrectionRequested = output<void>();
}
