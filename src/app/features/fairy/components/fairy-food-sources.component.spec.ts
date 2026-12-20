import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expect, it, vi } from 'vitest';
import { FARMING_LOCATIONS_LOADER } from '../../../core/farming-loader.token';
import { fairyFoodSources } from '../../../../data/fairy/food-sources';
import { FAIRY_FOOD_SOURCES_LOADER, FairyFoodSourcesComponent } from './fairy-food-sources.component';

function setup(
  loader = vi.fn().mockResolvedValue([
    {
      enemyId: 'tingle',
      type: 'adventure',
      mapId: 'grand-travels',
      tileId: 'A1',
      recommended: false,
      notes: 'Tingle test spot',
    },
    {
      enemyId: 'tingle',
      type: 'adventure',
      mapId: 'grand-travels',
      tileId: 'P99',
      recommended: true,
      notes: 'Invalid tile',
    },
  ]),
) {
  const loadSources = vi.fn().mockResolvedValue(fairyFoodSources);
  TestBed.configureTestingModule({
    imports: [FairyFoodSourcesComponent],
    providers: [
      provideRouter([]),
      { provide: FARMING_LOCATIONS_LOADER, useValue: loader },
      { provide: FAIRY_FOOD_SOURCES_LOADER, useValue: loadSources },
    ],
  });
  const fixture = TestBed.createComponent(FairyFoodSourcesComponent);
  fixture.componentRef.setInput('foodId', 'hot-spring-water-gold');
  fixture.componentRef.setInput('name', 'Hot Spring Water');
  fixture.componentRef.setInput('qualities', ['gold']);
  fixture.detectChanges();
  return { fixture, loader, loadSources };
}
it('loads on demand, links to existing tiles, and changes enemy sources with the required quality', async () => {
  const { fixture, loader, loadSources } = setup();
  const component = fixture.componentInstance;
  expect(loader).not.toHaveBeenCalled();
  await component.load(false);
  expect(loader).not.toHaveBeenCalled();
  expect(loadSources).not.toHaveBeenCalled();
  await component.load(true);
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  expect(root.textContent).toContain('Unlock this food');
  expect(root.textContent).toContain('always contain gold');
  expect(root.textContent).toContain('Tingle test spot');
  expect(root.textContent).not.toContain('Invalid tile');
  expect(root.querySelector('a[href="/maps/grand-travels/A1"]')?.getAttribute('target')).toBe(
    '_blank',
  );
  expect(root.querySelector('a[href="/enemies/tingle"]')).not.toBeNull();
  expect(root.querySelector('a[href="/enemies/big-poe"]')).toBeNull();
  fixture.componentRef.setInput('qualities', ['bronze', 'silver']);
  fixture.detectChanges();
  expect(root.querySelector('a[href="/enemies/big-poe"]')).not.toBeNull();
  await component.load(true);
  expect(loader).toHaveBeenCalledTimes(1);
  expect(loadSources).toHaveBeenCalledTimes(1);
});
it('keeps load failures recoverable', async () => {
  const loader = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce([]);
  const { fixture } = setup(loader);
  await fixture.componentInstance.load(true);
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('could not be loaded');
  await fixture.componentInstance.load(true);
  fixture.detectChanges();
  expect(fixture.nativeElement.textContent).toContain('Unlock this food');
  expect(fixture.nativeElement.textContent).not.toContain('could not be loaded');
  expect(loader).toHaveBeenCalledTimes(2);
});

it('formats coordinates and preserves the notation in links to other tabs', async () => {
  const { fixture } = setup();
  const component = fixture.componentInstance;
  await component.load(true);
  await component.notation.setPreference('row-column');
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  const link = root.querySelector('a[href="/maps/termina/G8?tileNotation=row-column"]');
  expect(link?.textContent).toContain('H7');
  expect(root.querySelector('a[href="/enemies/tingle?tileNotation=row-column"]')).not.toBeNull();
  await component.notation.setPreference(undefined);
});
