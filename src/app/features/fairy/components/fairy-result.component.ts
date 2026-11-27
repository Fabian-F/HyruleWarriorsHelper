import { FairyDetailsTabComponent } from './fairy-details-tab.component';
import { FairyFoodTabComponent } from './fairy-food-tab.component';
import { FairyTrainingTabComponent } from './fairy-training-tab.component';
import { FairyFoodReplacementsComponent } from './fairy-food-replacements.component';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import type { FairyFoodSubstitution } from '../../../../domain/fairy/fairy-food-substitution';
import type { FairyTrainingSection, FairyFoodRequirementView } from './fairy-result.model';
import { groupFairyPlanSteps } from '../../../../domain/fairy/fairy-plan-sections';
import { fairyFoods } from '../../../../data/fairy/foods';
import { getFairyFoodRequirements } from '../../../../domain/fairy/fairy-food-requirements';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
  type TemplateRef,
  inject,
  ElementRef,
  Injector,
  afterNextRender,
} from '@angular/core';
import type { FairySearchResult } from '../../../../domain/fairy/fairy-planner';
import { describeFairyIssue, foodName, skillName } from '../fairy-labels';

@Component({
  selector: 'hwh-fairy-result',
  imports: [
    FairyDetailsTabComponent,
    FairyFoodTabComponent,
    FairyTrainingTabComponent,
    FairyFoodReplacementsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './fairy-result.component.html',
  styleUrl: './fairy-result.component.scss',
})
export class FairyResultComponent {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  markSection(end: number): void {
    this.completeSection.emit(end);
    this.focusNextTrainingAction();
  }

  markIndividualAction(index: number): void {
    this.completeStep.emit(index);
    this.focusNextTrainingAction();
  }

  private focusNextTrainingAction(): void {
    afterNextRender(
      () => {
        const target =
          this.element.nativeElement.querySelector<HTMLElement>('.next-training-heading');
        target?.focus({ preventScroll: true });
        target?.scrollIntoView?.({ block: 'nearest', behavior: 'auto' });
      },
      { injector: this.injector },
    );
  }
  readonly tab = signal<'training' | 'food' | 'details'>('training');
  readonly tabs = [
    { id: 'training', label: 'Training steps' },
    { id: 'food', label: 'Food & sources' },
    { id: 'details', label: 'Details' },
  ] as const;
  selectTab(tab: 'training' | 'food' | 'details'): void {
    this.tab.set(tab);
  }
  tabKey(event: KeyboardEvent, index: number): void {
    let next = index;
    if (event.key === 'ArrowRight') next = (index + 1) % this.tabs.length;
    else if (event.key === 'ArrowLeft') next = (index + this.tabs.length - 1) % this.tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = this.tabs.length - 1;
    else return;
    event.preventDefault();
    const tab = this.tabs[next].id;
    this.selectTab(tab);
    this.element.nativeElement.querySelector<HTMLElement>(`#plan-tab-${tab}`)?.focus();
  }
  readonly result = input.required<FairySearchResult>();
  readonly completedHistory = input<TemplateRef<unknown> | null>(null);
  readonly goalLabel = input('Selected training goals');
  readonly busy = input(false);
  readonly ratioSearch = input(false);
  readonly stale = input(false);
  readonly completed = input(0);
  readonly lastCompletionStart = input<number | null>(null);
  readonly undoStep = output<number>();

  undoTrainingStep(start: number): void {
    this.undoStep.emit(start);
    this.focusNextTrainingAction();
  }
  readonly enteredStock = input<Readonly<Partial<Record<FairyFoodId, number | null>>>>({});
  readonly restored = input(false);
  readonly allowFoodAlternatives = input(false);
  readonly foodAlternatives = input<{
    index: number;
    options: readonly FairyFoodSubstitution[];
  } | null>(null);
  readonly missingFoodAlternatives = input<{
    foodId: FairyFoodId;
    options: readonly FairyFoodSubstitution[];
    busy: boolean;
  } | null>(null);
  readonly checkMissingFoodAlternatives = output<FairyFoodId>();
  readonly updateEnteredStock = output<{ id: FairyFoodId; quantity: number | null }>();
  readonly stepFoodOptions = computed(() =>
    this.replacementOptions(this.foodAlternatives()?.options ?? []),
  );
  readonly missingFoodOptions = computed(() =>
    this.replacementOptions(this.missingFoodAlternatives()?.options ?? []),
  );

  private replacementOptions(options: readonly FairyFoodSubstitution[]) {
    const plan = this.result();
    if (plan.status !== 'found' || !options.length) return [];
    const requirements = this.requirements();
    const remainingStock = plan.replay.remainingInventory;
    return options.map((option) => {
      const existing = requirements.find(({ foodId }) => foodId === option.foodId);
      const available =
        existing?.currentStock ??
        (remainingStock
          ? (remainingStock.find(({ foodId }) => foodId === option.foodId)?.quantity ?? 0)
          : (this.enteredStock()[option.foodId] ?? null));
      const before = existing?.quantity ?? 0;
      const additionalMissing =
        available === null
          ? null
          : Math.max(0, before + option.quantity - available) - Math.max(0, before - available);
      const original = plan.actions[option.index];
      const goldMissing =
        original.type === 'feed'
          ? requirements.find(({ foodId }) => foodId === original.foodId)?.missing
          : null;
      return {
        option,
        available,
        additionalMissing,
        savesMissingGold: (goldMissing ?? 0) > 0,
        stepLabel: this.trainingStepLabel(option.index),
      };
    });
  }
  readonly checkFoodAlternatives = output<number>();
  readonly applyFoodAlternative = output<FairyFoodSubstitution>();
  readonly completeStep = output<number>();
  readonly completeSection = output<number>();
  readonly correctFeeding = output<void>();
  readonly sections = computed<readonly FairyTrainingSection[]>(() => {
    const result = this.result();
    if (result.status !== 'found') return [];
    let cycleNumber = 1;
    let stepNumber = 1;
    return groupFairyPlanSteps(result.replay.steps).map((section) => {
      const start =
        section.end <= this.completed() ? section.start : Math.max(section.start, this.completed());
      const remaining = groupFairyPlanSteps(result.replay.steps.slice(start, section.end))[0];
      const milestones = [
        ...section.last.skillUnlocks.map((unlock) => `${skillName(unlock.skillId)} available`),
        ...section.last.magicDecisions.map(
          (decision) => `${decision.effect} learned at level ${decision.threshold}`,
        ),
        ...(section.last.state.level === 99
          ? [
              result.actions[section.end]?.type === 'refresh'
                ? 'Refresh available'
                : 'Level 99 reached',
            ]
          : []),
        ...(section.end === result.actions.length ? ['Selected goals reached'] : []),
      ];
      const numberedSection: FairyTrainingSection = {
        ...section,
        milestones,
        cycleNumber,
        label: `Step ${cycleNumber}-${stepNumber}`,
        foods: (remaining?.foods ?? []).map((entry) => {
          const food = fairyFoods.find((food) => food.id === entry.foodId);
          return {
            ...entry,
            name: food?.name ?? entry.foodId,
            quality: food?.quality ?? '',
            element: food?.kind === 'gratitude-crystal' ? food.personalityElement : null,
          };
        }),
        before: remaining?.before ?? section.before,
      };
      if (section.last.action.type === 'refresh') {
        cycleNumber++;
        stepNumber = 1;
      } else {
        stepNumber++;
      }
      return numberedSection;
    });
  });
  readonly cycles = computed(() => {
    const result = this.result();
    if (result.status !== 'found') return [];
    const sections = this.sections();
    const cycles: {
      number: number;
      start: number;
      end: number;
      sections: FairyTrainingSection[];
    }[] = [];
    for (const section of sections) {
      let current = cycles.at(-1);
      if (current?.number !== section.cycleNumber) {
        current = {
          number: section.cycleNumber,
          start: section.start,
          end: section.end,
          sections: [],
        };
        cycles.push(current);
      }
      current.sections.push(section);
      current.end = section.end;
    }
    return cycles;
  });
  readonly currentSection = computed(() =>
    this.sections().find(({ start, end }) => start <= this.completed() && this.completed() < end),
  );
  trainingStepLabel(actionIndex: number): string | undefined {
    return this.sections().find(({ start, end }) => start <= actionIndex && actionIndex < end)
      ?.label;
  }
  readonly upcomingCycles = computed(() =>
    this.cycles()
      .map((cycle) => ({
        number: cycle.number,
        sections: cycle.sections.filter(
          ({ start }) => start >= (this.currentSection()?.end ?? Infinity),
        ),
      }))
      .filter(({ sections }) => sections.length > 0),
  );
  readonly completedSections = computed(
    () => this.sections().filter((section) => section.end <= this.completed()).length,
  );
  readonly requirements = computed<readonly FairyFoodRequirementView[]>(() => {
    const result = this.result();
    if (result.status !== 'found') return [];
    const firstOccurrence = new Map<string, number>();
    result.actions.forEach((action, index) => {
      if (
        index >= this.completed() &&
        action.type === 'feed' &&
        !firstOccurrence.has(action.foodId)
      )
        firstOccurrence.set(action.foodId, index);
    });
    return getFairyFoodRequirements(
      result.actions,
      this.completed(),
      result.replay.remainingInventory,
      result.replay.foodToFarm,
    ).map((entry) => {
      const food = fairyFoods.find((food) => food.id === entry.foodId);
      const currentStock = entry.currentStock ?? this.enteredStock()[entry.foodId] ?? null;
      return {
        ...entry,
        currentStock,
        missing: currentStock === null ? null : Math.max(0, entry.quantity - currentStock),
        name: food?.name ?? entry.foodId,
        quality: food?.quality ?? ('?' as const),
        firstStep: firstOccurrence.get(entry.foodId),
        crystal: food?.kind === 'gratitude-crystal',
        element: food?.personalityElement ?? '?',
      };
    });
  });
  readonly requiredPieces = computed(() =>
    this.requirements().reduce((sum, food) => sum + food.quantity, 0),
  );
  readonly procurementText = computed(() => {
    const result = this.result();
    const allowFarming = result.status === 'found' && result.replay.cost.farmedPieces !== undefined;
    return this.requirements()
      .map(({ foodId, quantity, missing }) => {
        const farm = allowFarming && missing ? ` (${missing} to farm)` : '';
        return `${foodName(foodId)} x${quantity}${farm}`;
      })
      .join('\n');
  });
  readonly procurementDownload = computed(
    () => `data:text/plain;charset=utf-8,${encodeURIComponent(this.procurementText())}`,
  );
  readonly foodName = foodName;
  readonly describeIssue = describeFairyIssue;
  readonly statuses: Readonly<Record<FairySearchResult['status'], string>> = {
    found: 'Training plan',
    invalid: 'Check the inputs',
    incomplete: 'More information is needed',
    'search-limit': 'Search limit reached',
    'unreachable-within-limits': 'No plan within these limits',
    cancelled: 'Calculation cancelled',
  };
}
