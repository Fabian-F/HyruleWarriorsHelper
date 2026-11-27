import { simulateFairyActions } from '../../../../domain/fairy/fairy-simulation';
import { evaluateFairyGoals } from '../../../../domain/fairy/fairy-goals';
import type { FairySearchResult } from '../../../../domain/fairy/fairy-planner';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { provideRouter } from '@angular/router';
import { fairyFoods } from '../../../../data/fairy/foods';
import { fairySkills } from '../../../../data/fairy/skills';
import { fairyPresets } from '../../../../data/fairy/presets';
import {
  generateFairyTrainingPlan,
  type FairySearchRequest,
} from '../../../../domain/fairy/fairy-planner';
import { FairyResultComponent } from './fairy-result.component';

it('separates crystals, exports the remaining list, and displays actual inventory consumption', () => {
  const request: FairySearchRequest = {
    initialState: fairyPresets[0].state,
    goals: { skills: [], minimumLevel: 7 },
    resources: {
      mode: 'inventory',
      allowGratitudeCrystals: true,
      allowedFoods: ['meat-gold', 'gratitude-crystal-darkness-gold'],
      inventory: [
        { foodId: 'meat-gold', quantity: 1 },
        { foodId: 'gratitude-crystal-darkness-gold', quantity: 1 },
      ],
    },
    limits: { maxActions: 2, maxAdditionalRefreshes: 0, maxExpansions: 100 },
  };
  const generator = generateFairyTrainingPlan(request, { foods: fairyFoods, skills: fairySkills });
  let next = generator.next();
  while (!next.done) next = generator.next();
  const result = next.value;
  if (result.status !== 'found') throw new Error(JSON.stringify(result));
  TestBed.configureTestingModule({ imports: [FairyResultComponent] });
  const fixture = TestBed.createComponent(FairyResultComponent);
  fixture.componentRef.setInput('result', result);
  fixture.detectChanges();
  const component = fixture.componentInstance;
  const root: HTMLElement = fixture.nativeElement;
  const foodTab = root.querySelector<HTMLButtonElement>('#plan-tab-food')!;
  root
    .querySelector<HTMLButtonElement>('#plan-tab-training')!
    .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  fixture.detectChanges();
  expect(component.tab()).toBe('food');
  expect(foodTab.getAttribute('aria-selected')).toBe('true');
  expect(root.querySelector<HTMLElement>('#plan-panel-training')!.hidden).toBe(true);
  expect(root.querySelector<HTMLElement>('#plan-panel-food')!.hidden).toBe(false);
  foodTab.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  fixture.detectChanges();
  expect(component.tab()).toBe('details');
  expect(root.textContent).toContain('Minimum refresh count reached');
  expect(root.textContent).toContain('Calculated lower bounds compared with this plan');
  expect(root.textContent).not.toMatch(
    /assumptions|Unverified rule|Rules used|Confirmed in a game test/i,
  );
  expect(root.textContent).toContain('at most');
  fixture.componentRef.setInput('result', {
    ...result,
    optimality: 'not-proven',
    searchMethod: 'guided-phases',
    refinement: { initialFoodPieces: 3, initialRefreshes: 0, attempts: 4 },
  });
  fixture.detectChanges();
  const detailsText = root.querySelector('#plan-panel-details')!.textContent!;
  expect(detailsText.match(/optimality is not proven/gi)).toHaveLength(1);
  expect(detailsText).not.toContain('still not proven');
  expect(root.textContent).toContain('4 local alternatives checked');
  expect(component.requiredPieces()).toBe(2);
  const tiles = [...root.querySelectorAll('#plan-panel-training .feeding-order .feeding-item')];
  expect(tiles).toHaveLength(2);
  expect(tiles.map((tile) => tile.querySelector('.food-order-number')?.textContent)).toEqual([
    '1',
    '2',
  ]);
  expect(tiles.map((tile) => tile.getAttribute('data-quality'))).toEqual(['gold', 'gold']);
  expect(root.querySelector('.food-quality')?.textContent).toBe('gold');
  expect(root.querySelector('.food-amount')?.textContent).toContain('x 1');
  const procurementTiles = [...root.querySelectorAll('.food-requirement-tile')];
  expect(procurementTiles).toHaveLength(2);
  expect(
    procurementTiles.every(
      (tile) =>
        tile.querySelector('.stock-covered')?.textContent?.replace(/\s+/g, '').trim() === '1/1',
    ),
  ).toBe(true);
  expect(
    component.requirements().every((food) => food.currentStock === 1 && food.afterPlan === 0),
  ).toBe(true);
  const link = root.querySelector<HTMLAnchorElement>('a[download]');
  expect(link?.getAttribute('href')).not.toContain('unsafe:');
  const exportedLines = decodeURIComponent(link?.href.split(',')[1] ?? '').split('\n');
  expect([...exportedLines].sort()).toEqual([
    'Delicious Meat - gold x1',
    'Gratitude Crystal - darkness - gold x1',
  ]);
  fixture.componentRef.setInput('completed', 1);
  fixture.detectChanges();
  expect(component.requiredPieces()).toBe(1);
  expect(component.procurementText()).toBe(exportedLines[1]);
  fixture.componentRef.setInput('stale', true);
  fixture.detectChanges();
  expect(root.querySelector('a[download]')).toBeNull();
  fixture.componentRef.setInput('completed', 2);
  fixture.detectChanges();
  expect(root.querySelector('.procurement')?.textContent).toContain('No food is needed');
});

