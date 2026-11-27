import {
  createFairyFoodSavingSearch,
  createFairyRefreshSavingSearch,
  type FairyAutomaticPlan,
} from '../../../../domain/fairy/fairy-planning-profile';
import { DestroyRef, Injectable, InjectionToken, computed, inject, signal } from '@angular/core';
import {
  compareFairyPlanCosts,
  type FairySearchProgress,
  type FairySearchRequest,
  type FairySearchResult,
} from '../../../../domain/fairy/fairy-planner';
import {
  canSplitFairyGoals,
  canTryEarlyFairyPlan,
} from '../../../../domain/fairy/fairy-split-goal-planner';
import type { FairyWorkerMessage, FairyWorkerRequest } from './fairy-worker.model';
import type { FairyFoodRatioSearch } from '../../../../domain/fairy/fairy-food-ratio';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import { countFairyFoodFamilies, countUnconfirmedFairyFoodFamilies } from '../../../../domain/fairy/fairy-food-sources';
import { FairySearchLog } from './fairy-search-log';

type FoundPlan = Extract<FairySearchResult, { status: 'found' }>;

function dominates(a: FoundPlan, b: FoundPlan, unlocked: ReadonlySet<string>): boolean {
  const refreshes = a.replay.cost.additionalRefreshes - b.replay.cost.additionalRefreshes;
  const aFarmed = a.replay.cost.farmedPieces;
  const bFarmed = b.replay.cost.farmedPieces;
  if (aFarmed !== undefined && bFarmed !== undefined) {
    const farmed = aFarmed - bFarmed;
    const food = a.replay.cost.foodPieces - b.replay.cost.foodPieces;
    const families =
      countFairyFoodFamilies(a.replay.foodToFarm ?? []) -
      countFairyFoodFamilies(b.replay.foodToFarm ?? []);
    const unconfirmed = unlocked.size
      ? countUnconfirmedFairyFoodFamilies(a.replay.foodToFarm ?? [], unlocked) -
        countUnconfirmedFairyFoodFamilies(b.replay.foodToFarm ?? [], unlocked)
      : 0;
    return (
      refreshes <= 0 &&
      farmed <= 0 &&
      food <= 0 &&
      families <= 0 &&
      unconfirmed <= 0 &&
      (refreshes < 0 || farmed < 0 || food < 0 || families < 0 || unconfirmed < 0 || a.foodSwitches < b.foodSwitches)
    );
  }
  const food = a.replay.cost.foodPieces - b.replay.cost.foodPieces;
  if (
    refreshes > 0 ||
    food > 0 ||
    (refreshes === 0 && food === 0 && a.foodSwitches >= b.foodSwitches)
  )
    return false;
  const need = new Map(b.replay.foodNeeded.map(({ foodId, quantity }) => [foodId, quantity]));
  return a.replay.foodNeeded.every(({ foodId, quantity }) => quantity <= (need.get(foodId) ?? 0));
}

