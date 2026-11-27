import type { FairyFoodQuality } from '../../../../domain/fairy/fairy-catalog.model';
import type { FairyFoodRequirement } from '../../../../domain/fairy/fairy-food-requirements';
import type { FairyPlanSection } from '../../../../domain/fairy/fairy-plan-sections';

export interface FairyFoodRequirementView extends FairyFoodRequirement {
  readonly missing: number | null;
  readonly name: string;
  readonly quality: FairyFoodQuality | '?';
  readonly firstStep?: number;
  readonly crystal: boolean;
  readonly element: string;
}

export interface FairyTrainingSection extends FairyPlanSection {
  readonly label: string;
  readonly cycleNumber: number;
  readonly milestones: readonly string[];
  readonly foods: readonly (FairyPlanSection['foods'][number] & {
    readonly name: string;
    readonly quality: FairyFoodQuality | '';
    readonly element: string | null;
  })[];
}
