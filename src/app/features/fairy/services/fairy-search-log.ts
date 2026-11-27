import { computed, signal } from '@angular/core';
import type { FairyFoodId } from '../../../../domain/fairy/fairy-catalog-ids';
import type {
  FairySearchProgress,
  FairySearchResult,
} from '../../../../domain/fairy/fairy-planner';
import type { FairyWorkerMessage, FairyWorkerRequest } from './fairy-worker.model';

export const FAIRY_SEARCH_LOG_PREFERENCE = 'hwh.my-fairy.search-log';
const MAX_EVENTS = 120;
type Found = Extract<FairySearchResult, { status: 'found' }>;
type SearchKind = 'automatic' | 'custom' | 'food-ratio';

function describePlan(plan: Found) {
  return {
    searchMethod: plan.searchMethod,
    cost: plan.replay.cost,
    foodNeeded: plan.replay.foodNeeded,
    foodToFarm: plan.replay.foodToFarm,
    foodSwitches: plan.foodSwitches,
    actionCount: plan.actions.length,
    optimality: plan.optimality,
  };
}

function describeRequest(request: FairyWorkerRequest) {
  const {
    initialState,
    goals,
    resources,
    limits,
    strategy,
    splitGoals,
    foodLimit,
    foodRatioSearch,
  } = request;
  return {
    initialState: {
      level: initialState.level,
      refreshCount: initialState.refreshCount,
      baseElement: initialState.baseElement,
      activeTraits: initialState.activeTraits,
      baseValues: initialState.baseValues,
      knownSkills: initialState.knownSkills,
      magic: initialState.magic,
    },
    goals,
    resources,
    limits,
    strategy,
    splitGoals,
    foodLimit,
    foodRatioSearch: foodRatioSearch && {
      target: foodRatioSearch.target,
      completed: foodRatioSearch.completed,
      baselineActions: foodRatioSearch.baseline.actions,
      baselineLimits: foodRatioSearch.baseline.limits,
    },
  };
}

type SearchLogEvent = { readonly elapsedMs: number } & (
  | {
      readonly type: 'pass-start';
      readonly stage: number;
      readonly request: ReturnType<typeof describeRequest>;
    }
  | { readonly type: 'phase-start' | 'phase-end'; readonly progress: FairySearchProgress }
  | { readonly type: 'candidate'; readonly plan: ReturnType<typeof describePlan> }
  | {
      readonly type: 'pass-end';
      readonly outcome:
        | FairySearchResult['status']
        | 'no-alternative'
        | 'error'
        | 'cancelled'
        | 'accepted'
        | 'superseded';
      readonly result?: {
        readonly progress: FairySearchProgress;
        readonly plan?: ReturnType<typeof describePlan>;
        readonly issues?: Exclude<FairySearchResult, Found>['issues'];
      };
    }
);

export class FairySearchLog {
  private readonly recording = signal(this.readPreference());
  readonly enabled = this.recording.asReadonly();
  private readonly hasLog = signal(false);
  readonly available = this.hasLog.asReadonly();
  private readonly previewData = signal<string | null>(null);
  readonly preview = this.previewData.asReadonly();
  readonly downloadUrl = computed(() => {
    const json = this.preview();
    return json === null ? null : `data:application/json;charset=utf-8,${encodeURIComponent(json)}`;
  });
  private kind: SearchKind | null = null;
  private excludedFoods: readonly FairyFoodId[] = [];
  private plannerBuild: string | null = null;
  private events: SearchLogEvent[] = [];
  private droppedEvents = 0;
  private passOpen = false;
  private latestProgress: FairySearchProgress | null = null;
  private selectedPlan: ReturnType<typeof describePlan> | undefined;

  setEnabled(enabled: boolean): void {
    this.recording.set(enabled);
    if (!enabled) this.clear();
    try {
      globalThis.localStorage.setItem(FAIRY_SEARCH_LOG_PREFERENCE, enabled ? 'on' : 'off');
    } catch {
      // The preference still applies to this page when storage is unavailable.
    }
  }