export interface FairyWorkerPort {
  onmessage: ((event: MessageEvent<FairyWorkerMessage>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  postMessage(request: FairyWorkerRequest): void;
  terminate(): void;
}
export const FAIRY_WORKER_FACTORY = new InjectionToken<() => FairyWorkerPort>(
  'Fairy worker factory',
  {
    factory: () => () =>
      new Worker(new URL('./fairy-planner.worker', import.meta.url), { type: 'module' }),
  },
);

@Injectable()
export class FairyPlannerService {
  readonly searchLog = new FairySearchLog();
  private readonly createWorker = inject(FAIRY_WORKER_FACTORY);
  private worker: FairyWorkerPort | null = null;
  private automaticPlan: FairyAutomaticPlan | null = null;
  private triedFoodSavingSearch = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private timerOrigin = 0;
  private readonly elapsed = signal(0);
  readonly elapsedMs = this.elapsed.asReadonly();
  readonly stage = signal(0);
  readonly canContinue = signal(false);
  readonly restarted = signal(false);
  readonly running = signal(false);
  readonly seekingLessFood = signal(false);
  readonly searchingFoodRatio = signal(false);
  readonly foodRatioMessage = signal<string | null>(null);
  readonly foodRatioAlternative = signal<{
    plan: FoundPlan;
    search: FairyFoodRatioSearch;
  } | null>(null);
  readonly cancelled = signal(false);
  readonly progress = signal<FairySearchProgress | null>(null);
  readonly result = signal<FairySearchResult | null>(null);
  readonly error = signal<string | null>(null);
  private readonly plans = signal<readonly FoundPlan[]>([]);
  private readonly selected = signal<FoundPlan | null>(null);
  readonly planChoices = computed(() => {
    const alternative = this.foodRatioAlternative();
    const plans = alternative
      ? [...new Set([...this.plans(), alternative.search.baseline, alternative.plan])]
      : this.plans();
    const selected = this.selected();
    return selected && !plans.includes(selected)
      ? [...plans, selected].sort(compareFairyPlanCosts)
      : plans;
  });

  startFoodRatioSearch(
    request: FairySearchRequest,
    search: FairyFoodRatioSearch,
    excludedFoods: readonly FairyFoodId[] = [],
  ): void {
    if (this.running() || this.result() !== search.baseline) return;
    const workerRequest = { ...request, foodRatioSearch: search };
    this.searchLog.begin('food-ratio', excludedFoods);
    this.searchLog.startPass(workerRequest, 1, 0);
    this.searchLog.select(search.baseline);
    this.cancelled.set(false);
    this.foodRatioMessage.set(null);
    this.progress.set(null);
    this.elapsed.set(0);
    this.restarted.set(false);
    this.searchingFoodRatio.set(true);
    this.running.set(true);
    this.startTimer();
    const fail = () => {
      this.foodRatioMessage.set('The food-ratio search failed. You can try again.');
      this.stop('error');
    };
    try {
      const worker = this.createWorker();
      this.worker = worker;
      worker.onmessage = ({ data }) => {
        if (this.worker !== worker) return;
        this.searchLog.record(data, this.currentElapsed());
        if (data.type === 'error') {
          fail();
        } else if (data.type === 'progress') {
          this.progress.set(data.progress);
        } else if (data.type === 'food-ratio-result') {
          const plan = data.result;
          if (!plan) {
            this.foodRatioMessage.set('No plan closer to this ratio was found.');
          } else if (
            this.planChoices().some(
              (choice) => JSON.stringify(choice.actions) === JSON.stringify(plan.actions),
            )
          ) {
            this.foodRatioMessage.set('The closest alternative found is already in the plan list.');
          } else {
            this.foodRatioAlternative.set({ plan, search });
          }
          this.stop();
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        if (this.worker === worker) fail();
      };
      worker.postMessage(workerRequest);
    } catch {
      fail();
    }
  }

  cancelFoodRatioSearch(): void {
    if (!this.searchingFoodRatio()) return;
    this.stop('cancelled');
    this.foodRatioMessage.set('Food-ratio search cancelled.');
  }

  constructor() {
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  start(request: FairySearchRequest, excludedFoods: readonly FairyFoodId[] = []): void {
    this.automaticPlan = null;
    this.stage.set(0);
    this.canContinue.set(false);
    this.restarted.set(false);
    this.clearPlanChoices();
    this.searchLog.begin('custom', excludedFoods);
    this.launch(request, false, true);
  }
  startAutomatic(plan: FairyAutomaticPlan, excludedFoods: readonly FairyFoodId[] = []): void {
    if (
      !plan.requests.length ||
      plan.automaticStages < 1 ||
      plan.automaticStages > plan.requests.length
    ) {
      throw new Error('Invalid automatic search stages');
    }
    this.automaticPlan = structuredClone(plan);
    this.triedFoodSavingSearch = false;
    this.stage.set(0);
    this.canContinue.set(false);
    this.restarted.set(false);
    this.clearPlanChoices();
    this.searchLog.begin('automatic', excludedFoods);
    // Match the preview budget used in the preset benchmark.
    const preview = this.automaticPlan.requests[Math.min(1, plan.automaticStages - 1)];
    this.launch(
      canTryEarlyFairyPlan(preview)
        ? { ...preview, splitGoals: 'early' }
        : this.automaticPlan.requests[0],
      false,
      true,
    );
  }
  continueSearch(): void {
    const plan = this.automaticPlan;
    if (!plan || !this.canContinue() || this.running()) return;
    const index = this.stage() + 1;
    if (!plan.requests[index]) return;
    this.canContinue.set(false);
    this.startDirectStage(index, plan.requests[index]);
  }
  private startDirectStage(index: number, request: FairySearchRequest, earlyTried = false): void {
    this.stage.set(index);
    this.restarted.set(true);
    this.launch(request, earlyTried);
  }

  private launch(request: FairyWorkerRequest, earlyTried = false, resetElapsed = false): void {
    const unlocked = new Set(request.unlockedFoodFamilies);
    const farming = request.resources.mode === 'inventory' && request.resources.allowFarming;
    this.stop();
    if (resetElapsed) this.elapsed.set(0);
    if (!this.plans().length) this.result.set(null);
    this.progress.set(null);
    this.error.set(null);
    this.cancelled.set(false);
    this.running.set(true);
    this.startTimer();
    this.searchLog.startPass(request, this.stage() + 1, this.currentElapsed());
    this.seekingLessFood.set(request.foodLimit !== undefined);
    const resumeAfterEarlySearch = () => {
      if (request.splitGoals !== 'early') return false;
      const first = this.automaticPlan?.requests[0];
      if (!first) return false;
      this.launch(first, true);
      return true;
    };
    try {
      const worker = this.createWorker();
      this.worker = worker;
      worker.onmessage = ({ data }) => {
        if (this.worker !== worker) return;
        this.searchLog.record(data, this.currentElapsed());
        if (data.type === 'candidate') {
          if (!this.progress()?.phase) this.progress.set(data.result.statistics);
          this.updateResult(data.result, unlocked);
          return;
        }
        if (data.type === 'progress') this.progress.set(data.progress);
        else {
          if (data.type === 'result') {
            if (!this.progress()?.phase) this.progress.set(data.result.statistics);
            const plan = this.automaticPlan;
            const next = this.stage() + 1;
            if (request.refreshSaving) {
              this.updateResult(data.result, unlocked);
              if (plan && this.startFoodSavingSearch(plan.requests[this.stage()])) return;
              this.stop();
              return;
            }
            if (request.splitGoals === 'early' && (!farming || data.result.status !== 'found')) {
              this.updateResult(data.result, unlocked);
              if (resumeAfterEarlySearch()) return;
            }
            if (
              request.foodLimit === undefined &&
              data.result.status === 'search-limit' &&
              plan &&
              next < plan.automaticStages
            ) {
              this.startDirectStage(next, plan.requests[next], earlyTried);
              return;
            }
            if (
              request.foodLimit === undefined &&
              data.result.status === 'search-limit' &&
              plan &&
              next === plan.automaticStages &&
              !request.splitGoals &&
              canSplitFairyGoals(request)
            ) {
              this.launch({ ...request, splitGoals: earlyTried ? 'remaining' : 'full' });
              return;
            }
            this.updateResult(data.result, unlocked);
            if (request.foodLimit === undefined) {
              const bestCost = this.plans()[0]?.replay.cost;
              if (
                farming &&
                plan &&
                next < plan.automaticStages &&
                data.result.status === 'found' &&
                bestCost &&
                ((bestCost.farmedPieces ?? 0) > 0 || bestCost.additionalRefreshes > 0)
              ) {
                this.startDirectStage(
                  next,
                  plan.requests[next],
                  earlyTried || request.splitGoals === 'early',
                );
                return;
              }
              this.canContinue.set(
                !!plan?.requests[next] &&
                  (data.result.status === 'search-limit' ||
                    (farming && data.result.status === 'found') ||
                    this.plans()[0]?.searchMethod === 'split-goals'),
              );
              if (plan) {
                const stageRequest = plan.requests[this.stage()];
                if (data.result.status === 'found') {
                  const refreshSearch = createFairyRefreshSavingSearch(stageRequest, data.result);
                  if (refreshSearch) {
                    this.launch({ ...refreshSearch, refreshSaving: true });
                    return;
                  }
                }
                if (this.startFoodSavingSearch(stageRequest)) return;
              }
            }
          } else if (data.type === 'error') {
            if (resumeAfterEarlySearch()) return;
            this.error.set(
              this.result()?.status === 'found'
                ? 'Further improvement stopped. The validated plan remains available.'
                : data.message,
            );
          }
          this.stop();
        }
      };
      worker.onerror = (event) => {
        event.preventDefault();
        if (this.worker !== worker) return;
        this.searchLog.endPass('error', this.currentElapsed());
        if (resumeAfterEarlySearch()) return;
        this.error.set(
          this.result()?.status === 'found'
            ? 'Further improvement stopped. The validated plan remains available.'
            : 'Background calculation failed. Try again with fewer foods or a smaller search limit.',
        );
        this.stop('error');
      };
      worker.postMessage(request);
    } catch {
      this.searchLog.endPass('error', this.currentElapsed());
      if (resumeAfterEarlySearch()) return;
      this.error.set(
        'Background calculation is unavailable in this browser. Try a browser with Web Worker support.',
      );
      this.stop('error');
    }
  }
  private startFoodSavingSearch(request: FairySearchRequest): boolean {
    if (request.resources.mode === 'inventory' && request.resources.allowFarming) return false;
    if (this.triedFoodSavingSearch || !this.plans().length) return false;
    const foodPieces = this.plans()[0].replay.cost.foodPieces;
    const alternative = createFairyFoodSavingSearch(request, foodPieces);
    if (!alternative) return false;
    this.triedFoodSavingSearch = true;
    this.launch({ ...alternative.request, foodLimit: alternative.foodLimit });
    return true;
  }

  private updateResult(result: FairySearchResult, unlocked: ReadonlySet<string>): void {
    const plans = this.plans();
    if (result.status !== 'found') {
      if (!plans.length) this.result.set(result);
      return;
    }
    if (plans.some((plan) => dominates(plan, result, unlocked))) return;
    const selected = this.selected();
    const foodNeeded = JSON.stringify(result.replay.foodNeeded);
    const tied = plans.find(
      (plan) =>
        compareFairyPlanCosts(plan, result) === 0 &&
        JSON.stringify(plan.replay.foodNeeded) === foodNeeded,
    );
    if (
      tied &&
      (tied === selected || JSON.stringify(tied.actions) !== JSON.stringify(result.actions))
    )
      return;
    const remaining = plans.filter((plan) => plan !== tied && !dominates(result, plan, unlocked));
    const next = [...remaining, result].sort(compareFairyPlanCosts);
    this.plans.set(next);
    const active = selected ?? next[0];
    this.result.set(active);
    this.searchLog.select(active);
  }

  selectPlan(plan: FoundPlan): void {
    if (!this.planChoices().includes(plan)) return;
    this.selected.set(plan);
    this.result.set(plan);
    this.searchLog.select(plan);
  }

  private clearPlanChoices(): void {
    this.foodRatioAlternative.set(null);
    this.foodRatioMessage.set(null);
    this.plans.set([]);
    this.selected.set(null);
  }

  acceptResult(): void {
    if (this.result()?.status !== 'found') return;
    this.clearPlanChoices();
    this.automaticPlan = null;
    this.canContinue.set(false);
    this.cancelled.set(false);
    this.stop('accepted');
  }
  restore(result: FairySearchResult | null): void {
    this.clearPlanChoices();
    this.automaticPlan = null;
    this.canContinue.set(false);
    this.stage.set(0);
    this.restarted.set(false);
    this.stop();
    this.progress.set(null);
    this.elapsed.set(0);
    this.error.set(null);
    this.cancelled.set(false);
    this.result.set(result);
  }
  cancel(): void {
    this.canContinue.set(false);
    this.automaticPlan = null;
    if (!this.running()) return;
    this.cancelled.set(true);
    this.stop('cancelled');
  }

  reviewSearchLog(): void {
    this.searchLog.review(this.currentElapsed());
  }

  private currentElapsed(): number {
    return Math.round(this.timer === null ? this.elapsed() : performance.now() - this.timerOrigin);
  }

  private startTimer(): void {
    this.timerOrigin = performance.now() - this.elapsed();
    this.timer = setInterval(() => this.elapsed.set(performance.now() - this.timerOrigin), 1000);
  }

  private stop(outcome: 'error' | 'cancelled' | 'accepted' | 'superseded' = 'superseded'): void {
    this.searchLog.endPass(outcome, this.currentElapsed());
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
      this.elapsed.set(performance.now() - this.timerOrigin);
    }
    const previous = this.worker;
    this.worker = null;
    previous?.terminate();
    this.running.set(false);
    this.seekingLessFood.set(false);
    this.searchingFoodRatio.set(false);
  }
}
