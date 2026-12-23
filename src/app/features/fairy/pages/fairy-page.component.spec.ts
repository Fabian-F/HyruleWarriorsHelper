import { By } from '@angular/platform-browser';
import { FairySchoolComponent } from '../components/fairy-school.component';
import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FAIRY_DRAFT_KEY, loadFairyDraft } from '../services/fairy-draft';
import { fairyFoods } from '../../../../data/fairy/foods';
import { fairySkills } from '../../../../data/fairy/skills';
import { findFairyFoodRatioPlan } from '../../../../domain/fairy/fairy-food-ratio';
import { generateFairyFarmingPlan } from '../../../../domain/fairy/fairy-farming-planner';
import { generateFairyTrainingPlan } from '../../../../domain/fairy/fairy-planner';
import { generateSplitFairyPlan } from '../../../../domain/fairy/fairy-split-goal-planner';
import type { FairyWorkerRequest } from '../services/fairy-worker.model';
import { FAIRY_WORKER_FACTORY, type FairyWorkerPort } from '../services/fairy-planner.service';
import { FAIRY_SEARCH_LOG_PREFERENCE } from '../services/fairy-search-log';
import { FairyPageComponent } from './fairy-page.component';

class FakeWorker implements FairyWorkerPort {
  onmessage: FairyWorkerPort['onmessage'] = null;
  onerror: FairyWorkerPort['onerror'] = null;
  request: FairyWorkerRequest | null = null;
  terminated = false;
  postMessage(request: FairyWorkerRequest) {
    this.request = structuredClone(request);
  }
  terminate() {
    this.terminated = true;
  }
}
function setup(automatic = false) {
  const workers: FakeWorker[] = [];
  TestBed.configureTestingModule({
    imports: [FairyPageComponent],
    providers: [
      provideRouter([]),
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
  const fixture = TestBed.createComponent(FairyPageComponent);
  fixture.componentInstance.loadPreset('adventure-a3-fire');
  if (!automatic) fixture.componentInstance.planningMode.set('custom');
  fixture.detectChanges();
  return { fixture, page: fixture.componentInstance, workers };
}

function finish(worker: FakeWorker, messageType: 'result' | 'candidate' = 'result') {
  if (!worker.request) throw new Error('Missing request');
  const catalog = { foods: fairyFoods, skills: fairySkills };
  const generator = worker.request.splitGoals
    ? generateSplitFairyPlan(worker.request, catalog, undefined, worker.request.splitGoals)
    : generateFairyTrainingPlan(worker.request, catalog, { foodLimit: worker.request.foodLimit });
  let next = generator.next();
  while (!next.done) next = generator.next();
  if (next.value.status !== 'found') throw new Error(`No plan: ${next.value.status}`);
  worker.onmessage?.(
    new MessageEvent('message', { data: { type: messageType, result: next.value } }),
  );
  return next.value;
}

describe('My Fairy generator page integration', () => {
  const dialogPrototype = HTMLDialogElement.prototype;
  const dialogMethods = {
    showModal(this: HTMLDialogElement) {
      this.setAttribute('open', '');
    },
    close(this: HTMLDialogElement) {
      this.removeAttribute('open');
    },
  };
  const missingDialogMethods = (Object.keys(dialogMethods) as (keyof typeof dialogMethods)[]).filter(
    (method) => typeof dialogPrototype[method] !== 'function',
  );
  beforeEach(() => {
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    for (const method of missingDialogMethods) {
      Object.defineProperty(dialogPrototype, method, {
        value: dialogMethods[method],
        configurable: true,
        writable: true,
      });
    }
    const entries = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => entries.get(key) ?? null,
      setItem: (key: string, value: string) => {
        entries.set(key, value);
      },
      removeItem: (key: string) => {
        entries.delete(key);
      },
      clear: () => entries.clear(),
    });
  });
  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    for (const method of missingDialogMethods) Reflect.deleteProperty(dialogPrototype, method);
  });

  it('asks on entry, debounces edits and flushes pending input on pagehide', () => {
    const { fixture, page } = setup();
    const dialog = fixture.nativeElement.querySelector('.auto-save-dialog');
    expect(dialog.open).toBe(true);
    dialog.querySelector('.primary').click();
    vi.useFakeTimers();
    try {
      page.targetLevel.set(6);
      fixture.detectChanges();
      vi.advanceTimersByTime(400);
      page.targetLevel.set(7);
      fixture.detectChanges();
      vi.advanceTimersByTime(400);
      expect(localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();
      vi.advanceTimersByTime(100);
      expect(JSON.parse(localStorage.getItem(FAIRY_DRAFT_KEY)!)).toMatchObject({ targetLevel: 7 });
      page.targetLevel.set(8);
      window.dispatchEvent(new Event('pagehide'));
      expect(page.hasUnsavedChanges()).toBe(false);
      const reopened = TestBed.createComponent(FairyPageComponent);
      reopened.detectChanges();
      expect(reopened.nativeElement.querySelector('.auto-save-dialog').open).toBe(false);
      expect(reopened.componentInstance.targetLevel()).toBe(8);
    } finally {
      vi.useRealTimers();
    }
  });

  it('keeps the previous plan with its inputs when auto-saving edits', () => {
    const { fixture, page, workers } = setup();
    page.chooseAutoSaveEnabled(true);
    page.targetLevel.set(4);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.setInventoryQuantity('weird-egg-bronze', 5);
    page.calculate();
    finish(workers[0]);
    fixture.detectChanges();
    expect(page.confirmLeave()).toBe(true);
    expect(page.savedDraft()?.plan).toBeTruthy();
    page.targetLevel.set(6);
    page.changed();
    page.flushAutoSave();
    expect(page.savedDraft()?.plan).toBeNull();
    expect(page.hasPreviousPlan()).toBe(true);
    vi.mocked(window.confirm).mockReturnValue(true);
    expect(page.restorePreviousPlan()).toBe(true);
    expect(page.targetLevel()).toBe(4);
    expect(page.planner.result()?.status).toBe('found');
    page.deleteDraft();
    expect(page.restorePreviousPlan()).toBe(false);
  });

  it.each([
    ['koholint-island-g6-light', 5, 331, 6, 218],
    ['twilight-c7-darkness', 6, 405, 7, 251],
  ] as const)(
    'offers a choice for a real refresh and food trade-off on %s',
    (preset, earlyRefreshes, earlyFood, directRefreshes, directFood) => {
      const { fixture, page, workers } = setup(true);
      page.loadPreset(preset);
      page.applyBuild('magic-fountain-double-bombos');
      page.calculate();
      expect(workers[0].request?.splitGoals).toBe('early');
      const early = finish(workers[0]);
      fixture.detectChanges();
      expect(early.replay.cost).toEqual({
        additionalRefreshes: earlyRefreshes,
        foodPieces: earlyFood,
      });
      expect(page.planner.result()).toBe(early);
      expect(fixture.nativeElement.textContent).toContain('Use this plan now');
      expect(workers[1].request?.limits.maxExpansions).toBe(250);
      const direct = finish(workers[1]);
      fixture.detectChanges();
      expect(direct.replay.cost).toEqual({
        additionalRefreshes: directRefreshes,
        foodPieces: directFood,
      });
      expect(page.planner.result()).toBe(early);
      expect(page.planner.seekingLessFood()).toBe(true);
      expect(workers[2].request?.foodLimit).toBe(earlyFood - 1);
      const root: HTMLElement = fixture.nativeElement;
      const options = root.querySelectorAll<HTMLInputElement>('.plan-choices input[type=radio]');
      if (preset === 'koholint-island-g6-light') {
        expect(options).toHaveLength(2);
        expect(options[0].checked).toBe(true);
        const foodPlan = finish(workers[2]);
        expect(foodPlan.replay.cost).toEqual({ additionalRefreshes: 5, foodPieces: 200 });
        expect(page.planner.result()).toBe(foodPlan);
        expect(page.planner.running()).toBe(false);
        return;
      }
      expect(options).toHaveLength(2);
      expect(options[0].checked).toBe(true);
      expect(options[1].parentElement?.textContent).toContain('251 food pieces');
      options[1].click();
      fixture.detectChanges();
      expect(page.planner.result()).toBe(direct);
      expect(options[1].checked).toBe(true);
      expect(root.querySelector('.plan-choices')?.textContent).toContain('Gold');
      const foodPlan = finish(workers[2]);
      expect(foodPlan.replay.cost).toEqual({ additionalRefreshes: 6, foodPieces: 217 });
      expect(page.planner.result()).toBe(direct);
      page.completeStep(0);
      fixture.detectChanges();
      expect(page.completed()).toBe(1);
      expect(page.state()).toEqual(direct.replay.steps[0].state);
      expect(root.querySelector('.plan-choices')).toBeNull();
    },
    45_000,
  );

  it('generates a food-ratio alternative on request and keeps the original selectable', () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(7);
    for (const quality of ['bronze', 'silver', 'gold'] as const)
      page.toggleFood(`pegasus-seeds-${quality}`, true);
    page.calculate();
    workers[0].request = { ...workers[0].request!, strategy: 'exact' };
    const original = finish(workers[0], 'candidate');
    fixture.detectChanges();
    expect(original.replay.foodNeeded).toEqual([{ foodId: 'pegasus-seeds-gold', quantity: 2 }]);
    expect(workers).toHaveLength(1);

    const root: HTMLElement = fixture.nativeElement;
    expect(page.planner.running()).toBe(true);
    expect(root.querySelector('.food-ratio-editor')).toBeNull();
    workers[0].onmessage?.(
      new MessageEvent('message', { data: { type: 'result', result: original } }),
    );
    fixture.detectChanges();
    const editor = root.querySelector<HTMLDetailsElement>('.food-ratio-editor')!;
    editor.open = true;
    const generate = editor.querySelector<HTMLButtonElement>('.generate-food-ratio')!;
    expect(generate.disabled).toBe(true);
    for (const quality of ['bronze', 'silver', 'gold'] as const) {
      const field = editor.querySelector<HTMLInputElement>(`input[aria-label="${quality} ratio"]`)!;
      field.value = '1';
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    }
    expect(workers).toHaveLength(1);
    generate.click();
    fixture.detectChanges();
    expect(page.planner.searchingFoodRatio()).toBe(true);
    expect(page.planner.result()).toBe(original);

    const request = workers[1].request!;
    expect(request.foodRatioSearch?.target).toEqual({ bronze: 1, silver: 1, gold: 1 });
    const result = findFairyFoodRatioPlan(request, request.foodRatioSearch!, {
      foods: fairyFoods,
      skills: fairySkills,
    });
    expect(result?.replay.foodNeeded).toEqual([
      { foodId: 'pegasus-seeds-bronze', quantity: 1 },
      { foodId: 'pegasus-seeds-gold', quantity: 1 },
      { foodId: 'pegasus-seeds-silver', quantity: 1 },
    ]);
    workers[1].onmessage?.(new MessageEvent('message', { data: { type: 'food-ratio-result', result } }));
    fixture.detectChanges();
    expect(page.planner.result()).toBe(original);
    expect(root.querySelector('.plan-choices')?.textContent).toContain('+1 food vs. starting plan');
    const options = root.querySelectorAll<HTMLInputElement>('.plan-choices input[type=radio]');
    expect(options).toHaveLength(2);
    options[1].click();
    expect(page.planner.result()).toBe(result);
    options[0].click();
    expect(page.planner.result()).toBe(original);
  });

  it.each([4, 5])('keeps four stocked gold feedings when the ratio plan needs %i gold', (gold) => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(1 + 3 * gold);
    page.inventoryMode.set(true);
    page.setInventoryQuantity('pegasus-seeds-gold', 4);
    page.calculate();
    const initial = workers[0].request!;
    workers[0].request = {
      ...initial,
      strategy: 'exact',
      resources: { ...initial.resources, allowedFoods: ['pegasus-seeds-gold'] },
    };
    const baseline = finish(workers[0]);
    expect(baseline.replay.foodNeeded).toEqual([{ foodId: 'pegasus-seeds-gold', quantity: gold }]);
    page.completeStep(0);
    page.setFoodRatio('bronze', 1);
    fixture.detectChanges();
    const searchButton = (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>(
      '.generate-food-ratio',
    );
    expect(searchButton?.disabled).toBe(gold === 4);
    page.generateFoodRatioPlan();
    const request = workers[1].request!;
    expect(request.foodRatioSearch?.completed).toBe(1);
    const result = findFairyFoodRatioPlan(request, request.foodRatioSearch!, {
      foods: fairyFoods,
      skills: fairySkills,
    });
    if (gold === 4) {
      expect(result).toBeNull();
    } else {
      expect(result?.actions.slice(0, 4)).toEqual(baseline.actions.slice(0, 4));
      expect(result?.replay.foodToFarm).toEqual([{ foodId: 'pegasus-seeds-bronze', quantity: 3 }]);
    }
  });

  it('clears an interrupted gold replacement scan when the ratio search is cancelled', async () => {
    const { page, workers } = setup();
    page.targetLevel.set(13);
    page.toggleFood('pegasus-seeds-gold', true);
    page.toggleFood('pegasus-seeds-bronze', true);
    page.calculate();
    const original = finish(workers[0]);
    expect(original.actions).toHaveLength(4);

    const scan = page.checkMissingFoodAlternatives('pegasus-seeds-gold');
    expect(page.missingFoodAlternatives()?.busy).toBe(true);
    page.setFoodRatio('bronze', 1);
    page.generateFoodRatioPlan();
    expect(page.planner.searchingFoodRatio()).toBe(true);
    await scan;
    page.planner.cancelFoodRatioSearch();

    expect(page.planner.result()).toBe(original);
    expect(page.missingFoodAlternatives()).toBeNull();
    await page.checkMissingFoodAlternatives('pegasus-seeds-gold');
    expect(page.missingFoodAlternatives()).toMatchObject({ busy: false });
    expect(page.missingFoodAlternatives()?.options).toHaveLength(1);
  });

  it('finds a replacement from a known gold shortfall and shows its own shortage', () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(4);
    for (const id of [
      'pegasus-seeds-gold',
      'pegasus-seeds-bronze',
      'pegasus-seeds-silver',
    ] as const)
      page.toggleFood(id, true);
    page.calculate();
    workers[0].request = { ...workers[0].request!, strategy: 'exact' };
    const original = finish(workers[0]);
    expect(original.actions).toEqual([{ type: 'feed', foodId: 'pegasus-seeds-gold' }]);
    expect(page.stale()).toBe(false);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    root.querySelector<HTMLButtonElement>('#plan-tab-food')!.click();
    fixture.detectChanges();
    const dialog = root.querySelector<HTMLDialogElement>('.food-dialog')!;
    dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''));
    dialog.close = vi.fn(() => dialog.removeAttribute('open'));
    root.querySelector<HTMLButtonElement>('.food-requirement-tile')!.click();
    fixture.detectChanges();
    const amounts = dialog.querySelector('.food-stock-amounts')!;
    const stock = amounts.querySelector('input')!;
    expect(stock.value).toBe('');
    expect(stock.placeholder).toBe('-');
    expect(amounts.querySelector('strong')?.textContent?.trim()).toBe('1');
    expect(dialog.textContent).toContain('Check alternatives for Step 1-1');
    const enterStock = (selector: string, amount: string) => {
      const field = root.querySelector<HTMLInputElement>(selector)!;
      field.value = amount;
      field.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    enterStock('.food-dialog .food-dialog-stock input[type=number]', '0');
    expect(page.quantities()['pegasus-seeds-gold']).toBe(0);
    const row = root.querySelector('.missing-food-alternatives')!;
    row.querySelector<HTMLButtonElement>('button')!.click();
    fixture.detectChanges();
    expect(row.textContent).toContain('1 less gold to obtain');
    expect(row.textContent).toContain('Step 1-1:');
    enterStock('.replacement-option:nth-child(1) input', '3');
    enterStock('.replacement-option:nth-child(2) input', '1');
    const bronze = row.querySelector('.replacement-option[data-quality="bronze"]')!;
    const silver = row.querySelector('.replacement-option[data-quality="silver"]')!;
    expect(bronze.querySelector('.replacement-amount')?.textContent).toContain('3x bronze');
    expect(bronze.querySelector('.replacement-stock')?.textContent).toContain('Covered by stock');
    expect(silver.querySelector('.replacement-amount')?.textContent).toContain('2x silver');
    expect(silver.querySelector('.replacement-stock')?.textContent).toContain('1 extra to obtain');
    row.querySelector<HTMLButtonElement>('.replacement-option > button')!.click();
    fixture.detectChanges();
    expect(root.querySelector('.missing-food-alternatives')).toBeNull();
    expect(page.planner.result()).toMatchObject({
      status: 'found',
      replay: { foodNeeded: [{ foodId: 'pegasus-seeds-bronze', quantity: 3 }] },
    });
    expect(page.quantity('pegasus-seeds-bronze')).toBe(3);
  });

  it('checks a gold feeding from the food list and executes the revised plan from stock', () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(4);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.setInventoryQuantity('pegasus-seeds-gold', 1);
    page.setInventoryQuantity('pegasus-seeds-bronze', 2);
    page.setInventoryQuantity('pegasus-seeds-silver', 2);
    page.calculate();
    const original = finish(workers[0]);
    expect(original.actions).toEqual([{ type: 'feed', foodId: 'pegasus-seeds-gold' }]);
    fixture.detectChanges();

    const root: HTMLElement = fixture.nativeElement;
    const exact = root.querySelector<HTMLDetailsElement>('.current-task .exact-actions')!;
    exact.open = true;
    exact.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    const controls = exact.querySelectorAll<HTMLButtonElement>(
      '.individual-action-controls button',
    );
    expect(controls[0].textContent?.trim()).toBe('Alternatives');
    expect(controls[1].querySelector('hwh-icon')).not.toBeNull();
    controls[0].click();
    fixture.detectChanges();
    expect(exact.querySelector('.step-alternative-preview .replacement-option')).not.toBeNull();

    root.querySelector<HTMLButtonElement>('#plan-tab-food')!.click();
    fixture.detectChanges();
    const dialog = root.querySelector<HTMLDialogElement>('.food-dialog')!;
    dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''));
    dialog.close = vi.fn(() => dialog.removeAttribute('open'));
    root.querySelector<HTMLButtonElement>('.food-requirement-tile')!.click();
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.food-dialog .food-alternatives button')!.click();
    fixture.detectChanges();
    const options = page.foodAlternatives()?.options;
    expect(options?.map(({ quality, quantity }) => [quality, quantity])).toEqual([['silver', 2]]);
    root.querySelector<HTMLButtonElement>('.food-dialog .food-alternatives div button')!.click();
    fixture.detectChanges();

    const revised = page.planner.result();
    expect(revised?.status).toBe('found');
    if (revised?.status !== 'found') return;
    expect(revised.actions).toEqual([
      { type: 'feed', foodId: 'pegasus-seeds-silver' },
      { type: 'feed', foodId: 'pegasus-seeds-silver' },
    ]);
    expect(root.querySelector('.procurement')?.textContent).toContain('2 food pieces');
    expect(page.quantity('pegasus-seeds-silver')).toBe(2);
    page.completeStep(0);
    expect(page.quantity('pegasus-seeds-silver')).toBe(1);
    expect(page.quantity('pegasus-seeds-gold')).toBe(1);
    page.saveDraft();
    page.restoreDraft();
    expect(page.planner.result()).toMatchObject({
      status: 'found',
      actions: revised.actions,
    });
    expect(page.completed()).toBe(1);
    expect(page.quantity('pegasus-seeds-silver')).toBe(1);
  });

  it('completes in order, consumes stock once and replans from corrected state while preserving history', () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(4);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.toggleFood('weird-egg-bronze', true);
    page.setQuantity('weird-egg-bronze', 3);
    page.setQuantity('meat-bronze', 8);
    page.calculate();
    const result = finish(workers[0]);
    fixture.detectChanges();
    page.completeStep(1);
    expect(page.completed()).toBe(0);
    const root: HTMLElement = fixture.nativeElement;
    const exact = root.querySelector<HTMLDetailsElement>('hwh-fairy-result .steps .exact-actions')!;
    exact.open = true;
    exact.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.individual-action')?.click();
    fixture.detectChanges();
    expect(page.completed()).toBe(1);
    expect(page.state()).toEqual(result.replay.steps[0].state);
    expect(page.quantity('weird-egg-bronze')).toBe(2);
    expect(page.quantity('meat-bronze')).toBe(8);
    expect(page.stale()).toBe(false);
    page.completeStep(0);
    expect(page.quantity('weird-egg-bronze')).toBe(2);
    expect(page.historySteps()).toHaveLength(1);
    page.setLevel(3); // Actual game observation overrides the earlier prediction.
    page.completeStep(1);
    expect(page.quantity('weird-egg-bronze')).toBe(2);
    expect(page.stale()).toBe(true);
    page.calculate();
    expect(workers[1].request?.initialState.level).toBe(3);
    expect(workers[1].request?.resources).toMatchObject({
      inventory: [{ foodId: 'weird-egg-bronze', quantity: 2 }],
    });
    fixture.detectChanges();
    expect(root.querySelectorAll('.completed-history')).toHaveLength(1);
    const remaining = finish(workers[1]);
    expect(remaining.actions).toHaveLength(1);
    expect(page.completed()).toBe(0);
    fixture.detectChanges();
    const history = root.querySelector<HTMLDetailsElement>('#plan-panel-training .completed-history')!;
    expect(root.querySelectorAll('.completed-history')).toHaveLength(1);
    history.open = true;
    history.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    expect(history.textContent).toContain('Completed steps - 1');
    expect(history?.textContent).toContain('Level 1 -> 2');
    page.completeStep(0);
    page.completeStep(1);
    expect(page.state().level).toBe(4);
    expect(page.quantity('weird-egg-bronze')).toBe(1);
    expect(page.historySteps()).toHaveLength(2);
    expect(page.historySteps()[0].state.level).toBe(2);
    expect(page.historySteps()[1].before.level).toBe(3);
    expect(page.history().map((segment) => segment.initialState.level)).toEqual([1, 3]);
    page.saveDraft();
    const restored = TestBed.createComponent(FairyPageComponent).componentInstance;
    restored.restoreDraft();
    expect(restored.state()).toEqual(page.state());
    expect(restored.historySteps()).toEqual(page.historySteps());
    expect(restored.quantity('weird-egg-bronze')).toBe(1);
    expect(restored.planner.result()).toMatchObject({ status: 'found', actions: remaining.actions });
    expect(restored.completed()).toBe(1);
    restored.calculate();
    expect(finish(workers[2]).actions).toEqual([]);
    restored.completeStep(0);
    expect(restored.historySteps()).toHaveLength(2);
  });

  it('automatically restores plan progress and continues without repeating completed food', () => {
    const { fixture: originalFixture, page, workers } = setup();
    expect(originalFixture.nativeElement.querySelector('.diagnostics-status')).toBeNull();
    page.targetLevel.set(4);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.toggleFood('weird-egg-bronze', true);
    page.setQuantity('weird-egg-bronze', 3);
    page.calculate();
    const original = finish(workers[0]);
    originalFixture.detectChanges();
    expect(originalFixture.nativeElement.textContent).toContain('Search diagnostics');
    page.completeStep(0);
    const dialog: HTMLDialogElement = originalFixture.nativeElement.querySelector('.auto-save-dialog');
    expect(dialog.open).toBe(true);
    dialog.querySelector('button')!.click();
    expect(dialog.open).toBe(false);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();
    page.saveDraft();
    const backup = window.localStorage.getItem(FAIRY_DRAFT_KEY);
    const fixture = TestBed.createComponent(FairyPageComponent);
    const restored = fixture.componentInstance;
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.diagnostics-status')).toBeNull();
    const result = restored.planner.result();
    expect(result).toMatchObject({
      status: 'found',
      optimality: 'not-proven',
      actions: original.actions,
    });
    expect(workers).toHaveLength(1);
    expect(restored.stale()).toBe(false);
    expect(restored.completed()).toBe(1);
    expect(restored.hasUnsavedChanges()).toBe(false);
    restored.setLevel(7);
    expect(restored.hasUnsavedChanges()).toBe(true);
    expect(restored.restoreDraft()).toBe(true);
    expect(restored.hasUnsavedChanges()).toBe(false);
    expect(restored.saveChanges().map(({ status }) => status)).toEqual([
      'Unchanged', 'Unchanged', 'Unchanged',
    ]);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(backup);
    fixture.detectChanges();
    expect(restored.state().level).toBe(2);
    expect(restored.quantity('weird-egg-bronze')).toBe(2);
    expect(fixture.nativeElement.textContent).toContain('Search optimality has not been rechecked');
    const exact = fixture.nativeElement.querySelector(
      'hwh-fairy-result .steps .exact-actions',
    ) as HTMLDetailsElement;
    exact.open = true;
    exact.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.individual-action') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.auto-save-dialog').open).toBe(false);
    expect(restored.autoSaveEnabled()).toBe(false);
    expect(restored.state().level).toBe(3);
    expect(restored.quantity('weird-egg-bronze')).toBe(1);
    expect(restored.historySteps()).toHaveLength(2);
    restored.completeStep(0);
    expect(restored.quantity('weird-egg-bronze')).toBe(1);
    restored.completeStep(2);
    expect(restored.state()).toEqual(original.replay.finalState);
    expect(restored.quantity('weird-egg-bronze')).toBe(0);
    expect(restored.historySteps()).toHaveLength(3);
  });

  it('discards unusable plans while keeping inputs and history, and never trusts saved proof fields', () => {
    const { page, workers } = setup();
    page.targetLevel.set(3);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.toggleFood('weird-egg-bronze', true);
    page.setQuantity('weird-egg-bronze', 2);
    page.calculate();
    finish(workers[0]);
    page.completeStep(0);
    page.saveDraft();
    const valid = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    const variants = [
      { ...valid, plan: { ...valid.plan, actions: [{ type: 'feed', foodId: 'bad-food' }] } },
      { ...valid, plan: { ...valid.plan, actions: [] } }, // Does not meet level 3.
      { ...valid, plan: { ...valid.plan, actions: [{ type: 'refresh' }] } }, // Level 2 cannot refresh.
      { ...valid, unlockedFoodFamilies: [] },
      { ...valid, quantities: { 'weird-egg-bronze': 0 } },
      { ...valid, maxActions: 0 },
      { ...valid, points: { ...valid.points, fire: null } },
    ];
    for (const invalid of variants) {
      const raw = JSON.stringify(invalid);
      window.localStorage.setItem(FAIRY_DRAFT_KEY, raw);
      page.restoreDraft();
      expect(page.state()).toEqual(valid.state);
      expect(page.historySteps()).toHaveLength(1);
      expect(page.planner.result()).toBeNull();
      expect(page.storageMessage()).toContain('plan failed validation');
      expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(raw);
      page.completeStep(0);
      expect(page.state().level).toBe(2);
    }
    window.localStorage.setItem(
      FAIRY_DRAFT_KEY,
      JSON.stringify({
        ...valid,
        plan: {
          ...valid.plan,
          optimality: 'proven-within-limits',
          replay: { finalState: { level: 99 } },
        },
      }),
    );
    page.restoreDraft();
    expect(page.planner.result()).toMatchObject({
      status: 'found',
      optimality: 'not-proven',
      replay: { finalState: { level: 3 } },
    });
  });

  it('preserves exact traits and stronger lower bounds when applying weaker School readings', () => {
    const { page } = setup();
    page.setCurrent('friendly', 120);
    page.applyTraitReadings([{ trait: 'sparkly', value: null, minimum: 110 }]);
    const revision = page.revision();
    page.applyTraitReadings([
      { trait: 'friendly', value: null, minimum: 100 },
      { trait: 'sparkly', value: null, minimum: 90 },
    ]);
    expect(page.currentValue('friendly')).toBe(120);
    expect(page.state().activeTraits).toContainEqual({ trait: 'sparkly', value: null, minimum: 110 });
    expect(page.revision()).toBe(revision);
  });

  it('restores and completes a magic-threshold action under the standard rules', () => {
    const { page, workers } = setup();
    page.setLevel(24);
    page.targetLevel.set(25);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    finish(workers[0]);
    page.saveDraft();
    expect(page.restoreDraft()).toBe(true);
    expect(page.planner.result()?.status).toBe('found');
    page.completeStep(0);
    expect(page.state().magic.effects[0]).toBe('bombos');
    expect(page.state().level).toBe(25);
  });

  it('restores the current inputs and history of a stale plan', () => {
    const { page, workers } = setup();
    page.targetLevel.set(3);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    finish(workers[0]);
    page.completeStep(0);
    page.setCurrent('valiant', 99);
    page.saveDraft();
    const saved = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    expect(saved.plan).toBeNull();
    page.restoreDraft();
    expect(page.historySteps()).toHaveLength(1);
    expect(page.currentValue('valiant')).toBe(99);
    expect(page.planner.result()).toBeNull();
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(JSON.stringify(saved));
  });

  it('explains and confirms a refresh that clears unknown magic and restores its undo', () => {
    const { fixture, page, workers } = setup();
    page.setLevel(99);
    page.targetMagic.set(true);
    page.toggleFood('meat-gold', true);
    page.maxExpansions.set(1000);
    page.calculate();
    expect(finish(workers[0]).actions[0].type).toBe('refresh');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('This refresh clears unknown magic effects');
    page.completeStep(0);
    expect(page.completed()).toBe(1);
    expect(page.state().level).toBe(1);
    page.saveDraft();
    page.restoreDraft();
    expect(page.completed()).toBe(1);
    page.undoCompletion(0);
    expect(page.state().level).toBe(99);
    expect(page.state().magic.effects).toEqual([null, null]);
  });

  it('records a refresh swap, retains learned skills and continues feeding with reset magic', () => {
    const { page, workers } = setup();
    page.setLevel(99);
    page.setState('activeTraits', [
      { trait: 'valiant', value: 0 },
      { trait: 'friendly', value: 0 },
      { trait: 'sparkly', value: 0 },
      { trait: 'shrewd', value: 0 },
      { trait: 'resolute', value: 0 },
    ]);
    page.setBase('valiant', 50);
    page.setBase('smiley', 50);
    page.setEffect(0, 'bombos');
    page.setEffect(1, 'bombos');
    page.toggleTarget('dream-sphere', true);
    page.targetLevel.set(2);
    page.maxActions.set(2);
    page.maxExpansions.set(1000);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    const result = finish(workers[0]);
    expect(result.actions[0].type).toBe('refresh');
    page.saveDraft();
    page.restoreDraft();
    expect(page.restoredPlan()).toBe(true);
    page.completeStep(0);
    expect(page.state().level).toBe(1);
    expect(page.state().refreshCount).toBe(1);
    expect(page.state().knownSkills).toContain('dream-sphere');
    expect(page.state().knownSkills).toContain('heart-bonds');
    expect(page.state().magic).toEqual({
      effects: [null, null],
      progress: {
        kind: 'developing',
        points: { fire: 0, water: 0, lightning: 0, light: 0, darkness: 0 },
      },
    });
    expect(page.points().fire).toBe(0);
    page.completeStep(1);
    expect(page.state()).toEqual(result.replay.finalState);
    expect(page.historySteps()).toHaveLength(2);
    page.saveDraft();
    const restored = TestBed.createComponent(FairyPageComponent).componentInstance;
    restored.restoreDraft();
    expect(restored.historySteps()).toEqual(page.historySteps());
  });

  it('rejects execution history that is malformed or cannot be simulated', () => {
    const { page, workers } = setup();
    page.targetLevel.set(2);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    finish(workers[0]);
    page.completeStep(0);
    page.saveDraft();
    const valid = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    for (const history of [
      [null],
      [{ ...valid.history[0], actions: [{ type: 'feed', foodId: 'bad-id' }] }],
      [{ ...valid.history[0], resources: null }],
      [
        {
          ...valid.history[0],
          resources: { ...valid.history[0].resources, mode: 'inventory', inventory: [] },
        },
      ],
    ]) {
      window.localStorage.setItem(FAIRY_DRAFT_KEY, JSON.stringify({ ...valid, history }));
      page.restoreDraft();
      expect(page.storageMessage()).toContain('damaged');
      expect(page.historySteps()).toHaveLength(1);
    }
  });

  it('applies an editable build through the UI, preserves progress and saves the customized goals', () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(2);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.toggleFood('weird-egg-bronze', true);
    page.setQuantity('weird-egg-bronze', 4);
    page.calculate();
    finish(workers[0]);
    page.completeStep(0);
    const state = structuredClone(page.state());
    const history = structuredClone(page.history());
    page.allSkills.set(true);
    page.calculate();
    expect(page.planner.running()).toBe(true);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const use = [...root.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Use Magic Fountain+'),
    );
    expect(use).toBeDefined();
    use?.click();
    expect(workers[1].terminated).toBe(true);
    expect(page.targetSkills()).toEqual(['magic-fountain-plus']);
    expect(page.allSkills()).toBe(false);
    expect(page.build()).toBe(true);
    expect(page.targetMagic()).toBe(true);
    expect(page.firstMagic()).toBe('bombos');
    expect(page.secondMagic()).toBe('bombos');
    expect(page.targetLevel()).toBeNull();
    expect(page.state()).toEqual(state);
    expect(page.history()).toEqual(history);
    expect(page.quantity('weird-egg-bronze')).toBe(3);
    page.toggleTarget('heart-bonds', true);
    page.secondMagic.set('shade');
    page.changed();
    page.saveDraft();
    page.applyBuild('magic-fountain-double-bombos');
    page.restoreDraft();
    expect(page.targetSkills()).toEqual(['magic-fountain-plus', 'heart-bonds']);
    expect(page.secondMagic()).toBe('shade');
    page.calculate();
    expect(workers[2].request?.goals).toEqual({
      skills: ['magic-fountain-plus', 'heart-bonds'],
      buildSkills: ['magic-fountain-plus'],
      magic: ['bombos', 'shade'],
    });
  });

  it('renders a guided all-skills route with its limitations and keeps it executable after saving', () => {
    const { fixture, page, workers } = setup();
    page.loadPreset('adventure-l8-darkness');
    page.allSkills.set(true);
    page.maxActions.set(407);
    page.maxRefreshes.set(11);
    page.maxExpansions.set(1000);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.allowCrystals.set(true);
    page.toggleFood('gratitude-crystal-darkness-gold', true);
    page.setQuantity('gratitude-crystal-darkness-gold', 396);
    page.calculate();
    const result = finish(workers[0]);
    fixture.detectChanges();
    expect(result.searchMethod).toBe('guided-phases');
    expect(result.optimality).toBe('not-proven');
    expect(fixture.nativeElement.textContent).toContain('Guided phase search');
    expect(fixture.nativeElement.textContent).toContain('phase candidates');
    expect(fixture.nativeElement.textContent).toContain('Valid plan. Optimality is not proven.');
    page.completeStep(0);
    page.saveDraft();
    page.restoreDraft();
    expect(page.planner.result()).toMatchObject({ status: 'found', optimality: 'not-proven' });
    expect(page.completed()).toBe(1);
    expect(page.historySteps()).toHaveLength(1);
    page.completeStep(1);
    expect(page.historySteps()).toHaveLength(2);
    expect(page.quantity('gratitude-crystal-darkness-gold')).toBe(394);
  });

  it('automatically restores incomplete drafts, goals, and excluded stock across component recreation', () => {
    const { page } = setup();
    page.loadPreset('');
    page.setPoint('fire', 20);
    page.setBase('shrewd', 37);
    page.targetLevel.set(70);
    page.targetMagic.set(true);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.toggleFood('weird-egg-bronze', true);
    page.setQuantity('weird-egg-bronze', 5);
    page.setQuantity('meat-bronze', null);
    page.saveDraft();
    const fixture = TestBed.createComponent(FairyPageComponent);
    const restored = fixture.componentInstance;
    fixture.detectChanges();
    expect(restored.state()).toEqual(page.state());
    expect(restored.state().knownSkills).toBeNull();
    expect(restored.points().fire).toBe(20);
    expect(restored.points().water).toBeNull();
    expect(restored.targetLevel()).toBe(70);
    expect(restored.targetMagic()).toBe(true);
    expect(restored.allowedFoods()).toEqual(['weird-egg-bronze']);
    expect(restored.quantity('meat-bronze')).toBeNull();
    expect(restored.quantity('weird-egg-bronze')).toBe(5);
    expect(restored.planner.result()).toBeNull();
    expect(restored.planner.running()).toBe(false);
    restored.deleteDraft();
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();
    expect(restored.points().fire).toBe(20);
  });

  it('rejects corrupt, incompatible and malformed storage without changing inputs or stored data', () => {
    const { page } = setup();
    page.saveDraft();
    const valid = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    for (const invalid of [
      '{',
      JSON.stringify({ ...valid, version: valid.version + 1 }),
      JSON.stringify({ ...valid, state: null }),
      JSON.stringify({ ...valid, targetSkills: ['unknown-skill'] }),
      JSON.stringify({ ...valid, quantities: { unknown: 5 } }),
      JSON.stringify({ ...valid, points: {} }),
    ]) {
      const before = structuredClone(page.state());
      window.localStorage.setItem(FAIRY_DRAFT_KEY, invalid);
      page.restoreDraft();
      expect(page.state()).toEqual(before);
      expect(page.storageMessage()).toContain('damaged');
      expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(invalid);
    }
  });

  it('reports unavailable storage and cancels a running calculation when restoring', () => {
    const { page, workers } = setup();
    page.saveDraft();
    page.targetLevel.set(2);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    page.restoreDraft();
    expect(workers[0].terminated).toBe(true);
    expect(page.planner.cancelled()).toBe(false);
    expect(page.targetLevel()).toBeNull();
    const fail = () => {
      throw new Error('Blocked');
    };
    expect(loadFairyDraft({ getItem: fail })).toEqual({ status: 'unavailable' });
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(fail);
    page.saveDraft();
    expect(page.storageMessage()).toContain('Saving failed');
    vi.spyOn(window.localStorage, 'removeItem').mockImplementation(fail);
    page.deleteDraft();
    expect(page.storageMessage()).toContain('could not be deleted');
  });

  it('renders a real preset, calculates a plan and marks it stale after editing', async () => {
    const { fixture, page, workers } = setup();
    const root: HTMLElement = fixture.nativeElement;
    const focus = vi.spyOn(HTMLElement.prototype, 'focus');
    expect(window.scrollTo).toHaveBeenCalledWith({ left: 0, top: 0, behavior: 'instant' });
    expect(root.textContent).toContain('source C-1');
    expect(root.textContent).toContain('app tile A3');
    page.targetLevel.set(2);
    page.toggleFood('weird-egg-bronze', true);
    fixture.detectChanges();
    const create = root.querySelector<HTMLButtonElement>('.calculate button.primary')!;
    expect(create.disabled).toBe(false);
    create.click();
    fixture.detectChanges();
    expect(root.querySelector('#create-plan-hint')?.textContent).toContain(
      'A plan calculation is already running.',
    );
    expect(root.querySelector('.plan-search-status')?.textContent).toContain(
      'Searching for a training plan',
    );
    expect(root.querySelector('.training-plan-panel.searching')).not.toBeNull();
    expect(workers).toHaveLength(1);
    const request = workers[0].request;
    if (!request) throw new Error('No worker request');
    const generator = generateFairyTrainingPlan(request, {
      foods: fairyFoods,
      skills: fairySkills,
    });
    let next = generator.next();
    while (!next.done) next = generator.next();
    expect(next.value.status).toBe('found');
    workers[0].onmessage?.(
      new MessageEvent('message', { data: { type: 'result', result: next.value } }),
    );
    fixture.detectChanges();
    await fixture.whenStable();
    expect(window.scrollTo).toHaveBeenCalledTimes(1);
    expect(focus).not.toHaveBeenCalled();
    expect(root.textContent).toContain('Fairy state');
    expect(root.textContent).toContain('Training steps');
    expect(create.disabled).toBe(true);
    expect(root.querySelector('#create-plan-hint')?.textContent).toContain(
      'The current plan already matches your settings.',
    );
    expect(root.querySelector('hwh-fairy-result')?.textContent).toContain('Final level 2');
    const level = [...root.querySelectorAll('label')]
      .find((label) => label.textContent?.trim().startsWith('Current level'))
      ?.querySelector('input');
    if (!level) throw new Error('No level input');
    level.value = '3';
    level.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.state().level).toBe(3);
    expect(page.stale()).toBe(true);
    expect(root.querySelector('#create-plan-hint')).toBeNull();
    const tabs = root.querySelector('[role="tablist"][aria-label="Plan views"]');
    expect(tabs?.previousElementSibling?.textContent).toContain('Inputs have changed');
    expect(create.disabled).toBe(false);
    create.click();
    finish(workers[1]);
    fixture.detectChanges();
    expect(root.textContent).not.toContain('Inputs have changed');
    expect(root.textContent).not.toContain('Plan calculated.');
    expect(create.disabled).toBe(true);
  });

  it('preserves partially entered element points and keeps unknown input explicit', () => {
    const { page } = setup();
    page.foodQuery.set('fire');
    expect(page.visibleFoods().some((food) => food.id === 'meat-bronze')).toBe(true);
    expect(page.visibleFoods().some((food) => food.id === 'weird-egg-bronze')).toBe(false);
    page.loadPreset('');
    expect(page.state().level).toBeNull();
    expect(page.state().knownSkills).toBeNull();
    page.setPoint('fire', 20);
    page.setPoint('light', 5);
    expect(page.points().fire).toBe(20);
    expect(page.state().magic.progress).toEqual({ kind: 'developing', points: null });
    page.setPoint('water', 0);
    page.setPoint('lightning', 0);
    page.setPoint('darkness', 0);
    expect(page.state().magic.progress).toEqual({
      kind: 'developing',
      points: {
        fire: 20,
        water: 0,
        lightning: 0,
        light: 5,
        darkness: 0,
      },
    });
    page.setPoint('light', null);
    expect(page.points().fire).toBe(20);
    expect(page.state().magic.progress).toEqual({ kind: 'developing', points: null });
  });

  it('cancels active work when inputs change without accepting a late result', () => {
    const { page, workers } = setup();
    page.targetLevel.set(2);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    expect(page.planner.running()).toBe(true);
    page.setBase('sparkly', null);
    expect(workers[0].terminated).toBe(true);
    expect(page.planner.cancelled()).toBe(true);
    workers[0].onmessage?.(
      new MessageEvent('message', { data: { type: 'error', message: 'Late error' } }),
    );
    expect(page.planner.error()).toBeNull();
  });
  it('plans fresh Loyla with no food or technical inputs and restores the remaining automatic plan', () => {
    const { page, fixture, workers } = setup(true);
    page.loadPreset('adventure-l8-darkness');
    page.allSkills.set(true);
    page.changed();
    expect(page.allowedFoods()).toEqual([]);
    page.calculate();
    expect(page.error()).toBeNull();
    expect(workers[0].request?.resources.allowedFoods).toHaveLength(
      fairyFoods.filter((food) => food.kind === 'food').length,
    );
    expect(workers[0].request?.resources.allowGratitudeCrystals).toBe(false);
    const result = finish(workers[0]);
    expect(result.compaction?.removedFoodSwitches).toBeGreaterThan(0);
    expect(result.replay.cost.additionalRefreshes).toBeLessThanOrEqual(22);
    expect(result.replay.cost.foodPieces).toBeLessThanOrEqual(894);
    page.planner.acceptResult();
    page.completeStep(0);
    page.saveDraft();
    const saved = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    expect(saved.version).toBe(1);
    const restored = TestBed.createComponent(FairyPageComponent).componentInstance;
    restored.restoreDraft();
    expect(restored.planningMode()).toBe('automatic');
    expect(restored.historySteps()).toHaveLength(1);
    expect(restored.planner.result()?.status).toBe('found');
    restored.completeStep(restored.completed());
    expect(restored.historySteps()).toHaveLength(2);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Plan food to obtain');
    expect(fixture.nativeElement.querySelector('.training-header')?.textContent).toContain('of 23');
    expect(fixture.nativeElement.querySelectorAll('.training-overview[open]')).toHaveLength(0);
    expect(fixture.nativeElement.querySelectorAll('.current-task')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).not.toContain('Maximum actions');
  }, 60_000);

  it('persists planning mode and exclusions', () => {
    const { page } = setup(true);
    page.personalRefreshes.set(0);
    page.excludedFoods.set(['meat-gold']);
    page.saveDraft();
    page.restoreDraft();
    expect(page.planningMode()).toBe('automatic');
    expect(page.personalRefreshes()).toBe(0);
    expect(page.excludedFoods()).toEqual(['meat-gold']);
  });

  it('previews and downloads the latest search log and honors the recording preference', () => {
    const { fixture, page, workers } = setup();
    const root = fixture.nativeElement as HTMLElement;
    const diagnostics = root.querySelector('.search-diagnostics')!;
    const recording = diagnostics.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    expect(recording.checked).toBe(true);
    expect(diagnostics.querySelector('[download]')).toBeNull();
    page.targetLevel.set(2);
    page.inventoryMode.set(true);
    page.setInventoryQuantity('weird-egg-bronze', 1);
    page.excludedFoods.set(['meat-gold']);
    page.calculate();
    workers[0].onmessage?.(
      new MessageEvent('message', {
        data: {
          type: 'progress',
          plannerBuild: 'worker-test.js',
          progress: {
            phase: 'Training plan search',
            budget: 200,
            expandedNodes: 1,
            frontierSize: 0,
            unresolvedTransitions: 0,
          },
        },
      }),
    );
    finish(workers[0]);
    fixture.detectChanges();
    diagnostics.querySelector('button')!.click();
    fixture.detectChanges();
    const preview = diagnostics.querySelector('textarea')!.value;
    const log = JSON.parse(preview);
    expect(log).toMatchObject({
      schemaVersion: 1,
      plannerBuild: 'worker-test.js',
      excludedFoods: ['meat-gold'],
      selectedPlan: { cost: { foodPieces: 1, farmedPieces: 0 } },
    });
    expect(log.events.map(({ type }: { type: string }) => type)).toEqual([
      'pass-start', 'phase-start', 'phase-end', 'pass-end',
    ]);
    expect(log.events[0].request).toMatchObject({
      goals: { minimumLevel: 2 },
      resources: { mode: 'inventory', inventory: [{ foodId: 'weird-egg-bronze', quantity: 1 }] },
    });
    const download = diagnostics.querySelector<HTMLAnchorElement>('a[download]')!;
    expect(download.download).toBe('fairy-search-log.json');
    expect(decodeURIComponent(download.getAttribute('href')!.split(',')[1])).toBe(preview);

    recording.click();
    fixture.detectChanges();
    expect(window.localStorage.getItem(FAIRY_SEARCH_LOG_PREFERENCE)).toBe('off');
    expect(diagnostics.querySelector('[download]')).toBeNull();
    page.calculate();
    expect(page.planner.searchLog.available()).toBe(false);
    const reopened = TestBed.createComponent(FairyPageComponent);
    expect(reopened.componentInstance.planner.searchLog.enabled()).toBe(false);
  });

  it('offers bounded continuation and invalidates it on an input change', () => {
    const { page, workers, fixture } = setup(true);
    page.targetLevel.set(99);
    page.personalRefreshes.set(0);
    page.calculate();
    const limit = {
      status: 'search-limit' as const,
      issues: [],
      limits: workers[0].request!.limits,
      statistics: { expandedNodes: 250, frontierSize: 1, unresolvedTransitions: 0 },
    };
    workers[0].onmessage?.(
      new MessageEvent('message', {
        data: {
          type: 'progress',
          progress: { ...limit.statistics, phase: 'Training plan search', expandedNodes: 25, budget: 100 },
        },
      }),
    );
    fixture.detectChanges();
    const budget = (fixture.nativeElement as HTMLElement).querySelector('progress.search-budget');
    expect(budget?.getAttribute('value')).toBe('25');
    expect(fixture.nativeElement.textContent).toContain('25% of budget used');
    workers[0].onmessage?.(
      new MessageEvent('message', { data: { type: 'result', result: limit } }),
    );
    expect(workers).toHaveLength(2);
    workers[1].onmessage?.(
      new MessageEvent('message', { data: { type: 'result', result: limit } }),
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Continue searching');
    page.planner.continueSearch();
    expect(workers[2].request?.limits.maxAdditionalRefreshes).toBe(0);
    expect(workers[2].request?.limits.maxExpansions).toBe(3000);
    page.changed();
    expect(workers[2].terminated).toBe(true);
    expect(page.planner.canContinue()).toBe(false);
  });
  it('completes a whole milestone atomically, preserves single-action history and restores stock', () => {
    const { page, workers, fixture } = setup();
    const write = vi.spyOn(window.localStorage, 'setItem');
    page.targetLevel.set(4);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.toggleFood('weird-egg-bronze', true);
    page.setQuantity('weird-egg-bronze', 5);
    page.calculate();
    const result = finish(workers[0]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.steps > li')).toHaveLength(1);
    expect(fixture.nativeElement.textContent).toContain('x 3');
    page.completeSection(2); // Reject an endpoint that is not the current milestone.
    expect(page.completed()).toBe(0);
    const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('.auto-save-dialog');
    expect(dialog.open).toBe(true);
    expect(write).not.toHaveBeenCalled();
    page.completeStep(0);
    fixture.detectChanges();
    expect(dialog.open).toBe(true);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();
    dialog.querySelector<HTMLButtonElement>('.primary')!.click();
    expect(dialog.open).toBe(false);
    expect(JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!)).toMatchObject({
      state: { level: 2 },
      plan: { actions: result.actions.slice(1) },
    });
    expect(fixture.nativeElement.textContent).toContain('Partly completed');
    expect(fixture.nativeElement.querySelector('.feeding-order')?.textContent).toContain('x 2');
    fixture.nativeElement.querySelector('.complete-section').click();
    fixture.detectChanges();
    expect(page.completed()).toBe(3);
    expect(page.state()).toEqual(result.replay.finalState);
    expect(page.quantity('weird-egg-bronze')).toBe(2);
    expect(page.historySteps()).toHaveLength(3);
    expect(page.history()).toHaveLength(1);
    expect(page.history()[0].resources).toMatchObject({
      inventory: [{ foodId: 'weird-egg-bronze', quantity: 5 }],
    });
    expect(page.history()[0].actions).toEqual(result.actions);
    expect(page.historySteps().map((entry) => entry.before.level)).toEqual([1, 2, 3]);
    page.completeSection(3);
    expect(page.historySteps()).toHaveLength(3);
    expect(dialog.open).toBe(false);
    expect(write.mock.calls.filter(([key]) => key === FAIRY_DRAFT_KEY)).toHaveLength(2);
    page.setQuantity('meat-bronze', 5);
    expect(write.mock.calls.filter(([key]) => key === FAIRY_DRAFT_KEY)).toHaveLength(2);
    const restoredFixture = TestBed.createComponent(FairyPageComponent);
    restoredFixture.detectChanges();
    const restored = restoredFixture.componentInstance;
    expect(restored.autoSaveEnabled()).toBe(true);
    expect(restored.historySteps()).toHaveLength(3);
    expect(restored.quantity('weird-egg-bronze')).toBe(2);
    expect(restored.planner.result()?.status).toBe('found');
    expect(restored.completed()).toBe(3);
    expect(restoredFixture.nativeElement.textContent).toContain('Completed steps - 3');
    const saved = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    expect(saved.history).toHaveLength(1);
    const undo: HTMLButtonElement = restoredFixture.nativeElement.querySelector('.undo-step');
    undo.click();
    expect(restored.completed()).toBe(1);
    expect(restored.state().level).toBe(2);
    expect(restored.quantity('weird-egg-bronze')).toBe(4);
    expect(restored.historySteps()).toHaveLength(1);
    restored.deleteDraft();
    expect(restored.autoSaveEnabled()).toBe(true);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();
    const reopened = TestBed.createComponent(FairyPageComponent);
    reopened.detectChanges();
    expect(reopened.componentInstance.autoSaveEnabled()).toBe(true);
  });
  it('records unplanned food from the correction dialog and replans with the same goals', () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(4);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.setInventoryQuantity('weird-egg-bronze', 5);
    page.setQuantity('meat-silver', 2);
    page.setAutoSaveEnabled(true);
    page.calculate();
    finish(workers[0]);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const current = root.querySelector('.current-task')!;
    [...current.querySelectorAll('button')]
      .find((button) => button.textContent?.trim() === 'Fed something else?')!
      .click();
    const dialog = root.querySelector<HTMLDialogElement>(
      'dialog[aria-labelledby="feeding-correction-heading"]',
    )!;
    expect(dialog.open).toBe(true);
    const confirm = dialog.querySelector<HTMLButtonElement>('.primary')!;
    expect(confirm.disabled).toBe(true);
    const food = dialog.querySelector('select')!;
    food.value = [...food.options].find(
      (option) => option.textContent?.trim() === 'Tasty Meat - silver',
    )!.value;
    food.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(dialog.textContent).toContain('Level 1 -> 3');
    expect(page.state().level).toBe(1);
    confirm.click();
    fixture.detectChanges();
    expect(dialog.open).toBe(false);
    expect(page.state().level).toBe(3);
    expect(page.historySteps().map(({ action }) => action)).toEqual([
      { type: 'feed', foodId: 'meat-silver' },
    ]);
    expect(page.quantity('meat-silver')).toBe(1);
    expect(page.quantity('weird-egg-bronze')).toBe(5);
    expect(workers[1].request?.goals).toEqual(workers[0].request?.goals);
    const remaining = finish(workers[1]);
    fixture.detectChanges();
    expect(remaining.actions).toEqual([{ type: 'feed', foodId: 'weird-egg-bronze' }]);
    expect(JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!)).toMatchObject({
      state: { level: 3 },
      plan: { actions: remaining.actions },
    });
  });

  it('undoes a single confirmation or a completed training section and saves the rollback', () => {
    const { page, workers, fixture } = setup();
    page.targetLevel.set(4);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.setInventoryQuantity('weird-egg-bronze', 5);
    page.setAutoSaveEnabled(true);
    page.calculate();
    const plan = finish(workers[0]);
    page.completeStep(0);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const currentUndo = root.querySelector<HTMLButtonElement>('.current-task .undo-step')!;
    expect(currentUndo.title).toBe('Undo last Step');
    expect(currentUndo.nextElementSibling?.classList.contains('complete-section')).toBe(true);
    currentUndo.click();
    fixture.detectChanges();
    expect(page.completed()).toBe(0);
    expect(page.quantity('weird-egg-bronze')).toBe(5);
    expect(page.historySteps()).toHaveLength(0);

    page.completeStep(0);
    page.completeSection(3);
    fixture.detectChanges();
    root.querySelector<HTMLButtonElement>('.undo-step')!.click();
    fixture.detectChanges();
    expect(page.history()).toHaveLength(1);
    expect(page.history()[0].actions).toEqual(plan.actions.slice(0, 1));
    page.completeSection(3);
    fixture.detectChanges();
    const completed = root.querySelector<HTMLDetailsElement>('.completed-history')!;
    completed.open = true;
    completed.dispatchEvent(new Event('toggle'));
    fixture.detectChanges();
    const sectionUndo = completed.querySelector<HTMLButtonElement>('.undo-step')!;
    sectionUndo.click();
    fixture.detectChanges();
    expect(page.completed()).toBe(0);
    expect(page.state()).toEqual(plan.replay.steps[0].before);
    expect(page.quantity('weird-egg-bronze')).toBe(5);
    expect(page.historySteps()).toHaveLength(0);
    expect(page.planner.result()).toBe(plan);
    expect(JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!)).toMatchObject({
      history: [],
      plan: { actions: plan.actions },
    });
  });

  it('plans Loyla and all 39 skills with the crystal checkbox and shows 12 cycles', () => {
    const { page, fixture, workers } = setup(true);
    page.loadPreset('adventure-l8-darkness');
    page.allSkills.set(true);
    page.allowCrystals.set(true);
    page.changed();
    page.calculate();
    expect(workers[0].request?.resources.allowedFoods).toHaveLength(127);
    const result = finish(workers[0]);
    expect(result.replay.cost.additionalRefreshes).toBe(11);
    expect(workers).toHaveLength(2);
    page.planner.acceptResult();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.training-header')?.textContent).toContain('of 12');
    page.completeStep(0);
    page.saveDraft();
    const restored = TestBed.createComponent(FairyPageComponent).componentInstance;
    restored.restoreDraft();
    expect(restored.allowCrystals()).toBe(true);
    expect(restored.planner.result()?.status).toBe('found');
    expect(restored.historySteps()).toHaveLength(1);
  });
  it('shows the first candidate and lets the user accept it before starting execution', () => {
    const { page, fixture, workers } = setup(true);
    page.loadPreset('adventure-l8-darkness');
    page.allSkills.set(true);
    page.allowCrystals.set(true);
    page.changed();
    page.calculate();
    const search = generateFairyTrainingPlan(workers[0].request!, {
      foods: fairyFoods,
      skills: fairySkills,
    });
    let next = search.next();
    while (!next.done) next = search.next();
    if (next.value.status !== 'found') throw new Error('Expected valid candidate');
    workers[0].onmessage?.(
      new MessageEvent('message', { data: { type: 'candidate', result: next.value } }),
    );
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(page.planner.running()).toBe(true);
    expect(root.querySelector('.plan-search-status')?.textContent).toContain(
      'Still searching for another plan',
    );
    expect(root.querySelector('.training-plan-panel.searching')).not.toBeNull();
    expect(root.querySelector<HTMLButtonElement>('.complete-section')?.disabled).toBe(true);
    expect(root.querySelector('a[download]')).toBeNull();
    const accept = [...root.querySelectorAll('button')].find((button) =>
      button.textContent?.includes('Use this plan now'),
    );
    expect(accept).toBeDefined();
    accept!.click();
    fixture.detectChanges();
    expect(workers[0].terminated).toBe(true);
    expect(root.querySelector('.plan-search-status')).toBeNull();
    expect(root.querySelector('.training-plan-panel.searching')).toBeNull();
    expect(root.querySelector<HTMLButtonElement>('.complete-section')?.disabled).toBe(false);
    page.completeStep(0);
    expect(page.historySteps()).toHaveLength(1);
  });
  it('keeps fresh values collapsed, searches named goals and gives the plan its own workspace', () => {
    const { page, fixture, workers } = setup();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelector<HTMLDetailsElement>('.state-editor')?.open).toBe(false);
    page.skillQuery.set('Dream Sphere');
    expect(page.visibleSkills().map((skill) => skill.id)).toEqual(['dream-sphere']);
    page.targetLevel.set(4);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    finish(workers[0]);
    fixture.detectChanges();
    expect(page.editing()).toBe(false);
    expect(root.querySelector('.form-grid')?.closest('[hidden]')).not.toBeNull();
    const task = root.querySelector('.training-cycles')!;
    expect(
      task.compareDocumentPosition(root.querySelector('.procurement')!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    const originalContext = page.planContext();
    page.goToStep('fairy');
    page.targetLevel.set(5);
    page.changed();
    fixture.detectChanges();
    expect(page.stale()).toBe(true);
    expect(page.planContext()).toBe(originalContext);
    expect(root.querySelector<HTMLButtonElement>('.complete-section')?.disabled).toBe(true);
  });

  it('tracks saved progress and accepts stock directly without a food checkbox', () => {
    const { page } = setup();
    page.setInventoryQuantity('weird-egg-bronze', 3);
    expect(page.allowedFoods()).toContain('weird-egg-bronze');
    expect(page.quantity('weird-egg-bronze')).toBe(3);
    page.saveDraft();
    expect(page.savedRevision()).toBe(page.revision());
    page.setInventoryQuantity('weird-egg-bronze', 0);
    expect(page.allowedFoods()).not.toContain('weird-egg-bronze');
    expect(page.savedRevision()).not.toBe(page.revision());
    page.setInventoryQuantity('meat-gold', null);
    expect(page.allowedFoods()).toContain('meat-gold');
    expect(page.quantity('meat-gold')).toBeNull();
    page.restoreDraft();
    expect(page.quantity('weird-egg-bronze')).toBe(3);
    expect(page.savedRevision()).toBe(page.revision());
    expect(
      page
        .foodFamilies()
        .flatMap((family) => family.foods)
        .every((food) => food.kind !== 'gratitude-crystal'),
    ).toBe(true);
  });

  it('persists School lower bounds without converting them to exact values, and clears them on manual edits', () => {
    const { fixture, page } = setup();
    page.applyTraitReadings([{ trait: 'friendly', value: null, minimum: 50 }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('>= 50');
    page.saveDraft();
    const saved = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    expect(loadFairyDraft(window.localStorage).status).toBe('loaded');
    page.setCurrent('friendly', 60);
    expect(page.state().activeTraits.find((entry) => entry.trait === 'friendly')).toEqual({
      trait: 'friendly',
      value: 60,
    });
    page.restoreDraft();
    expect(page.state().activeTraits.find((entry) => entry.trait === 'friendly')).toEqual({
      trait: 'friendly',
      value: null,
      minimum: 50,
    });
    const entry = saved.state.activeTraits.find(
      (entry: { trait: string }) => entry.trait === 'friendly',
    );
    entry.minimum = 300;
    window.localStorage.setItem(FAIRY_DRAFT_KEY, JSON.stringify(saved));
    expect(loadFairyDraft(window.localStorage).status).toBe('invalid');
    window.localStorage.removeItem(FAIRY_DRAFT_KEY);
  });

  it('does not start a plan with School lower bounds and preserves goals while reading traits', () => {
    const { fixture, page, workers } = setup();
    page.targetSkills.set(['heart-bonds']);
    const school = fixture.debugElement.query(By.directive(FairySchoolComponent))
      .componentInstance as FairySchoolComponent;
    school.chooseSkill('weapon-master-plus');
    school.setRemaining('friendly', 30);
    school.apply();
    expect(page.currentValue('friendly')).toBe(225);
    expect(page.targetSkills()).toEqual(['heart-bonds']);
    page.setCurrent('friendly', null);
    fixture.detectChanges();
    school.chooseSkill('heart-bonds');
    school.setRemaining('friendly', 0);
    school.apply();
    page.calculate();
    expect(workers).toHaveLength(0);
    expect(page.error()).toContain('lower bounds for friendly');
  });
  it('shows equipment requirements as locked learning goals without losing manual choices', async () => {
    const { fixture, page } = setup();
    const id = 'magic-fountain-plus' as const;
    page.build.set(true);
    page.toggleEquipped(id, true);
    const update = async () => {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    };
    const learningRow = () =>
      [
        ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLLabelElement>(
          '.skill-goals label',
        ),
      ].find(
        (label) => label.querySelector('strong')?.textContent === 'Magic Fountain+',
      ) as HTMLLabelElement;
    await update();
    expect(learningRow().querySelector('input')?.checked).toBe(true);
    expect(learningRow().querySelector('input')?.disabled).toBe(true);
    expect(learningRow().title).toBe('Required for equipped goal');
    expect(learningRow().textContent).toContain('Required for equipped goal');
    expect(page.selectedSkills().map((skill) => skill.id)).toEqual([id]);
    expect(page.targetSkills()).toEqual([]);
    page.toggleTarget(id, false);
    expect(page.requiredForEquipment(id)).toBe(true);
    page.toggleEquipped(id, false);
    await update();
    expect(learningRow().querySelector('input')?.checked).toBe(false);
    expect(learningRow().querySelector('input')?.disabled).toBe(false);
    page.toggleTarget(id, true);
    page.toggleEquipped(id, true);
    page.toggleEquipped(id, false);
    await update();
    expect(learningRow().querySelector('input')?.checked).toBe(true);
    expect(learningRow().querySelector('input')?.disabled).toBe(false);
    page.targetSkills.set([]);
    page.toggleEquipped(id, true);
    page.build.set(false);
    await update();
    expect(learningRow().querySelector('input')?.checked).toBe(false);
    expect(learningRow().querySelector('input')?.disabled).toBe(false);
    page.build.set(true);
    page.saveDraft();
    page.toggleEquipped(id, false);
    page.restoreDraft();
    await update();
    expect(page.targetSkills()).toEqual([]);
    expect(learningRow().querySelector('input')?.checked).toBe(true);
    expect(learningRow().querySelector('input')?.disabled).toBe(true);
  });
  it('keeps chart layout independent of plan validity and persists layout and separate equipped goals', () => {
    const { page, workers } = setup();
    page.targetLevel.set(2);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    finish(workers[0]);
    page.goToStep('fairy');
    const state = structuredClone(page.state());
    page.setTraitOrder(['valiant', 'friendly', 'eager', 'resolute', 'sparkly']);
    expect(page.state()).toEqual(state);
    expect(page.stale()).toBe(false);
    expect(workers[0].terminated).toBe(true);
    page.toggleTarget('heart-bonds', true);
    page.build.set(true);
    page.toggleEquipped('magic-fountain-plus', true);
    page.saveDraft();
    page.traitOrder.set([]);
    page.equippedSkills.set([]);
    page.restoreDraft();
    expect(page.traitOrder().slice(0, 5)).toEqual([
      'valiant',
      'friendly',
      'eager',
      'resolute',
      'sparkly',
    ]);
    expect(page.equippedSkills()).toEqual(['magic-fountain-plus']);
    expect(page.targetSkills()).toEqual(['heart-bonds']);
  });
  it('warns on reload only for actual changes and clears the warning after save or restore', () => {
    setup().fixture.destroy();
    const fixture = TestBed.createComponent(FairyPageComponent);
    fixture.detectChanges();
    const page = fixture.componentInstance;
    const reload = () => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(page.hasUnsavedChanges()).toBe(false);
    expect(reload()).toBe(false);
    page.targetLevel.set(50);
    expect(reload()).toBe(true);
    page.targetLevel.set(null);
    expect(page.hasUnsavedChanges()).toBe(false);
    page.targetLevel.set(50);
    page.saveDraft();
    expect(page.hasUnsavedChanges()).toBe(false);
    expect(reload()).toBe(false);
    page.targetLevel.set(70);
    page.restoreDraft();
    expect(page.hasUnsavedChanges()).toBe(false);
    expect(reload()).toBe(false);
    page.targetLevel.set(70);
    fixture.destroy();
    expect(reload()).toBe(false);
  });
  it('starts with a collapsed blank fairy when no draft exists', () => {
    setup();
    const fixture = TestBed.createComponent(FairyPageComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedPreset()).toBe('blank');
    expect(fixture.componentInstance.state().level).toBe(1);
    expect(fixture.componentInstance.storageMessage()).toBeNull();
    expect(fixture.nativeElement.querySelector('.state-editor').open).toBe(false);
  });
  it('keeps a damaged draft intact when completing a step with auto-save enabled', () => {
    window.localStorage.setItem(FAIRY_DRAFT_KEY, '{broken');
    const { page, workers } = setup();
    page.setAutoSaveEnabled(true);
    page.targetLevel.set(2);
    page.toggleFood('weird-egg-bronze', true);
    page.calculate();
    finish(workers[0]);
    page.completeStep(0);
    expect(page.autoSaveFailure()).toContain('Auto-save paused');
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe('{broken');
    expect(page.saveDraft()).toBe(true);
    expect(page.autoSaveFailure()).toBeNull();
    expect(loadFairyDraft(window.localStorage).status).toBe('loaded');
  });

  it('pauses auto-save after a change in another tab until the draft is restored', () => {
    const { page } = setup();
    expect(page.saveDraft()).toBe(true);
    const original = window.localStorage.getItem(FAIRY_DRAFT_KEY)!;
    page.targetLevel.set(5);
    expect(page.saveDraft(true)).toBe(true);
    window.localStorage.setItem(FAIRY_DRAFT_KEY, original);
    expect(page.saveDraft(true)).toBe(false);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(original);
    expect(page.restoreDraft()).toBe(true);
    expect(page.saveDraft(true)).toBe(true);
    window.localStorage.removeItem(FAIRY_DRAFT_KEY);
    expect(page.saveDraft(true)).toBe(false);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();
  });

  it('offers the unmodified browser save before prompting for auto-save', async () => {
    const raw = '  { "version":1, "broken":\r\n';
    localStorage.setItem(FAIRY_DRAFT_KEY, raw);
    const { fixture, page } = setup();
    const dialog = fixture.nativeElement.querySelector('.recovery-dialog');
    const preference = fixture.nativeElement.querySelector('.auto-save-dialog');
    expect(dialog.open).toBe(true);
    expect(preference.open).toBe(false);
    const createObjectURL = vi.fn().mockReturnValue('blob:original');
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    vi.useFakeTimers();
    try {
      dialog.querySelector('.primary').click();
      vi.advanceTimersByTime(1000);
    } finally {
      vi.useRealTimers();
    }
    expect(click).toHaveBeenCalledOnce();
    const file = createObjectURL.mock.calls[0][0];
    const reader = new FileReader();
    const contents = new Promise((resolve) => (reader.onload = () => resolve(reader.result)));
    reader.readAsText(file);
    expect(await contents).toBe(raw);
    expect(localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(raw);
    dialog.close();
    dialog.dispatchEvent(new Event('close'));
    expect(preference.open).toBe(true);
    expect(page.recovery()).toBeNull();
  });

  it('protects the original when only the remaining plan fails validation', () => {
    const { page } = setup();
    page.chooseAutoSaveEnabled(true);
    page.targetLevel.set(8);
    page.saveDraft();
    const raw = JSON.stringify({ ...page.savedDraft(), plan: { actions: 'broken' } });
    localStorage.setItem(FAIRY_DRAFT_KEY, raw);
    const fixture = TestBed.createComponent(FairyPageComponent);
    fixture.detectChanges();
    const restored = fixture.componentInstance;
    expect(fixture.nativeElement.querySelector('.recovery-dialog').open).toBe(true);
    expect(restored.targetLevel()).toBe(8);
    expect(restored.planner.result()).toBeNull();
    restored.targetLevel.set(9);
    restored.flushAutoSave();
    expect(localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(raw);
    expect(restored.saveDraft()).toBe(true);
    expect(restored.damagedOriginal()).toBeNull();
  });

  it('retains the original file bytes when rejecting an import', async () => {
    const { page, fixture } = setup();
    page.chooseAutoSaveEnabled(false);
    const file = new File([new Uint8Array([255, 0, 123])], 'invalid.json');
    const input = document.createElement('input');
    Object.defineProperty(input, 'files', { value: [file] });
    await page.prepareImport('plan', input);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.recovery-dialog').open).toBe(true);
    expect(page.recovery()?.original).toBe(file);
    expect(page.pendingImport()).toBeNull();
  });

  it('keeps damaged storage intact when automatically loading on entry', () => {
    setup();
    window.localStorage.setItem(FAIRY_DRAFT_KEY, '{broken');
    const fixture = TestBed.createComponent(FairyPageComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.selectedPreset()).toBe('blank');
    expect(fixture.componentInstance.planner.result()).toBeNull();
    expect(fixture.componentInstance.storageMessage()).toContain('damaged');
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe('{broken');
  });
  it('groups food qualities under the base name and keeps quality selection independent', async () => {
    const { fixture, page } = setup(true);
    page.goToStep('plan');
    page.foodQuery.set('silver');
    expect(page.foodFamilies()).toEqual([]);
    page.foodQuery.set('Pumpkin');
    const family = page.foodFamilies().find((family) => family.id === 'pumpkin')!;
    expect(family.name).toBe('Pumpkin');
    expect(family.foods.map((food) => food.quality)).toEqual(['bronze', 'silver', 'gold']);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const checkbox = root.querySelector<HTMLInputElement>(
      'input[aria-label="Exclude Pumpkin silver"]',
    )!;
    checkbox.click();
    expect(page.excludedFoods()).toContain('pumpkin-silver');
    expect(page.excludedFoods()).not.toContain('pumpkin-bronze');
    expect(page.excludedFoods()).not.toContain('pumpkin-gold');
    fixture.detectChanges();
    await fixture.whenStable();
    const familyCheckbox = root.querySelector<HTMLInputElement>(
      'input[aria-label="Exclude entire family: Pumpkin"]',
    )!;
    expect(familyCheckbox.indeterminate).toBe(true);
    familyCheckbox.click();
    expect(page.excludedFoods()).toEqual(expect.arrayContaining(family.foodIds));
    fixture.detectChanges();
    await fixture.whenStable();
    const master = root.querySelector<HTMLInputElement>('#fairy-exclude-all-foods')!;
    expect(master.indeterminate).toBe(true);
    master.click();
    expect(page.excludedFoods()).toHaveLength(page.foodExclusions().ids.length);
    expect(page.excludedFoods()).toContain('meat-gold');
    fixture.detectChanges();
    await fixture.whenStable();
    master.click();
    expect(page.excludedFoods()).toEqual([]);
    page.setManualPlanning(true);
    fixture.detectChanges();
    await fixture.whenStable();
    const use = root.querySelector<HTMLInputElement>('input[aria-label="Use Pumpkin gold"]')!;
    use.click();
    expect(page.allowedFoods()).toContain('pumpkin-gold');
    expect(page.allowedFoods()).not.toContain('pumpkin-silver');
  });
  it('filters inventory cards by unlocked status, stock and search', async () => {
    const { fixture, page } = setup();
    page.inventoryMode.set(true);
    page.goToStep('resources');
    page.toggleFoodFamily('carrot', true);
    page.setInventoryQuantity('pumpkin-bronze', 2);
    fixture.detectChanges();
    await fixture.whenStable();

    const root = fixture.nativeElement as HTMLElement;
    const [inStock, unlocked] = root.querySelectorAll<HTMLInputElement>('.inventory-filters input');
    const names = () =>
      [...root.querySelectorAll('.inventory-families h3')].map((heading) => heading.textContent);
    unlocked.click();
    fixture.detectChanges();
    expect(names()).toEqual(['Carrot', 'Pumpkin']);
    inStock.click();
    fixture.detectChanges();
    expect(names()).toEqual(['Pumpkin']);
    page.foodQuery.set('carrot');
    fixture.detectChanges();
    expect(names()).toEqual([]);
    inStock.click();
    fixture.detectChanges();
    expect(names()).toEqual(['Carrot']);
  });

  it('keeps food families in the same order when inventory quantities change', () => {
    const { page } = setup();
    const order = page.foodFamilies().map(({ id }) => id);

    page.setInventoryQuantity('weird-egg-bronze', 1);

    expect(page.foodFamilies().find(({ id }) => id === 'weird-egg')?.stocked).toBe(true);
    expect(page.foodFamilies().map(({ id }) => id)).toEqual(order);
  });

  it('enables all three quantities with one family checkbox and saves an unlock without stock', async () => {
    const { fixture, page, workers } = setup(true);
    page.goToStep('plan');
    page.inventoryMode.set(true);
    page.allowFarming.set(true);
    page.targetLevel.set(2);
    page.foodQuery.set('pumpkin');
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const checkbox = root.querySelector<HTMLInputElement>('input[aria-label="Unlocked: Pumpkin"]')!;
    const fields = () => [
      ...checkbox.closest('fieldset')!.querySelectorAll<HTMLInputElement>('input[aria-label^="Stock: "]'),
    ];
    expect(fields()).toHaveLength(3);
    expect(fields().every(({ disabled }) => disabled)).toBe(true);

    checkbox.click();
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(page.unlockedFoodFamilies()).toContain('pumpkin');
    expect(fields().map(({ disabled }) => disabled)).toEqual([false, false, false]);
    expect(fields().map(({ value }) => value)).toEqual(['', '', '']);
    page.saveDraft();
    page.toggleFoodFamily('pumpkin', false);
    page.restoreDraft();
    expect(page.unlockedFoodFamilies()).toContain('pumpkin');
    page.calculate();
    expect(workers[0].request?.unlockedFoodFamilies).toEqual(['pumpkin']);
    expect(workers[0].request?.resources).toMatchObject({ inventory: [], allowFarming: true });

    page.planner.cancel();
    const legacy = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    delete legacy.unlockedFoodFamilies;
    legacy.allowedFoods = ['meat-silver'];
    window.localStorage.setItem(FAIRY_DRAFT_KEY, JSON.stringify(legacy));
    page.restoreDraft();
    expect(page.unlockedFoodFamilies()).toEqual(['meat']);
  });

  it('keeps food exclusions and the refresh limit available in manual mode', () => {
    const { fixture, page, workers } = setup();
    const root: HTMLElement = fixture.nativeElement;
    page.goToStep('plan');
    page.targetLevel.set(2);
    page.personalRefreshes.set(0);
    page.toggleFood('meat-gold', true);
    page.toggleFood('weird-egg-bronze', true);
    page.toggleExcluded('meat-gold', false);
    page.setManualPlanning(true);
    fixture.detectChanges();

    const settings = [...root.querySelectorAll('#step-resources details > summary')];
    const refresh = settings.find((summary) => summary.textContent?.includes('Refresh limit'));
    const excluded = settings.find((summary) => summary.textContent?.includes('Excluded foods'));
    const expert = settings.find((summary) => summary.textContent?.includes('Expert settings'));
    expect(refresh?.parentElement?.parentElement).toBe(expert?.parentElement?.parentElement);
    expect(excluded?.parentElement?.parentElement).toBe(expert?.parentElement?.parentElement);
    expect(expert?.parentElement?.textContent).not.toContain('Additional refreshes');

    page.calculate();
    expect(workers[0].request?.limits.maxAdditionalRefreshes).toBe(0);
    expect(workers[0].request?.resources.allowedFoods).toEqual(['weird-egg-bronze']);
    finish(workers[0]);
    page.saveDraft();
    page.restoreDraft();
    expect(page.planner.result()?.status).toBe('found');
  });

  it('navigates freely without losing input, and shows only one main view', () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(30);
    page.goToStep('goals');
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    const backToResources = root.querySelector<HTMLButtonElement>('#step-plan .step-actions button')!;
    const planView = root.querySelector<HTMLElement>('#step-plan')!;
    const resourcesView = root.querySelector<HTMLElement>('#step-resources')!;
    expect(planView.hidden).toBe(true);
    expect(resourcesView.hidden).toBe(true);
    expect(root.querySelector<HTMLElement>('#step-goals')!.hidden).toBe(false);

    root.querySelector<HTMLButtonElement>('#step-goals button.next')!.click();
    fixture.detectChanges();
    expect(resourcesView.hidden).toBe(false);
    expect(resourcesView.querySelector('#fairy-planning-mode')).not.toBeNull();
    expect(planView.querySelector('#fairy-planning-mode')).toBeNull();
    expect(resourcesView.querySelector('.calculate')).toBeNull();

    resourcesView.querySelector<HTMLButtonElement>('button.next')!.click();
    fixture.detectChanges();
    expect(resourcesView.hidden).toBe(true);
    expect(planView.hidden).toBe(false);
    expect(workers).toHaveLength(0);
    backToResources.click();
    fixture.detectChanges();
    expect(resourcesView.hidden).toBe(false);
    resourcesView.querySelector<HTMLButtonElement>('button.next')!.click();
    fixture.detectChanges();
    expect(root.querySelector('hwh-fairy-result')).toBeNull();
    const calculate = fixture.nativeElement.querySelector('.calculate') as HTMLElement;
    expect(calculate.hidden).toBe(false);
    calculate.querySelector<HTMLButtonElement>('button.primary')!.click();
    expect(workers).toHaveLength(1);
    expect(workers[0].request?.goals.minimumLevel).toBe(30);
    page.goToStep('fairy');
    fixture.detectChanges();
    expect(planView.hidden).toBe(true);
    expect(page.targetLevel()).toBe(30);
    expect(
      fixture.nativeElement.querySelectorAll('.wizard-nav [aria-current="step"]'),
    ).toHaveLength(1);
  });
  it('publishes a shorter Double Bombos plan with Ember Seeds before the deeper inventory search', () => {
    const { fixture, page, workers } = setup(true);
    page.applyBuild('magic-fountain-double-bombos');
    page.inventoryMode.set(true);
    for (const quality of ['gold', 'silver', 'bronze'] as const) {
      page.setInventoryQuantity(`ember-seeds-${quality}`, 3);
    }
    page.calculate();

    const worker = workers[0];
    expect(worker.request?.splitGoals).toBe('early');
    expect(worker.request?.limits.maxExpansions).toBe(2000);
    const previews: number[] = [];
    const search = generateFairyFarmingPlan(
      worker.request!,
      { foods: fairyFoods, skills: fairySkills },
      (result) => {
        previews.push(result.replay.cost.farmedPieces!);
        worker.onmessage?.(new MessageEvent('message', { data: { type: 'candidate', result } }));
        fixture.detectChanges();
        expect(page.planner.running()).toBe(true);
        expect(page.planner.result()).toBe(result);
        expect(result.replay.cost.farmedPieces).toBeGreaterThan(0);
        expect(fixture.nativeElement.textContent).toContain('Use this plan now');
      },
      'early',
    );
    const passBudgets = new Map<string, number>();
    let next = search.next();
    while (!next.done) {
      const { phase, budget } = next.value;
      if (phase && budget !== undefined) passBudgets.set(phase, budget);
      next = search.next();
    }

    expect(passBudgets).toEqual(new Map([['Early route', 32], ['Food-saving search', 32]]));
    expect(page.planner.result()?.status).toBe('found');
    expect(next.value.status).toBe('found');
    expect(previews).toHaveLength(2);
    expect(previews[1]).toBeLessThan(previews[0]);
    if (next.value.status !== 'found') throw new Error('Expected a Double Bombos plan');
    expect(next.value.replay.cost.farmedPieces).toBe(previews[1]);
    expect(next.value.replay.remainingInventory).toContainEqual({
      foodId: 'ember-seeds-gold',
      quantity: 0,
    });
    worker.onmessage?.(
      new MessageEvent('message', { data: { type: 'result', result: next.value } }),
    );
    expect(workers).toHaveLength(2);
    expect(page.planner.result()?.status).toBe('found');
    expect(page.planner.running()).toBe(true);
    expect(workers[1].request?.limits.maxExpansions).toBe(2000);
    workers[1].onmessage?.(
      new MessageEvent('message', { data: { type: 'result', result: next.value } }),
    );
    expect(page.planner.running()).toBe(false);
    expect(page.planner.canContinue()).toBe(true);
    page.planner.continueSearch();
    expect(workers[2].request?.limits.maxExpansions).toBe(6000);
  }, 40_000);

  it.each(['automatic', 'custom'])('plans and restores food to farm in %s mode', async (mode) => {
    const { fixture, page, workers } = setup(mode === 'automatic');
    page.targetLevel.set(5);
    page.inventoryMode.set(true);
    page.setInventoryQuantity('weird-egg-bronze', 1);
    page.goToStep('plan');
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const toggle = [...root.querySelectorAll<HTMLLabelElement>('label.farming-option')]
      .find((label) => label.textContent?.includes('Allow farming missing food'));
    const checkbox = toggle!.querySelector('input')!;
    expect(checkbox.checked).toBe(true);
    checkbox.click();
    expect(page.allowFarming()).toBe(false);
    page.saveDraft();
    page.allowFarming.set(true);
    page.restoreDraft();
    expect(page.allowFarming()).toBe(false);
    page.allowFarming.set(true);

    page.calculate();
    expect(workers[0].request?.resources).toMatchObject({
      mode: 'inventory',
      allowFarming: true,
      inventory: [{ foodId: 'weird-egg-bronze', quantity: 1 }],
    });
    const result = finish(workers[0]);
    expect(result.replay.cost).toMatchObject({ foodPieces: 2, farmedPieces: 1 });
    fixture.detectChanges();
    const tiles = [...root.querySelectorAll('.procurement .food-amount')];
    expect(tiles.map((tile) => tile.textContent?.replace(/\s+/g, ' ').trim())).toContain('0 / 1');
    expect(tiles.every((tile) => !tile.textContent?.includes('to farm'))).toBe(true);
    const inventorySummary = () =>
      root.querySelector('.inventory-plan-summary')?.textContent?.replace(/\s+/g, ' ').trim();
    expect(inventorySummary()).toBe(
      '1 from inventory - 1 to farm - 1 food family to farm - 0 refreshes',
    );

    page.planner.acceptResult();
    page.completeStep(0);
    page.saveDraft();
    page.allowFarming.set(false);
    page.restoreDraft();
    expect(page.allowFarming()).toBe(true);
    expect(page.completed()).toBe(1);
    expect(page.planner.result()).toMatchObject({ actions: result.actions });
    fixture.detectChanges();
    expect(inventorySummary()).toBe(
      result.actions[0].type === 'feed' && result.actions[0].foodId === 'weird-egg-bronze'
        ? '0 from inventory - 1 to farm - 1 food family to farm - 0 refreshes remaining'
        : '1 from inventory - 0 to farm - 0 refreshes remaining',
    );
  });

  it.each([false, true])('keeps excluded food in inventory requests (automatic: %s)', (automatic) => {
    const { fixture, page, workers } = setup(automatic);
    page.targetLevel.set(5);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.setInventoryQuantity('pumpkin-silver', 2);
    page.toggleExcluded('pumpkin-silver', false);
    page.toggleExcluded('pumpkin-gold', false);
    page.goToStep('plan');
    fixture.detectChanges();
    const settings = () => (fixture.nativeElement as HTMLElement).querySelector('#fairy-exclude-all-foods');
    expect(settings()).toBeNull();
    page.calculate();
    expect(workers[0].request?.resources).toMatchObject({
      allowedFoods: ['pumpkin-silver'],
      inventory: [{ foodId: 'pumpkin-silver', quantity: 2 }],
    });

    page.allowFarming.set(true);
    page.changed();
    fixture.detectChanges();
    expect(settings()?.closest('details')?.querySelector('summary')?.textContent).toContain('Exclude from farming');
    page.calculate();
    const resources = workers.at(-1)?.request?.resources;
    expect(resources?.allowedFoods).toContain('pumpkin-silver');
    expect(resources?.allowedFoods).not.toContain('pumpkin-gold');
    expect(resources).toMatchObject({ stockOnlyFoods: ['pumpkin-silver'] });
  });

  it('uses stocked crystals by default and persists an explicit farming opt-in', () => {
    const { page, workers } = setup();
    const stocked = 'gratitude-crystal-fire-gold';
    const missing = 'gratitude-crystal-water-gold';
    page.inventoryMode.set(true);
    page.allowCrystals.set(true);
    page.setInventoryQuantity(stocked, 1);
    page.targetLevel.set(5);
    page.calculate();
    expect(workers[0].request?.resources).toMatchObject({ stockOnlyFoods: [stocked] });
    expect(workers[0].request?.resources.allowedFoods).not.toContain(missing);

    page.toggleExcluded(missing, true);
    page.saveDraft();
    page.toggleExcluded(missing, false);
    page.restoreDraft();
    page.calculate();
    expect(workers.at(-1)?.request?.resources.allowedFoods).toContain(missing);
    expect(workers.at(-1)?.request?.resources).toMatchObject({ stockOnlyFoods: [stocked] });

    page.inventoryMode.set(false);
    expect(page.effectiveFoodExclusions()).toEqual([]);
  });

  it('keeps a legacy saved plan that already calls for obtaining a crystal', () => {
    const { page, workers } = setup();
    const crystal = 'gratitude-crystal-fire-gold';
    page.inventoryMode.set(true);
    page.allowCrystals.set(true);
    page.targetLevel.set(4);
    page.toggleExcludedFoods(page.foodExclusions().ids, true);
    page.toggleExcluded(crystal, true);
    page.calculate();
    const result = finish(workers[0]);
    expect(result.replay.foodToFarm).toEqual([{ foodId: crystal, quantity: 1 }]);
    page.saveDraft();

    const legacy = JSON.parse(window.localStorage.getItem(FAIRY_DRAFT_KEY)!);
    delete legacy.excludedFarmingCrystals;
    window.localStorage.setItem(FAIRY_DRAFT_KEY, JSON.stringify(legacy));
    expect(page.restoreDraft()).toBe(true);
    expect(page.restoredPlan()).toBe(true);
    expect(page.effectiveFoodExclusions()).not.toContain(crystal);
    expect(page.effectiveFoodExclusions()).toContain('gratitude-crystal-water-gold');
  });

  it('imports crystals as enabled stock without unlocking an ordinary food family', () => {
    const { page } = setup();
    page.inventoryMode.set(true);
    const stock = [{ foodId: 'gratitude-crystal-fire-gold', quantity: 3 }] as const;
    page.applyScreenshotStock(stock);
    expect(page.quantity('gratitude-crystal-fire-gold')).toBe(0);

    page.allowCrystals.set(true);
    page.applyScreenshotStock(stock);
    expect(page.quantity('gratitude-crystal-fire-gold')).toBe(3);
    expect(page.allowedFoods()).toContain('gratitude-crystal-fire-gold');
    expect(page.unlockedFoodFamilies()).not.toContain('gratitude-crystal-fire');
  });

  it('updates only imported screenshot amounts and saves them with the inventory draft', () => {
    const { page, workers } = setup();
    page.targetLevel.set(3);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.setInventoryQuantity('weird-egg-bronze', 5);
    page.toggleFoodFamily('pumpkin', true);
    page.calculate();
    finish(workers[0]);

    page.applyScreenshotStock([{ foodId: 'weird-egg-bronze', quantity: 5 }]);
    expect(page.stale()).toBe(false);

    page.applyScreenshotStock([
      { foodId: 'weird-egg-bronze', quantity: 3 },
      { foodId: 'carrot-gold', quantity: 8 },
    ]);
    expect(page.quantities()).toEqual({ 'weird-egg-bronze': 3, 'carrot-gold': 8 });
    expect(page.unlockedFoodFamilies()).toEqual(['carrot', 'pumpkin', 'weird-egg']);
    expect(page.stale()).toBe(true);

    page.saveDraft();
    page.setInventoryQuantity('carrot-gold', 1);
    page.restoreDraft();
    expect(page.quantity('carrot-gold')).toBe(8);
  });

  it('previews plan and inventory imports before applying them to the current draft', async () => {
    const { fixture, page, workers } = setup();
    page.targetLevel.set(3);
    page.inventoryMode.set(true);
    page.allowFarming.set(false);
    page.setInventoryQuantity('weird-egg-bronze', 5);
    page.calculate();
    const result = finish(workers[0]);
    page.completeStep(0);
    page.saveDraft();
    const backup = window.localStorage.getItem(FAIRY_DRAFT_KEY)!;
    page.setLevel(10);
    fixture.detectChanges();

    async function chooseFile(kind: 'plan' | 'inventory', json: string) {
      const input = fixture.nativeElement.querySelector(
        kind === 'plan' ? 'input[aria-label="Import plan"]' : 'input[aria-label="Import food inventory"]',
      ) as HTMLInputElement;
      Object.defineProperty(input, 'files', { configurable: true, value: [{ text: async () => json }] });
      input.dispatchEvent(new Event('change'));
      await fixture.whenStable();
      fixture.detectChanges();
    }
    function apply() {
      const dialog: HTMLDialogElement = fixture.nativeElement.querySelector('.save-dialog');
      [...dialog.querySelectorAll('button')]
        .find((button) => button.textContent?.trim() === 'Apply import')!
        .click();
      fixture.detectChanges();
    }

    await chooseFile('plan', backup);
    expect(page.state().level).toBe(10);
    apply();
    expect(page.state().level).toBe(2);
    expect(page.historySteps()).toHaveLength(1);
    expect(page.planner.result()).toMatchObject({ actions: result.actions });
    expect(page.completed()).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Partly completed');

    const inventory = { kind: 'hwh.my-fairy.inventory', version: 1 };
    await chooseFile('inventory', JSON.stringify({ ...inventory, quantities: { unknown: 5 } }));
    expect(page.pendingImport()).toBeNull();
    expect(page.quantity('weird-egg-bronze')).toBe(4);
    await chooseFile('inventory', JSON.stringify({ ...inventory, quantities: { 'meat-gold': 8 } }));
    expect(page.quantity('weird-egg-bronze')).toBe(4);
    apply();
    expect(page.quantities()).toEqual({ 'meat-gold': 8 });
    expect(page.allowedFoods()).toEqual(['meat-gold']);
    expect(page.state().level).toBe(2);
    expect(page.historySteps()).toHaveLength(1);
    expect(page.stale()).toBe(true);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(backup);

    await chooseFile('plan', backup);
    apply();
    const undo: HTMLButtonElement = fixture.nativeElement.querySelector('.current-task .undo-step');
    undo.click();
    expect(page.completed()).toBe(0);
    expect(page.state().level).toBe(1);
    expect(page.quantity('weird-egg-bronze')).toBe(5);
    expect(page.historySteps()).toHaveLength(0);
    expect(page.planner.result()).toMatchObject({ actions: result.actions });
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBe(backup);
  });

  it.each([false, true])('keeps auto-save choice %s separate from deleted data', (enabled) => {
    const { fixture, page } = setup();
    page.chooseAutoSaveEnabled(enabled);
    fixture.nativeElement.querySelector('.save-button').click();
    fixture.detectChanges();
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.delete-draft');
    expect(button.disabled).toBe(true);
    page.confirmDeleteDraft();
    expect(window.confirm).not.toHaveBeenCalled();

    page.targetLevel.set(10);
    page.saveDraft();
    fixture.detectChanges();
    expect(button.disabled).toBe(false);
    vi.mocked(window.confirm).mockReturnValue(true);
    button.click();
    fixture.detectChanges();
    page.flushAutoSave();
    expect(button.disabled).toBe(true);
    expect(localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();

    const reopened = TestBed.createComponent(FairyPageComponent);
    reopened.detectChanges();
    expect(reopened.componentInstance.autoSaveEnabled()).toBe(enabled);
    expect(reopened.nativeElement.querySelector('.auto-save-dialog').open).toBe(false);
    page.targetLevel.set(11);
    page.flushAutoSave();
    expect(page.savedDraft()?.targetLevel).toBe(enabled ? 11 : undefined);
  });

  it('compares, restores and deletes the saved draft through the save dialog', () => {
    const { fixture, page } = setup();
    const dialog = fixture.nativeElement.querySelector('.save-dialog') as HTMLDialogElement;
    dialog.showModal = vi.fn();
    page.openSaveDialog(dialog);
    const deleteButton = dialog.querySelector<HTMLButtonElement>('.delete-draft')!;
    fixture.detectChanges();
    expect(deleteButton.disabled).toBe(true);
    expect(page.saveChanges().map((change) => change.status)).toEqual([
      'Not saved',
      'Not saved',
      'Not saved',
    ]);
    page.saveDraft();
    expect(page.saveChanges().every((change) => change.status === 'Unchanged')).toBe(true);
    const level = page.state().level;
    page.setState('level', 12);
    expect(page.saveChanges().map((change) => change.status)).toEqual([
      'Changed',
      'Unchanged',
      'Unchanged',
    ]);
    page.setState('level', level);
    expect(page.saveChanges()[0].status).toBe('Unchanged');
    page.targetLevel.set(50);
    page.allowCrystals.set(true);
    page.changed();
    page.openSaveDialog(dialog);
    expect(page.saveChanges().map((change) => change.status)).toEqual([
      'Unchanged',
      'Changed',
      'Changed',
    ]);
    page.restoreDraft();
    expect(page.targetLevel()).toBeNull();
    expect(page.allowCrystals()).toBe(false);
    expect(page.saveChanges().every((change) => change.status === 'Unchanged')).toBe(true);
    fixture.detectChanges();
    expect(deleteButton.disabled).toBe(false);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    deleteButton.click();
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).not.toBeNull();
    deleteButton.click();
    fixture.detectChanges();
    expect(confirm).toHaveBeenCalledTimes(2);
    expect(window.localStorage.getItem(FAIRY_DRAFT_KEY)).toBeNull();
    expect(deleteButton.disabled).toBe(true);
    expect(dialog.querySelector('[role="status"]')?.textContent).toContain(
      'Saved fairy and plan deleted',
    );
    expect(page.state().level).toBe(level);
  });
  it('preserves the resource accordions while navigating between settings and a plan', () => {
    const { fixture, page, workers } = setup();
    page.goToStep('resources');
    page.targetLevel.set(page.state().level);
    fixture.detectChanges();
    const settings = fixture.nativeElement.querySelector('#step-resources') as HTMLElement;
    const refresh = [...settings.querySelectorAll('summary')].find((summary) =>
      summary.textContent?.includes('Refresh limit'),
    )!.parentElement as HTMLDetailsElement;
    refresh.open = true;
    page.calculate();
    finish(workers[0]);
    fixture.detectChanges();
    expect(settings.hidden).toBe(true);

    page.goToStep('resources');
    fixture.detectChanges();
    expect(settings.hidden).toBe(false);
    expect(refresh.open).toBe(true);
    page.allowCrystals.set(true);
    page.changed();
    expect(page.stale()).toBe(true);
  });
  it('starts with editable blank defaults and restores them independently of real presets', () => {
    setup();
    const fixture = TestBed.createComponent(FairyPageComponent);
    const page = fixture.componentInstance;
    fixture.detectChanges();
    expect(page.selectedPreset()).toBe('blank');
    expect(page.preset()).toBeUndefined();
    expect(page.state().baseElement).toBe('fire');
    expect(page.state().level).toBe(1);
    expect(page.state().activeTraits).toHaveLength(5);
    expect(page.state().activeTraits.every((entry) => entry.value === 5)).toBe(true);
    const zeroPoints = { fire: 0, water: 0, lightning: 0, light: 0, darkness: 0 };
    expect(page.state().magic.progress).toEqual({ kind: 'developing', points: zeroPoints });
    expect(page.points()).toEqual(zeroPoints);
    page.saveDraft();
    page.loadPreset('adventure-a3-fire');
    page.restoreDraft();
    expect(page.selectedPreset()).toBe('blank');
    expect(page.state().activeTraits.every((entry) => entry.value === 5)).toBe(true);
    expect(page.points()).toEqual(zeroPoints);
    page.loadPreset('');
    expect(page.state().activeTraits).toEqual([]);
    expect(page.state().level).toBeNull();
    expect(page.state().magic.progress).toEqual({ kind: 'developing', points: null });
  });
});