  begin(kind: SearchKind, excludedFoods: readonly FairyFoodId[]): void {
    this.clear();
    if (!this.enabled()) return;
    this.kind = kind;
    this.excludedFoods = [...excludedFoods];
  }

  startPass(request: FairyWorkerRequest, stage: number, elapsedMs: number): void {
    if (!this.kind) return;
    this.passOpen = true;
    this.hasLog.set(true);
    this.append({
      type: 'pass-start',
      stage,
      request: structuredClone(describeRequest(request)),
      elapsedMs,
    });
  }

  record(message: FairyWorkerMessage, elapsedMs: number): void {
    if (!this.passOpen) return;
    if (message.plannerBuild) this.plannerBuild = message.plannerBuild;
    switch (message.type) {
      case 'progress': {
        const progress = message.progress;
        if (
          !this.latestProgress ||
          this.latestProgress.phase !== progress.phase ||
          this.latestProgress.budget !== progress.budget
        ) {
          this.endPhase(elapsedMs);
          this.append({ type: 'phase-start', progress, elapsedMs });
        }
        this.latestProgress = progress;
        break;
      }
      case 'candidate':
        this.append({ type: 'candidate', plan: describePlan(message.result), elapsedMs });
        break;
      case 'result':
      case 'food-ratio-result': {
        const result = message.result;
        this.endPhase(elapsedMs);
        this.append({
          type: 'pass-end',
          outcome: result?.status ?? 'no-alternative',
          result: result
            ? {
                progress: result.statistics,
                ...(result.status === 'found'
                  ? { plan: describePlan(result) }
                  : { issues: result.issues }),
              }
            : undefined,
          elapsedMs,
        });
        this.passOpen = false;
        break;
      }
      case 'error':
        this.endPass('error', elapsedMs);
    }
  }

  endPass(outcome: 'error' | 'cancelled' | 'accepted' | 'superseded', elapsedMs: number): void {
    if (!this.passOpen) return;
    this.endPhase(elapsedMs);
    this.append({ type: 'pass-end', outcome, elapsedMs });
    this.passOpen = false;
  }

  select(plan: Found): void {
    if (this.kind) this.selectedPlan = describePlan(plan);
  }

  review(elapsedMs: number): void {
    if (!this.available()) return;
    this.previewData.set(
      JSON.stringify(
        {
          format: 'hyrule-warriors-helper.fairy-search-log',
          schemaVersion: 1,
          plannerBuild: this.plannerBuild,
          search: this.kind,
          excludedFoods: this.excludedFoods,
          elapsedMs: this.passOpen ? elapsedMs : this.events.at(-1)?.elapsedMs,
          activeProgress: this.latestProgress ?? undefined,
          selectedPlan: this.selectedPlan,
          droppedEvents: this.droppedEvents,
          events: this.events,
        },
        null,
        2,
      ),
    );
  }

  closeReview(): void {
    this.previewData.set(null);
  }

  private endPhase(elapsedMs: number): void {
    if (!this.latestProgress) return;
    this.append({ type: 'phase-end', elapsedMs, progress: this.latestProgress });
    this.latestProgress = null;
  }

  private append(event: SearchLogEvent): void {
    if (this.events.length === MAX_EVENTS) {
      this.events.splice(1, 1);
      this.droppedEvents++;
    }
    this.events.push(event);
  }

  private clear(): void {
    this.kind = null;
    this.excludedFoods = [];
    this.plannerBuild = null;
    this.events = [];
    this.droppedEvents = 0;
    this.passOpen = false;
    this.latestProgress = null;
    this.selectedPlan = undefined;
    this.hasLog.set(false);
    this.closeReview();
  }

  private readPreference(): boolean {
    try {
      return globalThis.localStorage.getItem(FAIRY_SEARCH_LOG_PREFERENCE) !== 'off';
    } catch {
      return true;
    }
  }
}
