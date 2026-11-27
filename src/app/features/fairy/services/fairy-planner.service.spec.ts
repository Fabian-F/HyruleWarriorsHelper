import { fairyFoods } from '../../../../data/fairy/foods';
import { fairySkills } from '../../../../data/fairy/skills';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fairyPresets } from '../../../../data/fairy/presets';
import {
  generateFairyTrainingPlan,
  type FairySearchRequest,
  type FairySearchResult,
} from '../../../../domain/fairy/fairy-planner';
import {
  FAIRY_WORKER_FACTORY,
  FairyPlannerService,
  type FairyWorkerPort,
} from './fairy-planner.service';
import type { FairyWorkerMessage } from './fairy-worker.model';

class FakeWorker implements FairyWorkerPort {
  onmessage: FairyWorkerPort['onmessage'] = null;
  onerror: FairyWorkerPort['onerror'] = null;
  terminated = false;
  request: FairySearchRequest | null = null;
  postMessage(request: FairySearchRequest) {
    this.request = structuredClone(request);
  }
  terminate() {
    this.terminated = true;
  }
  emit(message: FairyWorkerMessage) {
    this.onmessage?.(new MessageEvent('message', { data: message }));
  }
}
const request: FairySearchRequest = {
  initialState: fairyPresets[0].state,
  goals: { skills: [] },
  resources: { mode: 'unlimited', allowedFoods: [], allowGratitudeCrystals: false },
  limits: { maxActions: 0, maxAdditionalRefreshes: 0, maxExpansions: 0 },
};
const result: FairySearchResult = {
  status: 'search-limit',
  issues: [],
  limits: request.limits,
  statistics: { expandedNodes: 0, frontierSize: 1, unresolvedTransitions: 0 },
};

