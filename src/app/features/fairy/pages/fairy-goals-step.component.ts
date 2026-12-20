import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import type { FairyPageComponent } from './fairy-page.component';

type StepModel = Pick<
  FairyPageComponent,
  | 'allSkills'
  | 'applyBuild'
  | 'build'
  | 'changed'
  | 'equippedSkills'
  | 'firstMagic'
  | 'goToStep'
  | 'goalSummary'
  | 'magicEffects'
  | 'requiredForEquipment'
  | 'secondMagic'
  | 'selectedSkills'
  | 'skillQuery'
  | 'skills'
  | 'step'
  | 'suggestedBuilds'
  | 'targetLevel'
  | 'targetMagic'
  | 'targetSkills'
  | 'toggleEquipped'
  | 'toggleTarget'
  | 'visibleSkills'
>;

@Component({
  selector: 'hwh-fairy-goals-step',
  imports: [FormsModule, IconComponent, NumberInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-goals-step.component.html',
  styleUrls: [
    '../fairy-controls.scss',
    './fairy-wizard-step.scss',
    './fairy-goals-step.component.scss',
  ],
})
export class FairyGoalsStepComponent {
  readonly model = input.required<StepModel>();
}
