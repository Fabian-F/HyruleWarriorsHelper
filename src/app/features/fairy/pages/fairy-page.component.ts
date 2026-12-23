import { FairyResourcesStepComponent } from './fairy-resources-step.component';
import type { ScreenshotStock } from '../screenshot-import/fairy-screenshot.model';
import { FairyPlanStepComponent } from './fairy-plan-step.component';
import { FairyGoalsStepComponent } from './fairy-goals-step.component';
import { FairyStateStepComponent } from './fairy-state-step.component';
import { FairySaveDialogComponent } from '../components/fairy-save-dialog.component';
import { NumberInputComponent } from '../../../shared/components/number-input/number-input.component';
import { ViewportScroller } from '@angular/common';
import type { ActiveFairyTrait } from '../../../../domain/fairy/fairy-personality';
import { TileNotationService } from '../../../core/tile-notation.service';
import { groupFairyPlanSteps } from '../../../../domain/fairy/fairy-plan-sections';
import { getFairyFoodRequirements } from '../../../../domain/fairy/fairy-food-requirements';
import { fairyFoodFamily } from '../../../../domain/fairy/fairy-food-sources';
import type { FairyFoodQuality } from '../../../../domain/fairy/fairy-catalog.model';
import type { FairyFoodRatio } from '../../../../domain/fairy/fairy-food-ratio';
import { createFairyAutomaticPlan, createFairyInventoryResources } from '../../../../domain/fairy/fairy-planning-profile';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  effect,
  afterNextRender,
  Injector,
  ElementRef,
  type OnInit,
  DestroyRef,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { fairyFoods } from '../../../../data/fairy/foods';
import { fairySkills } from '../../../../data/fairy/skills';
import { fairyPresets } from '../../../../data/fairy/presets';
import { fairyBuilds } from '../../../../data/fairy/builds';
import { resolveFairyBuild } from '../../../../domain/fairy/fairy-builds';
import { ELEMENTS, type Element } from '../../../../domain/element.model';
import { FAIRY_TRAITS, type FairyTrait } from '../../../../domain/fairy/fairy-personality';
import { resolveFairyPreset } from '../../../../domain/fairy/fairy-presets';
import type { FairyFoodId, FairySkillId } from '../../../../domain/fairy/fairy-catalog-ids';
import type {
  FairySimulationInput,
  FairyReplayRequest,
} from '../../../../domain/fairy/fairy-simulation';
import {
  findFairyFoodSubstitutions,
  scanFairyFoodSubstitutions,
  type FairyFoodSubstitution,
} from '../../../../domain/fairy/fairy-food-substitution';
import { simulateFairyActions } from '../../../../domain/fairy/fairy-simulation';
import type { FairySearchRequest } from '../../../../domain/fairy/fairy-planner';
import {
  FAIRY_MAGIC_BY_ELEMENT,
  createRefreshedFairyMagic,
  type FairyMagicEffect,
  type FairyElementPoints,
} from '../../../../domain/fairy/fairy-magic';
import { FairyPlannerService } from '../services/fairy-planner.service';
import { describeFairyIssue, foodName } from '../fairy-labels';

import {
  FAIRY_DRAFT_KEY,
  FAIRY_DRAFT_VERSION,
  canExtendFairyHistory,
  fairyFamiliesForFoods,
  getDraftUnlockedFoodFamilies,
  getFairyInventory,
  stableDraftValue,
  parseFairyDraft,
  parseFairyInventory,
  type FairyDraft,
  type FairyCompletion,
  FAIRY_CRYSTAL_IDS,
  getFairyFoodExclusions,
} from '../services/fairy-draft';

type FairyImport =
  | { kind: 'plan'; data: Extract<ReturnType<typeof parseFairyDraft>, { status: 'loaded' }> }
  | { kind: 'inventory'; data: NonNullable<ReturnType<typeof parseFairyInventory>> };

type PointDraft = Readonly<Record<Element, number | null>>;
function unknownPoints(): PointDraft {
  return { fire: null, water: null, lightning: null, light: null, darkness: null };
}
function manualState(): FairySimulationInput {
  return {
    level: null,
    baseElement: null,
    refreshCount: null,
    knownSkills: null,
    activeTraits: [],
    baseValues: {
      aspiring: null,
      dizzy: null,
      eager: null,
      friendly: null,
      relaxed: null,
      resolute: null,
      shrewd: null,
      smiley: null,
      sparkly: null,
      valiant: null,
    },
    magic: { effects: [null, null], progress: { kind: 'developing', points: null } },
  };
}
function blankState(): FairySimulationInput {
  const active = ['eager', 'friendly', 'resolute', 'sparkly', 'valiant'] as const;
  const state = manualState();
  return {
    ...state,
    level: 1,
    baseElement: 'fire',
    refreshCount: 0,
    knownSkills: [],
    magic: createRefreshedFairyMagic(),
    activeTraits: active.map((trait) => ({ trait, value: 5 })),
    baseValues: {
      ...state.baseValues,
      aspiring: 0,
      dizzy: 0,
      relaxed: 0,
      shrewd: 0,
      smiley: 0,
      eager: 5,
      friendly: 5,
      resolute: 5,
      sparkly: 5,
      valiant: 5,
    },
  };
}
const initialState = blankState();
const previousPlanKey = 'hwh.my-fairy.previous-plan';
const autoSavePreferenceKey = 'hwh.my-fairy.auto-save-after-step';