describe('FairyPlannerService worker lifecycle', () => {
  let workers: FakeWorker[];
  beforeEach(() => {
    workers = [];
    TestBed.configureTestingModule({
      providers: [
        FairyPlannerService,
        {
          provide: FAIRY_WORKER_FACTORY,
          useValue: () => {
            const worker = new FakeWorker();
            workers.push(worker);
            return worker;
          },
        },
      ],
    });
  });
  it('reports progress and releases the worker after a result', () => {
    const service = TestBed.inject(FairyPlannerService);
    service.start(request);
    expect(workers[0].request).toEqual(request);
    expect(service.running()).toBe(true);
    workers[0].emit({
      type: 'progress',
      progress: { expandedNodes: 1, frontierSize: 3, unresolvedTransitions: 0 },
    });
    expect(service.progress()?.expandedNodes).toBe(1);
    workers[0].emit({ type: 'result', result });
    expect(service.result()).toEqual(result);
    expect(service.running()).toBe(false);
    expect(workers[0].terminated).toBe(true);
  });
  it('keeps budget diagnostics and times active work across automatic stages', () => {
    const service = TestBed.inject(FairyPlannerService);
    vi.useFakeTimers({ toFake: ['performance', 'setInterval', 'clearInterval'] });
    try {
      service.startAutomatic({ requests: [request, request], automaticStages: 2 });
      vi.advanceTimersByTime(1500);
      workers[0].emit({ type: 'result', result });
      expect(workers).toHaveLength(2);
      const progress = { ...result.statistics, expandedNodes: 50, budget: 200, phase: 'Training plan search' };
      workers[1].emit({ type: 'progress', progress });
      vi.advanceTimersByTime(2500);
      workers[1].emit({ type: 'result', result });
      expect(service.elapsedMs()).toBe(4000);
      expect(service.progress()).toEqual(progress);
      service.reviewSearchLog();
      const log = JSON.parse(service.searchLog.preview()!);
      expect(log.elapsedMs).toBe(4000);
      expect(log.events.filter(({ type }: { type: string }) => type === 'pass-start')).toMatchObject([
        { stage: 1, elapsedMs: 0 },
        { stage: 2, elapsedMs: 1500 },
      ]);
      expect(log.events).toContainEqual({ type: 'phase-end', elapsedMs: 4000, progress });
      vi.advanceTimersByTime(2000);
      expect(service.elapsedMs()).toBe(4000);
      service.start(request);
      expect(service.elapsedMs()).toBe(0);
    } finally {
      service.cancel();
      vi.useRealTimers();
    }
  });
  it('ignores late replies after cancellation and after starting a newer request', () => {
    const service = TestBed.inject(FairyPlannerService);
    service.start(request);
    const old = workers[0];
    service.cancel();
    old.emit({ type: 'result', result });
    expect(service.result()).toBeNull();
    expect(service.cancelled()).toBe(true);
    service.start(request);
    old.emit({ type: 'error', message: 'late error' });
    expect(service.error()).toBeNull();
    expect(service.running()).toBe(true);
    workers[1].emit({ type: 'result', result });
    expect(service.result()).toEqual(result);
  });
  it('handles worker load failure and releases resources on destruction', () => {
    const service = TestBed.inject(FairyPlannerService);
    service.start(request);
    workers[0].onerror?.(new ErrorEvent('error'));
    expect(service.error()).toContain('Background calculation failed');
    expect(service.running()).toBe(false);
    service.start(request);
    TestBed.resetTestingModule();
    expect(workers[1].terminated).toBe(true);
  });
  it('explains unavailable workers instead of running the search on the UI thread', () => {
    TestBed.overrideProvider(FAIRY_WORKER_FACTORY, {
      useValue: () => {
        throw new Error('Unsupported');
      },
    });
    const service = TestBed.inject(FairyPlannerService);
    service.start(request);
    expect(service.error()).toContain('unavailable');
    expect(service.running()).toBe(false);
  });
  it('escalates only search limits, restarts with larger budgets and bounds manual continuation', () => {
    const service = TestBed.inject(FairyPlannerService);
    const requests = [250, 1000, 3000].map((maxExpansions) => ({
      ...request,
      limits: { ...request.limits, maxExpansions },
    }));
    service.startAutomatic({ requests, automaticStages: 2 });
    expect(workers[0].request).toEqual(requests[0]);
    workers[0].emit({ type: 'result', result });
    expect(workers[0].terminated).toBe(true);
    expect(workers[1].request).toEqual(requests[1]);
    expect(service.result()).toBeNull();
    expect(service.restarted()).toBe(true);
    expect(service.stage()).toBe(1);
    workers[0].emit({ type: 'error', message: 'stale stage' });
    expect(service.error()).toBeNull();
    workers[1].emit({ type: 'result', result });
    expect(service.running()).toBe(false);
    expect(service.canContinue()).toBe(true);
    service.continueSearch();
    service.continueSearch();
    expect(workers).toHaveLength(3);
    expect(workers[2].request).toEqual(requests[2]);
    workers[2].emit({ type: 'result', result });
    expect(service.canContinue()).toBe(false);
    service.continueSearch();
    expect(workers).toHaveLength(3);
  });
  it('keeps the early split plan through both later searches until a cheaper route is found', () => {
    const service = TestBed.inject(FairyPlannerService);
    const mixed: FairySearchRequest = {
      ...request,
      goals: { skills: ['magic-fountain-plus'], magic: ['bombos', 'bombos'] },
      limits: { maxActions: 100, maxAdditionalRefreshes: 1, maxExpansions: 1_000 },
    };
    const requests = [mixed, mixed, mixed];
    const search = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
    let next = search.next();
    while (!next.done) next = search.next();
    if (next.value.status !== 'found') throw new Error('Expected a plan fixture');
    const candidate = next.value;
    const fallback = { ...candidate, searchMethod: 'split-goals' as const, foodSwitches: 1 };

    service.startAutomatic({ requests, automaticStages: 2 });
    expect(workers[0].request).toEqual({ ...mixed, splitGoals: 'early' });
    workers[0].emit({ type: 'result', result: fallback });
    expect(workers[1].request).toEqual(mixed);
    expect(service.stage()).toBe(0);
    expect(service.running()).toBe(true);
    expect(service.result()).toEqual(fallback);
    workers[1].emit({ type: 'candidate', result: { ...fallback, foodSwitches: 2 } });
    expect(service.result()).toEqual(fallback);
    workers[1].emit({ type: 'result', result });
    expect(workers[2].request).toEqual(mixed);
    expect(service.stage()).toBe(1);
    expect(service.result()).toEqual(fallback);
    workers[2].emit({ type: 'result', result });
    expect(workers[3].request).toEqual({ ...mixed, splitGoals: 'remaining' });
    workers[3].emit({ type: 'result', result });
    expect(service.result()).toEqual(fallback);
    expect(service.canContinue()).toBe(true);

    service.continueSearch();
    expect(workers[4].request).toEqual(mixed);
    workers[4].emit({ type: 'result', result: candidate });
    expect(service.result()).toEqual(candidate);
    expect(service.canContinue()).toBe(false);
  });

  it.each(['result', 'error'] as const)(
    'starts the first direct stage when the early worker reports %s without a plan',
    (type) => {
      const service = TestBed.inject(FairyPlannerService);
      const mixed: FairySearchRequest = {
        ...request,
        goals: { skills: ['magic-fountain-plus'], magic: ['bombos', 'bombos'] },
        limits: { maxActions: 100, maxAdditionalRefreshes: 1, maxExpansions: 1_000 },
      };
      service.startAutomatic({ requests: [mixed, mixed], automaticStages: 2 });
      expect(workers[0].request).toEqual({ ...mixed, splitGoals: 'early' });
      workers[0].emit(type === 'result' ? { type, result } : { type, message: 'Failed' });
      expect(workers[0].terminated).toBe(true);
      expect(workers[1].request).toEqual(mixed);
      expect(service.stage()).toBe(0);
      expect(service.result()).toBeNull();
      expect(service.error()).toBeNull();
    },
  );

  it.each(['found', 'search-limit'] as const)(
    'keeps a usable ordinary plan while the refresh-saving pass returns %s',
    (status) => {
      const service = TestBed.inject(FairyPlannerService);
      const automatic: FairySearchRequest = {
        ...request,
        goals: { skills: 'all' },
        limits: { maxActions: 2500, maxAdditionalRefreshes: 25, maxExpansions: 250 },
      };
      const search = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
      const fixture = search.next().value;
      if (!('status' in fixture) || fixture.status !== 'found')
        throw new Error('Expected a plan fixture');
      const initial = {
        ...fixture,
        searchMethod: 'guided-phases' as const,
        replay: { ...fixture.replay, cost: { additionalRefreshes: 17, foodPieces: 694 } },
      };
      const shorter = {
        ...initial,
        replay: { ...initial.replay, cost: { additionalRefreshes: 15, foodPieces: 644 } },
      };

      service.startAutomatic({ requests: [automatic, automatic], automaticStages: 2 });
      workers[0].emit({ type: 'result', result: initial });
      expect(service.result()).toBe(initial);
      expect(service.running()).toBe(true);
      expect(workers[1].request).toEqual({
        ...automatic,
        refreshSaving: true,
        limits: { ...automatic.limits, maxAdditionalRefreshes: 16, maxExpansions: 150 },
      });

      workers[1].emit({ type: 'result', result: status === 'found' ? shorter : result });
      const best = status === 'found' ? shorter : initial;
      expect(service.result()).toBe(best);
      expect(service.stage()).toBe(0);
      expect(service.canContinue()).toBe(false);
      expect(workers[2].request).toEqual({
        ...automatic,
        foodLimit: best.replay.cost.foodPieces - 1,
        limits: { ...automatic.limits, maxExpansions: 32 },
      });
      service.acceptResult();
      expect(service.result()).toBe(best);
      expect(service.running()).toBe(false);
    },
  );

  it('runs one bounded food search without escalating when that search reaches its limit', () => {
    const service = TestBed.inject(FairyPlannerService);
    const automatic = {
      ...request,
      limits: { maxActions: 100, maxAdditionalRefreshes: 2, maxExpansions: 250 },
    };
    const search = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
    let next = search.next();
    while (!next.done) next = search.next();
    if (next.value.status !== 'found') throw new Error('Expected a plan fixture');
    const normal = {
      ...next.value,
      replay: { ...next.value.replay, cost: { additionalRefreshes: 1, foodPieces: 40 } },
    };

    service.startAutomatic({ requests: [automatic, automatic], automaticStages: 2 });
    workers[0].emit({ type: 'result', result: normal });
    expect(workers[1].request).toEqual({
      ...automatic,
      foodLimit: 39,
      limits: { ...automatic.limits, maxExpansions: 32 },
    });
    expect(service.result()).toBe(normal);
    expect(service.seekingLessFood()).toBe(true);
    workers[1].emit({ type: 'result', result });
    expect(workers).toHaveLength(2);
    expect(service.result()).toBe(normal);
    expect(service.running()).toBe(false);
    expect(service.canContinue()).toBe(false);
  });

  it('keeps alternatives that need less of a specific food variety', () => {
    const service = TestBed.inject(FairyPlannerService);
    const search = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
    let next = search.next();
    while (!next.done) next = search.next();
    if (next.value.status !== 'found') throw new Error('Expected a plan fixture');
    const fixture = next.value;
    const shorter = {
      ...fixture,
      replay: {
        ...fixture.replay,
        cost: { additionalRefreshes: 1, foodPieces: 2 },
        foodNeeded: [{ foodId: 'meat-gold' as const, quantity: 2 }],
      },
    };
    const lessGold = {
      ...fixture,
      replay: {
        ...fixture.replay,
        cost: { additionalRefreshes: 1, foodPieces: 3 },
        foodNeeded: [{ foodId: 'meat-bronze' as const, quantity: 3 }],
      },
    };
    service.start(request);
    workers[0].emit({ type: 'candidate', result: shorter });
    workers[0].emit({ type: 'result', result: lessGold });
    expect(service.planChoices()).toEqual([shorter, lessGold]);
    expect(service.result()).toBe(shorter);
  });

  it('offers fewer refreshes and less farming as separate inventory plans', () => {
    const service = TestBed.inject(FairyPlannerService);
    const inventoryRequest: FairySearchRequest = {
      ...request,
      resources: { ...request.resources, mode: 'inventory', inventory: [], allowFarming: true },
    };
    const search = generateFairyTrainingPlan(inventoryRequest, { foods: fairyFoods, skills: fairySkills });
    let next = search.next();
    while (!next.done) next = search.next();
    if (next.value.status !== 'found') throw new Error('Expected a plan fixture');
    const fixture = next.value;
    const candidate = (additionalRefreshes: number, farmedPieces: number, foodPieces = 100) => ({
      ...fixture,
      replay: { ...fixture.replay, cost: { additionalRefreshes, farmedPieces, foodPieces } },
    });
    const fewerRefreshes = candidate(4, 30);
    const lessFarming = candidate(5, 20);
    const dominated = candidate(6, 25);
    const lessFood = candidate(5, 21, 70);

    service.start(inventoryRequest);
    workers[0].emit({ type: 'candidate', result: fewerRefreshes });
    workers[0].emit({ type: 'candidate', result: dominated });
    workers[0].emit({ type: 'candidate', result: lessFood });
    workers[0].emit({ type: 'result', result: lessFarming });
    expect(service.planChoices()).toEqual([lessFarming, lessFood, fewerRefreshes]);
    expect(service.result()).toBe(lessFarming);
    service.selectPlan(fewerRefreshes);
    expect(service.result()).toBe(fewerRefreshes);
  });

  it('retains a plan that requires more pieces but uses fewer farm families', () => {
    const service = TestBed.inject(FairyPlannerService);
    const search = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
    const fixture = search.next().value;
    if (!('status' in fixture) || fixture.status !== 'found')
      throw new Error('Expected a plan fixture');
    const fewerPieces = {
      ...fixture,
      replay: {
        ...fixture.replay,
        cost: { additionalRefreshes: 0, foodPieces: 2, farmedPieces: 2 },
        foodToFarm: [
          { foodId: 'meat-gold' as const, quantity: 1 },
          { foodId: 'bee-larvae-gold' as const, quantity: 1 },
        ],
      },
    };
    const fewerFamilies = {
      ...fixture,
      replay: {
        ...fixture.replay,
        cost: { additionalRefreshes: 0, foodPieces: 3, farmedPieces: 3 },
        foodToFarm: [
          { foodId: 'meat-bronze' as const, quantity: 1 },
          { foodId: 'meat-gold' as const, quantity: 2 },
        ],
      },
    };
    service.start(request);
    workers[0].emit({ type: 'candidate', result: fewerPieces });
    workers[0].emit({ type: 'result', result: fewerFamilies });
    expect(service.planChoices()).toEqual([fewerPieces, fewerFamilies]);
    expect(service.result()).toBe(fewerPieces);
    service.selectPlan(fewerFamilies);
    expect(service.result()).toBe(fewerFamilies);
  });

  it('keeps an explicit plan choice while later candidates arrive', () => {
    const service = TestBed.inject(FairyPlannerService);
    const search = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
    let next = search.next();
    while (!next.done) next = search.next();
    if (next.value.status !== 'found') throw new Error('Expected a plan fixture');
    const fixture = next.value;
    const candidate = (additionalRefreshes: number, foodPieces: number) => ({
      ...fixture,
      replay: { ...fixture.replay, cost: { additionalRefreshes, foodPieces } },
    });
    const fewerRefreshes = candidate(4, 100);
    const lessFood = candidate(5, 60);
    const replacement = candidate(5, 50);

    service.start(request);
    workers[0].emit({ type: 'candidate', result: fewerRefreshes });
    workers[0].emit({ type: 'candidate', result: lessFood });
    expect(service.planChoices()).toEqual([fewerRefreshes, lessFood]);
    service.selectPlan(lessFood);
    workers[0].emit({ type: 'result', result: replacement });
    expect(service.result()).toBe(lessFood);
    expect(service.planChoices()).toContain(replacement);
    service.selectPlan(replacement);
    expect(service.planChoices()).toEqual([fewerRefreshes, replacement]);
    service.acceptResult();
    expect(service.result()).toBe(replacement);
    expect(service.planChoices()).toHaveLength(0);
  });

  it('does not escalate incomplete results and clears automatic work on cancel or restore', () => {
    const service = TestBed.inject(FairyPlannerService);
    const plan = { requests: [request, request], automaticStages: 2 };
    service.startAutomatic(plan);
    workers[0].emit({ type: 'result', result: { ...result, status: 'incomplete' } });
    expect(workers).toHaveLength(1);
    expect(service.canContinue()).toBe(false);
    service.startAutomatic(plan);
    const old = workers[1];
    service.cancel();
    old.emit({ type: 'result', result });
    expect(workers).toHaveLength(2);
    expect(service.cancelled()).toBe(true);
    service.startAutomatic({ ...plan, automaticStages: 1 });
    workers[2].emit({ type: 'result', result });
    expect(service.canContinue()).toBe(true);
    service.restore(null);
    service.continueSearch();
    expect(workers).toHaveLength(3);
    expect(service.stage()).toBe(0);
    expect(service.restarted()).toBe(false);
  });
  it('invalidates a pending continuation even when no worker is running', () => {
    const service = TestBed.inject(FairyPlannerService);
    service.startAutomatic({ requests: [request, request], automaticStages: 1 });
    workers[0].emit({ type: 'result', result });
    expect(service.canContinue()).toBe(true);
    service.cancel();
    service.continueSearch();
    expect(service.canContinue()).toBe(false);
    expect(workers).toHaveLength(1);
  });
  it('keeps a candidate available during improvement and freezes it when accepted', () => {
    const service = TestBed.inject(FairyPlannerService);
    const search = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
    let next = search.next();
    while (!next.done) next = search.next();
    if (next.value.status !== 'found') throw new Error('Expected empty fulfilled plan');
    const candidate = next.value;
    service.start(request);
    workers[0].emit({ type: 'candidate', result: candidate });
    expect(service.running()).toBe(true);
    expect(service.result()).toEqual(candidate);
    service.acceptResult();
    expect(workers[0].terminated).toBe(true);
    expect(service.running()).toBe(false);
    workers[0].emit({ type: 'result', result });
    expect(service.result()).toEqual(candidate);
  });
});
