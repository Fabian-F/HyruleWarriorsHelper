import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ElementTagComponent } from '../../../shared/components/element-tag/element-tag.component';
import { FormsModule } from '@angular/forms';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import { FairySchoolComponent } from '../components/fairy-school.component';
import { FairyTraitChartComponent } from '../components/fairy-trait-chart.component';
import { FairyPickerComponent } from '../components/fairy-picker.component';
import type { FairyPageComponent } from './fairy-page.component';

type StepModel = Pick<
  FairyPageComponent,
  | 'applyTraitReadings'
  | 'elements'
  | 'goToStep'
  | 'loadPreset'
  | 'magicEffects'
  | 'notation'
  | 'points'
  | 'preset'
  | 'schoolContext'
  | 'selectedPreset'
  | 'setBase'
  | 'setEffect'
  | 'setState'
  | 'setLevel'
  | 'setPoint'
  | 'setTraitOrder'
  | 'skills'
  | 'state'
  | 'step'
  | 'toggleKnown'
  | 'toggleTrait'
  | 'traitEntry'
  | 'traitOrder'
  | 'traits'
>;

@Component({
  selector: 'hwh-fairy-state-step',
  imports: [
    ElementTagComponent,
    FormsModule,
    IconComponent,
    NumberInputComponent,
    FairySchoolComponent,
    FairyTraitChartComponent,
    FairyPickerComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-state-step.component.html',
  styleUrls: [
    '../fairy-controls.scss',
    './fairy-wizard-step.scss',
    './fairy-state-step.component.scss',
  ],
})
export class FairyStateStepComponent {
  readonly model = input.required<StepModel>();
}