it('shows the current feeding or refresh and keeps the remaining cycles collapsed', async () => {
  const request: FairySearchRequest = {
    initialState: {
      ...fairyPresets[0].state,
      level: 98,
      magic: { effects: ['bombos', 'bombos'], progress: { kind: 'complete' } },
    },
    goals: { skills: [], minimumLevel: 2 },
    resources: {
      mode: 'inventory',
      allowedFoods: ['weird-egg-bronze'],
      allowGratitudeCrystals: false,
      inventory: [{ foodId: 'weird-egg-bronze', quantity: 3 }],
    },
    limits: { maxActions: 3, maxAdditionalRefreshes: 1, maxExpansions: 100 },
  };
  const actions = [
    { type: 'feed', foodId: 'weird-egg-bronze' },
    { type: 'refresh' },
    { type: 'feed', foodId: 'weird-egg-bronze' },
  ] as const;
  const catalog = { foods: fairyFoods, skills: fairySkills };
  const replay = simulateFairyActions({ ...request, actions }, catalog);
  if (replay.status !== 'simulated') throw new Error(JSON.stringify(replay));
  const result: FairySearchResult = {
    status: 'found',
    actions,
    replay,
    goals: evaluateFairyGoals(replay.finalState, request.goals, catalog),
    costFunction: 'refreshes-then-food-pieces-then-food-switches',
    foodSwitches: 0,
    optimality: 'not-proven',
    unresolvedIssues: [],
    limits: request.limits,
    statistics: { expandedNodes: 0, frontierSize: 0, unresolvedTransitions: 0 },
  };
  TestBed.configureTestingModule({ imports: [FairyResultComponent] });
  const fixture = TestBed.createComponent(FairyResultComponent);
  fixture.componentRef.setInput('result', result);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  expect(fixture.componentInstance.cycles().map((cycle) => [cycle.start, cycle.end])).toEqual([
    [0, 2],
    [2, 3],
  ]);
  const upcoming = root.querySelector<HTMLDetailsElement>('.training-overview')!;
  expect(upcoming.open).toBe(false);
  expect(root.querySelectorAll('.training-cycle')).toHaveLength(0);
  expect(root.querySelector('.next-training-heading')?.textContent?.trim()).toBe('Step 1-1');
  const confirm = root.querySelector<HTMLButtonElement>('.complete-section')!;
  expect(confirm.title).toBe('Confirm feeding');
  expect(confirm.getAttribute('aria-label')).toBe('Confirm feeding');
  expect(confirm.querySelector('hwh-icon')).not.toBeNull();
  expect(root.querySelector('.current-task .milestone')?.textContent).toContain(
    'Refresh available',
  );
  upcoming.open = true;
  upcoming.dispatchEvent(new Event('toggle'));
  fixture.detectChanges();
  expect(root.querySelectorAll('.training-cycle')).toHaveLength(2);

  const [firstUpcoming, secondUpcoming] =
    upcoming.querySelectorAll<HTMLDetailsElement>('.upcoming-step');
  expect(firstUpcoming.querySelector('summary strong')?.textContent).toBe('Step 1-2');
  expect(secondUpcoming.querySelector('summary strong')?.textContent).toBe('Step 2-1');
  firstUpcoming.open = true;
  firstUpcoming.dispatchEvent(new Event('toggle'));
  fixture.detectChanges();
  expect(firstUpcoming.querySelector('.refresh-instruction')).not.toBeNull();
  secondUpcoming.open = true;
  secondUpcoming.dispatchEvent(new Event('toggle'));
  fixture.detectChanges();
  expect(firstUpcoming.open).toBe(false);
  expect(firstUpcoming.querySelector('.refresh-instruction')).not.toBeNull();
  expect(secondUpcoming.open).toBe(true);
  expect(secondUpcoming.querySelector('.feeding-item')).not.toBeNull();
  expect(secondUpcoming.querySelector('.complete-section')).toBeNull();

  fixture.componentInstance.completeSection.subscribe((end) =>
    fixture.componentRef.setInput('completed', end),
  );
  root.querySelector<HTMLButtonElement>('.complete-section')!.click();
  fixture.detectChanges();
  await fixture.whenStable();
  expect(document.activeElement).toBe(root.querySelector('.next-training-heading'));
  expect(root.querySelectorAll('.current-task')).toHaveLength(1);
  expect(root.querySelector('.next-training-heading')?.textContent?.trim()).toBe('Step 1-2');
  expect(root.querySelector('.current-task')?.textContent).toContain('Refresh at level 99');
  expect(root.querySelector('.current-task')?.textContent).toContain('Keep the current traits');
  const exactActions = root.querySelector<HTMLDetailsElement>('.current-task .exact-actions')!;
  exactActions.open = true;
  exactActions.dispatchEvent(new Event('toggle'));
  fixture.detectChanges();
  expect(exactActions.querySelector('.individual-actions li')?.textContent).toContain('Refresh');
  expect(exactActions.querySelector('.step-values thead')?.textContent).toContain('Before');
  const level = exactActions.querySelector('.step-values tbody tr')!;
  expect([...level.querySelectorAll('td')].map((cell) => cell.textContent?.trim())).toEqual([
    '99',
    '1',
  ]);
  fixture.componentRef.setInput('completed', 2);
  fixture.detectChanges();
  expect(root.querySelector('.training-header')?.textContent).toContain('Cycle 2 of 2');
  expect(root.querySelector('.next-training-heading')?.textContent?.trim()).toBe('Step 2-1');
  expect(root.querySelector('.training-overview')).toBeNull();
  fixture.componentRef.setInput('completed', 3);
  fixture.detectChanges();
  expect(root.querySelector('.current-task')).toBeNull();
  expect(root.querySelector('.next-training-heading')?.textContent).toContain(
    'Selected goals reached',
  );
});

