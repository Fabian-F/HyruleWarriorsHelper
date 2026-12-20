import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { FairySearchResult } from '../../../../domain/fairy/fairy-planner';
import type { FairySimulationInput } from '../../../../domain/fairy/fairy-simulation';
import { describeFairyIssue, skillName } from '../fairy-labels';

@Component({
  selector: 'hwh-fairy-details-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-details-tab.component.html',
  styleUrls: ['./fairy-details-motion.scss', './fairy-details-tab.component.scss'],
})
export class FairyDetailsTabComponent {
  readonly result = input.required<FairySearchResult>();
  readonly active = input(false);
  readonly restored = input(false);
  readonly busy = input(false);
  readonly ratioSearch = input(false);
  readonly skillName = skillName;
  readonly describeIssue = describeFairyIssue;

  traits(state: FairySimulationInput): string {
    return state.activeTraits.map((entry) => `${entry.trait} ${entry.value ?? '?'}`).join(' - ');
  }
}