@Component({
  selector: 'hwh-fairy-page',
  imports: [
    FairyPlanStepComponent,
    FairyResourcesStepComponent,
    FairyGoalsStepComponent,
    FairyStateStepComponent,
    NumberInputComponent,
    FormsModule,
    FairySaveDialogComponent,
  ],
  providers: [FairyPlannerService],
  host: {
    '(window:pagehide)': 'flushAutoSave()',
    '(document:visibilitychange)': 'onVisibilityChange()',
    '(window:beforeunload)': 'confirmBeforeUnload($event)',
  },
  templateUrl: './fairy-page.component.html',
  styleUrls: ['../fairy-controls.scss', './fairy-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FairyPageComponent implements OnInit {
  readonly notation = inject(TileNotationService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  readonly step = signal<'fairy' | 'goals' | 'resources' | 'plan'>('fairy');
  readonly editing = computed(() => this.step() !== 'plan');
  readonly wizardSteps = [
    { id: 'fairy', label: 'Fairy', hint: 'Current state' },
    { id: 'goals', label: 'Training goals', hint: 'Target skills, magic and level' },
    { id: 'resources', label: 'Resources & Settings', hint: 'Food, inventory and limits' },
    { id: 'plan', label: 'Training Plan', hint: 'Steps, food and sources' },
  ] as const;
  readonly traitOrder = signal<readonly FairyTrait[]>(FAIRY_TRAITS);
  readonly equippedSkills = signal<readonly FairySkillId[]>([]);
  readonly equippedSelection = computed(() =>
    this.skills.filter((skill) => this.equippedSkills().includes(skill.id)),
  );
  goToStep(step: 'fairy' | 'goals' | 'resources' | 'plan', scroll = false): void {
    this.step.set(step);
    if (!scroll) return;
    afterNextRender(
      () => {
        const heading = this.element.nativeElement.querySelector<HTMLElement>(`#step-${step} h2`);
        heading?.focus({ preventScroll: true });
        heading?.scrollIntoView?.({ block: 'start' });
      },
      { injector: this.injector },
    );
  }
  setTraitOrder(order: readonly FairyTrait[]): void {
    const stale = this.stale();
    this.traitOrder.set([...order, ...FAIRY_TRAITS.filter((trait) => !order.includes(trait))]);
    this.revision.update((value) => value + 1);
    if (!stale) this.calculatedRevision.set(this.revision());
    this.storageMessage.set(null);
  }
  requiredForEquipment(id: FairySkillId): boolean {
    return this.build() && this.equippedSkills().includes(id);
  }
  toggleEquipped(id: FairySkillId, checked: boolean): void {
    this.equippedSkills.update((skills) =>
      checked ? [...new Set([...skills, id])] : skills.filter((skill) => skill !== id),
    );
    this.changed();
  }
  readonly traitEntry = signal<'school' | 'manual'>('school');
  readonly schoolContext = signal(0);
  readonly planContext = signal('');
  readonly savedRevision = signal<number | null>(null);
  readonly skillQuery = signal('');
  readonly visibleSkills = computed(() =>
    this.skills.filter((skill) =>
      `${skill.name} ${skill.description}`
        .toLowerCase()
        .includes(this.skillQuery().trim().toLowerCase()),
    ),
  );
  readonly selectedSkills = computed(() =>
    this.skills.filter(
      (skill) => this.targetSkills().includes(skill.id) || this.requiredForEquipment(skill.id),
    ),
  );
  readonly fairyName = computed(
    () =>
      this.preset()?.name ?? (this.selectedPreset() === 'blank' ? 'Blank fairy' : 'Existing fairy'),
  );
  readonly goalSummary = computed(() => {
    const learningOnly = this.selectedSkills().filter(
      (skill) => !this.requiredForEquipment(skill.id),
    );
    return (
      [
        this.allSkills()
          ? 'Learn all 39 skills'
          : learningOnly.length
            ? `Learn ${learningOnly.map((skill) => skill.name).join(', ')}`
            : '',
        this.build() && this.equippedSkills().length
          ? `Equip ${this.equippedSelection()
              .map((skill) => skill.name)
              .join(', ')}`
          : '',
        this.targetMagic() ? `Magic: ${this.firstMagic()} / ${this.secondMagic()}` : '',
        this.targetLevel() !== null ? `Reach level ${this.targetLevel()}` : '',
      ]
        .filter(Boolean)
        .join(' - ') || 'Choose a training goal'
    );
  });
  ngOnInit(): void {
    try {
      const preference = window.localStorage.getItem(autoSavePreferenceKey);
      if (preference === 'yes' || preference === 'no') {
        this.autoSaveEnabled.set(preference === 'yes');
      }
    } catch {
      // A choice can still be made for the current session.
    }
    this.restoreDraft(true);
    this.entryDraft.set(this.draftSnapshot());
  }
  ngAfterViewInit(): void {
    if (this.recovery()) this.recoveryDialog()?.nativeElement.showModal?.();
    else this.promptForAutoSave();
  }

  private promptForAutoSave(): void {
    if (this.autoSaveEnabled() === null) this.autoSaveDialog()?.nativeElement.showModal?.();
  }
  constructor() {
    effect((onCleanup) => {
      if (!this.autoSaveEnabled() || !this.hasUnsavedChanges()) return;
      // Track each edit even while the draft remains dirty.
      this.draftSnapshot();
      const timer = setTimeout(() => this.flushAutoSave(), 500);
      onCleanup(() => clearTimeout(timer));
    });
    const viewport = inject(ViewportScroller);
    afterNextRender(() => viewport.scrollToPosition([0, 0], { behavior: 'instant' }));
    effect(() => {
      const revision = this.correctionSaveRevision();
      if (revision === null || this.planner.running()) return;
      this.correctionSaveRevision.set(null);
      if (revision === this.revision() && this.planner.result()?.status === 'found') {
        this.autoSaveTrainingProgress();
      }
    });
    effect(() => {
      if (this.error() || this.planner.error()) {
        afterNextRender(
          () => {
            const alert = this.element.nativeElement.querySelector<HTMLElement>('[role="alert"]');
            alert?.focus({ preventScroll: true });
            alert?.scrollIntoView?.({ block: 'start' });
          },
          { injector: this.injector },
        );
      }
    });
  }
  readonly planner = inject(FairyPlannerService);
  readonly presets = fairyPresets;
  readonly suggestedBuilds = fairyBuilds;
  readonly skills = fairySkills;
  readonly elements = ELEMENTS;
  readonly traits = FAIRY_TRAITS;
  readonly magicEffects = Object.values(FAIRY_MAGIC_BY_ELEMENT);
  readonly foodName = foodName;
  readonly selectedPreset = signal<string>('blank');
  readonly state = signal<FairySimulationInput>(structuredClone(initialState));
  readonly points = signal<PointDraft>(
    initialState.magic.progress.kind === 'developing'
      ? (initialState.magic.progress.points ?? unknownPoints())
      : unknownPoints(),
  );
  readonly targetSkills = signal<readonly FairySkillId[]>([]);
  readonly allSkills = signal(false);
  readonly build = signal(false);
  readonly targetLevel = signal<number | null>(null);
  readonly targetMagic = signal(false);
  readonly firstMagic = signal<FairyMagicEffect>('bombos');
  readonly secondMagic = signal<FairyMagicEffect>('bombos');
  readonly foodQuery = signal('');
  readonly allowedFoods = signal<readonly FairyFoodId[]>([]);
  readonly unlockedFoodFamilies = signal<readonly string[]>([]);
  readonly allowCrystals = signal(false);
  readonly inventoryMode = signal(false);
  readonly allowFarming = signal(true);
  readonly quantities = signal<Readonly<Partial<Record<FairyFoodId, number | null>>>>({});
  readonly planningMode = signal<'automatic' | 'custom'>('automatic');
  readonly personalRefreshes = signal<number | null>(null);
  readonly excludedFoods = signal<readonly FairyFoodId[]>([]);
  readonly excludedFarmingCrystals = signal<readonly FairyFoodId[]>(FAIRY_CRYSTAL_IDS);
  readonly effectiveFoodExclusions = computed(() =>
    getFairyFoodExclusions(
      this.excludedFoods(),
      this.inventoryMode(),
      this.allowFarming() && this.allowCrystals() ? this.excludedFarmingCrystals() : [],
    ),
  );
  readonly foodExclusions = computed(() => {
    const ids = fairyFoods
      .filter(({ kind }) => kind === 'food' || this.allowCrystals())
      .map(({ id }) => id);
    const excluded = new Set(this.effectiveFoodExclusions());
    return { ids, count: ids.filter((id) => excluded.has(id)).length };
  });
  setManualPlanning(enabled: boolean): void {
    this.planningMode.set(enabled ? 'custom' : 'automatic');
    this.changed();
  }
  toggleExcluded(id: FairyFoodId, included: boolean): void {
    this.toggleExcludedFoods([id], !included);
  }
  toggleExcludedFoods(ids: readonly FairyFoodId[], excluded: boolean): void {
    const farmingCrystals = this.inventoryMode()
      ? ids.filter((id) => FAIRY_CRYSTAL_IDS.includes(id))
      : [];
    this.excludedFoods.update((foods) => this.updateExclusions(
      foods, ids.filter((id) => !farmingCrystals.includes(id)), excluded,
    ));
    this.excludedFarmingCrystals.update((foods) =>
      this.updateExclusions(foods, farmingCrystals, excluded),
    );
    this.changed();
  }
  private updateExclusions(
    foods: readonly FairyFoodId[], ids: readonly FairyFoodId[], excluded: boolean,
  ): readonly FairyFoodId[] {
    if (!ids.length) return foods;
    const next = new Set(foods);
    for (const id of ids) {
      if (excluded) next.add(id);
      else next.delete(id);
    }
    return [...next];
  }
  readonly maxActions = signal<number | null>(100);
  readonly maxRefreshes = signal<number | null>(1);
  readonly maxExpansions = signal<number | null>(250);
  readonly error = signal<string | null>(null);
  readonly completed = signal(0);
  readonly restoredPlan = signal(false);
  readonly history = signal<readonly FairyReplayRequest[]>([]);
  private executionRequest: FairySearchRequest | null = null;
  readonly historySteps = computed(() =>
    this.history().flatMap((request) => {
      const replay = simulateFairyActions(request, { foods: fairyFoods, skills: fairySkills });
      return replay.status === 'simulated' ? replay.steps : [];
    }),
  );

  private readonly foodAlternativePreview = signal<{
    baseline: ReturnType<FairyPlannerService['result']>;
    completed: number;
    index: number;
    options: readonly FairyFoodSubstitution[];
  } | null>(null);
  private readonly destroyRef = inject(DestroyRef);
  private readonly missingFoodScan = signal<{
    baseline: ReturnType<FairyPlannerService['result']>;
    completed: number;
    foodId: FairyFoodId;
    options: readonly FairyFoodSubstitution[];
    busy: boolean;
  } | null>(null);
  readonly missingFoodAlternatives = computed(() => {
    const scan = this.missingFoodScan();
    return scan &&
      scan.baseline === this.planner.result() &&
      scan.completed === this.completed() &&
      !this.stale() &&
      !this.planner.running()
      ? scan
      : null;
  });

  readonly foodRatio = signal<Record<FairyFoodQuality, number | null>>({
    bronze: null,
    silver: null,
    gold: null,
  });
  setFoodRatio(quality: FairyFoodQuality, amount: number | null): void {
    this.foodRatio.update((ratio) => ({ ...ratio, [quality]: amount }));
    this.planner.foodRatioMessage.set(null);
  }
  readonly foodRatioTarget = computed<FairyFoodRatio | null>(() => {
    const { bronze, silver, gold } = this.foodRatio();
    const target = { bronze: bronze ?? 0, silver: silver ?? 0, gold: gold ?? 0 };
    const values = Object.values(target);
    return values.every((value) => Number.isSafeInteger(value) && value >= 0) &&
      values.some((value) => value > 0)
      ? target
      : null;
  });
  readonly canSearchFoodRatio = computed(() => {
    const plan = this.planner.result();
    return (
      plan?.status === 'found' &&
      !this.stale() &&
      plan.actions
        .slice(this.completed())
        .some(
          (action) =>
            action.type === 'feed' &&
            fairyFoods.some((food) => food.id === action.foodId && food.kind === 'food'),
        )
    );
  });

  generateFoodRatioPlan(): void {
    const target = this.foodRatioTarget();
    const baseline = this.planner.result();
    const request = this.executionRequest;
    if (!target || !request || baseline?.status !== 'found' || !this.canSearchFoodRatio()) return;
    this.planner.startFoodRatioSearch(
      request,
      { target, baseline, completed: this.completed() },
      this.effectiveFoodExclusions(),
    );
  }

  readonly planSummaries = computed(() => {
    const plans = this.planner.planChoices();
    if (plans.length < 2) return [];
    const alternative = this.planner.foodRatioAlternative();
    const completed = alternative ? this.completed() : 0;
    return plans.map((plan) => {
      const needs = completed
        ? getFairyFoodRequirements(plan.actions, completed, null)
        : plan.replay.foodNeeded;
      const totals = { bronze: 0, silver: 0, gold: 0, crystals: 0 };
      for (const { foodId, quantity } of needs) {
        const food = fairyFoods.find(({ id }) => id === foodId);
        if (food) totals[food.kind === 'gratitude-crystal' ? 'crystals' : food.quality] += quantity;
      }
      const ratioSearch = alternative?.plan === plan ? alternative.search : null;
      return {
        plan,
        totals,
        foodPieces: totals.bronze + totals.silver + totals.gold + totals.crystals,
        ratio: ratioSearch?.target,
        extraPieces: ratioSearch
          ? plan.replay.cost.foodPieces - ratioSearch.baseline.replay.cost.foodPieces
          : 0,
      };
    });
  });

  setEnteredStock(id: FairyFoodId, quantity: number | null): void {
    if (
      this.inventoryMode() ||
      (quantity !== null && (!Number.isSafeInteger(quantity) || quantity < 0))
    )
      return;
    this.quantities.update((stock) => ({ ...stock, [id]: quantity }));
  }

  readonly foodAlternatives = computed(() => {
    const preview = this.foodAlternativePreview();
    return preview &&
      preview.baseline === this.planner.result() &&
      preview.completed === this.completed() &&
      !this.stale() &&
      !this.planner.running()
      ? preview
      : null;
  });

  async checkMissingFoodAlternatives(foodId: FairyFoodId): Promise<void> {
    const baseline = this.planner.result();
    const request = this.executionRequest;
    if (!request || baseline?.status !== 'found' || this.stale() || this.planner.running()) return;
    const completed = this.completed();
    const scan = { baseline, completed, foodId, options: [], busy: true };
    this.foodAlternativePreview.set(null);
    this.missingFoodScan.set(scan);
    const search = scanFairyFoodSubstitutions(request, baseline, completed, foodId, {
      foods: fairyFoods,
      skills: fairySkills,
    });
    try {
      let next = search.next();
      let checked = 0;
      while (!next.done) {
        if (++checked % 4 === 0) {
          await new Promise<void>((resolve) => setTimeout(resolve, 0));
          if (this.destroyRef.destroyed || this.missingFoodAlternatives() !== scan) return;
        }
        next = search.next();
      }
      if (this.missingFoodAlternatives() === scan)
        this.missingFoodScan.set({ ...scan, options: next.value, busy: false });
    } finally {
      if (this.missingFoodScan() === scan) this.missingFoodScan.set(null);
    }
  }

  checkFoodAlternatives(index: number): void {
    const baseline = this.planner.result();
    const request = this.executionRequest;
    if (!request || baseline?.status !== 'found' || this.stale() || this.planner.running()) return;
    const completed = this.completed();
    this.missingFoodScan.set(null);
    this.foodAlternativePreview.set({
      baseline,
      completed,
      index,
      options: findFairyFoodSubstitutions(request, baseline, completed, index, {
        foods: fairyFoods,
        skills: fairySkills,
      }),
    });
  }

  applyFoodAlternative(option: FairyFoodSubstitution): void {
    const scan = this.missingFoodAlternatives();
    const fromMissingFood = scan?.options.includes(option) ?? false;
    if (!this.foodAlternatives()?.options.includes(option) && !fromMissingFood) return;
    this.foodAlternativePreview.set(null);
    this.missingFoodScan.set(null);
    this.planner.restore(option.plan);

    if (scan && fromMissingFood) {
      const inStock = this.quantities()[scan.foodId];
      const remainingGold = option.plan.actions
        .slice(this.completed())
        .filter((action) => action.type === 'feed' && action.foodId === scan.foodId).length;
      if (inStock != null && remainingGold > inStock)
        void this.checkMissingFoodAlternatives(scan.foodId);
    }
  }

  completeStep(index: number): void {
    if (index !== this.completed()) return;
    this.completeThrough(index + 1);
  }
  completeSection(end: number): void {
    const result = this.planner.result();
    if (result?.status !== 'found') return;
    const section = groupFairyPlanSteps(result.replay.steps).find(
      (section) => section.start <= this.completed() && this.completed() < section.end,
    );
    if (section?.end !== end) return;
    this.completeThrough(end);
  }
  private readonly completions = signal<readonly FairyCompletion[]>([]);
  readonly lastCompletionStart = computed(() => this.completions().at(-1)?.start ?? null);
  readonly historyUndoStarts = computed(() => {
    if (this.planner.result()?.status !== 'found') return new Map<number, number>();
    const offset = this.historySteps().length - this.completed();
    return new Map(this.completions().map(({ start }) => [offset + start, start]));
  });

  undoCompletion(start: number): void {
    const result = this.planner.result();
    const completed = this.completed();
    if (result?.status !== 'found' || this.stale() || this.planner.running()) return;
    const completions = this.completions();
    const checkpointIndex = completions.findIndex((completion) => completion.start === start);
    const before = result.replay.steps[start]?.before;
    if (checkpointIndex < 0 || !before || start >= completed) return;

    this.quantities.update((quantities) => {
      const stock = { ...quantities };
      for (const { debits } of completions.slice(checkpointIndex)) {
        for (const { foodId, quantity } of debits) {
          const available = stock[foodId];
          if (available != null) stock[foodId] = available + quantity;
        }
      }
      return stock;
    });
    this.completions.set(completions.slice(0, checkpointIndex));
    this.history.update((history) => {
      const segments = [...history];
      let remaining = completed - start;
      while (remaining > 0 && segments.length) {
        const last = segments.pop()!;
        if (remaining < last.actions.length) {
          segments.push({ ...last, actions: last.actions.slice(0, -remaining) });
          break;
        }
        remaining -= last.actions.length;
      }
      return segments;
    });
    this.setTrainingProgress(before, start);
    this.autoSaveTrainingProgress();
  }

  private completeThrough(end: number): void {
    const index = this.completed();
    const result = this.planner.result();
    const request = this.executionRequest;
    if (
      !request ||
      result?.status !== 'found' ||
      this.stale() ||
      this.planner.running() ||
      end <= index ||
      end > result.actions.length
    )
      return;

    // Re-run the completed prefix against the original stock; never deduct twice.
    const replay = simulateFairyActions(
      { ...request, actions: result.actions.slice(0, end) },
      { foods: fairyFoods, skills: fairySkills },
    );
    const previous = index === 0
      ? null
      : simulateFairyActions(
          { ...request, actions: result.actions.slice(0, index) },
          { foods: fairyFoods, skills: fairySkills },
        );
    if (replay.status !== 'simulated' || (previous !== null && previous.status !== 'simulated')) {
      this.error.set('This step could not be validated. Correct the inputs and calculate again.');
      return;
    }
    const actions = result.actions.slice(index, end);
    const segment: FairyReplayRequest = {
      initialState: previous?.finalState ?? request.initialState,
      actions,
      resources: request.resources.mode === 'inventory' && previous
        ? { ...request.resources, inventory: previous.remainingInventory ?? [] }
        : request.resources,
    };
    this.planner.acceptResult();
    this.appendTrainingHistory(segment);
    const beforeStock = this.quantities();
    const remaining = replay.remainingInventory;
    if (remaining) {
      this.quantities.update((quantities) => ({
        ...quantities,
        ...Object.fromEntries(remaining.map((food) => [food.foodId, food.quantity])),
      }));
    } else {
      this.quantities.update((quantities) => {
        const stock = { ...quantities };
        for (const action of actions) {
          if (action.type !== 'feed') continue;
          const available = stock[action.foodId];
          if (available != null) stock[action.foodId] = Math.max(0, available - 1);
        }
        return stock;
      });
    }
    const debits = new Map<FairyFoodId, number>();
    const afterStock = this.quantities();
    for (const action of actions) {
      if (action.type !== 'feed') continue;
      const before = beforeStock[action.foodId];
      const after = afterStock[action.foodId];
      if (before != null && after != null && before > after) {
        debits.set(action.foodId, before - after);
      }
    }
    this.completions.update((items) => [
      ...items,
      { start: index, debits: [...debits].map(([foodId, quantity]) => ({ foodId, quantity })) },
    ]);
    this.setTrainingProgress(replay.finalState, end);
    this.autoSaveTrainingProgress();
  }

  private appendTrainingHistory(segment: FairyReplayRequest): void {
    this.history.update((history) => {
      const last = history.at(-1);
      if (last) {
        const prior = simulateFairyActions(last, { foods: fairyFoods, skills: fairySkills });
        if (prior.status === 'simulated' && canExtendFairyHistory(last, prior, segment)) {
          return [...history.slice(0, -1), { ...last, actions: [...last.actions, ...segment.actions] }];
        }
      }
      return [...history, segment];
    });
  }

  readonly correctionFoods = fairyFoods;
  readonly correctionFood = signal<FairyFoodId | null>(null);
  readonly correctionQuantity = signal<number | null>(1);
  readonly correctionIssue = describeFairyIssue;
  private readonly correctionSaveRevision = signal<number | null>(null);
  readonly correctionPreview = computed(() => {
    const foodId = this.correctionFood();
    const quantity = this.correctionQuantity();
    const request = this.executionRequest;
    if (
      !request ||
      this.stale() ||
      this.planner.running() ||
      this.planner.result()?.status !== 'found' ||
      !foodId ||
      quantity === null ||
      !Number.isSafeInteger(quantity) ||
      quantity < 1 ||
      quantity > 99
    ) {
      return null;
    }

    const segment: FairyReplayRequest = {
      initialState: this.state(),
      actions: Array.from({ length: quantity }, () => ({ type: 'feed', foodId })),
      resources: { mode: 'unlimited', allowedFoods: [foodId], allowGratitudeCrystals: true },
    };
    const replay = simulateFairyActions(segment, { foods: fairyFoods, skills: fairySkills });
    return { segment, replay, foodId, quantity };
  });

  openFeedingCorrection(dialog: HTMLDialogElement): void {
    this.correctionFood.set(null);
    this.correctionQuantity.set(1);
    dialog.showModal();
  }

  confirmFeedingCorrection(dialog: HTMLDialogElement): void {
    const preview = this.correctionPreview();
    if (!dialog.open || !preview || preview.replay.status !== 'simulated') return;
    const { foodId, quantity, segment, replay } = preview;
    const stock = this.quantities()[foodId];
    if (stock != null) {
      this.quantities.update((quantities) => ({
        ...quantities,
        [foodId]: Math.max(0, stock - quantity),
      }));
    }
    this.appendTrainingHistory(segment);
    this.planner.restore(null);
    this.executionRequest = null;
    this.completions.set([]);
    this.setTrainingProgress(replay.finalState, 0);
    dialog.close();
    this.autoSaveTrainingProgress();
    this.correctionSaveRevision.set(this.revision());
    this.calculate();
  }

  private setTrainingProgress(state: FairySimulationInput, end: number): void {
    this.state.set(structuredClone(state));
    this.schoolContext.update((value) => value + 1);
    this.points.set(
      state.magic.progress.kind === 'developing'
        ? (state.magic.progress.points ?? unknownPoints())
        : unknownPoints(),
    );
    this.completed.set(end);
    this.revision.update((value) => value + 1);
    this.calculatedRevision.set(this.revision());
    this.storageMessage.set(null);
    this.error.set(null);
  }
  readonly revision = signal(0);
  private readonly calculatedRevision = signal<number | null>(null);
  readonly stale = computed(
    () => this.planner.result() !== null && this.calculatedRevision() !== this.revision(),
  );
  readonly visibleFoods = computed(() => {
    const query = this.foodQuery().trim().toLowerCase();
    return fairyFoods.filter((food) =>
      `${food.name.replace(/^(Tasty|Delicious) /, '')} ${food.personalityElement}`.toLowerCase().includes(query),
    );
  });
  readonly foodFamilies = computed(() => {
    const excluded = new Set(this.effectiveFoodExclusions());
    const families = new Map<string, (typeof fairyFoods)[number][]>();
    const visibleFamilies = new Set(
      this.visibleFoods().map((food) => fairyFoodFamily(food.id)),
    );
    for (const food of fairyFoods) {
      if (food.kind === 'gratitude-crystal' && !this.allowCrystals()) continue;
      const family = fairyFoodFamily(food.id);
      if (visibleFamilies.has(family))
        families.set(family, [...(families.get(family) ?? []), food]);
    }
    return [...families]
      .map(([id, foods]) => ({
        id,
        crystal: foods[0].kind === 'gratitude-crystal',
        excludedCount: foods.filter(({ id }) => excluded.has(id)).length,
        foodIds: foods.map(({ id }) => id),
        unlocked: this.unlockedFoodFamilies().includes(id),
        name:
          foods.find((food) => food.quality === 'bronze')?.name ??
          foods[0].name.replace(/^(Tasty|Delicious) /, ''),
        foods: [...foods].sort(
          (a, b) =>
            ['bronze', 'silver', 'gold'].indexOf(a.quality) -
            ['bronze', 'silver', 'gold'].indexOf(b.quality),
        ),
        stocked: foods.some(
          (food) =>
            (food.kind === 'food'
              ? this.unlockedFoodFamilies().includes(id)
              : this.allowedFoods().includes(food.id)) && (this.quantity(food.id) ?? 0) > 0,
        ),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  });
  setInventoryQuantity(id: FairyFoodId, value: number | null): void {
    const families = fairyFamiliesForFoods([id]);
    if (value !== null && value > 0 && families.length)
      this.unlockedFoodFamilies.update((current) => [...new Set([...current, ...families])]);
    this.allowedFoods.update((foods) =>
      value === null || value > 0
        ? [...new Set([...foods, id])]
        : foods.filter((food) => food !== id),
    );
    this.setQuantity(id, value);
  }
  applyScreenshotStock(stock: readonly ScreenshotStock[]): void {
    if (!this.inventoryMode() || this.planner.running()) return;
    const quantities = { ...this.quantities() };
    const families = new Set(this.unlockedFoodFamilies());
    const allowed = new Set(this.allowedFoods());
    let changed = false;
    for (const { foodId, quantity } of stock) {
      const crystal = foodId.startsWith('gratitude-crystal-');
      if (crystal && !this.allowCrystals()) continue;
      const family = fairyFoodFamily(foodId);
      if ((quantities[foodId] === undefined ? 0 : quantities[foodId]) !== quantity) {
        quantities[foodId] = quantity;
        changed = true;
      }
      if (!crystal && !families.has(family)) {
        families.add(family);
        changed = true;
      }
      if (quantity > 0 && !allowed.has(foodId)) {
        allowed.add(foodId);
        changed = true;
      }
      if (!quantity && allowed.delete(foodId)) changed = true;
    }
    if (!changed) return;
    this.quantities.set(quantities);
    this.unlockedFoodFamilies.set([...families].sort());
    this.allowedFoods.set([...allowed]);
    this.changed();
  }

  toggleFoodFamily(id: string, unlocked: boolean): void {
    this.unlockedFoodFamilies.update((families) =>
      unlocked ? [...new Set([...families, id])].sort() : families.filter((family) => family !== id),
    );
    this.changed();
  }
  readonly preset = computed(() =>
    this.presets.find((preset) => preset.id === this.selectedPreset()),
  );

  readonly storageMessage = signal<string | null>(null);
  readonly autoSaveEnabled = signal<boolean | null>(null);
  readonly autoSaveFailure = signal<string | null>(null);
  // Only auto-save over the exact draft we loaded or saved. Null means no draft existed.
  private lastDraftRaw: string | null | undefined;
  private readonly autoSaveDialog = viewChild<ElementRef<HTMLDialogElement>>('autoSaveDialog');

  setAutoSaveEnabled(enabled: boolean): void {
    this.autoSaveEnabled.set(enabled);
    if (!enabled) this.autoSaveFailure.set(null);
    try {
      window.localStorage.setItem(autoSavePreferenceKey, enabled ? 'yes' : 'no');
    } catch {
      this.storageMessage.set('The auto-save setting is only available for this session.');
    }
  }

  onVisibilityChange(): void {
    if (document.visibilityState === 'hidden') this.flushAutoSave();
  }

  flushAutoSave(): void {
    if (this.autoSaveEnabled() && this.hasUnsavedChanges()) this.autoSaveTrainingProgress();
  }

  private autoSaveTrainingProgress(): void {
    if (this.autoSaveEnabled() && !this.saveDraft(true)) {
      this.autoSaveFailure.set(this.storageMessage());
    }
  }

  chooseAutoSaveEnabled(enabled: boolean): void {
    this.setAutoSaveEnabled(enabled);
    this.autoSaveDialog()?.nativeElement.close();
    this.flushAutoSave();
  }

  private currentDraft(): FairyDraft {
    const result = this.planner.result();
    const plan =
      result?.status === 'found' && !this.stale() && !this.planner.running()
        ? {
            actions: result.actions.slice(this.completed()),
            completed: this.completed(),
            completions: this.completions(),
          }
        : null;
    return {
      version: FAIRY_DRAFT_VERSION,
      planningMode: this.planningMode(),
      personalRefreshes: this.personalRefreshes(),
      excludedFoods: this.excludedFoods(),
      excludedFarmingCrystals: this.excludedFarmingCrystals(),
      plan,
      history: this.history(),
      selectedPreset: this.selectedPreset(),
      traitOrder: this.traitOrder(),
      equippedSkills: this.equippedSkills(),
      state: this.state(),
      points: this.points(),
      targetSkills: this.targetSkills(),
      allSkills: this.allSkills(),
      build: this.build(),
      targetLevel: this.targetLevel(),
      targetMagic: this.targetMagic(),
      firstMagic: this.firstMagic(),
      secondMagic: this.secondMagic(),
      allowedFoods: this.allowedFoods(),
      unlockedFoodFamilies: this.unlockedFoodFamilies(),
      allowCrystals: this.allowCrystals(),
      inventoryMode: this.inventoryMode(),
      allowFarming: this.allowFarming(),
      quantities: this.quantities(),
      maxActions: this.maxActions(),
      maxRefreshes: this.maxRefreshes(),
      maxExpansions: this.maxExpansions(),
    };
  }
  readonly savedDraft = signal<FairyDraft | null>(null);
  private readonly entryDraft = signal<string | null>(null);
  private readonly draftSnapshot = computed(() =>
    stableDraftValue(this.draftSections(this.currentDraft())),
  );
  readonly hasUnsavedChanges = computed(() => {
    const saved = this.savedDraft();
    const baseline = saved ? stableDraftValue(this.draftSections(saved)) : this.entryDraft();
    return baseline !== null && this.draftSnapshot() !== baseline;
  });
  confirmLeave(): boolean {
    this.flushAutoSave();
    return (
      !this.hasUnsavedChanges() ||
      window.confirm('You have unsaved My Fairy changes. Leave this page and lose those changes?')
    );
  }
  confirmBeforeUnload(event: BeforeUnloadEvent): void {
    this.flushAutoSave();
    if (!this.hasUnsavedChanges()) return;
    event.preventDefault();
    event.returnValue = '';
  }
  readonly saveChanges = computed(() => {
    const current = this.draftSections(this.currentDraft());
    const saved = this.savedDraft();
    const previous = saved ? this.draftSections(saved) : null;
    return current.map((section, index) => ({
      label: ['Fairy', 'Goals', 'Plan'][index],
      status: previous
        ? stableDraftValue(section) === stableDraftValue(previous[index])
          ? 'Unchanged'
          : 'Changed'
        : 'Not saved',
    }));
  });
  private draftSections(draft: FairyDraft): readonly unknown[] {
    const {
      version,
      selectedPreset,
      state,
      points,
      traitOrder,
      targetSkills,
      allSkills,
      build,
      equippedSkills,
      targetLevel,
      targetMagic,
      firstMagic,
      secondMagic,
      ...plan
    } = draft;
    return [
      { selectedPreset, state, points, traitOrder },
      {
        targetSkills,
        allSkills,
        build,
        equippedSkills,
        targetLevel,
        targetMagic,
        firstMagic,
        secondMagic,
      },
      {
        ...plan,
        excludedFarmingCrystals: draft.excludedFarmingCrystals ?? FAIRY_CRYSTAL_IDS,
        unlockedFoodFamilies: getDraftUnlockedFoodFamilies(draft),
        allowFarming: draft.allowFarming ?? !draft.inventoryMode,
      },
    ];
  }
  private readonly recoveryDialog = viewChild<ElementRef<HTMLDialogElement>>('recoveryDialog');
  readonly recovery = signal<{ original: Blob; message: string; onEntry: boolean } | null>(null);
  readonly damagedOriginal = signal<string | null>(null);
  readonly downloadFailed = signal(false);

  private offerRecovery(original: Blob | string, message: string, onEntry = false): void {
    this.downloadFailed.set(false);
    this.recovery.set({
      original: typeof original === 'string' ? new Blob([original], { type: 'application/json' }) : original,
      message,
      onEntry,
    });
    const dialog = this.recoveryDialog()?.nativeElement;
    if (!onEntry && dialog && !dialog.open) dialog.showModal();
  }

  closeRecovery(): void {
    const onEntry = this.recovery()?.onEntry;
    this.recovery.set(null);
    if (onEntry) this.promptForAutoSave();
  }

  reviewDamagedDraft(): void {
    const raw = this.damagedOriginal();
    if (raw !== null) this.offerRecovery(raw, 'This browser save could not be fully validated.');
  }

  downloadOriginal(): void {
    const file = this.recovery()?.original;
    if (file) this.downloadFailed.set(!this.downloadFile(file, 'my-fairy-recovery.json'));
  }

  readonly hasPreviousPlan = signal(false);

  restorePreviousPlan(): boolean {
    try {
      const raw = window.localStorage.getItem(previousPlanKey);
      const previous = raw && parseFairyDraft(raw);
      if (previous && previous.status === 'loaded' && previous.restored) {
        if (!window.confirm('Replace current inputs and history with the previous plan and its original values?')) return false;
        this.applyDraft(previous);
        this.flushAutoSave();
        return true;
      }
      this.storageMessage.set('The previous plan could not be restored.');
      if (raw !== null) this.offerRecovery(raw, 'The previous plan could not be restored. Your current inputs are unchanged.');
    } catch {
      this.storageMessage.set('Browser storage is unavailable.');
    }
    return false;
  }

  openSaveDialog(dialog: Pick<HTMLDialogElement, 'showModal'>): void {
    this.storageMessage.set(null);
    this.savedDraft.set(null);
    try {
      this.hasPreviousPlan.set(window.localStorage.getItem(previousPlanKey) !== null);
      const raw = window.localStorage.getItem(FAIRY_DRAFT_KEY);
      const loaded = raw === null ? { status: 'missing' as const } : parseFairyDraft(raw);
      if (loaded.status === 'loaded') this.savedDraft.set(loaded.draft);
      if (loaded.status === 'invalid' || (loaded.status === 'loaded' && loaded.discardedPlan)) {
        this.storageMessage.set('The saved draft has errors. Download the original before saving over it.');
        this.damagedOriginal.set(raw);
      } else {
        this.damagedOriginal.set(null);
      }
    } catch {
      this.storageMessage.set('Browser storage is unavailable.');
    }
    dialog.showModal();
  }
  saveDraft(automatic = false): boolean {
    const draft = this.currentDraft();
    const plan = draft.plan;
    try {
      const storage = window.localStorage;
      if (automatic && storage.getItem(FAIRY_DRAFT_KEY) !== this.lastDraftRaw) {
        this.storageMessage.set(
          'Auto-save paused. The saved draft changed or could not be loaded. Review it in Save My Fairy before saving manually.',
        );
        return false;
      }
      const raw = JSON.stringify(draft);
      // Keep the entire matching state, never replay old actions against edited inputs.
      if (!plan && this.savedDraft()?.plan && this.lastDraftRaw &&
          storage.getItem(FAIRY_DRAFT_KEY) === this.lastDraftRaw) {
        storage.setItem(previousPlanKey, this.lastDraftRaw);
        this.hasPreviousPlan.set(true);
      }
      storage.setItem(FAIRY_DRAFT_KEY, raw);
      this.lastDraftRaw = raw;
      this.damagedOriginal.set(null);
      this.autoSaveFailure.set(null);
      this.savedDraft.set(structuredClone(draft));
      this.savedRevision.set(this.revision());
      this.storageMessage.set(
        plan
          ? 'Inputs, history and remaining plan saved on this browser.'
          : 'Inputs and history saved on this browser. No current plan was saved.',
      );
      return true;
    } catch {
      this.storageMessage.set(
        'Saving failed. Browser storage may be blocked or full. Your current inputs are still available.',
      );
      return false;
    }
  }
  restoreDraft(automatic = false): boolean {
    let loaded;
    try {
      const raw = window.localStorage.getItem(FAIRY_DRAFT_KEY);
      loaded = raw === null ? { status: 'missing' as const } : parseFairyDraft(raw);
      if (raw !== null && (loaded.status === 'invalid' || (loaded.status === 'loaded' && loaded.discardedPlan))) {
        this.lastDraftRaw = undefined;
        this.damagedOriginal.set(raw);
        this.offerRecovery(raw, loaded.status === 'invalid'
          ? 'The browser save is damaged or uses an unsupported format. No data was loaded.'
          : 'Your inputs and training history were restored, but the remaining plan failed validation.',
          automatic);
      } else if (loaded.status === 'loaded' || (automatic && raw === null)) {
        this.lastDraftRaw = raw;
        this.damagedOriginal.set(null);
      }
    } catch {
      this.storageMessage.set('Browser storage is unavailable.');
      return false;
    }
    if (loaded.status !== 'loaded') {
      if (automatic && loaded.status === 'missing') return false;
      this.storageMessage.set(
        loaded.status === 'missing'
          ? 'No saved inputs on this browser.'
          : 'Saved inputs are damaged or use an unsupported version. They have not been loaded or overwritten.',
      );
      return false;
    }
    this.savedDraft.set(structuredClone(loaded.draft));
    this.applyDraft(loaded);
    this.savedRevision.set(this.revision());
    this.storageMessage.set(
      loaded.restored
        ? 'Saved inputs and remaining plan restored and simulated again. Search optimality has not been rechecked.'
        : loaded.discardedPlan
          ? 'Saved inputs and history restored. The saved plan failed validation; calculate a new plan.'
          : 'Saved inputs restored. Calculate a new plan for these inputs.',
    );
    return true;
  }

  private applyDraft(loaded: Extract<ReturnType<typeof parseFairyDraft>, { status: 'loaded' }>): void {
    const draft = loaded.draft;
    this.planningMode.set(draft.planningMode);
    this.personalRefreshes.set(draft.personalRefreshes);
    this.excludedFoods.set(draft.excludedFoods);
    this.excludedFarmingCrystals.set(draft.excludedFarmingCrystals ?? FAIRY_CRYSTAL_IDS);
    this.history.set(draft.history);
    this.selectedPreset.set(draft.selectedPreset);
    this.traitOrder.set(draft.traitOrder);
    this.equippedSkills.set(draft.equippedSkills);
    this.state.set(draft.state);
    this.schoolContext.update((value) => value + 1);
    this.points.set(draft.points);
    this.targetSkills.set(draft.targetSkills);
    this.allSkills.set(draft.allSkills);
    this.build.set(draft.build);
    this.targetLevel.set(draft.targetLevel);
    this.targetMagic.set(draft.targetMagic);
    this.firstMagic.set(draft.firstMagic);
    this.secondMagic.set(draft.secondMagic);
    this.allowedFoods.set(draft.allowedFoods);
    this.unlockedFoodFamilies.set(getDraftUnlockedFoodFamilies(draft));
    this.allowCrystals.set(draft.allowCrystals);
    this.inventoryMode.set(draft.inventoryMode);
    this.allowFarming.set(draft.allowFarming ?? !draft.inventoryMode);
    this.quantities.set(draft.quantities);
    this.maxActions.set(draft.maxActions);
    this.maxRefreshes.set(draft.maxRefreshes);
    this.maxExpansions.set(draft.maxExpansions);
    this.changed();
    this.completed.set(loaded.restored?.completed ?? 0);
    this.completions.set(draft.plan?.completions ?? []);
    this.executionRequest = loaded.restored?.request ?? null;
    this.restoredPlan.set(loaded.restored !== null);
    this.planner.restore(loaded.restored?.result ?? null);
    if (loaded.restored) this.calculatedRevision.set(this.revision());
    this.planContext.set(`${this.fairyName()} - ${this.goalSummary()}`);
    this.goToStep(loaded.restored ? 'plan' : 'fairy');
    this.autoSaveFailure.set(null);
  }

  readonly pendingImport = signal<FairyImport | null>(null);
  private importSequence = 0;

  resetImport(): void {
    this.importSequence++;
    this.pendingImport.set(null);
  }

  async prepareImport(kind: FairyImport['kind'], input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.resetImport();
    this.storageMessage.set(null);
    const sequence = this.importSequence;
    let pending: FairyImport | null = null;
    try {
      const raw = await file.text();
      if (kind === 'plan') {
        const data = parseFairyDraft(raw);
        if (data.status === 'loaded' && !data.discardedPlan) pending = { kind, data };
      } else {
        const data = parseFairyInventory(raw);
        if (data) pending = { kind, data };
      }
    } catch {
      // Reading and validation failures use the same message.
    }
    if (this.destroyRef.destroyed || sequence !== this.importSequence) return;
    this.pendingImport.set(pending);
    if (!pending) {
      this.storageMessage.set('This file is invalid or uses an unsupported format.');
      this.offerRecovery(file, 'The selected file could not be read or validated. Nothing was imported.');
    }
  }

  applyImport(): void {
    const pending = this.pendingImport();
    if (!pending || this.planner.running()) return;
    this.resetImport();
    if (pending.kind === 'plan') {
      this.applyDraft(pending.data);
    } else {
      this.quantities.set(pending.data.quantities);
      this.unlockedFoodFamilies.set(pending.data.unlockedFoodFamilies);
      if (this.inventoryMode()) {
        this.allowedFoods.set(
          fairyFoods
            .filter(({ id }) => pending.data.quantities[id] !== undefined && pending.data.quantities[id] !== 0)
            .map(({ id }) => id),
        );
        this.changed();
      }
    }
    this.storageMessage.set(
      pending.kind === 'plan'
        ? 'Plan imported. Select Save to keep it on this browser.'
        : 'Food inventory imported. Select Save to keep it on this browser.',
    );
  }

  exportFairyData(kind: FairyImport['kind']): void {
    const data = kind === 'plan'
      ? this.currentDraft()
      : {
          kind: 'hwh.my-fairy.inventory',
          version: 1,
          quantities: this.quantities(),
          unlockedFoodFamilies: this.unlockedFoodFamilies(),
        };
    const json = JSON.stringify(data, null, 2);
    if (kind === 'inventory' && !parseFairyInventory(json)) {
      this.storageMessage.set('Correct invalid inventory amounts before exporting.');
      return;
    }
    const ok = this.downloadFile(new Blob([json], { type: 'application/json' }), `my-fairy-${kind}.json`);
    this.storageMessage.set(ok ? null : 'The file could not be downloaded.');
  }

  private downloadFile(file: Blob, name: string): boolean {
    let url: string | undefined;
    try {
      url = URL.createObjectURL(file);
      const document = this.element.nativeElement.ownerDocument;
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      try {
        link.click();
      } finally {
        link.remove();
      }
      return true;
    } catch {
      return false;
    } finally {
      const downloadUrl = url;
      if (downloadUrl) setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    }
  }
  readonly canDeleteDraft = computed(() => !!this.savedDraft() || this.hasPreviousPlan());

  confirmDeleteDraft(): void {
    if (
      this.canDeleteDraft() &&
      window.confirm(
        'Delete the saved fairy, training history and plans from this browser? Your auto-save setting will stay the same.',
      )
    ) {
      this.deleteDraft();
    }
  }
  deleteDraft(): void {
    try {
      window.localStorage.removeItem(previousPlanKey);
      this.hasPreviousPlan.set(false);
      window.localStorage.removeItem(FAIRY_DRAFT_KEY);
      this.lastDraftRaw = null;
      this.damagedOriginal.set(null);
      this.savedDraft.set(null);
      this.savedRevision.set(null);
      // Keep the visible inputs without immediately saving the deleted draft again.
      this.entryDraft.set(this.draftSnapshot());
      this.autoSaveFailure.set(null);
      this.storageMessage.set('Saved fairy and plan deleted from this browser.');
    } catch {
      this.storageMessage.set(
        'Saved fairy and plan could not be deleted. Browser storage is unavailable.',
      );
    }
  }

  changed(): void {
    this.revision.update((value) => value + 1);
    this.planner.cancel();
    this.error.set(null);
    this.storageMessage.set(null);
  }
  loadPreset(id: string): void {
    const preset = this.presets.find((preset) => preset.id === id);
    const state = preset
      ? resolveFairyPreset(preset)
      : id === 'blank'
        ? blankState()
        : manualState();
    this.selectedPreset.set(preset?.id ?? (id === 'blank' ? 'blank' : ''));
    this.schoolContext.update((value) => value + 1);
    this.state.set(state);
    this.points.set(
      state.magic.progress.kind === 'developing'
        ? (state.magic.progress.points ?? unknownPoints())
        : unknownPoints(),
    );
    this.changed();
  }
  setState<K extends keyof FairySimulationInput>(key: K, value: FairySimulationInput[K]): void {
    this.state.update((state) => ({ ...state, [key]: value }));
    this.changed();
  }
  setLevel(level: number | null): void {
    const state = this.state();
    if (level === null) {
      this.setState('level', null);
      return;
    }
    if (level < 50 && state.magic.progress.kind === 'complete') this.points.set(unknownPoints());
    this.state.set({
      ...state,
      level,
      magic: {
        effects: [
          level >= 25 ? state.magic.effects[0] : null,
          level >= 50 ? state.magic.effects[1] : null,
        ],
        progress:
          level >= 50 ? { kind: 'complete' } : { kind: 'developing', points: this.resolvePoints() },
      },
    });
    this.changed();
  }
  isActive(trait: FairyTrait): boolean {
    return this.state().activeTraits.some((entry) => entry.trait === trait);
  }
  currentValue(trait: FairyTrait): number | null {
    return this.state().activeTraits.find((entry) => entry.trait === trait)?.value ?? null;
  }
  toggleTrait(trait: FairyTrait, active: boolean): void {
    if (active && this.state().activeTraits.length >= 5) return;
    this.setState(
      'activeTraits',
      active
        ? [...this.state().activeTraits, { trait, value: null }]
        : this.state().activeTraits.filter((entry) => entry.trait !== trait),
    );
  }
  setCurrent(trait: FairyTrait, value: number | null): void {
    this.setState(
      'activeTraits',
      this.state().activeTraits.map((entry) => (entry.trait === trait ? { trait, value } : entry)),
    );
  }
  applyTraitReadings(readings: readonly ActiveFairyTrait[]): void {
    const current = this.state().activeTraits;
    const updated = current.map((entry) => {
      const reading = readings.find(({ trait }) => trait === entry.trait);
      if (!reading) return entry;
      if (
        reading.minimum !== undefined &&
        ((entry.value !== null && entry.value >= reading.minimum) ||
          (entry.minimum !== undefined && entry.minimum >= reading.minimum))
      ) {
        return entry;
      }
      return reading;
    });
    if (updated.some((entry, index) => entry !== current[index])) {
      this.setState('activeTraits', updated);
    }
  }
  setBase(trait: FairyTrait, value: number | null): void {
    this.setState('baseValues', { ...this.state().baseValues, [trait]: value });
  }
  setPoint(element: Element, value: number | null): void {
    this.points.update((points) => ({ ...points, [element]: value }));
    this.setState('magic', {
      ...this.state().magic,
      progress: { kind: 'developing', points: this.resolvePoints() },
    });
  }
  private resolvePoints(): FairyElementPoints | null {
    const p = this.points();
    if (
      p.fire === null ||
      p.water === null ||
      p.lightning === null ||
      p.light === null ||
      p.darkness === null
    )
      return null;
    return {
      fire: p.fire,
      water: p.water,
      lightning: p.lightning,
      light: p.light,
      darkness: p.darkness,
    };
  }
  setEffect(index: 0 | 1, effect: FairyMagicEffect | null): void {
    const effects: [FairyMagicEffect | null, FairyMagicEffect | null] = [
      ...this.state().magic.effects,
    ];
    effects[index] = effect;
    this.setState('magic', { ...this.state().magic, effects });
  }
  toggleKnown(id: FairySkillId, checked: boolean): void {
    const current = this.state().knownSkills ?? [];
    this.setState(
      'knownSkills',
      checked ? [...new Set([...current, id])] : current.filter((skill) => skill !== id),
    );
  }
  applyBuild(id: string): void {
    const preset = this.suggestedBuilds.find((build) => build.id === id);
    if (!preset) return;
    const goals = resolveFairyBuild(preset);
    this.targetSkills.set([...preset.skills]);
    this.equippedSkills.set([...preset.skills]);
    this.allSkills.set(false);
    this.build.set(true);
    this.targetLevel.set(null);
    this.targetMagic.set(goals.magic !== undefined);
    if (goals.magic) {
      this.firstMagic.set(goals.magic[0]);
      this.secondMagic.set(goals.magic[1]);
    }
    this.changed();
  }
  toggleTarget(id: FairySkillId, checked: boolean): void {
    if (!checked && this.requiredForEquipment(id)) return;
    this.targetSkills.update((skills) =>
      checked ? [...new Set([...skills, id])] : skills.filter((skill) => skill !== id),
    );
    this.changed();
  }
  toggleFood(id: FairyFoodId, checked: boolean): void {
    if (this.inventoryMode() && checked)
      this.unlockedFoodFamilies.update((current) => [...new Set([...current, ...fairyFamiliesForFoods([id])])]);
    this.allowedFoods.update((foods) =>
      checked ? [...new Set([...foods, id])] : foods.filter((food) => food !== id),
    );
    this.changed();
  }
  quantity(id: FairyFoodId): number | null {
    const value = this.quantities()[id];
    return value === undefined ? 0 : value;
  }
  setQuantity(id: FairyFoodId, value: number | null): void {
    this.quantities.update((quantities) => ({ ...quantities, [id]: value }));
    this.changed();
  }
  calculate(): void {
    const maxActions = this.maxActions();
    const maxAdditionalRefreshes = this.personalRefreshes() ?? this.maxRefreshes() ?? 1;
    const maxExpansions = this.maxExpansions();
    if (this.planningMode() === 'custom' && (maxActions === null || maxExpansions === null)) {
      this.error.set('Enter the maximum actions and search budget.');
      return;
    }
    if (
      !this.allSkills() &&
      !this.targetSkills().length &&
      !(this.build() && this.equippedSkills().length) &&
      !this.targetMagic() &&
      this.targetLevel() === null
    ) {
      this.error.set('Choose at least one skill, magic, or level goal.');
      return;
    }
    const boundedTraits = this.state().activeTraits.filter((entry) => entry.minimum !== undefined);
    if (boundedTraits.length) {
      this.error.set(
        `School only established lower bounds for ${boundedTraits.map((entry) => entry.trait).join(', ')}. ` +
          'Use a skill with a higher requirement to determine exact values, or enter known exact values manually.',
      );
      return;
    }
    const excludedFoods = this.effectiveFoodExclusions();
    const allowedFoods = this.allowedFoods().filter((id) => !excludedFoods.includes(id));
    const allowFarming = this.inventoryMode() && this.allowFarming();
    const inventory = this.inventoryMode()
      ? getFairyInventory(
          this.allowedFoods(),
          this.unlockedFoodFamilies(),
          this.quantities(),
          this.allowCrystals(),
        )
      : [];
    if (this.build() && this.equippedSkills().length > 4) {
      this.error.set(
        'An equipped build can contain at most four skills. Remove skills in Training goals.',
      );
      return;
    }
    this.error.set(null);
    this.goToStep('plan');
    this.planner.restore(null);
    this.executionRequest = null;
    this.calculatedRevision.set(this.revision());
    const targetLevel = this.targetLevel();
    const request: FairySearchRequest = {
      ...(this.inventoryMode() && { unlockedFoodFamilies: this.unlockedFoodFamilies() }),
      initialState: this.state(),
      goals: {
        skills: this.allSkills() ? 'all' : this.targetSkills(),
        buildSkills: this.build() ? this.equippedSkills() : [],
        ...(targetLevel === null ? {} : { minimumLevel: targetLevel }),
        ...(this.targetMagic() ? { magic: [this.firstMagic(), this.secondMagic()] as const } : {}),
      },
      resources: this.inventoryMode()
        ? createFairyInventoryResources(inventory, excludedFoods, allowFarming, this.allowCrystals(), fairyFoods)
        : {
            mode: 'unlimited',
            allowedFoods,
            allowGratitudeCrystals: this.allowCrystals(),
          },
      limits: {
        maxActions: maxActions ?? 0,
        maxAdditionalRefreshes,
        maxExpansions: maxExpansions ?? 0,
      },
    };
    this.planContext.set(`${this.fairyName()} - ${this.goalSummary()}`);
    this.completed.set(0);
    this.completions.set([]);
    this.restoredPlan.set(false);
    if (this.planningMode() === 'automatic') {
      const personalRefreshes = this.personalRefreshes();
      try {
        const plan = createFairyAutomaticPlan(
          request,
          {
            food: this.inventoryMode()
              ? 'inventory'
              : this.allowCrystals()
                ? 'include-crystals'
                : 'ordinary',
            allowInventoryCrystals: this.allowCrystals(),
            allowFarming,
            inventory,
            excludedFoods,
            ...(personalRefreshes === null ? {} : { maximumRefreshes: personalRefreshes }),
          },
          fairyFoods,
        );
        this.executionRequest = structuredClone(plan.requests[0]);
        this.planner.startAutomatic(plan, excludedFoods);
      } catch {
        this.error.set(
          'Enter a nonnegative whole number for the personal refresh limit, or leave it empty.',
        );
      }
    } else {
      this.executionRequest = structuredClone(request);
      this.planner.start(request, excludedFoods);
    }
  }
}