it('shows one tile per remaining food variant and opens its sources in a dialog', () => {
  const catalog = { foods: fairyFoods, skills: fairySkills };
  const request: FairySearchRequest = {
    initialState: fairyPresets[0].state,
    goals: { skills: [], minimumLevel: 4 },
    resources: {
      mode: 'unlimited',
      allowedFoods: ['meat-bronze', 'meat-silver'],
      allowGratitudeCrystals: false,
    },
    limits: { maxActions: 2, maxAdditionalRefreshes: 0, maxExpansions: 10 },
  };
  const actions = [
    { type: 'feed', foodId: 'meat-bronze' },
    { type: 'feed', foodId: 'meat-silver' },
  ] as const;
  const replay = simulateFairyActions({ ...request, actions }, catalog);
  if (replay.status !== 'simulated') throw new Error(JSON.stringify(replay));
  const result: FairySearchResult = {
    status: 'found',
    actions,
    replay,
    goals: evaluateFairyGoals(replay.finalState, request.goals, catalog),
    costFunction: 'refreshes-then-food-pieces-then-food-switches',
    foodSwitches: 1,
    optimality: 'not-proven',
    unresolvedIssues: [],
    limits: request.limits,
    statistics: { expandedNodes: 0, frontierSize: 0, unresolvedTransitions: 0 },
  };
  TestBed.configureTestingModule({
    imports: [FairyResultComponent],
    providers: [provideRouter([])],
  });
  const fixture = TestBed.createComponent(FairyResultComponent);
  fixture.componentRef.setInput('result', result);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const tiles = root.querySelectorAll<HTMLButtonElement>('.food-requirement-tile');
  expect(tiles).toHaveLength(2);
  expect(tiles[0].querySelector('.food-amount')?.textContent?.trim()).toBe('1');
  expect(tiles[0].querySelector('.stock-covered')).toBeNull();
  fixture.componentRef.setInput('enteredStock', { 'meat-bronze': 0, 'meat-silver': 1 });
  fixture.detectChanges();
  expect(tiles[0].querySelector('.food-amount')?.textContent?.replace(/\s+/g, '')).toBe('0/1');
  expect(tiles[0].querySelector('.stock-covered')).toBeNull();
  expect(tiles[1].querySelector('.stock-covered')?.textContent?.replace(/\s+/g, '')).toBe('1/1');
  root.querySelector<HTMLButtonElement>('#plan-tab-food')!.click();
  fixture.detectChanges();
  const dialog = root.querySelector<HTMLDialogElement>('.food-dialog')!;
  dialog.showModal = vi.fn(() => dialog.setAttribute('open', ''));
  dialog.close = vi.fn(() => dialog.removeAttribute('open'));
  tiles[0].click();
  fixture.detectChanges();
  expect(dialog.showModal).toHaveBeenCalledOnce();
  expect(dialog.textContent).not.toContain('How to obtain');
  expect(dialog.querySelectorAll('hwh-fairy-food-sources')).toHaveLength(1);
  fixture.componentRef.setInput('completed', 1);
  fixture.detectChanges();
  expect(dialog.close).toHaveBeenCalledOnce();
  expect(root.querySelectorAll('.food-requirement-tile')).toHaveLength(1);
  fixture.componentRef.setInput('completed', 2);
  fixture.detectChanges();
  expect(root.querySelectorAll('.food-requirement-tile')).toHaveLength(0);
});
