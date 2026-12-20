import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  FAIRY_FOOD_QUALITIES,
  type FairyFoodQuality,
} from '../../../../domain/fairy/fairy-catalog.model';
import type { FairyFoodRatio } from '../../../../domain/fairy/fairy-food-ratio';
import { getFairyFoodRequirements } from '../../../../domain/fairy/fairy-food-requirements';
import { countUnconfirmedFairyFoodFamilies, fairyFoodFamily } from '../../../../domain/fairy/fairy-food-sources';
import type { FairySearchResult } from '../../../../domain/fairy/fairy-planner';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import { FairyPlannerService } from '../services/fairy-planner.service';

interface PlanSummary {
  readonly plan: Extract<FairySearchResult, { status: 'found' }>;
  readonly totals: Readonly<Record<FairyFoodQuality | 'crystals', number>>;
  readonly foodPieces: number;
  readonly ratio?: FairyFoodRatio;
  readonly extraPieces: number;
}

function inventoryCosts(plan: PlanSummary['plan'], completed: number, unlocked: ReadonlySet<string>) {
  const { remainingInventory, foodToFarm } = plan.replay;
  if (remainingInventory === null) return null;
  const requirements = getFairyFoodRequirements(
    plan.actions,
    completed,
    remainingInventory,
    foodToFarm,
  );
  let fromStock = 0;
  let toFarm = 0;
  const families = new Set<string>();
  const missing = [];
  for (const { foodId, quantity, currentStock } of requirements) {
    const stocked = Math.min(quantity, currentStock ?? 0);
    fromStock += stocked;
    toFarm += quantity - stocked;
    if (quantity > stocked) {
      families.add(fairyFoodFamily(foodId));
      missing.push({ foodId });
    }
  }
  const refreshes = plan.actions.slice(completed).filter(({ type }) => type === 'refresh').length;
  return {
    fromStock, toFarm, refreshes, farmFamilies: families.size,
    unconfirmedFamilies: countUnconfirmedFairyFoodFamilies(missing, unlocked),
  };
}

@Component({
  selector: 'hwh-fairy-plan-search',
  imports: [FormsModule, NumberInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-plan-search.component.html',
  styleUrls: ['../fairy-controls.scss', './fairy-plan-search.component.scss'],
})
export class FairyPlanSearchComponent {
  readonly planner = inject(FairyPlannerService);
  readonly goalSummary = input.required<string>();
  readonly inventoryMode = input(false);
  readonly unlockedFoodFamilies = input<readonly string[]>([]);
  readonly allowCrystals = input(false);
  readonly stale = input(false);
  readonly completed = input(0);
  readonly hasHistory = input(false);
  readonly planSummaries = input.required<readonly PlanSummary[]>();
  readonly canSearchFoodRatio = input(false);
  readonly foodRatio = input.required<Readonly<Record<FairyFoodQuality, number | null>>>();
  readonly validFoodRatio = input(false);
  readonly error = input<string | null>(null);
  readonly foodRatioQualities = FAIRY_FOOD_QUALITIES;
  readonly calculate = output<void>();
  readonly ratioChange = output<{ quality: FairyFoodQuality; amount: number | null }>();
  readonly generateFoodRatioPlan = output<void>();

  readonly elapsedTime = computed(() => {
    const seconds = Math.floor(this.planner.elapsedMs() / 1000);
    const minutes = Math.floor(seconds / 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  });
  readonly budgetUsed = computed(() => {
    const progress = this.planner.progress();
    if (!progress?.budget || progress.budget < 0) return null;
    return Math.min(100, Math.floor((progress.expandedNodes / progress.budget) * 100));
  });

  readonly inventoryPlan = computed(() => {
    const selected = this.planner.result();
    if (!this.inventoryMode() || this.stale() || selected?.status !== 'found') return null;
    const completed = this.completed();
    const unlocked = new Set(this.unlockedFoodFamilies());
    const costs = inventoryCosts(selected, completed, unlocked);
    if (!costs) return null;

    const choices = new Map(
      this.planSummaries().flatMap(({ plan }) => {
        const alternative = inventoryCosts(plan, completed, unlocked);
        if (!alternative) return [];
        const farming = alternative.toFarm - costs.toFarm;
        const families = alternative.farmFamilies - costs.farmFamilies;
        const refreshes = alternative.refreshes - costs.refreshes;
        const changes: string[] = [];
        if (farming) changes.push(`${Math.abs(farming)} ${farming < 0 ? 'fewer' : 'more'} to farm`);
        if (families) {
          const count = Math.abs(families);
          changes.push(
            `${count} ${families < 0 ? 'fewer' : 'more'} food ${count === 1 ? 'family' : 'families'}`,
          );
        }
        if (refreshes) {
          const count = Math.abs(refreshes);
          changes.push(
            `${count} ${refreshes < 0 ? 'fewer' : 'more'} ${count === 1 ? 'refresh' : 'refreshes'}`,
          );
        }
        return [[plan, { ...alternative, difference: changes.join(', ') }]] as const;
      }),
    );
    return { ...costs, choices };
  });
}
